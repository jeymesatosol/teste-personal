import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  computed,
  inject,
  signal,
} from '@angular/core';
import { EMPTY, Subscription, catchError, exhaustMap, timer } from 'rxjs';

import { LucideAngularModule, ChevronUp, ChevronDown } from 'lucide-angular';

import { UploadService } from './upload.service';
import { ItemUpload, MusicaStatus, Estado } from './upload.model';
import { CONCORRENCIA, POLLING_MS } from './upload.config';
import { formatarBytes, validarArquivo } from './upload.validators';

type EstadoItem = Estado;

@Component({
  selector: 'app-upload-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './upload.html',
  styleUrl: './upload.css',
})
export class UploadPage implements OnDestroy {
  readonly ChevronUp = ChevronUp;
  readonly ChevronDown = ChevronDown;

    lots = signal([
    {
      id: 1,
      name: 'Lote Mercadão — tarde',
      expanded: true,
      progress: 60,
    },
    {
      id: 2,
      name: 'Lote Manhã Bakery',
      expanded: false,
      progress: 100,
    },
    {
      id: 3,
      name: 'Lote Solúvel',
      expanded: false,
      progress: 100,
    },
  ]);

  toggleLot(id: number) {
    this.lots.update((lots) =>
      lots.map((lot) =>
        lot.id === id ? { ...lot, expanded: !lot.expanded } : lot,
      ),
    );
  }

  private readonly upload = inject(UploadService);

  /** Fila completa de itens (pending → processed/confirmed/failed). */
  readonly itens = signal<ItemUpload[]>([]);

  /** Quando true, a fila não inicia novos uploads (itens em andamento continuam). */
  readonly pausado = signal(false);

  /** Estado de drag-over da dropzone. */
  readonly arrastando = signal(false);

  /** Erro de rede ao consultar o pipeline; não altera o estado real da faixa. */
  readonly falhaSincronizacao = signal<string | null>(null);

  /** Mapa de subscriptions de upload em andamento (para cancelar ao remover se necessário). */
  private readonly subs = new Map<string, Subscription>();

  /** Subscription do polling de status. */
  private polling?: Subscription;

  // ---------------------------------------------------------------------------
  // Seleção de arquivos (input + drag&drop)
  // ---------------------------------------------------------------------------

  onSelecao(input: HTMLInputElement) {
    if (input.files && input.files.length > 0) {
      this.adicionar(input.files);
    }
    input.value = ''; // permite reescolher o mesmo arquivo
  }

  onDragOver(ev: DragEvent) {
    ev.preventDefault();
    this.arrastando.set(true);
  }

  onDragLeave(ev: DragEvent) {
    ev.preventDefault();
    this.arrastando.set(false);
  }

  onDrop(ev: DragEvent) {
    ev.preventDefault();
    this.arrastando.set(false);
    if (ev.dataTransfer?.files && ev.dataTransfer.files.length > 0) {
      this.adicionar(ev.dataTransfer.files);
    }
  }

  adicionar(files: FileList | File[]) {
    const lista = Array.from(files);
    if (lista.length === 0) return;

    const novos: ItemUpload[] = lista.map((file) => {
      const erro = validarArquivo(file);
      return {
        uid: this.gerarUid(),
        file,
        nome: file.name,
        tamanho: formatarBytes(file.size),
        pct: 0,
        estado: erro ? ('failed' as EstadoItem) : ('pending' as EstadoItem),
        erro: erro ?? undefined,
      };
    });

    this.itens.update((xs) => [...xs, ...novos]);
    this.bombear();
    this.garantirPolling();
  }

  // ---------------------------------------------------------------------------
  // Fila com concorrência limitada (default 3)
  // ---------------------------------------------------------------------------

