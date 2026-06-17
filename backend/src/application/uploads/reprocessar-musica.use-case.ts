import { InjectQueue } from '@nestjs/bullmq';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Queue } from 'bullmq';
import { randomUUID } from 'node:crypto';
import { AtividadeService } from '../atividade/atividade.service';
import { EventoAtividade } from '../atividade/evento-atividade';
import { garantirTransicao } from '../../domain/music/musica-status';
import { FILA_AUDIO, JOB_PROCESSAR_AUDIO } from '../../infrastructure/queue/queue.constants';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';

/**
 * Reprocessa uma faixa em erro (RF007/UC012): failed → queued e reenfileira.
 * Usa jobId novo para garantir nova execução mesmo após remoção do anterior.
 */
@Injectable()
export class ReprocessarMusicaUseCase {
  constructor(
    private readonly prisma: PrismaService,
    private readonly atividade: AtividadeService,
    @InjectQueue(FILA_AUDIO) private readonly fila: Queue,
  ) {}

  async executar(musicaId: string, usuarioId?: string): Promise<{ id: string; status: string }> {
    const musica = await this.prisma.musica.findUnique({ where: { id: musicaId } });
    if (!musica) {
      throw new NotFoundException('Música não encontrada.');
    }
    if (musica.status !== 'failed') {
      throw new BadRequestException('Só é possível reprocessar faixas em estado de erro (RF007).');
    }

    garantirTransicao(musica.status, 'queued');
    const jobId = `${musicaId}:${randomUUID()}`;

    await this.prisma.$transaction([
      this.prisma.musica.update({ where: { id: musicaId }, data: { status: 'queued', erroMensagem: null } }),
      this.prisma.uploadProcess.update({
        where: { musicaId },
        data: { status: 'queued', jobId, tentativas: { increment: 1 } },
      }),
    ]);

    await this.fila.add(JOB_PROCESSAR_AUDIO, { musicaId }, { jobId });
    await this.atividade.registrar({ evento: EventoAtividade.MusicaReprocessada, usuarioId, musicaId });

    return { id: musicaId, status: 'queued' };
  }
}
