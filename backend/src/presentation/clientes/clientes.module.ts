import { Module } from '@nestjs/common';
import { ClientesService } from '../../application/clientes/clientes.service';
import { ClientesController } from './clientes.controller';

@Module({
  controllers: [ClientesController],
  providers: [ClientesService],
  exports: [ClientesService],
})
export class ClientesModule {}
