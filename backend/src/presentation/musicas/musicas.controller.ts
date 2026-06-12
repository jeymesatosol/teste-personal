import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CatalogoService } from '../../application/catalogo/catalogo.service';
import { CuradoriaService } from '../../application/curadoria/curadoria.service';
import { UsuarioAtual } from '../auth/current-user.decorator';
import type { UsuarioAutenticado } from '../auth/jwt-payload';
import { ConfirmarMusicaDto } from './dto/confirmar-musica.dto';
import { EditarMusicaDto } from './dto/editar-musica.dto';
import { ListarMusicasDto } from './dto/listar-musicas.dto';
import { AplicarTagsLoteDto, ConfirmarLoteDto } from './dto/lote.dto';

@ApiTags('musicas')
@ApiBearerAuth()
@Controller('api/musicas')
export class MusicasController {
  constructor(
    private readonly catalogo: CatalogoService,
    private readonly curadoria: CuradoriaService,
  ) {}

  /** Catálogo pesquisável (RF011/RF012). */
  @Get()
  listar(@Query() filtro: ListarMusicasDto) {
    return this.catalogo.listar(filtro);
  }

  /** Confirmação em massa (RF036) — antes da rota :id para não colidir. */
  @Post('confirmar-lote')
  confirmarLote(@Body() dto: ConfirmarLoteDto, @UsuarioAtual() usuario: UsuarioAutenticado) {
    return this.curadoria.confirmarEmLote(
      dto.musicaIds,
      { tomEmocional: dto.tomEmocional, tags: dto.tags },
      usuario.id,
    );
  }

  /** Edição de tags em lote (RF010). */
  @Post('tags-lote')
  aplicarTagsLote(@Body() dto: AplicarTagsLoteDto) {
    return this.curadoria.aplicarTagsEmLote(dto.musicaIds, dto.tags, dto.modo ?? 'adicionar');
  }

  @Get(':id')
  obter(@Param('id', ParseUUIDPipe) id: string) {
    return this.catalogo.obter(id);
  }

  /** Onde a faixa é usada (RF013). */
  @Get(':id/usos')
  usos(@Param('id', ParseUUIDPipe) id: string) {
    return this.catalogo.usos(id);
  }

  /** Confirma a curadoria (RN003/RN005). */
  @Post(':id/confirmar')
  confirmar(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ConfirmarMusicaDto,
    @UsuarioAtual() usuario: UsuarioAutenticado,
  ) {
    return this.curadoria.confirmar(id, { tomEmocional: dto.tomEmocional, tags: dto.tags }, usuario.id);
  }

  @Patch(':id')
  editar(@Param('id', ParseUUIDPipe) id: string, @Body() dto: EditarMusicaDto) {
    return this.curadoria.editar(id, dto);
  }

  @Patch(':id/arquivar')
  arquivar(@Param('id', ParseUUIDPipe) id: string) {
    return this.curadoria.arquivar(id);
  }
}
