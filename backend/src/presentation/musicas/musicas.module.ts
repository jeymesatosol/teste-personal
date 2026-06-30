import { Module } from '@nestjs/common';
import { CatalogoService } from '../../application/catalogo/catalogo.service';
import { CuradoriaService } from '../../application/curadoria/curadoria.service';
import { TagsService } from '../../application/tags/tags.service';
import { MusicasController } from './musicas.controller';
import { TagsController } from './tags.controller';

@Module({
  controllers: [MusicasController, TagsController],
  providers: [CatalogoService, CuradoriaService, TagsService],
  exports: [CatalogoService, CuradoriaService, TagsService],
})
export class MusicasModule {}
