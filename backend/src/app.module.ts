import { Module } from '@nestjs/common';
import { HealthModule } from './presentation/health/health.module';
import { AnalysisModule } from './presentation/analysis/analysis.module';

@Module({
  imports: [HealthModule, AnalysisModule],
})
export class AppModule {}