  private bombear() {
    if (this.pausado()) return;

    const ativos = this.itens().filter((i) => i.estado === 'uploading').length;
    const vagas = this.CONCORRENCIA - ativos;
    if (vagas <= 0) return;

    const fila = this.itens().filter((i) => i.estado === 'pending');
    for (const item of fila.slice(0, vagas)) {
      this.iniciarUpload(item);
    }
  }

  private iniciarUpload(item: ItemUpload) {
    this.patch(item, { estado: 'uploading', pct: 0, erro: undefined });

    const sub = this.upload.enviar(item.file).subscribe({
      next: (ev) => {
        if (ev.tipo === 'progresso') {
          this.patch(item, { pct: ev.pct });
        } else {
          this.patch(item, {
            estado: 'queued',
            musicaId: ev.id,
            pct: 100,
          });
          this.garantirPolling();
        }
      },
      error: (e: unknown) => {
        const mensagem = this.extrairErro(e) ?? 'Falha no envio';
        this.patch(item, { estado: 'failed', erro: mensagem });
        this.subs.delete(item.uid);
        this.bombear();
      },
      complete: () => {
        this.subs.delete(item.uid);
        this.bombear();
      },
    });

    this.subs.set(item.uid, sub);
  }

  // ---------------------------------------------------------------------------
  // Polling de status (queued/processing → processed/confirmed/failed)
  // ---------------------------------------------------------------------------
  private garantirPolling() {
    if (this.polling) return;
    this.polling = timer(0, POLLING_MS)
      .pipe(
        exhaustMap(() => {
          const ids = this.idsEmProcessamento();
          if (ids.length === 0) {
            this.pararPolling();
            return EMPTY;
          }

          return this.upload.obterStatus(ids).pipe(
            catchError((erro: unknown) => {
              this.falhaSincronizacao.set(
                this.extrairErro(erro) ?? 'Não foi possível atualizar o status da fila.',
              );
              return EMPTY;
            }),
          );
        }),
      )
      .subscribe((status) => {
        this.falhaSincronizacao.set(null);
        this.aplicarStatus(status);
      });
  }

  private pararPolling() {
    this.polling?.unsubscribe();
    this.polling = undefined;
  }

  private idsEmProcessamento(): string[] {
    return this.itens()
      .filter((i) => i.musicaId && (i.estado === 'queued' || i.estado === 'processing'))
      .map((i) => i.musicaId!);
  }

  private aplicarStatus(status: MusicaStatus[]) {
    for (const m of status) {
      const item = this.itens().find((i) => i.musicaId === m.id);
      if (!item) continue;
      this.patch(item, {
        estado: m.status,
        erro: m.status === 'failed' ? (m.erroMensagem ?? item.erro) : undefined,
      });
    }
    // Se ainda há itens acompanháveis, mantém o polling rodando.
    const aindaAtivos = this.itens().some(
      (i) => i.estado === 'queued' || i.estado === 'processing',
    );
    if (!aindaAtivos) this.pararPolling();
  }

  // ---------------------------------------------------------------------------
  // Ações do usuário
  // ---------------------------------------------------------------------------

  reprocessar(item: ItemUpload) {
    if (!item.musicaId) return;
    this.patch(item, { estado: 'queued', erro: undefined, pct: 100 });
    this.upload.reprocessar(item.musicaId).subscribe({
      next: () => this.garantirPolling(),
      error: (e: unknown) => {
        this.patch(item, {
          estado: 'failed',
          erro: this.extrairErro(e) ?? 'Falha ao reprocessar',
        });
      },
    });
  }

  remover(item: ItemUpload) {
    if (!this.podeRemover(item)) return;

    // Cancela upload em andamento se existir.
    this.subs.get(item.uid)?.unsubscribe();
    this.subs.delete(item.uid);
    this.itens.update((xs) => xs.filter((i) => i.uid !== item.uid));
    this.bombear();
  }

  limparConcluidos() {
    this.itens.update((xs) => xs.filter((i) => !this.estaFinalizado(i)));
  }

