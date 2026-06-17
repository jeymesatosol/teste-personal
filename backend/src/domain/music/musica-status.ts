import { DomainException } from '../shared/domain-exception';

/**
 * Máquina de estados da música (DAT §6.2). As transições válidas vivem no
 * domínio — controllers e workers obedecem, nunca redefinem (RN002/RN003).
 * Os valores espelham o enum `StatusMusica` do schema Prisma.
 */
export type StatusMusica = 'uploaded' | 'queued' | 'processing' | 'failed' | 'processed' | 'confirmed' | 'archived';

/** Transições permitidas a partir de cada estado. */
export const TRANSICOES_MUSICA: Record<StatusMusica, readonly StatusMusica[]> = {
  uploaded: ['queued'],
  queued: ['processing'],
  processing: ['processed', 'failed'],
  failed: ['queued'], // reprocesso (RF007/UC012)
  processed: ['confirmed', 'archived'], // confirmação de curadoria (RN003)
  confirmed: ['archived'],
  archived: [],
};

export function podeTransicionar(de: StatusMusica, para: StatusMusica): boolean {
  return TRANSICOES_MUSICA[de].includes(para);
}

/** Valida a transição ou lança DomainException com referência à regra. */
export function garantirTransicao(de: StatusMusica, para: StatusMusica): void {
  if (!podeTransicionar(de, para)) {
    throw new DomainException(`Transição de estado inválida: ${de} → ${para} (RN002/DAT §6.2).`);
  }
}

/** Só `confirmed` é elegível para entrar em playlist/programação (RN003/CA003). */
export function elegivelParaPlaylist(status: StatusMusica): boolean {
  return status === 'confirmed';
}
