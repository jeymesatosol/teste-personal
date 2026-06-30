import { Controller, Get, ParseIntPipe, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AtividadeService } from '../../application/atividade/atividade.service';
import { DashboardService } from '../../application/dashboard/dashboard.service';
import { PlayerService } from '../../application/player/player.service';

@ApiTags('dashboard')
@ApiBearerAuth()
@Controller('api/dashboard')
export class DashboardController {
  constructor(
    private readonly dashboard: DashboardService,
    private readonly atividade: AtividadeService,
    private readonly player: PlayerService,
  ) {}

  /** Indicadores resumidos (RF024). */
  @Get('resumo')
  resumo() {
    return this.dashboard.resumo();
  }

  /** O que está tocando agora, por cliente (RF026). */
  @Get('tocando-agora')
  tocandoAgora() {
    return this.player.tocandoAgora();
  }

  /** Log de atividade (RF025) — eventos em ordem temporal. */
  @Get('atividades')
  atividades(
    @Query('tipoEvento') tipoEvento?: string,
    @Query('clienteId') clienteId?: string,
    @Query('limite', new ParseIntPipe({ optional: true })) limite?: number,
  ) {
    return this.atividade.listar({ tipoEvento, clienteId, limite });
  }
}
