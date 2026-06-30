import { Module } from '@nestjs/common';
import { AudioAnalyzerService } from './audio-analyzer.service';
import { AudioTranscoderService } from './audio-transcoder.service';

/** Serviços de mídia (FFmpeg + essentia.js) reusados pela análise e pelo worker. */
@Module({
  providers: [AudioAnalyzerService, AudioTranscoderService],
  exports: [AudioAnalyzerService, AudioTranscoderService],
})
export class AudioModule {}
