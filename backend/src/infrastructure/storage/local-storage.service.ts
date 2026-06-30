import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import type { SalvarObjeto, StoragePort } from '../../application/ports/storage.port';

/**
 * Storage em disco local para desenvolvimento (DAT §9.1). O download de
 * ativos é mediado pelo backend (rota `/api/assets/:chave`), nunca por path
 * direto do filesystem (DAT §7.1).
 */
@Injectable()
export class LocalStorageService implements StoragePort {
  private readonly logger = new Logger(LocalStorageService.name);
  private readonly raiz: string;
  private readonly baseUrl: string;

  constructor(config: ConfigService) {
    const dir = config.get<string>('STORAGE_LOCAL_DIR', './storage');
    this.raiz = isAbsolute(dir) ? dir : resolve(process.cwd(), dir);
    this.baseUrl = config.get<string>('PUBLIC_BASE_URL', 'http://localhost:3000');
  }

  async salvar({ chave, conteudo }: SalvarObjeto): Promise<void> {
    const destino = this.caminho(chave);
    await mkdir(dirname(destino), { recursive: true });
    await writeFile(destino, conteudo);
    this.logger.debug(`Objeto salvo em disco: ${chave}`);
  }

  async baixar(chave: string): Promise<Buffer> {
    try {
      return await readFile(this.caminho(chave));
    } catch {
      throw new NotFoundException(`Objeto não encontrado no storage: ${chave}`);
    }
  }

  async remover(chave: string): Promise<void> {
    await rm(this.caminho(chave), { force: true });
  }

  urlAssinada(chave: string): Promise<string> {
    // No driver local não há assinatura: o backend media o download.
    return Promise.resolve(`${this.baseUrl}/api/assets/${encodeURIComponent(chave)}`);
  }

  /** Resolve a chave para um caminho seguro dentro da raiz (anti path traversal). */
  private caminho(chave: string): string {
    const alvo = resolve(this.raiz, chave);
    if (alvo !== this.raiz && !alvo.startsWith(this.raiz + '/') && !alvo.startsWith(join(this.raiz, '/'))) {
      throw new NotFoundException('Chave de storage inválida.');
    }
    return alvo;
  }
}
