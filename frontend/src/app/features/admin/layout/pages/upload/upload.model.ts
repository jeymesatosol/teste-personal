/**
 * Modelo de estados e itens do pipeline de upload.
 *
 * Máquina de estados por arquivo (front-end):
 *   pending → uploading(%) → queued → processing → processed | confirmed | failed
 *
 * - `uploading` é atualizado por eventos do HttpClient (0–100%).
 * - `queued`/`processing` são atualizados via polling em `GET /api/musicas/status`.
 * - `failed` expõe o botão Reprocessar (`POST /api/uploads/:id/reprocessar`)
 *   que retorna o item para `queued`.
 */

export type StatusMusicaApi =
  | 'uploaded'
  | 'queued'
  | 'processing'
  | 'failed'
  | 'processed'
  | 'confirmed'
  | 'archived';

export type Estado = 'pending' | 'uploading' | StatusMusicaApi;

export interface ItemUpload {
  /** Identificador client-side estável (uuid curto). */
  uid: string;
  /** Referência ao File original (também usada como track no @for). */
  file: File;
  nome: string;
  /** Tamanho formatado para exibição (ex.: "8.4 MB"). */
  tamanho: string;
  /** Progresso de envio 0–100 (apenas válido em `uploading`). */
  pct: number;
  estado: Estado;
  /** ID retornado pelo backend após o upload ser aceito. */
  musicaId?: string;
  /** Mensagem de erro amigável (apenas em `failed`). */
  erro?: string;
  /** Metadados opcionais enviados ao backend. */
  titulo?: string;
  artista?: string;
}

/** Eventos emitidos por UploadService.enviar(). */
export type UploadEvent =
  | { tipo: 'progresso'; pct: number }
  | { tipo: 'concluido'; id: string; status: StatusMusicaApi };

/** Resposta de `GET /api/musicas/status?ids=...`. */
export interface MusicaStatus {
  id: string;
  status: StatusMusicaApi;
  erroMensagem?: string | null;
}

/** Resposta imediata de `POST /api/uploads`. */
export interface UploadResponse {
  id: string;
  status: StatusMusicaApi;
  titulo?: string;
}
