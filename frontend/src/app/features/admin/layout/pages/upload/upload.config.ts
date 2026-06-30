/**
 * Configuração do pipeline de upload (front-end).
 *
 * Mantida isolada para facilitar ajustes futuros sem tocar na lógica do
 * componente.
 */

/** Formatos MIME aceitos pelo backend (RF — Upload de áudio). */
export const FORMATOS_OK: readonly string[] = [
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/wave',
  'audio/flac',
  'audio/x-flac',
  'audio/mp4',
  'audio/m4a',
  'audio/x-m4a',
  'audio/aac',
  'audio/ogg',
];

/** Extensões aceitas (fallback quando `file.type` vem vazio, comum em alguns SOs). */
export const EXTESOES_OK: readonly string[] = ['.mp3', '.wav', '.flac', '.m4a', '.aac', '.ogg'];

/** Limite de tamanho por arquivo (igual ao backend: 100 MB). */
export const MAX_BYTES = 100 * 1024 * 1024;

/** Quantidade máxima de uploads simultâneos (decisão em aberto — default 3). */
export const CONCORRENCIA = 3;

/** Intervalo de polling de status em milissegundos. */
export const POLLING_MS = 3000;

/** Endpoint base das APIs. */
export const API_UPLOADS = '/api/uploads';
export const API_MUSICAS = '/api/musicas';
export const API_MUSICAS_STATUS = `${API_MUSICAS}/status`;
