import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ProgramacaoService } from '../../application/programacao/programacao.service';
import { UsuarioAtual } from '../auth/current-user.decorator';
import type { UsuarioAutenticado } from '../auth/jwt-payload';
import { DefinirSlotsDto, GerarSemanaDto, RegenerarJanelaDto } from './dto/programacao.dto';

@ApiTags('programacao')
@ApiBearerAuth()
@Controller('api')
export class ProgramacaoController {
  constructor(private readonly programacao: ProgramacaoService) {}

  /** Gera (nova versão) a programação semanal do cliente (RF016/CA004). */
  @Post('clientes/:clienteId/programacao/gerar')
  gerar(@Param('clienteId', ParseUUIDPipe) clienteId: string, @Body() dto: GerarSemanaDto) {
    return this.programacao.gerarSemana(clienteId, dto.semana, dto.seed);
  }

  /** Programação da semana (versões + versão ativa). */
  @Get('clientes/:clienteId/programacao')
  obterSemana(@Param('clienteId', ParseUUIDPipe) clienteId: string, @Query('semana') semana: string) {
    return this.programacao.obterSemana(clienteId, semana);
  }

  @Get('programacao/versoes/:versaoId')
  obterVersao(@Param('versaoId', ParseUUIDPipe) versaoId: string) {
    return this.programacao.obterVersao(versaoId);
  }

  /** Regenera uma janela específica preservando a não-repetição no dia (RF019). */
  @Post('programacao/janelas/:janelaId/regenerar')
  regenerar(@Param('janelaId', ParseUUIDPipe) janelaId: string, @Body() dto: RegenerarJanelaDto) {
    return this.programacao.regenerarJanela(janelaId, dto.seed);
  }

  /** Edição manual dos slots de uma janela (RF020/CA006). */
  @Put('programacao/janelas/:janelaId/slots')
  definirSlots(@Param('janelaId', ParseUUIDPipe) janelaId: string, @Body() dto: DefinirSlotsDto) {
    return this.programacao.definirSlotsJanela(janelaId, dto.musicaIds);
  }

  /** Publica a versão como vigente da semana (RF022). */
  @Post('programacao/versoes/:versaoId/publicar')
  publicar(@Param('versaoId', ParseUUIDPipe) versaoId: string, @UsuarioAtual() usuario: UsuarioAutenticado) {
    return this.programacao.publicar(versaoId, usuario.id);
  }
}
