import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import type { UsuarioAutenticado } from './jwt-payload';

/** Injeta o usuário autenticado anexado pelo Passport (req.user). */
export const UsuarioAtual = createParamDecorator((_data: unknown, ctx: ExecutionContext): UsuarioAutenticado => {
  const req = ctx.switchToHttp().getRequest<Request & { user: UsuarioAutenticado }>();
  return req.user;
});
