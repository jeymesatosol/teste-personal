import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { Queue } from 'bullmq';
import { normalizarParaSegunda } from '../domain/programacao/semana';
import { FILA_PROGRAMACAO, JOB_GERAR_SEMANA } from '../infrastructure/queue/queue.constants';
import { PrismaService } from '../infrastructure/prisma/prisma.service';

interface JobGerarSemana {
  clienteId: string;
  semana: string; // YYYY-MM-DD (segunda)
}

/**
 * Dispara a geração semanal na madrugada de segunda (RN008/DAT §6.3). Apenas
 * enfileira jobs idempotentes; o trabalho roda no processador da fila.
 */
@Injectable()
export class ProgramacaoScheduler {
  private readonly logger = new Logger(ProgramacaoScheduler.name);

  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue(FILA_PROGRAMACAO) private readonly fila: Queue<JobGerarSemana>,
  ) {}

  @Cron('0 3 * * 1', { name: 'gerar-semana', timeZone: 'America/Sao_Paulo' })
  async agendarSemana(): Promise<void> {
    const semana = normalizarParaSegunda(new Date()).toISOString().slice(0, 10);
    const clientes = await this.prisma.cliente.findMany({
      where: { ativo: true, horarios: { some: {} } },
      select: { id: true },
    });

    for (const cliente of clientes) {
      await this.fila.add(JOB_GERAR_SEMANA, { clienteId: cliente.id, semana }, { jobId: `${cliente.id}:${semana}` });
    }
    this.logger.log({ clientes: clientes.length, semana }, 'Geração semanal enfileirada (madrugada)');
  }
}
