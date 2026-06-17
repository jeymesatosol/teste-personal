import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { AtividadeService } from '../atividade/atividade.service';
import { EventoAtividade } from '../atividade/evento-atividade';
import { normalizarParaSegunda } from '../../domain/programacao/semana';
import type { EstadoPlayer } from '../../infrastructure/prisma/generated/enums';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { STORAGE_PORT, type StoragePort } from '../ports/storage.port';

interface Sequencia {
  contexto: 'programacao' | 'extra';
  musicaIds: string[];
}

/**
 * Estado do player do cliente (RF026–RF031). Rádio programada: reprodução
 * sequencial, sem skip/back livre (RN009). Pausar/mutar atuam só no estado
 * local (RN015), nunca na curadoria publicada. O LUFS é exposto para o front
 * ajustar o ganho dinamicamente (decisão de produto).
 */
@Injectable()
export class PlayerService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly atividade: AtividadeService,
    @Inject(STORAGE_PORT) private readonly storage: StoragePort,
  ) {}

  /** Inicia/retoma a rádio a partir da programação publicada (RF027). */
  async iniciar(clienteId: string) {
    const exec = await this.execucao(clienteId);
    const seq = await this.sequencia(clienteId, exec.playlistExtraId);
    if (seq.musicaIds.length === 0) {
      throw new BadRequestException('Sem programação publicada para tocar agora.');
    }
    const atualValido = exec.musicaAtualId && seq.musicaIds.includes(exec.musicaAtualId);
    const musicaAtualId = atualValido ? exec.musicaAtualId : seq.musicaIds[0];

    await this.prisma.execucao.update({
      where: { clienteId },
      data: { estado: 'tocando', musicaAtualId, iniciadoEm: new Date(), posicaoSeg: 0 },
    });
    await this.registrarMudanca(clienteId, 'tocando', musicaAtualId);
    return this.agora(clienteId);
  }

  /** Estado "tocando agora" + URL de streaming + LUFS (RF026/RF030). Só leitura
   *  (sem escrita) — é o caminho quente do SSE, chamado a cada poucos segundos. */
  async agora(clienteId: string) {
    const exec = (await this.prisma.execucao.findUnique({ where: { clienteId } })) ?? {
      estado: 'parado' as const,
      mutado: false,
      posicaoSeg: 0,
      musicaAtualId: null as string | null,
      playlistExtraId: null as string | null,
    };
    const seq = await this.sequencia(clienteId, exec.playlistExtraId);
    const musica = exec.musicaAtualId
      ? await this.prisma.musica.findUnique({ where: { id: exec.musicaAtualId } })
      : null;

    const streamUrl = musica
      ? await this.storage.urlAssinada(musica.chaveArquivoStream ?? musica.chaveArquivoOriginal)
      : null;

    const idx = musica ? seq.musicaIds.indexOf(musica.id) : -1;
    const proximaMusicaId = idx >= 0 ? seq.musicaIds[(idx + 1) % seq.musicaIds.length] : (seq.musicaIds[0] ?? null);

    return {
      clienteId,
      estado: exec.estado,
      mutado: exec.mutado,
      contexto: seq.contexto,
      posicaoSeg: exec.posicaoSeg,
      musica: musica
        ? {
            id: musica.id,
            titulo: musica.titulo,
            artista: musica.artista,
            durationSec: musica.durationSec,
            camelot: musica.camelot,
            lufs: musica.lufs, // front ajusta ganho dinâmico
          }
        : null,
      streamUrl,
      proximaMusicaId,
      totalNaSequencia: seq.musicaIds.length,
    };
  }

  /** Avança para a próxima faixa quando a atual termina (RF028 — sem skip livre). */
  async proximo(clienteId: string) {
    const exec = await this.execucao(clienteId);
    const seq = await this.sequencia(clienteId, exec.playlistExtraId);
    if (seq.musicaIds.length === 0) {
      throw new BadRequestException('Sem sequência ativa.');
    }
    const idxAtual = exec.musicaAtualId ? seq.musicaIds.indexOf(exec.musicaAtualId) : -1;
    const proxIdx = (idxAtual + 1) % seq.musicaIds.length;

    // Extra terminou (deu a volta) → retorna à programação normal (RN010).
    if (seq.contexto === 'extra' && proxIdx === 0) {
      return this.encerrarExtra(clienteId);
    }

    const proxima = seq.musicaIds[proxIdx];
    await this.prisma.execucao.update({
      where: { clienteId },
      data: { musicaAtualId: proxima, iniciadoEm: new Date(), posicaoSeg: 0 },
    });
    await this.registrarMudanca(clienteId, exec.estado, proxima);
    return this.agora(clienteId);
  }

  /** Pausar/retomar/mutar — apenas estado local (RN015). */
  async controlar(clienteId: string, acao: 'pausar' | 'retomar' | 'mutar' | 'desmutar') {
    const exec = await this.execucao(clienteId);
    const data: { estado?: EstadoPlayer; mutado?: boolean } = {};
    if (acao === 'pausar') {
      data.estado = 'pausado';
    } else if (acao === 'retomar') {
      data.estado = 'tocando';
    } else if (acao === 'mutar') {
      data.mutado = true;
    } else {
      data.mutado = false;
    }
    await this.prisma.execucao.update({ where: { clienteId }, data });
    await this.registrarMudanca(clienteId, data.estado ?? exec.estado, exec.musicaAtualId);
    return this.agora(clienteId);
  }

  /** Aciona uma playlist extra como fluxo separado (RF023/RN010). */
  async iniciarExtra(clienteId: string, playlistId: string) {
    const playlist = await this.prisma.playlist.findFirst({
      where: { id: playlistId, clienteId },
      include: { itens: { orderBy: { ordem: 'asc' } } },
    });
    if (!playlist) {
      throw new NotFoundException('Playlist extra não encontrada para este cliente.');
    }
    if (playlist.itens.length === 0) {
      throw new BadRequestException('Playlist extra vazia.');
    }
    await this.execucao(clienteId);
    await this.prisma.execucao.update({
      where: { clienteId },
      data: {
        playlistExtraId: playlistId,
        musicaAtualId: playlist.itens[0].musicaId,
        estado: 'tocando',
        iniciadoEm: new Date(),
        posicaoSeg: 0,
      },
    });
    await this.registrarMudanca(clienteId, 'tocando', playlist.itens[0].musicaId);
    return this.agora(clienteId);
  }

  /** Encerra a playlist extra e retorna à programação vigente (RN010). */
  async encerrarExtra(clienteId: string) {
    await this.execucao(clienteId);
    const seq = await this.sequencia(clienteId, null);
    await this.prisma.execucao.update({
      where: { clienteId },
      data: {
        playlistExtraId: null,
        musicaAtualId: seq.musicaIds[0] ?? null,
        estado: seq.musicaIds.length ? 'tocando' : 'parado',
        iniciadoEm: new Date(),
        posicaoSeg: 0,
      },
    });
    await this.registrarMudanca(clienteId, seq.musicaIds.length ? 'tocando' : 'parado', seq.musicaIds[0] ?? null);
    return this.agora(clienteId);
  }

  /** Para uso interno: tudo o que está tocando agora (RF026). */
  tocandoAgora() {
    return this.prisma.execucao.findMany({
      where: { estado: 'tocando' },
      include: {
        cliente: { select: { id: true, nomeFantasia: true } },
        musicaAtual: { select: { id: true, titulo: true, artista: true } },
      },
    });
  }

  private async execucao(clienteId: string) {
    const cliente = await this.prisma.cliente.findUnique({ where: { id: clienteId }, select: { id: true } });
    if (!cliente) {
      throw new NotFoundException('Cliente não encontrado.');
    }
    return this.prisma.execucao.upsert({
      where: { clienteId },
      create: { clienteId, estado: 'parado' },
      update: {},
    });
  }

  /** Monta a sequência de faixas do contexto atual (extra ou programação do dia). */
  private async sequencia(clienteId: string, playlistExtraId: string | null): Promise<Sequencia> {
    if (playlistExtraId) {
      const itens = await this.prisma.playlistItem.findMany({
        where: { playlistId: playlistExtraId },
        orderBy: { ordem: 'asc' },
        select: { musicaId: true },
      });
      return { contexto: 'extra', musicaIds: itens.map((i) => i.musicaId) };
    }

    const semana = normalizarParaSegunda(new Date());
    const diaSemana = new Date().getDay();
    const programacao = await this.prisma.programacaoSemanal.findUnique({
      where: { clienteId_semana: { clienteId, semana } },
      include: {
        versaoAtiva: {
          include: {
            dias: {
              where: { diaSemana },
              include: {
                janelas: {
                  orderBy: { inicioMin: 'asc' },
                  include: { slots: { orderBy: { ordem: 'asc' }, select: { musicaId: true } } },
                },
              },
            },
          },
        },
      },
    });

    const dias = programacao?.versaoAtiva?.dias ?? [];
    const musicaIds = dias.flatMap((d) => d.janelas.flatMap((j) => j.slots.map((s) => s.musicaId)));
    return { contexto: 'programacao', musicaIds };
  }

  private async registrarMudanca(clienteId: string, estado: EstadoPlayer, musicaId: string | null) {
    await this.atividade.registrar({
      evento: EventoAtividade.PlayerMudanca,
      clienteId,
      musicaId,
      payload: { estado },
    });
  }
}
