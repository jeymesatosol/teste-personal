import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AtividadeService } from '../atividade/atividade.service';
import { EventoAtividade } from '../atividade/evento-atividade';
import { ordenarHarmonicamente } from '../../domain/music/harmonic-ordering';
import { calcularMetricas } from '../../domain/playlist/metricas';
import type { TipoPlaylist } from '../../infrastructure/prisma/generated/enums';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';

const INCLUDE_ITENS = {
  itens: { include: { musica: true }, orderBy: { ordem: 'asc' } },
} as const;

@Injectable()
export class PlaylistsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly atividade: AtividadeService,
  ) {}

  async criar(clienteId: string, nome: string, tipo: TipoPlaylist = 'regular', observacoes?: string) {
    await this.exigirCliente(clienteId);
    return this.prisma.playlist.create({ data: { clienteId, nome, tipo, observacoes, status: 'rascunho' } });
  }

  listar(clienteId: string) {
    return this.prisma.playlist.findMany({
      where: { clienteId },
      orderBy: [{ status: 'asc' }, { atualizadoEm: 'desc' }],
    });
  }

  async obter(id: string) {
    const playlist = await this.prisma.playlist.findUnique({ where: { id }, include: INCLUDE_ITENS });
    if (!playlist) {
      throw new NotFoundException('Playlist não encontrada.');
    }
    return playlist;
  }

  async atualizar(id: string, dados: { nome?: string; observacoes?: string }) {
    await this.obter(id);
    return this.prisma.playlist.update({ where: { id }, data: dados });
  }

  /**
   * Define as faixas da playlist (RF020). Só faixas `confirmed` (RN003). Quando
   * `ordenarHarmonico`, aplica a mixagem por Camelot; senão, mantém a ordem dada.
   */
  async definirItens(id: string, musicaIds: string[], ordenarHarmonico = false) {
    await this.obter(id);
    const confirmadas = await this.prisma.musica.findMany({
      where: { id: { in: musicaIds }, status: 'confirmed' },
    });
    if (confirmadas.length !== new Set(musicaIds).size) {
      throw new BadRequestException('Todas as faixas devem existir e estar confirmadas (RN003).');
    }

    const ordenadas = ordenarHarmonico
      ? ordenarHarmonicamente(confirmadas.map((m) => ({ id: m.id, camelot: m.camelot, bpm: m.bpm, energy: m.energy })))
      : musicaIds.map((mid) => ({ id: mid }));

    await this.prisma.$transaction(async (tx) => {
      await tx.playlistItem.deleteMany({ where: { playlistId: id } });
      await tx.playlistItem.createMany({
        data: ordenadas.map((f, idx) => ({ playlistId: id, musicaId: f.id, ordem: idx })),
      });
      await tx.playlist.update({ where: { id }, data: { status: 'gerada' } });
    });
    return this.obter(id);
  }

  /** Reordena as faixas atuais por compatibilidade harmônica (mixagem). */
  async ordenarHarmonicamente(id: string) {
    const playlist = await this.obter(id);
    const ordenadas = ordenarHarmonicamente(
      playlist.itens.map((i) => ({
        id: i.musicaId,
        camelot: i.musica.camelot,
        bpm: i.musica.bpm,
        energy: i.musica.energy,
      })),
    );
    await this.prisma.$transaction(
      ordenadas.map((f, idx) =>
        this.prisma.playlistItem.updateMany({
          where: { playlistId: id, musicaId: f.id },
          data: { ordem: idx },
        }),
      ),
    );
    return this.obter(id);
  }

  /** Métricas agregadas da playlist (RF021). */
  async metricas(id: string) {
    const playlist = await this.obter(id);
    return calcularMetricas(playlist.itens.map((i) => i.musica));
  }

  /** Publica a playlist (RN014). Incrementa versão para auditoria. */
  async publicar(id: string, usuarioId?: string) {
    const playlist = await this.obter(id);
    if (playlist.itens.length === 0) {
      throw new BadRequestException('Playlist vazia não pode ser publicada.');
    }
    const atualizada = await this.prisma.playlist.update({
      where: { id },
      data: { status: 'publicada', publicadaEm: new Date(), versao: { increment: 1 } },
    });
    await this.atividade.registrar({
      evento: EventoAtividade.PlaylistPublicada,
      clienteId: playlist.clienteId,
      usuarioId,
      payload: { playlistId: id, versao: atualizada.versao },
    });
    return atualizada;
  }

  async arquivar(id: string) {
    await this.obter(id);
    return this.prisma.playlist.update({ where: { id }, data: { status: 'arquivada' } });
  }

  private async exigirCliente(clienteId: string) {
    const cliente = await this.prisma.cliente.findUnique({ where: { id: clienteId }, select: { id: true } });
    if (!cliente) {
      throw new NotFoundException('Cliente não encontrado.');
    }
  }
}
