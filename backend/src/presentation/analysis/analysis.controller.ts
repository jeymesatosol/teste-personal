import { BadRequestException, Controller, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { AudioAnalysis } from '../../domain/music/audio-analysis';
import { AudioAnalyzerService } from '../../infrastructure/audio/audio-analyzer.service';

const MAX_FILE_BYTES = 25 * 1024 * 1024;

@Controller('api/analysis')
export class AnalysisController {
  constructor(private readonly analyzer: AudioAnalyzerService) {}

  /** Recebe um MP3 e devolve BPM, tom, Camelot, energia e LUFS. */
  @Post()
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_FILE_BYTES } }))
  async analyze(@UploadedFile() file?: Express.Multer.File): Promise<AudioAnalysis> {
    if (!file) {
      throw new BadRequestException('Envie um arquivo MP3 no campo "file".');
    }
    const isMp3 = file.mimetype === 'audio/mpeg' || file.mimetype === 'audio/mp3' || /\.mp3$/i.test(file.originalname);
    if (!isMp3) {
      throw new BadRequestException('Apenas arquivos MP3 são aceitos.');
    }
    return this.analyzer.analyze(file.buffer, file.originalname);
  }
}
