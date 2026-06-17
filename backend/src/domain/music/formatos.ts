/** Formatos de áudio suportados no upload (RF005/RN013). */
export const FORMATOS_SUPORTADOS = ['mp3', 'wav', 'flac', 'aac', 'm4a', 'ogg'] as const;

export type FormatoAudio = (typeof FORMATOS_SUPORTADOS)[number];

const MIME_PARA_FORMATO: Record<string, FormatoAudio> = {
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/flac': 'flac',
  'audio/x-flac': 'flac',
  'audio/aac': 'aac',
  'audio/mp4': 'm4a',
  'audio/x-m4a': 'm4a',
  'audio/ogg': 'ogg',
};

/** Resolve o formato a partir do nome do arquivo ou do mimetype; null se não suportado. */
export function resolverFormato(nomeArquivo: string, mimetype?: string): FormatoAudio | null {
  const ext = nomeArquivo.split('.').pop()?.toLowerCase() ?? '';
  if ((FORMATOS_SUPORTADOS as readonly string[]).includes(ext)) {
    return ext as FormatoAudio;
  }
  return mimetype ? (MIME_PARA_FORMATO[mimetype] ?? null) : null;
}
