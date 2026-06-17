import { InjectQueue } from '@nestjs/bullmq';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { Queue } from 'bullmq';
import { randomUUID } from 'node:crypto';
import { AtividadeService } from '../atividade/atividade.service';
import { EventoAtividade } from '../atividade/evento-atividade';
import { resolverFormato } from '../../domain/music/formatos';
import { garantirTransicao } from '../../domain/music/musica-status';
import { FILA_AUDIO, JOB_PROCESSAR_AUDIO } from '../../infrastructure/queue/queue.constants';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { STORAGE_PORT, type StoragePort } from '../ports/storage.port';
import { Inject } from '@nestjs/common';

export interface ArquivoUpload {
  nomeOriginal: string;
  mimetype: string;
  tamanhoBytes: number;
  conteudo: Buffer;
}

/**
 * Registra um upload de áudio (RF005/RF006). Persiste metadados e arquivo
 * ANTES de enfileirar o job (DAT §5.3); o job é idempotente (jobId = musicaId).
 * O processamento pesado ocorre no worker (RT4/RNF004).
 */
@Injectable()
export class RegistrarUploadUseCase {
  private readonly logger = new Logger(RegistrarUploadUseCase.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly atividade: AtividadeService,
    @Inject(STORAGE_PORT) private readonly storage: StoragePort,
    @InjectQueue(FILA_AUDIO) private readonly fila: Queue,
  ) {}

  async executar(
    arquivo: ArquivoUpload,
    meta: { titulo?: string; artista?: string },
    usuarioId?: string,
  ): Promise<{ id: string; status: string; titulo: string }> {
    const formato = resolverFormato(arquivo.nomeOriginal, arquivo.mimetype);
    if (!formato) {
      throw new BadRequestException('Formato de áudio não suportado (RF005).');
    }

    if (arquivo.tamanhoBytes <= 0 || arquivo.conteudo.length === 0) {
      throw new BadRequestException('Arquivo de áudio vazio.');
    }

    const titulo = meta.titulo?.trim() || arquivo.nomeOriginal.replace(/\.[^.]+$/, '');
    const chaveOriginal = `musicas/originais/${randomUUID()}.${formato}`;

    // 1. Arquivo no storage (binário fora do banco — DAT §4.4).
    await this.storage.salvar({
      chave: chaveOriginal,
      conteudo: arquivo.conteudo,
      contentType: arquivo.mimetype,
    });

    // 2. Persistir metadados + processo ANTES de enfileirar (DAT §5.3). Cria já
    //    em `queued` (jobId determinístico = id), numa única escrita. Se a
    //    persistência falhar, remove o objeto órfão do storage.
    garantirTransicao('uploaded', 'queued');
    let musica;
    try {
      musica = await this.prisma.musica.create({
        data: {
          titulo,
          artista: meta.artista?.trim() || null,
          formatoOriginal: formato,
          chaveArquivoOriginal: chaveOriginal,
          status: 'queued',
          uploadProcess: {
            create: {
              usuarioId: usuarioId ?? null,
              nomeArquivo: arquivo.nomeOriginal,
              tamanhoBytes: arquivo.tamanhoBytes,
              status: 'queued',
            },
          },
        },
      });
    } catch (err) {
      await this.storage.remover(chaveOriginal).catch(() => undefined);
      throw err;
    }

    // 3. Enfileira o job idempotente (jobId = musicaId) após o commit.
    await this.fila.add(JOB_PROCESSAR_AUDIO, { musicaId: musica.id }, { jobId: musica.id });

    await this.atividade.registrar({
      evento: EventoAtividade.UploadRecebido,
      usuarioId,
      musicaId: musica.id,
      payload: { titulo, formato },
    });
    this.logger.log({ musicaId: musica.id, formato }, 'Upload registrado e enfileirado');

    return { id: musica.id, status: 'queued', titulo };
  }
}
