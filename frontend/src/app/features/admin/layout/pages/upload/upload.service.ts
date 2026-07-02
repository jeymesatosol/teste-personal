import { HttpClient, HttpEventType } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, filter, map, forkJoin, of } from 'rxjs';

import { API_MUSICAS, API_UPLOADS } from './upload.config';
import { MusicaStatus, StatusMusicaApi, UploadEvent, UploadResponse } from './upload.model';

/**
 * Servico de comunicacao com o backend de uploads.
 *
 * Endpoints usados:
 * - `POST /api/uploads` (multipart/form-data) - aceita `arquivo` (+ `titulo`/`artista`).
 * - `POST /api/uploads/:id/reprocessar` - reenfileira uma faixa que falhou.
 */
@Injectable({ providedIn: 'root' })
export class UploadService {
  private readonly http = inject(HttpClient);

  enviar(file: File, meta?: { titulo?: string; artista?: string }): Observable<UploadEvent> {
    const form = new FormData();
    form.append('arquivo', file);

    if (meta?.titulo) {
      form.append('titulo', meta.titulo);
    }

    if (meta?.artista) {
      form.append('artista', meta.artista);
    }

    return this.http
      .post<UploadResponse>(API_UPLOADS, form, {
        reportProgress: true,
        observe: 'events',
      })
      .pipe(
        filter((event) => {
          return (
            event.type === HttpEventType.UploadProgress || event.type === HttpEventType.Response
          );
        }),
        map((event): UploadEvent => {
          if (event.type === HttpEventType.UploadProgress) {
            const total = event.total ?? 0;
            const pct = total > 0 ? Math.round((100 * event.loaded) / total) : 0;
            return { tipo: 'progresso', pct };
          }

          const body = event.body;

          if (!body?.id) {
            throw new Error('Resposta invalida do backend: ID ausente.');
          }

          return { tipo: 'concluido', id: body.id, status: body.status };
        }),
      );
  }

  obterStatus(ids: string[]): Observable<MusicaStatus[]> {
    if (ids.length === 0) {
      return of([]);
    }

    const consultas = ids.map((id) => this.http.get<MusicaStatus>(`${API_MUSICAS}/${id}`));

    return forkJoin(consultas);
  }

  reprocessar(id: string): Observable<{ id: string; status: StatusMusicaApi }> {
    return this.http.post<{ id: string; status: StatusMusicaApi }>(
      `${API_UPLOADS}/${id}/reprocessar`,
      {},
    );
  }
}
