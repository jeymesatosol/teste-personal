/** Ciclo de vida da faixa (espelha StatusMusica do backend, DAT §6.2). */
export type TrackStatus =
  | 'uploaded'
  | 'queued'
  | 'processing'
  | 'failed'
  | 'processed'
  | 'confirmed'
  | 'archived';

/** Faixa do catálogo (espelha o retorno de GET /api/musicas). */
export interface Track {
  id: string;
  titulo: string;
  artista: string | null;
  status: TrackStatus;
  tomEmocional: string | null;
  durationSec: number | null;
  bpm: number | null;
  keyLabel: string | null;
  camelot: string | null;
  energy: number | null;
  lufs: number | null;
  erroMensagem: string | null;
  tags: string[];
  criadoEm: string;
}

/** Página de faixas (GET /api/musicas). */
export interface TrackPage {
  total: number;
  page: number;
  limit: number;
  itens: Track[];
}

/** Retorno do registro de upload (POST /api/uploads). */
export interface UploadResult {
  id: string;
  status: TrackStatus;
  titulo: string;
}

/** Status que ainda estão em movimento na fila (justificam polling). */
export const STATUS_EM_ANDAMENTO: readonly TrackStatus[] = ['uploaded', 'queued', 'processing'];
