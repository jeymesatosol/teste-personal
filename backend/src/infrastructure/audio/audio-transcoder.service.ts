import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export interface DerivadoStream {
  buffer: Buffer;
  contentType: string;
  ext: string;
}

const BITRATE = '160k';

/**
 * Transcodifica o áudio original para um formato único de streaming (AAC/m4a)
 * consumido pelo player web (mixagem — parte de entrega). NÃO normaliza
 * loudness: o LUFS extraído é exposto e o ganho é ajustado dinamicamente no
 * front conforme a playlist (decisão de produto).
 */
@Injectable()
export class AudioTranscoderService {
  private readonly logger = new Logger(AudioTranscoderService.name);

  async transcodificarParaStream(original: Buffer): Promise<DerivadoStream> {
    const dir = await mkdtemp(join(tmpdir(), 'ps-transcode-'));
    const input = join(dir, 'input');
    const output = join(dir, 'output.m4a');
    try {
      await writeFile(input, original);
      await this.run('ffmpeg', [
        '-hide_banner',
        '-nostats',
        '-y',
        '-i',
        input,
        '-vn', // descarta capa/vídeo embarcado
        '-c:a',
        'aac',
        '-b:a',
        BITRATE,
        '-movflags',
        '+faststart', // metadados no início p/ streaming progressivo
        '-f',
        'mp4',
        output,
      ]);
      const buffer = await readFile(output);
      this.logger.debug(`Derivado de streaming gerado (${buffer.length} bytes).`);
      return { buffer, contentType: 'audio/mp4', ext: '.m4a' };
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  }

  private run(command: string, args: string[]): Promise<void> {
    return new Promise((resolve, reject) => {
      const proc = spawn(command, args, { stdio: ['ignore', 'ignore', 'pipe'] });
      let stderr = '';
      proc.stderr?.on('data', (c: Buffer) => {
        stderr += c.toString();
      });
      proc.on('error', (error) =>
        reject(
          new InternalServerErrorException(
            `Falha ao executar "${command}". Confirme que o ffmpeg está instalado. (${error.message})`,
          ),
        ),
      );
      proc.on('close', (code) =>
        code === 0
          ? resolve()
          : reject(
              new InternalServerErrorException(
                `"${command}" terminou com código ${String(code)}: ${stderr.slice(-300)}`,
              ),
            ),
      );
    });
  }
}
