import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('atualiza a sessão após o login e limpa no logout', () => {
    expect(service.autenticado()).toBe(false);

    service.login({ email: 'admin@personalsound.app', senha: 'admin123' }).subscribe();
    http.expectOne('/api/auth/login').flush({
      accessToken: 'jwt-de-teste',
      usuario: {
        id: '7fd28e13-2165-493c-a477-9d635a5f846f',
        email: 'admin@personalsound.app',
        papel: 'admin',
        nome: 'Administrador',
      },
    });

    expect(service.autenticado()).toBe(true);
    expect(service.obterToken()).toBe('jwt-de-teste');

    service.logout(false);

    expect(service.autenticado()).toBe(false);
    expect(service.usuario()).toBeNull();
  });
});
