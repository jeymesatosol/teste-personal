import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE, assetUrl } from '../../../core/api';
import { TrackPage, UploadResult } from './track.model';

/** Integração com o pipeline de áudio do backend (uploads + catálogo). */
@Injectable({ providedIn: 'root' })
export class TracksService {
  private readonly http = inject(HttpClient);

  /** Envia o áudio e inicia o pipeline assíncrono (RF005/RF006). */
  upload(file: File, meta: { titulo?: string; artista?: string }): Observable<UploadResult> {
    const form = new FormData();
    form.append('arquivo', file);
    if (meta.titulo?.trim()) {
      form.append('titulo', meta.titulo.trim());
    }
    if (meta.artista?.trim()) {
      form.append('artista', meta.artista.trim());
    }
    return this.http.post<UploadResult>(`${API_BASE}/uploads`, form);
  }

  /** Catálogo paginado, mais recentes primeiro (RF011). */
  list(params: { page?: number; limit?: number } = {}): Observable<TrackPage> {
    const query = new URLSearchParams();
    query.set('page', String(params.page ?? 1));
    query.set('limit', String(params.limit ?? 20));
    return this.http.get<TrackPage>(`${API_BASE}/musicas?${query.toString()}`);
  }

  /** Reenfileira uma faixa que falhou (RF007). */
  reprocess(id: string): Observable<unknown> {
    return this.http.post(`${API_BASE}/uploads/${id}/reprocessar`, {});
  }

  /** URL da faixa de stream gerada pelo pipeline (.m4a, AAC). */
  streamUrl(id: string): string {
    return assetUrl(`musicas/stream/${id}.m4a`);
  }
}
