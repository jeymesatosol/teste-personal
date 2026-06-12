import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AtividadeService } from '../atividade/atividade.service';
import { EventoAtividade } from '../atividade/evento-atividade';
import { garantirTransicao } from '../../domain/music/musica-status';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { TagsService } from '../tags/tags.service';

export interface ConfirmarMusica {
  tomEmocional: string;
  tags?: string[];
}

export interface EditarMusica {
  titulo?: string;
  artista?: string | null;
  tomEmocional?: string;
  bpm?: number;
  energy?: number;
  tags?: string[];
}

@Injectable()
export class CuradoriaService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tags: TagsService,
    private readonly atividade: AtividadeService,
  ) {}

  /** Confirma a curadoria: processed → confirmed (RN003/RN005/CA003). */
  async confirmar(musicaId: string, dto: ConfirmarMusica, usuarioId?: string) {
    const musica = await this.exigir(musicaId);
    garantirTransicao(musica.status, 'confirmed');
    if (!dto.tomEmocional?.trim()) {
      throw new BadRequestException('Tom emocional é obrigatório para confirmar (RN005).');
    }
    const tagIds = dto.tags ? await this.tags.resolverIds(dto.tags) : undefined;

    await this.prisma.$transaction(async (tx) => {
      if (tagIds) {
        await tx.musicaTag.deleteMany({ where: { musicaId } });
        if (tagIds.length) {
          await tx.musicaTag.createMany({ data: tagIds.map((tagId) => ({ musicaId, tagId })) });
        }
      }
      await tx.musica.update({
        where: { id: musicaId },
        data: { status: 'confirmed', tomEmocional: dto.tomEmocional.trim(), confirmadaEm: new Date() },
      });
    });

    await this.atividade.registrar({ evento: EventoAtividade.MusicaConfirmada, usuarioId, musicaId });
    return this.exigir(musicaId);
  }

  /** Edita metadados/tags (RT3). Tags, quando enviadas, substituem o conjunto. */
  async editar(musicaId: string, dto: EditarMusica) {
    await this.exigir(musicaId);
    const tagIds = dto.tags ? await this.tags.resolverIds(dto.tags) : undefined;

    await this.prisma.$transaction(async (tx) => {
      if (tagIds) {
        await tx.musicaTag.deleteMany({ where: { musicaId } });
        if (tagIds.length) {
          await tx.musicaTag.createMany({ data: tagIds.map((tagId) => ({ musicaId, tagId })) });
        }
      }
      await tx.musica.update({
        where: { id: musicaId },
        data: {
          titulo: dto.titulo,
          artista: dto.artista,
          tomEmocional: dto.tomEmocional,
          bpm: dto.bpm,
          energy: dto.energy,
        },
      });
    });
    return this.exigir(musicaId);
  }

  /** Confirmação em massa após pré-configuração comum (RF036). */
  async confirmarEmLote(musicaIds: string[], dto: ConfirmarMusica, usuarioId?: string) {
    const resultados: { id: string; ok: boolean; erro?: string }[] = [];
    for (const id of musicaIds) {
      try {
        await this.confirmar(id, dto, usuarioId);
        resultados.push({ id, ok: true });
      } catch (err) {
        resultados.push({ id, ok: false, erro: err instanceof Error ? err.message : String(err) });
      }
    }
    return { confirmadas: resultados.filter((r) => r.ok).length, resultados };
  }

  /** Edição de tags em lote (RF010): adicionar ou substituir em várias faixas. */
  async aplicarTagsEmLote(musicaIds: string[], nomes: string[], modo: 'adicionar' | 'substituir') {
    const tagIds = await this.tags.resolverIds(nomes);
    await this.prisma.$transaction(async (tx) => {
      for (const musicaId of musicaIds) {
        if (modo === 'substituir') {
          await tx.musicaTag.deleteMany({ where: { musicaId } });
        }
        for (const tagId of tagIds) {
          await tx.musicaTag.upsert({
            where: { musicaId_tagId: { musicaId, tagId } },
            create: { musicaId, tagId },
            update: {},
          });
        }
      }
    });
    return { atualizadas: musicaIds.length };
  }

  /** Retira a faixa do uso ativo (processed/confirmed → archived). */
  async arquivar(musicaId: string) {
    const musica = await this.exigir(musicaId);
    garantirTransicao(musica.status, 'archived');
    return this.prisma.musica.update({ where: { id: musicaId }, data: { status: 'archived' } });
  }

  private async exigir(musicaId: string) {
    const musica = await this.prisma.musica.findUnique({
      where: { id: musicaId },
      include: { tags: { include: { tag: true } } },
    });
    if (!musica) {
      throw new NotFoundException('Música não encontrada.');
    }
    return musica;
  }
}
