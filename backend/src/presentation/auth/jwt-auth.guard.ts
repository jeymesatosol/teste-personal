import { ExecutionContext, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import type { Request } from 'express';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import type { UsuarioAutenticado } from './jwt-payload';
import { IS_PUBLIC_KEY } from './public.decorator';

/**
 * Guard global de autenticação JWT (DAT §7.2). Rotas marcadas com @Public()
 * (login, health, player do cliente) ficam liberadas.
 *
 * Em desenvolvimento, com AUTH_MOCK ligado, a autenticação é mockada: o guard
 * injeta um usuário admin (o semeado, quando existe) sem exigir token. Nunca
 * ativo em produção.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  private readonly logger = new Logger(JwtAuthGuard.name);
  private readonly bypassMock: boolean;
  /** Usuário admin resolvido uma vez para reaproveitar entre requests. */
  private usuarioMock?: UsuarioAutenticado;

  constructor(
    private readonly reflector: Reflector,
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super();
    const env = this.config.get<string>('NODE_ENV', 'development');
    const flag = this.config.get<string>('AUTH_MOCK');
    // Liga por padrão fora de produção; desligável com AUTH_MOCK=false.
    this.bypassMock = env !== 'production' && flag !== 'false';
    if (this.bypassMock) {
      this.logger.warn('AUTH_MOCK ativo: autenticação JWT mockada — não usar em produção.');
    }
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }
    if (this.bypassMock) {
      const req = context.switchToHttp().getRequest<Request & { user?: UsuarioAutenticado }>();
      req.user = await this.resolverUsuarioMock();
      return true;
    }
    return (await super.canActivate(context)) as boolean;
  }

  /**
   * Resolve o admin semeado para atribuir autoria a ações (uploads/logs). Sem
   * usuário no banco, devolve um usuário efêmero de id nulo — as ações ficam
   * sem autoria (FK opcional com onDelete: SetNull), sem quebrar o fluxo.
   */
  private async resolverUsuarioMock(): Promise<UsuarioAutenticado> {
    if (this.usuarioMock) {
      return this.usuarioMock;
    }
    const admin = await this.prisma.usuario
      .findFirst({ where: { ativo: true }, orderBy: { papel: 'asc' } })
      .catch(() => null);
    if (admin) {
      this.usuarioMock = { id: admin.id, email: admin.email, papel: admin.papel };
      return this.usuarioMock;
    }
    // Não cacheia o fallback: assim que o seed rodar, o admin real é adotado.
    return { id: undefined as unknown as string, email: 'dev@personalsound.local', papel: 'admin' };
  }
}
