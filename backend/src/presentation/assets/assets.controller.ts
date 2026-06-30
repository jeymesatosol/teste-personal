import { Controller, ForbiddenException, Get, Header, Inject, Param, StreamableFile } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Readable } from 'node:stream';
import { extname } from 'node:path';
import { STORAGE_PORT, type StoragePort } from '../../application/ports/storage.port';
import { Public } from '../auth/public.decorator';

// Apenas derivados de streaming e logos podem ser servidos publicamente; o
// áudio-fonte (musicas/originais/*) nunca é exposto sem auth (DAT §7.1).
const PREFIXOS_PUBLICOS = ['musicas/stream/', 'clientes/'];

const CONTENT_TYPES: Record<string, string> = {
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.aac': 'audio/aac',
  '.wav': 'audio/wav',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

/**
 * Mediação de download de ativos do storage local (DAT §7.1). Em produção com
 * S3, o consumo é por URL assinada e esta rota não é o caminho principal.
 */
@ApiTags('assets')
@Controller('api/assets')
export class AssetsController {
  constructor(@Inject(STORAGE_PORT) private readonly storage: StoragePort) {}

  @Public()
  @Get(':chave')
  @Header('Cache-Control', 'private, max-age=3600')
  async baixar(@Param('chave') chave: string): Promise<StreamableFile> {
    const decodificada = decodeURIComponent(chave);
    if (!PREFIXOS_PUBLICOS.some((p) => decodificada.startsWith(p))) {
      throw new ForbiddenException('Ativo não disponível publicamente.');
    }
    const buffer = await this.storage.baixar(decodificada);
    const tipo = CONTENT_TYPES[extname(decodificada).toLowerCase()] ?? 'application/octet-stream';
    return new StreamableFile(Readable.from(buffer), { type: tipo });
  }
}
