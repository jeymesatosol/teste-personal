import { Injectable, signal } from '@angular/core';

/** Usuário autenticado (espelha UsuarioAutenticado do backend). */
export interface SessionUser {
  id: string;
  email: string;
  papel: 'admin' | 'operador';
  nome: string;
}

/**
 * Sessão mockada para desenvolvimento. O backend, com AUTH_MOCK ligado, aceita
 * qualquer token e injeta um admin — então o front opera sempre autenticado,
 * sem tela de login. Trocar por login real quando a autenticação entrar.
 */
export const MOCK_TOKEN = 'mock-dev-token';

const MOCK_USER: SessionUser = {
  id: 'mock-admin',
  email: 'dev@personalsound.local',
  papel: 'admin',
  nome: 'Admin (dev)',
};

@Injectable({ providedIn: 'root' })
export class SessionService {
  /** Usuário atual — sempre presente enquanto a auth está mockada. */
  readonly user = signal<SessionUser>(MOCK_USER);

  token(): string {
    return MOCK_TOKEN;
  }
}