  alternarPausa() {
    this.pausado.update((v) => !v);
    if (!this.pausado()) this.bombear();
  }

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------

  private readonly CONCORRENCIA = CONCORRENCIA;

  estaEmAndamento(item: ItemUpload): boolean {
    return item.estado === 'uploading' || item.estado === 'queued' || item.estado === 'processing';
  }

  estaConcluido(item: ItemUpload): boolean {
    return item.estado === 'processed' || item.estado === 'confirmed';
  }

  estaFinalizado(item: ItemUpload): boolean {
    return this.estaConcluido(item) || item.estado === 'failed';
  }

  podeRemover(item: ItemUpload): boolean {
    return item.estado !== 'queued' && item.estado !== 'processing';
  }

  statusLabel(item: ItemUpload): string {
    switch (item.estado) {
      case 'pending':
        return 'Na fila';
      case 'uploading':
        return `Enviando ${item.pct}%`;
      case 'queued':
        return 'Aguardando processamento';
      case 'processing':
        return 'Processando';
      case 'processed':
        return 'Processado';
      case 'confirmed':
        return 'Confirmado';
      case 'failed':
        return 'Falhou';
      default:
        return item.estado;
    }
  }

  private patch(alvo: ItemUpload, p: Partial<ItemUpload>) {
    this.itens.update((xs) => xs.map((i) => (i.uid === alvo.uid ? { ...i, ...p } : i)));
  }

  private extrairErro(e: unknown): string | null {
    if (!e) return null;
    if (typeof e === 'object' && e !== null) {
      const anyErr = e as {
        error?: { message?: string | string[] };
        message?: string;
        status?: number;
      };
      if (anyErr.status === 413) return 'Arquivo acima de 100 MB';
      if (anyErr.status === 401) return 'Não autenticado';
      if (anyErr.status === 415) return 'Formato não suportado';
      if (Array.isArray(anyErr.error?.message)) return anyErr.error.message.join(' ');
      if (anyErr.error?.message) return anyErr.error.message;
      if (anyErr.message) return anyErr.message;
    }
    return null;
  }

  private gerarUid(): string {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
      return crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }

  // ---------------------------------------------------------------------------
  // Estatísticas para o template (derivadas)
  // ---------------------------------------------------------------------------

  readonly totalPendentes = computed(
    () => this.itens().filter((i) => i.estado === 'pending').length,
  );
  readonly totalAtivos = computed(
    () =>
      this.itens().filter(
        (i) => i.estado === 'uploading' || i.estado === 'queued' || i.estado === 'processing',
      ).length,
  );
  readonly totalConcluidos = computed(
    () => this.itens().filter((i) => i.estado === 'processed' || i.estado === 'confirmed').length,
  );
  readonly totalFalhas = computed(() => this.itens().filter((i) => i.estado === 'failed').length);
  readonly totalUploadsLocais = computed(
    () => this.itens().filter((i) => i.estado === 'pending' || i.estado === 'uploading').length,
  );

  /** Texto para o cabeçalho da fila ("3 arquivos em fila · 1 processando · 2 concluídos"). */
  readonly resumoFila = computed(() => {
    const pendentes = this.totalPendentes();
    const ativos = this.totalAtivos();
    const concluidos = this.totalConcluidos();
    const falhas = this.totalFalhas();

    const partes: string[] = [];
    if (pendentes > 0) partes.push(`${pendentes} em fila`);
    if (ativos > 0) partes.push(`${ativos} processando`);
    if (concluidos > 0) partes.push(`${concluidos} concluído${concluidos > 1 ? 's' : ''}`);
    if (falhas > 0) partes.push(`${falhas} com falha`);

    return partes.length === 0 ? 'Nenhum arquivo na fila' : partes.join(' · ');
  });

  ngOnDestroy() {
    this.pararPolling();
    this.subs.forEach((s) => s.unsubscribe());
    this.subs.clear();
  }
}
