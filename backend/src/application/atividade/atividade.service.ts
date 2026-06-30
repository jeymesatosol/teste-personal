import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '../../infrastructure/prisma/generated/client';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { EventoAtividade } from './evento-atividade';

export interface RegistroAtividade {
  evento: EventoAtividade;
  usuarioId?: string | null;
  clienteId?: string | null;
  musicaId?: string | null;
  payload?: Prisma.InputJsonValue;
}

/**
 * Trilha de auditoria append-only (DAT §5.1/§10.1). Reutilizado por todos os
 * módulos para registrar eventos críticos (login, upload, erro, confirmação,
 * publicação, player). Falha de log nunca derruba o fluxo de negócio.
 */
@Injectable()
export class AtividadeService {
  private readonly logger = new Logger(AtividadeService.name);

  constructor(private readonly prisma: PrismaService) {}

  async registrar(reg: RegistroAtividade): Promise<void> {
    try {
      await this.prisma.logAtividade.create({
        data: {
          tipoEvento: reg.evento,
          usuarioId: reg.usuarioId ?? null,
          clienteId: reg.clienteId ?? null,
          musicaId: reg.musicaId ?? null,
          payload: reg.payload,
        },
      });
    } catch (err) {
      this.logger.error({ evento: reg.evento, err }, 'Falha ao gravar log de atividade');
    }
  }

  listar(filtro: { tipoEvento?: string; clienteId?: string; limite?: number }) {
    return this.prisma.logAtividade.findMany({
      where: {
        tipoEvento: filtro.tipoEvento,
        clienteId: filtro.clienteId,
      },
      orderBy: { criadoEm: 'desc' },
      take: Math.min(filtro.limite ?? 100, 500),
    });
  }
}
