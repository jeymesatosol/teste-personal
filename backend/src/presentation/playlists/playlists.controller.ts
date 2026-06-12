import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PlaylistsService } from '../../application/playlists/playlists.service';
import { UsuarioAtual } from '../auth/current-user.decorator';
import type { UsuarioAutenticado } from '../auth/jwt-payload';
import { AtualizarPlaylistDto, CriarPlaylistDto, DefinirItensDto } from './dto/playlist.dto';

@ApiTags('playlists')
@ApiBearerAuth()
@Controller('api/playlists')
export class PlaylistsController {
  constructor(private readonly playlists: PlaylistsService) {}

  @Post()
  criar(@Body() dto: CriarPlaylistDto) {
    return this.playlists.criar(dto.clienteId, dto.nome, dto.tipo ?? 'regular', dto.observacoes);
  }

  @Get()
  listar(@Query('clienteId', ParseUUIDPipe) clienteId: string) {
    return this.playlists.listar(clienteId);
  }

  @Get(':id')
  obter(@Param('id', ParseUUIDPipe) id: string) {
    return this.playlists.obter(id);
  }

  @Patch(':id')
  atualizar(@Param('id', ParseUUIDPipe) id: string, @Body() dto: AtualizarPlaylistDto) {
    return this.playlists.atualizar(id, dto);
  }

  /** Define as faixas (RF020); opcionalmente aplica mixagem harmônica. */
  @Put(':id/itens')
  definirItens(@Param('id', ParseUUIDPipe) id: string, @Body() dto: DefinirItensDto) {
    return this.playlists.definirItens(id, dto.musicaIds, dto.ordenarHarmonico ?? false);
  }

  @Post(':id/ordenar-harmonico')
  ordenar(@Param('id', ParseUUIDPipe) id: string) {
    return this.playlists.ordenarHarmonicamente(id);
  }

  @Get(':id/metricas')
  metricas(@Param('id', ParseUUIDPipe) id: string) {
    return this.playlists.metricas(id);
  }

  @Post(':id/publicar')
  publicar(@Param('id', ParseUUIDPipe) id: string, @UsuarioAtual() usuario: UsuarioAutenticado) {
    return this.playlists.publicar(id, usuario.id);
  }

  @Post(':id/arquivar')
  arquivar(@Param('id', ParseUUIDPipe) id: string) {
    return this.playlists.arquivar(id);
  }
}
