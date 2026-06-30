import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { API_BASE } from '../api';
import { SessionService } from './auth.session';

/**
 * Anexa o Bearer mockado às chamadas da API. Como a autenticação está mockada,
 * o token é sempre injetado — o backend (AUTH_MOCK) o aceita sem validar.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const isApi = req.url.startsWith(API_BASE) || req.url.includes('/api/');
  if (!isApi) {
    return next(req);
  }
  const session = inject(SessionService);
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${session.token()}` } }));
};
