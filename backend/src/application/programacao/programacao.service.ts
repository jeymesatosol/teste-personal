import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { AtividadeService } from '../atividade/atividade.service';
import { EventoAtividade } from '../atividade/evento-atividade';
import {
  gerarJanelaAvulsa,
  gerarPlanoSemana,
  type DiaParaGerar,
  type FaixaGeracao,
} from '../../domain/programacao/gerador';
import { derivarJanelas, type JanelaDef } from '../../domain/programacao/janelas';
import { normalizarParaSegunda } from '../../domain/programacao/semana';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';

const INCLUDE_VERSAO = {
  dias: {
    orderBy: { diaSemana: 'asc' },
    include: {
      janelas: {
        orderBy: { inicioMin: 'asc' },
        include: { slots: { orderBy: { ordem: 'asc' }, include: { musica: true } } },
      },
    },
  },
} as const;

@Injectable()
export class ProgramacaoService {
  private readonly logger = new Logger(ProgramacaoService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly atividade: AtividadeService,
  ) {}

  /**
   * Gera a programação da semana para o cliente (RF016/CA004). Cria uma NOVA
   * versão sem destruir as anteriores (RF018/RN014); a publicação é separada.
   */
  async gerarSemana(clienteId: string, semanaInput: string, seed?: number) {
    const cliente = await this.prisma.cliente.findUnique({
      where: { id: clienteId },
      include: { horarios: true },
    });
    if (!cliente) {
      throw new NotFoundException('Cliente não encontrado.');
    }
    if (cliente.horarios.length === 0) {
      throw new BadRequestException('Cliente sem horários de funcionamento (RF032/RN012).');
    }

    const faixas = await this.faixasConfirmadas();
    if (faixas.length === 0) {
      throw new BadRequestException('Não há faixas confirmadas no catálogo para gerar (RN003).');
    }

    const dias = this.derivarDias(cliente.horarios);
    if (dias.length === 0) {
      throw new BadRequestException('Horários não cobrem nenhuma janela válida.');
    }

    const plano = gerarPlanoSemana(dias, faixas, seed);
    const semana = normalizarParaSegunda(semanaInput);

    const versao = await this.prisma.$transaction(async (tx) => {
      const programacao = await tx.programacaoSemanal.upsert({
        where: { clienteId_semana: { clienteId, semana } },
        create: { clienteId, semana },
        update: {},
      });

      const ultima = await tx.programacaoVersao.findFirst({
        where: { programacaoId: programacao.id },
        orderBy: { numero: 'desc' },
        select: { numero: true },
      });

      return tx.programacaoVersao.create({
        data: {
          programacaoId: programacao.id,
          numero: (ultima?.numero ?? 0) + 1,
          status: 'gerada',
          dias: {
            create: plano.dias.map((d) => ({
              diaSemana: d.diaSemana,
              janelas: {
                create: d.janelas.map((j) => ({
                  nome: j.nome,
                  inicioMin: j.inicioMin,
                  fimMin: j.fimMin,
                  slots: {
                    create: j.musicaIds.map((mid, idx) => ({ musicaId: mid, ordem: idx })),
                  },
                })),
              },
            })),
          },
        },
        include: INCLUDE_VERSAO,
      });
    });

    await this.atividade.registrar({
      evento: EventoAtividade.ProgramacaoGerada,
      clienteId,
      payload: { semana: semana.toISOString().slice(0, 10), versao: versao.numero },
    });
    this.logger.log({ clienteId, versao: versao.numero }, 'Programação semanal gerada');
    return versao;
  }

  /** Programação da semana com todas as versões e a versão ativa (RF018). */
  async obterSemana(clienteId: string, semanaInput: string) {
    const semana = normalizarParaSegunda(semanaInput);
    const programacao = await this.prisma.programacaoSemanal.findUnique({
      where: { clienteId_semana: { clienteId, semana } },
      include: {
        versoes: { orderBy: { numero: 'desc' }, select: { id: true, numero: true, status: true, geradaEm: true } },
        versaoAtiva: { include: INCLUDE_VERSAO },
      },
    });
    if (!programacao) {
      throw new NotFoundException('Programação não encontrada para esta semana.');
    }
    return programacao;
  }

  async obterVersao(versaoId: string) {
    const versao = await this.prisma.programacaoVersao.findUnique({
      where: { id: versaoId },
      include: INCLUDE_VERSAO,
    });
    if (!versao) {
      throw new NotFoundException('Versão de programação não encontrada.');
    }
    return versao;
  }

