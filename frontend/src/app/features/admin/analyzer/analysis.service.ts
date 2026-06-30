import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE } from '../../../core/api';
import { AudioAnalysis } from './analysis.model';

/** Envia o MP3 ao backend e devolve as métricas extraídas. */
@Injectable({ providedIn: 'root' })
export class AnalysisService {
  private readonly http = inject(HttpClient);

  analyze(file: File): Observable<AudioAnalysis> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<AudioAnalysis>(`${API_BASE}/analysis`, form);
  }
}
