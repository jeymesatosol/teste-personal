import { DomainException } from '../shared/domain-exception';
import { elegivelParaPlaylist, garantirTransicao, podeTransicionar } from './musica-status';

describe('Máquina de estados da música (RN002/RN003)', () => {
  it('permite o caminho feliz uploaded → queued → processing → processed → confirmed', () => {
    expect(podeTransicionar('uploaded', 'queued')).toBe(true);
    expect(podeTransicionar('queued', 'processing')).toBe(true);
    expect(podeTransicionar('processing', 'processed')).toBe(true);
    expect(podeTransicionar('processed', 'confirmed')).toBe(true);
  });

  it('permite reprocesso failed → queued (RF007/UC012)', () => {
    expect(podeTransicionar('failed', 'queued')).toBe(true);
  });

  it('bloqueia transição inválida e lança DomainException (RN002)', () => {
    expect(() => garantirTransicao('uploaded', 'confirmed')).toThrow(DomainException);
    expect(() => garantirTransicao('confirmed', 'processing')).toThrow(DomainException);
    expect(podeTransicionar('processing', 'confirmed')).toBe(false);
  });

  it('só considera elegível para playlist o estado confirmed (RN003/CA003)', () => {
    expect(elegivelParaPlaylist('confirmed')).toBe(true);
    for (const s of ['uploaded', 'queued', 'processing', 'failed', 'processed', 'archived'] as const) {
      expect(elegivelParaPlaylist(s)).toBe(false);
    }
  });
});
