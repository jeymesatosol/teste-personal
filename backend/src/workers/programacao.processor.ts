import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { ProgramacaoService } from '../application/programacao/programacao.service';
import { FILA_PROGRAMACAO } from '../infrastructure/queue/queue.constants';

interface JobGerarSemana {
  clienteId: string;
  semana: string;
}

/** Executa a geração semanal enfileirada (RF016/RN008). Idempotente por job. */
@Processor(FILA_PROGRAMACAO, { concurrency: 1 })
export class ProgramacaoProcessor extends WorkerHost {
  private readonly logger = new Logger(ProgramacaoProcessor.name);

  constructor(private readonly programacao: ProgramacaoService) {
    super();
  }

  async process(job: Job<JobGerarSemana>): Promise<void> {
    const { clienteId, semana } = job.data;
    try {
      await this.programacao.gerarSemana(clienteId, semana);
    } catch (err) {
      this.logger.error({ clienteId, semana, err }, 'Falha na geração semanal agendada');
      throw err;
    }
  }
}
