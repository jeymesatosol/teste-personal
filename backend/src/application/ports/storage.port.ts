/** Token de injeção para o adaptador de object storage. */
export const STORAGE_PORT = Symbol('STORAGE_PORT');

export interface SalvarObjeto {
  chave: string;
  conteudo: Buffer;
  contentType: string;
}

/**
 * Porta de armazenamento de binários (DAT §4.4/§7.1). Áudios e logos vivem
 * aqui; o banco guarda só a chave. Implementações: disco local (dev) e S3.
 */
export interface StoragePort {
  salvar(objeto: SalvarObjeto): Promise<void>;
  baixar(chave: string): Promise<Buffer>;
  remover(chave: string): Promise<void>;
  /** URL para consumo do ativo: assinada (S3) ou mediada pelo backend (local). */
  urlAssinada(chave: string, expiraEmSeg?: number): Promise<string>;
}
