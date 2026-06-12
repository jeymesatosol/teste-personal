import type { PapelUsuario } from '../../infrastructure/prisma/generated/enums';

/** Conteúdo do JWT de acesso (DAT §7). */
export interface JwtPayload {
  sub: string; // id do usuário
  email: string;
  papel: PapelUsuario;
}

/** Usuário autenticado anexado à request pelo Passport. */
export interface UsuarioAutenticado {
  id: string;
  email: string;
  papel: PapelUsuario;
}
