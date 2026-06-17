import { Global, Module } from '@nestjs/common';
import { AtividadeService } from './atividade.service';

@Global()
@Module({
  providers: [AtividadeService],
  exports: [AtividadeService],
})
export class AtividadeModule {}
