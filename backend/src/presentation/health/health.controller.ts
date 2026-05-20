import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';

/**
 * Endpoint de liveness/readiness consumido por orquestrador e HEALTHCHECK do
 * container. Controller simples e sem dependencias (sem banco, fila ou Redis):
 * responde apenas que o processo da API esta no ar.
 */
@Controller('health')
export class HealthController {
  @Get()
  @HttpCode(HttpStatus.OK)
  check(): { status: 'ok' } {
    return { status: 'ok' };
  }
}
