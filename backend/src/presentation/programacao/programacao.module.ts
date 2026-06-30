import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ProgramacaoService } from '../../application/programacao/programacao.service';
import { FILA_PROGRAMACAO } from '../../infrastructure/queue/queue.constants';
import { ProgramacaoProcessor } from '../../workers/programacao.processor';
import { ProgramacaoScheduler } from '../../workers/programacao.scheduler';
import { ProgramacaoController } from './programacao.controller';

@Module({
  imports: [BullModule.registerQueue({ name: FILA_PROGRAMACAO })],
  controllers: [ProgramacaoController],
  providers: [ProgramacaoService, ProgramacaoProcessor, ProgramacaoScheduler],
  exports: [ProgramacaoService],
})
export class ProgramacaoModule {}
