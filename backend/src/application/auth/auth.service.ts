import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { AtividadeService } from '../atividade/atividade.service';
import { EventoAtividade } from '../atividade/evento-atividade';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import type { JwtPayload, UsuarioAutenticado } from '../../presentation/auth/jwt-payload';

export interface ResultadoLogin {
  accessToken: string;
  usuario: UsuarioAutenticado & { nome: string };
}

/** Autenticação de usuários internos (RF001/DAT §7). Hash com argon2; JWT. */
@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly atividade: AtividadeService,
  ) {}

  static hashSenha(senha: string): Promise<string> {
    return argon2.hash(senha, { type: argon2.argon2id });
  }

  async login(email: string, senha: string): Promise<ResultadoLogin> {
    const usuario = await this.prisma.usuario.findUnique({ where: { email: email.toLowerCase() } });

    const senhaOk = usuario ? await argon2.verify(usuario.senhaHash, senha).catch(() => false) : false;

    if (!usuario || !usuario.ativo || !senhaOk) {
      await this.atividade.registrar({ evento: EventoAtividade.LoginFalha, payload: { email } });
      throw new UnauthorizedException('Credenciais inválidas.');
    }

    const payload: JwtPayload = { sub: usuario.id, email: usuario.email, papel: usuario.papel };
    const accessToken = await this.jwt.signAsync(payload);

    await this.atividade.registrar({ evento: EventoAtividade.LoginSucesso, usuarioId: usuario.id });
    this.logger.log({ usuarioId: usuario.id }, 'Login bem-sucedido');

    return {
      accessToken,
      usuario: { id: usuario.id, email: usuario.email, papel: usuario.papel, nome: usuario.nome },
    };
  }
}
