// Ordenação harmônica de faixas ("mixagem tipo DJ"). Sequencia as músicas
// minimizando saltos harmônicos (roda de Camelot) e variações bruscas de BPM e
// energia, produzindo uma transição mais suave dentro de cada janela/playlist.
// Função pura — sem dependência de framework (camada de domínio).

export interface FaixaOrdenavel {
  id: string;
  camelot?: string | null; // ex.: "8A"
  bpm?: number | null;
  energy?: number | null; // 0–100
}

interface Camelot {
  numero: number; // 1..12
  letra: 'A' | 'B';
}

function parseCamelot(code?: string | null): Camelot | null {
  if (!code) {
    return null;
  }
  const m = /^(\d{1,2})([AB])$/.exec(code.trim().toUpperCase());
  if (!m) {
    return null;
  }
  const numero = Number(m[1]);
  if (numero < 1 || numero > 12) {
    return null;
  }
  return { numero, letra: m[2] as 'A' | 'B' };
}

/** Distância circular entre dois números da roda (1..12). */
function distanciaCircular(a: number, b: number): number {
  const d = Math.abs(a - b);
  return Math.min(d, 12 - d);
}

/**
 * Distância harmônica entre dois códigos Camelot (0 = mesmo tom; 1 = movimento
 * compatível — vizinho ou relativo maior/menor). Sem Camelot conhecido, retorna
 * um custo neutro para não penalizar nem favorecer a faixa.
 */
export function distanciaHarmonica(a?: string | null, b?: string | null): number {
  const ca = parseCamelot(a);
  const cb = parseCamelot(b);
  if (!ca || !cb) {
    return 3; // neutro
  }
  const dnum = distanciaCircular(ca.numero, cb.numero);
  const dletra = ca.letra === cb.letra ? 0 : 1;
  if (dnum === 0) {
    return dletra; // mesmo número: 0 (igual) ou 1 (relativo maior/menor)
  }
  return dnum + dletra;
}

const PESO_HARMONIA = 1;
const PESO_BPM = 0.04; // ~25 BPM de diferença ≈ 1 ponto de harmonia
const PESO_ENERGIA = 0.03; // ~33 pontos de energia ≈ 1 ponto de harmonia

function custoTransicao(a: FaixaOrdenavel, b: FaixaOrdenavel): number {
  let custo = PESO_HARMONIA * distanciaHarmonica(a.camelot, b.camelot);
  if (typeof a.bpm === 'number' && typeof b.bpm === 'number') {
    custo += PESO_BPM * Math.abs(a.bpm - b.bpm);
  }
  if (typeof a.energy === 'number' && typeof b.energy === 'number') {
    custo += PESO_ENERGIA * Math.abs(a.energy - b.energy);
  }
  return custo;
}

/**
 * Ordena as faixas por compatibilidade harmônica via vizinho-mais-próximo
 * guloso. Começa pela faixa de menor energia (constrói o clima de forma
 * progressiva) e a cada passo escolhe a próxima de menor custo de transição.
 * Determinístico para a mesma entrada (desempate por id).
 */
export function ordenarHarmonicamente<T extends FaixaOrdenavel>(faixas: readonly T[]): T[] {
  if (faixas.length <= 2) {
    return [...faixas];
  }

  const restantes = [...faixas];
  restantes.sort((a, b) => (a.energy ?? 0) - (b.energy ?? 0) || a.id.localeCompare(b.id));

  const ordenadas: T[] = [restantes.shift() as T];

  while (restantes.length > 0) {
    const atual = ordenadas[ordenadas.length - 1];
    let melhorIdx = 0;
    let melhorCusto = Number.POSITIVE_INFINITY;
    for (let i = 0; i < restantes.length; i++) {
      const custo = custoTransicao(atual, restantes[i]);
      if (custo < melhorCusto || (custo === melhorCusto && restantes[i].id < restantes[melhorIdx].id)) {
        melhorCusto = custo;
        melhorIdx = i;
      }
    }
    ordenadas.push(restantes.splice(melhorIdx, 1)[0]);
  }

  return ordenadas;
}
