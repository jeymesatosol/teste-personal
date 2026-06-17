import { Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma, StatusMusica } from '../../infrastructure/prisma/generated/client';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';

export interface FiltroCatalogo {
  q?: string;
  status?: StatusMusica;
  tag?: string;
  page?: number;
  limit?: number;
}

/** Catálogo musical centralizado e pesquisável (RF011/RF012/RF013). */
@Injectable()
export class CatalogoService {
  constructor(private readonly prisma: PrismaService) {}

  async listar(filtro: FiltroCatalogo) {
    const page = Math.max(filtro.page ?? 1, 1);
    const limit = Math.min(Math.max(filtro.limit ?? 20, 1), 100);

    const where: Prisma.MusicaWhereInput = {
      status: filtro.status,
      tags: filtro.tag ? { some: { tag: { nome: filtro.tag.trim().toLowerCase() } } } : undefined,
      OR: filtro.q
        ? [
            { titulo: { contains: filtro.q, mode: 'insensitive' } },
            { artista: { contains: filtro.q, mode: 'insensitive' } },
          ]
        : undefined,
    };

    const [total, itens] = await this.prisma.$transaction([
      this.prisma.musica.count({ where }),
      this.prisma.musica.findMany({
        where,
        include: { tags: { include: { tag: true } } },
        orderBy: { criadoEm: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return { total, page, limit, itens: itens.map((m) => this.mapear(m)) };
  }

  async obter(id: string) {
    const musica = await this.prisma.musica.findUnique({
      where: { id },
      include: {
        tags: { include: { tag: true } },
        uploadProcess: true,
      },
    });
    if (!musica) {
      throw new NotFoundException('Música não encontrada.');
    }
    return { ...this.mapear(musica), uploadProcess: musica.uploadProcess };
  }

  /** Em qual playlist/cliente/programação a faixa é usada (RF013). */
  async usos(id: string) {
    await this.obter(id);
    const [itensPlaylist, slots] = await this.prisma.$transaction([
      this.prisma.playlistItem.findMany({
        where: { musicaId: id },
        include: { playlist: { include: { cliente: { select: { id: true, nomeFantasia: true } } } } },
      }),
      this.prisma.slotMusica.findMany({
        where: { musicaId: id },
        include: {
          janela: {
            include: {
              dia: {
                include: {
                  versao: {
                    include: {
                      programacao: { include: { cliente: { select: { id: true, nomeFantasia: true } } } },
                    },
                  },
                },
              },
            },
          },
        },
      }),
    ]);

    return {
      playlists: itensPlaylist.map((i) => ({
        playlistId: i.playlistId,
        playlist: i.playlist.nome,
        cliente: i.playlist.cliente,
        status: i.playlist.status,
      })),
      programacoes: slots.map((s) => ({
        cliente: s.janela.dia.versao.programacao.cliente,
        semana: s.janela.dia.versao.programacao.semana,
        diaSemana: s.janela.dia.diaSemana,
        janela: s.janela.nome,
      })),
    };
  }

  private mapear(m: Prisma.MusicaGetPayload<{ include: { tags: { include: { tag: true } } } }>) {
    return {
      id: m.id,
      titulo: m.titulo,
      artista: m.artista,
      status: m.status,
      tomEmocional: m.tomEmocional,
      durationSec: m.durationSec,
      bpm: m.bpm,
      keyLabel: m.keyLabel,
      camelot: m.camelot,
      energy: m.energy,
      lufs: m.lufs,
      erroMensagem: m.erroMensagem,
      tags: m.tags.map((t) => t.tag.nome),
      criadoEm: m.criadoEm,
    };
  }
}
