import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { RegistrarUploadUseCase } from '../../application/uploads/registrar-upload.use-case';
import { ReprocessarMusicaUseCase } from '../../application/uploads/reprocessar-musica.use-case';
import { AudioModule } from '../../infrastructure/audio/audio.module';
import { FILA_AUDIO } from '../../infrastructure/queue/queue.constants';
import { AudioProcessor } from '../../workers/audio.processor';
import { UploadsController } from './uploads.controller';

@Module({
  imports: [BullModule.registerQueue({ name: FILA_AUDIO }), AudioModule],
  controllers: [UploadsController],
  providers: [RegistrarUploadUseCase, ReprocessarMusicaUseCase, AudioProcessor],
  exports: [BullModule],
})
export class UploadsModule {}
