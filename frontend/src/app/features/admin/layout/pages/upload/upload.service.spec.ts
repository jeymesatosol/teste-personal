import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { UploadService } from './upload.service';

describe('UploadService', () => {
  let service: UploadService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [UploadService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(UploadService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('consulta o status individual de cada música', () => {
    const ids = ['7fd28e13-2165-493c-a477-9d635a5f846f', 'dc838a6b-643e-4fd9-ac87-ea1f742715c2'];

    service.obterStatus(ids).subscribe((status) => {
      expect(status).toEqual([
        { id: ids[0], status: 'processing' },
        { id: ids[1], status: 'processed' },
      ]);
    });

    const primeiraRequisicao = http.expectOne(`/api/musicas/${ids[0]}`);

    expect(primeiraRequisicao.request.method).toBe('GET');
    primeiraRequisicao.flush({
      id: ids[0],
      status: 'processing',
    });

    const segundaRequisicao = http.expectOne(`/api/musicas/${ids[1]}`);

    expect(segundaRequisicao.request.method).toBe('GET');
    segundaRequisicao.flush({
      id: ids[1],
      status: 'processed',
    });
  });

  it('não faz requisições quando a lista de IDs está vazia', () => {
    service.obterStatus([]).subscribe((status) => {
      expect(status).toEqual([]);
    });

    http.expectNone((request) => request.url.startsWith('/api/musicas/'));
  });
});
