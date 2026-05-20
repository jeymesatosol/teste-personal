import { Module } from '@nestjs/common';
import { AudioAnalyzerService } from '../../infrastructure/audio/audio-analyzer.service';
import { AnalysisController } from './analysis.controller';

@Module({
  controllers: [AnalysisController],
  providers: [AudioAnalyzerService],
})
export class AnalysisModule {}
