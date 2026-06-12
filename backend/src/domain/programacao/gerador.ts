// Gerador da programação semanal (RF016/RF017). Regra central: a MESMA música
// não se repete no MESMO dia para o mesmo cliente (RN006/CA005). Repetição em
// dias diferentes é permitida (RN007). Dentro de cada janela as faixas são
// sequenciadas por compatibilidade harmônica (mixagem). Função pura de domínio.

import { ordenarHarmonicamente } from '../music/harmonic-ordering';
import type { JanelaDef } from './janelas';

export interface FaixaGeracao {
  id: string;
  durationSec?: number | null;
  camelot?: string | null;
  bpm?: number | null;
  energy?: number | null;
}

export interface DiaParaGerar {
  diaSemana: number;
  janelas: JanelaDef[];
}

export interface JanelaGerada extends JanelaDef {
  musicaIds: string[];
}

export interface DiaGerado {
  diaSemana: number;
  janelas: JanelaGerada[];
}

export interface PlanoSemana {
  dias: DiaGerado[];
}

const DURACAO_PADRAO_SEG = 210; // 3min30 quando a faixa não tem duração conhecida

/** PRNG determinístico (mulberry32) — randomização reprodutível para testes. */
function criarRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function embaralhar<T>(itens: readonly T[], rng: () => number): T[] {
  const arr = [...itens];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function duracaoSeg(f: FaixaGeracao): number {
  return f.durationSec && f.durationSec > 0 ? f.durationSec : DURACAO_PADRAO_SEG;
}

/**
 * Seleciona faixas para preencher a duração-alvo da janela, sem reutilizar
 * faixas já usadas no dia (RN006). Para a partir de `pool` já embaralhado.
 */
function preencherJanela(janela: JanelaDef, pool: readonly FaixaGeracao[], usadasNoDia: Set<string>): FaixaGeracao[] {
  const alvoSeg = Math.max(janela.fimMin - janela.inicioMin, 0) * 60;
  const escolhidas: FaixaGeracao[] = [];
  let acumulado = 0;
  for (const faixa of pool) {
    if (usadasNoDia.has(faixa.id)) {
      continue;
    }
    escolhidas.push(faixa);
    usadasNoDia.add(faixa.id);
    acumulado += duracaoSeg(faixa);
    if (acumulado >= alvoSeg) {
      break;
    }
  }
  return escolhidas;
}

/**
 * Regenera uma única janela (RF019), excluindo faixas já usadas em outras
 * janelas do mesmo dia para preservar a não-repetição no dia (RN006).
 */
export function gerarJanelaAvulsa(
  janela: JanelaDef,
  faixas: readonly FaixaGeracao[],
  usadasNoDia: ReadonlySet<string>,
  seed = Date.now(),
): string[] {
  const rng = criarRng(seed);
  const pool = embaralhar(faixas, rng);
  const escolhidas = preencherJanela(janela, pool, new Set(usadasNoDia));
  return ordenarHarmonicamente(escolhidas).map((f) => f.id);
}

/**
 * Gera o plano da semana. A randomização (RN008) é controlada por `seed` para
 * reprodutibilidade; em produção use um seed por execução (ex.: timestamp).
 */
export function gerarPlanoSemana(
  dias: readonly DiaParaGerar[],
  faixas: readonly FaixaGeracao[],
  seed = Date.now(),
): PlanoSemana {
  const rng = criarRng(seed);

  const diasGerados: DiaGerado[] = dias.map((dia) => {
    const usadasNoDia = new Set<string>();
    // Embaralha o catálogo por dia (variação entre dias — RN007/RN008).
    const poolDoDia = embaralhar(faixas, rng);

    const janelas: JanelaGerada[] = dia.janelas.map((janela) => {
      const escolhidas = preencherJanela(janela, poolDoDia, usadasNoDia);
      const ordenadas = ordenarHarmonicamente(escolhidas);
      return { ...janela, musicaIds: ordenadas.map((f) => f.id) };
    });

    return { diaSemana: dia.diaSemana, janelas };
  });

  return { dias: diasGerados };
}
