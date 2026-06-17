import { calcularMetricas } from './metricas';

describe('Métricas de playlist (RF021)', () => {
  it('soma duração e formata HH:MM:SS', () => {
    const m = calcularMetricas([{ durationSec: 3600 }, { durationSec: 125 }]);
    expect(m.duracaoTotalSec).toBe(3725);
    expect(m.duracaoFormatada).toBe('01:02:05');
    expect(m.totalFaixas).toBe(2);
  });

  it('distribui energia em baixa/média/alta', () => {
    const m = calcularMetricas([{ energy: 10 }, { energy: 50 }, { energy: 90 }, { energy: 20 }]);
    expect(m.energia).toEqual({ baixa: 2, media: 1, alta: 1 });
    expect(m.energiaMedia).toBe(43);
  });

  it('lida com faixas sem metadados', () => {
    const m = calcularMetricas([{}, { bpm: 120 }]);
    expect(m.duracaoTotalSec).toBe(0);
    expect(m.energiaMedia).toBeNull();
    expect(m.bpmMin).toBe(120);
    expect(m.bpmMax).toBe(120);
  });
});
