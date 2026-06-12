// Métricas agregadas de um conjunto de faixas (RF021): duração total e
// distribuição de energia. Função pura de domínio.

export interface FaixaMetrica {
  durationSec?: number | null;
  energy?: number | null; // 0–100
  bpm?: number | null;
}

export interface Metricas {
  totalFaixas: number;
  duracaoTotalSec: number;
  duracaoFormatada: string; // "HH:MM:SS"
  energiaMedia: number | null;
  energia: { baixa: number; media: number; alta: number }; // contagem por faixa de energia
  bpmMin: number | null;
  bpmMax: number | null;
}

function formatarDuracao(totalSeg: number): string {
  const s = Math.round(totalSeg);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const seg = s % 60;
  return [h, m, seg].map((n) => String(n).padStart(2, '0')).join(':');
}

export function calcularMetricas(faixas: readonly FaixaMetrica[]): Metricas {
  const duracaoTotalSec = faixas.reduce((acc, f) => acc + (f.durationSec ?? 0), 0);
  const energias = faixas.map((f) => f.energy).filter((e): e is number => typeof e === 'number');
  const bpms = faixas.map((f) => f.bpm).filter((b): b is number => typeof b === 'number');

  const energia = { baixa: 0, media: 0, alta: 0 };
  for (const e of energias) {
    if (e < 33) {
      energia.baixa++;
    } else if (e < 66) {
      energia.media++;
    } else {
      energia.alta++;
    }
  }

  return {
    totalFaixas: faixas.length,
    duracaoTotalSec,
    duracaoFormatada: formatarDuracao(duracaoTotalSec),
    energiaMedia: energias.length ? Math.round(energias.reduce((a, b) => a + b, 0) / energias.length) : null,
    energia,
    bpmMin: bpms.length ? Math.min(...bpms) : null,
    bpmMax: bpms.length ? Math.max(...bpms) : null,
  };
}
