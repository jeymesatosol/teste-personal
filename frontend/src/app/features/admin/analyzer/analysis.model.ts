/** Resultado da análise técnica de uma faixa, espelha o contrato do backend. */
export interface AudioAnalysis {
  fileName: string;
  durationSec: number;
  bpm: number;
  key: string;
  scale: string;
  keyLabel: string;
  keyStrength: number;
  camelot: string;
  energy: number;
  lufs: number;
}
