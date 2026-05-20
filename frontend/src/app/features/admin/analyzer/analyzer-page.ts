import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AudioAnalysis } from './analysis.model';
import { AnalysisService } from './analysis.service';

type Status = 'idle' | 'loading' | 'done' | 'error';

/** Página de upload de MP3 e exibição das métricas técnicas da faixa. */
@Component({
  selector: 'app-analyzer-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './analyzer-page.html',
})
export class AnalyzerPage {
  private readonly analysisService = inject(AnalysisService);

  protected readonly file = signal<File | null>(null);
  protected readonly status = signal<Status>('idle');
  protected readonly result = signal<AudioAnalysis | null>(null);
  protected readonly errorMessage = signal('');
  protected readonly dragOver = signal(false);

  protected onFileInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const picked = input.files?.[0];
    if (picked) {
      this.selectFile(picked);
    }
    input.value = '';
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragOver.set(false);
    const picked = event.dataTransfer?.files?.[0];
    if (picked) {
      this.selectFile(picked);
    }
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragOver.set(true);
  }

  protected onDragLeave(): void {
    this.dragOver.set(false);
  }

  protected analyze(): void {
    const current = this.file();
    if (!current || this.status() === 'loading') {
      return;
    }
    this.status.set('loading');
    this.errorMessage.set('');
    this.analysisService.analyze(current).subscribe({
      next: (analysis) => {
        this.result.set(analysis);
        this.status.set('done');
      },
      error: (error: unknown) => {
        this.errorMessage.set(this.describeError(error));
        this.status.set('error');
      },
    });
  }

  protected clear(): void {
    this.file.set(null);
    this.result.set(null);
    this.status.set('idle');
    this.errorMessage.set('');
  }

  protected percent(value: number): number {
    return Math.round(value * 100);
  }

  protected formatDuration(seconds: number): string {
    const total = Math.round(seconds);
    const minutes = Math.floor(total / 60);
    const rest = total % 60;
    return `${minutes}:${rest.toString().padStart(2, '0')}`;
  }

  protected formatSize(bytes: number): string {
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  }

  private selectFile(picked: File): void {
    const isMp3 = /\.mp3$/i.test(picked.name) || picked.type === 'audio/mpeg';
    if (!isMp3) {
      this.file.set(null);
      this.errorMessage.set('Selecione um arquivo no formato MP3.');
      this.status.set('error');
      return;
    }
    this.file.set(picked);
    this.result.set(null);
    this.status.set('idle');
    this.errorMessage.set('');
  }

  private describeError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const body = error.error as { message?: string } | null;
      if (body && typeof body.message === 'string') {
        return body.message;
      }
    }
    return 'Não foi possível analisar a faixa. Tente novamente.';
  }
}
