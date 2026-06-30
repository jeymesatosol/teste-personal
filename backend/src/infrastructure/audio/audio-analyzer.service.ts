import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Essentia, EssentiaWASM } from 'essentia.js';
import type { AudioAnalysis } from '../../domain/music/audio-analysis';
import { keyLabel, toCamelot } from '../../domain/music/camelot';

const SAMPLE_RATE = 44100;

interface ProcessResult {
  stdout: Buffer;
  stderr: string;
}

interface SignalFeatures {
  bpm: number;
  key: string;
  scale: string;
  keyStrength: number;
}

/**
 * Extrai métricas técnicas de uma faixa de áudio. Usa o ffmpeg para
 * decodificar o MP3 em PCM e medir o LUFS, e o essentia.js (WASM) para
 * estimar BPM e tom musical. A energia é derivada do RMS do sinal.
 */
@Injectable()
export class AudioAnalyzerService {
  private readonly logger = new Logger(AudioAnalyzerService.name);
  private readonly essentia = new Essentia(EssentiaWASM);

  async analyze(buffer: Buffer, fileName: string): Promise<AudioAnalysis> {
    const dir = await mkdtemp(join(tmpdir(), 'ps-analysis-'));
    // O ffmpeg/ffprobe detectam o formato pelo conteúdo, não pela extensão —
    // o pipeline aceita mp3/wav/flac/aac/m4a/ogg (ver domain/music/formatos).
    const input = join(dir, 'input');
    try {
      await writeFile(input, buffer);

      const [durationSec, lufs, pcm] = await Promise.all([
        this.probeDuration(input),
        this.measureLufs(input),
        this.decodePcm(input),
      ]);

      const { bpm, key, scale, keyStrength } = this.analyzeSignal(pcm);

      const result: AudioAnalysis = {
        fileName,
        durationSec: round(durationSec, 1),
        bpm: round(bpm, 1),
        key,
        scale,
        keyLabel: keyLabel(key, scale),
        keyStrength: round(keyStrength, 3),
        camelot: toCamelot(key, scale),
        energy: round(this.computeEnergy(pcm), 0),
        lufs: round(lufs, 1),
      };

      this.logger.log(
        `Análise concluída para "${fileName}": ${result.bpm} BPM, ` +
          `${result.keyLabel} (${result.camelot}), ${result.lufs} LUFS`,
      );
      return result;
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  }

  /** BPM e tom via essentia.js. */
  private analyzeSignal(pcm: Float32Array): SignalFeatures {
    const signal = this.essentia.arrayToVector(pcm);
    try {
      const { bpm } = this.essentia.PercivalBpmEstimator(signal);
      const { key, scale, strength } = this.essentia.KeyExtractor(signal);
      return { bpm, key, scale, keyStrength: strength };
    } finally {
      signal.delete();
    }
  }

  /** Energia perceptual aproximada (0–100) derivada do RMS do sinal. */
  private computeEnergy(pcm: Float32Array): number {
    if (pcm.length === 0) {
      return 0;
    }
    let sumSquares = 0;
    for (const sample of pcm) {
      sumSquares += sample * sample;
    }
    const rms = Math.sqrt(sumSquares / pcm.length);
    const dbfs = 20 * Math.log10(rms > 0 ? rms : 1e-9);
    // Mapeia uma faixa prática de RMS (-30 dBFS a 0 dBFS) para 0–100.
    return clamp(((dbfs + 30) / 30) * 100, 0, 100);
  }

  /** Duração da faixa em segundos via ffprobe. */
  private async probeDuration(file: string): Promise<number> {
    const { stdout } = await this.run('ffprobe', [
      '-v',
      'error',
      '-show_entries',
      'format=duration',
      '-of',
      'default=nw=1:nk=1',
      file,
    ]);
    const seconds = Number.parseFloat(stdout.toString().trim());
    return Number.isFinite(seconds) ? seconds : 0;
  }

  /** Loudness integrado (LUFS) via filtro loudnorm do ffmpeg. */
  private async measureLufs(file: string): Promise<number> {
    const { stderr } = await this.run('ffmpeg', [
      '-hide_banner',
      '-nostats',
      '-i',
      file,
      '-af',
      'loudnorm=print_format=json',
      '-f',
      'null',
      '-',
    ]);
    const match = stderr.match(/\{[^{}]*"input_i"[^{}]*\}/);
    if (!match) {
      throw new InternalServerErrorException('Não foi possível medir o LUFS do arquivo.');
    }
    const parsed = JSON.parse(match[0]) as { input_i?: string };
    const lufs = Number.parseFloat(parsed.input_i ?? '');
    if (!Number.isFinite(lufs)) {
      throw new InternalServerErrorException('Valor de LUFS inválido retornado pelo ffmpeg.');
    }
    return lufs;
  }

  /** Decodifica o MP3 em PCM mono float32 a 44,1 kHz via ffmpeg. */
  private async decodePcm(file: string): Promise<Float32Array> {
    const { stdout } = await this.run('ffmpeg', [
      '-hide_banner',
      '-nostats',
      '-i',
      file,
      '-ac',
      '1',
      '-ar',
      String(SAMPLE_RATE),
      '-f',
      'f32le',
      '-',
    ]);
    const aligned = stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + stdout.byteLength);
    return new Float32Array(aligned);
  }

  /** Executa um processo externo e coleta stdout (binário) e stderr (texto). */
  private run(command: string, args: string[]): Promise<ProcessResult> {
    return new Promise<ProcessResult>((resolve, reject) => {
      const proc = spawn(command, args, { stdio: ['ignore', 'pipe', 'pipe'] });
      const stdoutChunks: Buffer[] = [];
      let stderr = '';

      proc.stdout?.on('data', (chunk: Buffer) => stdoutChunks.push(chunk));
      proc.stderr?.on('data', (chunk: Buffer) => {
        stderr += chunk.toString();
      });
      proc.on('error', (error) => {
        reject(
          new InternalServerErrorException(
            `Falha ao executar "${command}". Confirme que o ffmpeg está ` + `instalado. (${error.message})`,
          ),
        );
      });
      proc.on('close', (code) => {
        if (code === 0) {
          resolve({ stdout: Buffer.concat(stdoutChunks), stderr });
        } else {
          reject(
            new InternalServerErrorException(`"${command}" terminou com código ${String(code)}: ` + stderr.slice(-300)),
          );
        }
      });
    });
  }
}

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
