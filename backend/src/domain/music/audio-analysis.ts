/** Resultado da análise técnica de uma faixa de áudio. */
export interface AudioAnalysis {
  /** Nome do arquivo enviado. */
  fileName: string;
  /** Duração da faixa em segundos. */
  durationSec: number;
  /** Andamento em batidas por minuto. */
  bpm: number;
  /** Nota tônica detectada (ex.: "A", "C#"). */
  key: string;
  /** Escala detectada ("major" ou "minor"). */
  scale: string;
  /** Rótulo amigável do tom (ex.: "A menor"). */
  keyLabel: string;
  /** Confiança da detecção de tom (0–1). */
  keyStrength: number;
  /** Código da roda de Camelot (ex.: "8A"). */
  camelot: string;
  /** Energia estimada por RMS, normalizada de 0 a 100. */
  energy: number;
  /** Loudness integrado em LUFS. */
  lufs: number;
}
