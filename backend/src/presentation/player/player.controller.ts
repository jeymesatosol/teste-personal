import { Controller, Get, Param, ParseUUIDPipe, Post, Sse } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { defer, from, interval, map, switchMap, type Observable } from 'rxjs';
import { PlayerService } from '../../application/player/player.service';
import { Public } from '../auth/public.decorator';

const SSE_INTERVALO_MS = 3000;

/**
 * Player do cliente final (RF027–RF031). Público por design — desacoplado das
 * permissões administrativas (DAT §7.2). Controles mínimos compatíveis com
 * rádio programada (RN009/RN015).
 */
@ApiTags('player')
@Public()
@Controller('api/player')
export class PlayerController {
  constructor(private readonly player: PlayerService) {}

  @Post(':clienteId/iniciar')
  iniciar(@Param('clienteId', ParseUUIDPipe) clienteId: string) {
    return this.player.iniciar(clienteId);
  }

  @Get(':clienteId/agora')
  agora(@Param('clienteId', ParseUUIDPipe) clienteId: string) {
    return this.player.agora(clienteId);
  }

  /** Stream de "tocando agora" via SSE (DAT §6.4). */
  @Sse(':clienteId/stream')
  stream(@Param('clienteId', ParseUUIDPipe) clienteId: string): Observable<{ data: unknown }> {
    return interval(SSE_INTERVALO_MS).pipe(
      switchMap(() => defer(() => from(this.player.agora(clienteId)))),
      map((estado) => ({ data: estado })),
    );
  }

  @Post(':clienteId/proximo')
  proximo(@Param('clienteId', ParseUUIDPipe) clienteId: string) {
    return this.player.proximo(clienteId);
  }

  @Post(':clienteId/pausar')
  pausar(@Param('clienteId', ParseUUIDPipe) clienteId: string) {
    return this.player.controlar(clienteId, 'pausar');
  }

  @Post(':clienteId/retomar')
  retomar(@Param('clienteId', ParseUUIDPipe) clienteId: string) {
    return this.player.controlar(clienteId, 'retomar');
  }

  @Post(':clienteId/mutar')
  mutar(@Param('clienteId', ParseUUIDPipe) clienteId: string) {
    return this.player.controlar(clienteId, 'mutar');
  }

  @Post(':clienteId/desmutar')
  desmutar(@Param('clienteId', ParseUUIDPipe) clienteId: string) {
    return this.player.controlar(clienteId, 'desmutar');
  }

  /** Aciona playlist extra (RF023/RN010). */
  @Post(':clienteId/extra/:playlistId')
  extra(@Param('clienteId', ParseUUIDPipe) clienteId: string, @Param('playlistId', ParseUUIDPipe) playlistId: string) {
    return this.player.iniciarExtra(clienteId, playlistId);
  }

  @Post(':clienteId/extra-encerrar')
  encerrarExtra(@Param('clienteId', ParseUUIDPipe) clienteId: string) {
    return this.player.encerrarExtra(clienteId);
  }
}
