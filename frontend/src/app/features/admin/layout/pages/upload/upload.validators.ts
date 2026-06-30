import { EXTESOES_OK, FORMATOS_OK, MAX_BYTES } from './upload.config';

/**
 * Valida o arquivo no cliente antes do envio.
 */
export function validarArquivo(file: File): string | null {
  if (file.size === 0) {
    return 'Arquivo vazio';
  }

  if (file.size > MAX_BYTES) {
    return 'Arquivo acima de 100 MB';
  }

  const nome = file.name.toLowerCase();
  const extensaoValida = EXTESOES_OK.some((ext) => nome.endsWith(ext));
  if (extensaoValida) {
    return null;
  }

  return file.type && FORMATOS_OK.includes(file.type) ? null : 'Formato não suportado';
}

export function formatarBytes(bytes: number): string {
  if (bytes === 0) {
    return '0 B';
  }

  const base = 1024;
  const unidades = ['B', 'KB', 'MB', 'GB'];
  const indice = Math.min(Math.floor(Math.log(bytes) / Math.log(base)), unidades.length - 1);
  const valor = bytes / Math.pow(base, indice);

  return `${valor.toFixed(indice === 0 ? 0 : 1)} ${unidades[indice]}`;
}
