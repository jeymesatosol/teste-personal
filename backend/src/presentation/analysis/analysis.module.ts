import { Module } from '@nestjs/common';
import { AudioModule } from '../../infrastructure/audio/audio.module';
import { AnalysisController } from './analysis.controller';

@Module({
  imports: [AudioModule],
  controllers: [AnalysisController],
})
export class AnalysisModule {}
