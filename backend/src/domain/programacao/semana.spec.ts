import { normalizarParaSegunda, proximaSemana } from './semana';

describe('Semana de referência (DAT §6.3)', () => {
  it('normaliza qualquer dia para a segunda-feira UTC da semana', () => {
    // 2026-06-11 é uma quinta → segunda é 2026-06-08
    expect(normalizarParaSegunda('2026-06-11').toISOString().slice(0, 10)).toBe('2026-06-08');
    // já sendo segunda, mantém
    expect(normalizarParaSegunda('2026-06-08').toISOString().slice(0, 10)).toBe('2026-06-08');
    // domingo 2026-06-14 pertence à semana que começa em 2026-06-08
    expect(normalizarParaSegunda('2026-06-14').toISOString().slice(0, 10)).toBe('2026-06-08');
  });

  it('próxima semana avança 7 dias', () => {
    expect(proximaSemana('2026-06-11').toISOString().slice(0, 10)).toBe('2026-06-15');
  });

  it('rejeita data inválida', () => {
    expect(() => normalizarParaSegunda('xpto')).toThrow();
  });
});
