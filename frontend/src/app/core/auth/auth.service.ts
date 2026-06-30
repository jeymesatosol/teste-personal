import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

import { CredenciaisLogin, ResultadoLogin, UsuarioAutenticado } from './auth.model';

export const ACCESS_TOKEN_KEY = 'ps_access_token';
export const AUTH_USER_KEY = 'ps_auth_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly tokenState = signal<string | null>(this.lerToken());
  private readonly usuarioState = signal<UsuarioAutenticado | null>(this.lerUsuario());

  readonly usuario = this.usuarioState.asReadonly();
  readonly autenticado = computed(() => this.tokenState() !== null);

  login(credenciais: CredenciaisLogin): Observable<ResultadoLogin> {
    return this.http.post<ResultadoLogin>('/api/auth/login', credenciais).pipe(
      tap((resultado) => {
        localStorage.setItem(ACCESS_TOKEN_KEY, resultado.accessToken);
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(resultado.usuario));
        this.tokenState.set(resultado.accessToken);
        this.usuarioState.set(resultado.usuario);
      }),
    );
  }

  obterToken(): string | null {
    return this.tokenState();
  }

  logout(redirecionar = true): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_KEY);
    }
    this.tokenState.set(null);
    this.usuarioState.set(null);

    if (redirecionar) {
      void this.router.navigate(['/login']);
    }
  }

  private lerToken(): string | null {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(ACCESS_TOKEN_KEY);
  }

  private lerUsuario(): UsuarioAutenticado | null {
    if (typeof localStorage === 'undefined') {
      return null;
    }

    const salvo = localStorage.getItem(AUTH_USER_KEY);
    if (!salvo) {
      return null;
    }

    try {
      return JSON.parse(salvo) as UsuarioAutenticado;
    } catch {
      localStorage.removeItem(AUTH_USER_KEY);
      return null;
    }
  }
}
