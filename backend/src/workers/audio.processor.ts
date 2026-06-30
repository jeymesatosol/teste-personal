import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { AtividadeService } from '../application/atividade/atividade.service';
import { EventoAtividade } from '../application/atividade/evento-atividade';
import { garantirTransicao, type StatusMusica } from '../domain/music/musica-status';
import { AudioAnalyzerService } from '../infrastructure/audio/audio-analyzer.service';
import { AudioTranscoderService } from '../infrastructure/audio/audio-transcoder.service';
import { PrismaService } from '../infrastructure/prisma/prisma.service';
import { FILA_AUDIO } from '../infrastructure/queue/queue.constants';
import { STORAGE_PORT } from '../application/ports/storage.port';
import type { StoragePort } from '../application/ports/storage.port';
import { Inject } from '@nestjs/common';

interface JobProcessarAudio {
  musicaId: string;
}

/**
 * Processador assíncrono de áudio (RF006/RF008/DAT §6.1). Concorrência limitada
 * para conter custo do pipeline (RAT01). Idempotente e independente da sessão
 * do usuário (DAT §4.4): opera só a partir do estado persistido.
 */
// Concorrência 1: a instância do essentia.js (WASM) é compartilhada e seu
// runtime não é seguro para acesso concorrente; serializar evita corromper a
// análise e contém o uso de memória do pipeline (RAT01) no app único.
@Processor(FILA_AUDIO, { concurrency: 1 })
export class AudioProcessor extends WorkerHost {
  private readonly logger = new Logger(AudioProcessor.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly analyzer: AudioAnalyzerService,
    private readonly transcoder: AudioTranscoderService,
    private readonly atividade: AtividadeService,
    @Inject(STORAGE_PORT) private readonly storage: StoragePort,
  ) {
    super();
  }

  async process(job: Job<JobProcessarAudio>): Promise<void> {
    const { musicaId } = job.data;
    const musica = await this.prisma.musica.findUnique({ where: { id: musicaId } });
    if (!musica) {
      this.logger.warn({ musicaId }, 'Job de música inexistente — ignorado');
      return;
    }

    // Idempotência (DAT §4.4): se uma reentrega do BullMQ chegar com a faixa já
    // num estado terminal, é no-op — nunca reverter um processamento concluído.
    if (musica.status !== 'queued') {
      this.logger.warn({ musicaId, status: musica.status }, 'Job reentrante ignorado (não está em queued)');
      return;
    }

    try {
      garantirTransicao(musica.status, 'processing');
      await this.atualizar(musicaId, { status: 'processing' }, { status: 'processing' });

      // 1. Baixa o original do storage.
      const original = await this.storage.baixar(musica.chaveArquivoOriginal);

      // 2. Extrai metadados técnicos (BPM/Key/Camelot/energia/LUFS) — RF008.
      const analise = await this.analyzer.analyze(original, musica.titulo);

      // 3. Transcodifica para o formato de streaming (mixagem — entrega).
      const derivado = await this.transcoder.transcodificarParaStream(original);
      const chaveStream = `musicas/stream/${musicaId}${derivado.ext}`;
      await this.storage.salvar({
        chave: chaveStream,
        conteudo: derivado.buffer,
        contentType: derivado.contentType,
      });

      // 4. Persiste metadados e conclui (aguarda confirmação humana — RN003).
      garantirTransicao('processing', 'processed');
      await this.prisma.musica.update({
        where: { id: musicaId },
        data: {
          status: 'processed',
          chaveArquivoStream: chaveStream,
          durationSec: analise.durationSec,
          bpm: analise.bpm,
          keyNote: analise.key,
          scale: analise.scale,
          keyLabel: analise.keyLabel,
          keyStrength: analise.keyStrength,
          camelot: analise.camelot,
          energy: analise.energy,
          lufs: analise.lufs,
          erroMensagem: null,
        },
      });
      await this.prisma.uploadProcess.update({ where: { musicaId }, data: { status: 'processed' } });

      await this.atividade.registrar({ evento: EventoAtividade.ProcessamentoConcluido, musicaId });
      this.logger.log({ musicaId, bpm: analise.bpm, camelot: analise.camelot }, 'Processamento concluído');
    } catch (err) {
      const mensagem = err instanceof Error ? err.message : String(err);
      await this.prisma.musica.update({
        where: { id: musicaId },
        data: { status: 'failed', erroMensagem: mensagem.slice(0, 1000) },
      });
      await this.prisma.uploadProcess.update({
        where: { musicaId },
        data: { status: 'failed', ultimoErro: mensagem.slice(0, 1000) },
      });
      await this.atividade.registrar({
        evento: EventoAtividade.ProcessamentoErro,
        musicaId,
        payload: { erro: mensagem.slice(0, 500) },
      });
      this.logger.error({ musicaId, err }, 'Falha no processamento da faixa (RN013)');
      throw err; // BullMQ registra a falha; reprocesso via RF007.
    }
  }

  private async atualizar(
    musicaId: string,
    musica: { status: StatusMusica },
    upload: { status: 'processing' },
  ): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.musica.update({ where: { id: musicaId }, data: { status: musica.status } }),
      this.prisma.uploadProcess.update({ where: { musicaId }, data: { status: upload.status } }),
    ]);
  }
}
