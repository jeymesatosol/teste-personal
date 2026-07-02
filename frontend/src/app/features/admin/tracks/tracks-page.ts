import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { STATUS_EM_ANDAMENTO, Track, TrackStatus } from './track.model';
import { TracksService } from './tracks.service';

type UploadState = 'idle' | 'uploading' | 'error';

const POLL_INTERVAL_MS = 3000;

const STATUS_LABEL: Record<TrackStatus, string> = {
  uploaded: 'Recebida',
  queued: 'Na fila',
  processing: 'Processando',
  failed: 'Falhou',
  processed: 'Processada',
  confirmed: 'Confirmada',
  archived: 'Arquivada',
};

/** Geração de faixas de áudio: upload → pipeline assíncrono → catálogo + player. */
@Component({
  selector: 'app-tracks-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, RouterLink],
  templateUrl: './tracks-page.html',
})
export class TracksPage implements OnInit {
  private readonly tracksService = inject(TracksService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly file = signal<File | null>(null);
  protected readonly titulo = signal('');
  protected readonly artista = signal('');
  protected readonly uploadState = signal<UploadState>('idle');
  protected readonly errorMessage = signal('');
  protected readonly dragOver = signal(false);

  protected readonly tracks = signal<Track[]>([]);
  protected readonly listError = signal('');

  /** Há faixas ainda em processamento? (controla o polling) */
  private readonly emAndamento = computed(() =>
    this.tracks().some((t) => STATUS_EM_ANDAMENTO.includes(t.status)),
  );

  private pollTimer?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    this.refresh();
    this.destroyRef.onDestroy(() => this.stopPolling());
  }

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

  protected upload(): void {
    const current = this.file();
    if (!current || this.uploadState() === 'uploading') {
      return;
    }
    this.uploadState.set('uploading');
    this.errorMessage.set('');
    this.tracksService
      .upload(current, { titulo: this.titulo(), artista: this.artista() })
      .subscribe({
        next: () => {
          this.clearForm();
          this.uploadState.set('idle');
          this.refresh();
        },
        error: (error: unknown) => {
          this.errorMessage.set(this.describeError(error, 'Não foi possível enviar a faixa.'));
          this.uploadState.set('error');
        },
      });
  }

  protected reprocess(track: Track): void {
    this.tracksService.reprocess(track.id).subscribe({
      next: () => this.refresh(),
      error: (error: unknown) =>
        this.listError.set(this.describeError(error, 'Falha ao reprocessar.')),
    });
  }

  protected clearForm(): void {
    this.file.set(null);
    this.titulo.set('');
    this.artista.set('');
    this.errorMessage.set('');
    if (this.uploadState() === 'error') {
      this.uploadState.set('idle');
    }
  }

  protected streamUrl(id: string): string {
    return this.tracksService.streamUrl(id);
  }

  protected isPlayable(status: TrackStatus): boolean {
    return status === 'processed' || status === 'confirmed';
  }

  protected statusLabel(status: TrackStatus): string {
    return STATUS_LABEL[status];
  }

  protected statusClass(status: TrackStatus): string {
    switch (status) {
      case 'failed':
        return 'border-danger text-danger';
      case 'processed':
      case 'confirmed':
        return 'border-accent text-accent';
      default:
        return 'border-border text-fg-muted';
    }
  }

  protected formatDuration(seconds: number | null): string {
    if (seconds == null) {
      return '—';
    }
    const total = Math.round(seconds);
    const minutes = Math.floor(total / 60);
    const rest = total % 60;
    return `${minutes}:${rest.toString().padStart(2, '0')}`;
  }

  protected formatSize(bytes: number): string {
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  }

  private refresh(): void {
    this.tracksService.list({ limit: 50 }).subscribe({
      next: (page) => {
        this.tracks.set(page.itens);
        this.listError.set('');
        this.syncPolling();
      },
      error: (error: unknown) => {
        this.listError.set(this.describeError(error, 'Não foi possível carregar as faixas.'));
      },
    });
  }

  /** Liga o polling enquanto houver processamento; desliga quando tudo concluir. */
  private syncPolling(): void {
    if (this.emAndamento() && !this.pollTimer) {
      this.pollTimer = setInterval(() => this.refresh(), POLL_INTERVAL_MS);
    } else if (!this.emAndamento()) {
      this.stopPolling();
    }
  }

  private stopPolling(): void {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = undefined;
    }
  }

  private selectFile(picked: File): void {
    this.file.set(picked);
    if (!this.titulo().trim()) {
      this.titulo.set(picked.name.replace(/\.[^.]+$/, ''));
    }
    this.errorMessage.set('');
    if (this.uploadState() === 'error') {
      this.uploadState.set('idle');
    }
  }

  private describeError(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      const body = error.error as { message?: string | string[] } | null;
      if (body?.message) {
        return Array.isArray(body.message) ? body.message.join(' ') : body.message;
      }
    }
    return fallback;
  }
}
