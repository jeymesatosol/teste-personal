import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { SalvarObjeto, StoragePort } from '../../application/ports/storage.port';

/**
 * Storage em object storage compatível com S3 (DAT §3.2). Ativos sensíveis
 * são entregues via URL assinada de curta validade (DAT §7.1).
 */
@Injectable()
export class S3StorageService implements StoragePort {
  private readonly logger = new Logger(S3StorageService.name);
  private readonly client: S3Client;
  private readonly bucket: string;

  constructor(config: ConfigService) {
    this.bucket = config.getOrThrow<string>('S3_BUCKET');
    const endpoint = config.get<string>('S3_ENDPOINT');
    this.client = new S3Client({
      region: config.getOrThrow<string>('S3_REGION'),
      endpoint: endpoint || undefined,
      forcePathStyle: config.get<string>('S3_FORCE_PATH_STYLE', 'true') === 'true',
      credentials: {
        accessKeyId: config.getOrThrow<string>('S3_ACCESS_KEY_ID'),
        secretAccessKey: config.getOrThrow<string>('S3_SECRET_ACCESS_KEY'),
      },
    });
  }

  async salvar({ chave, conteudo, contentType }: SalvarObjeto): Promise<void> {
    await this.client.send(
      new PutObjectCommand({ Bucket: this.bucket, Key: chave, Body: conteudo, ContentType: contentType }),
    );
    this.logger.debug(`Objeto salvo no S3: ${chave}`);
  }

  async baixar(chave: string): Promise<Buffer> {
    const out = await this.client.send(new GetObjectCommand({ Bucket: this.bucket, Key: chave }));
    const bytes = await out.Body?.transformToByteArray();
    if (!bytes) {
      throw new Error(`Objeto vazio ou inexistente no S3: ${chave}`);
    }
    return Buffer.from(bytes);
  }

  async remover(chave: string): Promise<void> {
    await this.client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: chave }));
  }

  urlAssinada(chave: string, expiraEmSeg = 3600): Promise<string> {
    return getSignedUrl(this.client, new GetObjectCommand({ Bucket: this.bucket, Key: chave }), {
      expiresIn: expiraEmSeg,
    });
  }
}
