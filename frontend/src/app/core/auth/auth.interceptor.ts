import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { AuthService } from './auth.service';

/**
 * Anexa o Bearer token a requisicoes `/api/*` quando houver token salvo.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const isApiCall = req.url.startsWith('/api/') || req.url.startsWith('http://localhost:3000/api/');

  if (!isApiCall) {
    return next(req);
  }

  const token = auth.obterToken();
  const request = token
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      })
    : req;

  return next(request).pipe(
    catchError((error: unknown) => {
      if (
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        !req.url.endsWith('/api/auth/login')
      ) {
        auth.logout(false);
        void router.navigate(['/login']);
      }

      return throwError(() => error);
    }),
  );
};
