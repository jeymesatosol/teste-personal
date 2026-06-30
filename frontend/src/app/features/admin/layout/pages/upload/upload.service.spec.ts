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

  it('consulta os status em lote usando o contrato da API', () => {
    const ids = ['7fd28e13-2165-493c-a477-9d635a5f846f', 'dc838a6b-643e-4fd9-ac87-ea1f742715c2'];

    service.obterStatus(ids).subscribe((status) => {
      expect(status).toEqual([
        { id: ids[0], status: 'processing' },
        { id: ids[1], status: 'processed' },
      ]);
    });

    const request = http.expectOne(
      (req) => req.url === '/api/musicas/status' && req.params.get('ids') === ids.join(','),
    );
    expect(request.request.method).toBe('GET');
    request.flush([
      { id: ids[0], status: 'processing' },
      { id: ids[1], status: 'processed' },
    ]);
  });
});