  /** Regenera uma janela específica (RF019) preservando a não-repetição no dia. */
  async regenerarJanela(janelaId: string, seed?: number) {
    const janela = await this.prisma.janelaHoraria.findUnique({
      where: { id: janelaId },
      include: { dia: { include: { versao: true, janelas: { include: { slots: true } } } } },
    });
    if (!janela) {
      throw new NotFoundException('Janela não encontrada.');
    }
    this.exigirVersaoEditavel(janela.dia.versao.status);

    // Faixas usadas nas OUTRAS janelas do mesmo dia (RN006).
    const usadasNoDia = new Set<string>();
    for (const outra of janela.dia.janelas) {
      if (outra.id === janelaId) {
        continue;
      }
      outra.slots.forEach((s) => usadasNoDia.add(s.musicaId));
    }

    const faixas = await this.faixasConfirmadas();
    const def: JanelaDef = { nome: janela.nome, inicioMin: janela.inicioMin, fimMin: janela.fimMin };
    const musicaIds = gerarJanelaAvulsa(def, faixas, usadasNoDia, seed);

    await this.substituirSlots(janelaId, musicaIds);
    return this.obterVersao(janela.dia.versaoId);
  }

  /** Edição manual dos slots de uma janela antes de publicar (RF020/CA006). */
  async definirSlotsJanela(janelaId: string, musicaIds: string[]) {
    const janela = await this.prisma.janelaHoraria.findUnique({
      where: { id: janelaId },
      include: { dia: { include: { versao: true } } },
    });
    if (!janela) {
      throw new NotFoundException('Janela não encontrada.');
    }
    this.exigirVersaoEditavel(janela.dia.versao.status);
    const confirmadas = await this.prisma.musica.count({
      where: { id: { in: musicaIds }, status: 'confirmed' },
    });
    if (confirmadas !== new Set(musicaIds).size) {
      throw new BadRequestException('Todas as faixas devem estar confirmadas (RN003).');
    }
    await this.substituirSlots(janelaId, musicaIds);
    return this.obterVersao(janela.dia.versaoId);
  }

  /** Publica uma versão como a vigente da semana (RF022/RN014). Mantém histórico. */
  async publicar(versaoId: string, usuarioId?: string) {
    const versao = await this.prisma.programacaoVersao.findUnique({
      where: { id: versaoId },
      include: { programacao: true },
    });
    if (!versao) {
      throw new NotFoundException('Versão de programação não encontrada.');
    }

    await this.prisma.$transaction([
      this.prisma.programacaoVersao.update({
        where: { id: versaoId },
        data: { status: 'publicada', publicadaEm: new Date() },
      }),
      this.prisma.programacaoSemanal.update({
        where: { id: versao.programacaoId },
        data: { versaoAtivaId: versaoId },
      }),
    ]);

    await this.atividade.registrar({
      evento: EventoAtividade.ProgramacaoPublicada,
      clienteId: versao.programacao.clienteId,
      usuarioId,
      payload: { versaoId, versao: versao.numero },
    });
    return this.obterVersao(versaoId);
  }

  /** Versões publicadas/arquivadas são imutáveis (RN014/RAT03). Edite em rascunho/gerada. */
  private exigirVersaoEditavel(status: string) {
    if (status !== 'gerada' && status !== 'rascunho') {
      throw new BadRequestException(
        'Versão publicada/arquivada é imutável (RN014). Gere uma nova versão para alterar.',
      );
    }
  }

  private async substituirSlots(janelaId: string, musicaIds: string[]) {
    await this.prisma.$transaction(async (tx) => {
      await tx.slotMusica.deleteMany({ where: { janelaId } });
      if (musicaIds.length) {
        await tx.slotMusica.createMany({
          data: musicaIds.map((mid, idx) => ({ janelaId, musicaId: mid, ordem: idx })),
        });
      }
    });
  }

  private async faixasConfirmadas(): Promise<FaixaGeracao[]> {
    const musicas = await this.prisma.musica.findMany({
      where: { status: 'confirmed' },
      select: { id: true, durationSec: true, camelot: true, bpm: true, energy: true },
    });
    return musicas;
  }

  private derivarDias(horarios: { diaSemana: number; abreMin: number; fechaMin: number }[]): DiaParaGerar[] {
    const porDia = new Map<number, JanelaDef[]>();
    for (const h of horarios) {
      const janelas = derivarJanelas(h);
      if (janelas.length) {
        porDia.set(h.diaSemana, [...(porDia.get(h.diaSemana) ?? []), ...janelas]);
      }
    }
    return [...porDia.entries()].sort(([a], [b]) => a - b).map(([diaSemana, janelas]) => ({ diaSemana, janelas }));
  }
}
