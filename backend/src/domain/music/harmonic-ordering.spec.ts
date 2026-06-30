import { distanciaHarmonica, ordenarHarmonicamente, type FaixaOrdenavel } from './harmonic-ordering';

describe('Ordenação harmônica (mixagem por Camelot)', () => {
  it('distância 0 para o mesmo tom e 1 para relativo/ vizinho', () => {
    expect(distanciaHarmonica('8A', '8A')).toBe(0);
    expect(distanciaHarmonica('8A', '8B')).toBe(1); // relativo maior/menor
    expect(distanciaHarmonica('8A', '9A')).toBe(1); // vizinho na roda
    expect(distanciaHarmonica('12A', '1A')).toBe(1); // wrap circular
    expect(distanciaHarmonica('8A', '2A')).toBeGreaterThan(1);
  });

  it('mantém todas as faixas (permutação) e é determinística', () => {
    const faixas: FaixaOrdenavel[] = [
      { id: 'a', camelot: '8A', bpm: 120, energy: 50 },
      { id: 'b', camelot: '9A', bpm: 122, energy: 55 },
      { id: 'c', camelot: '8B', bpm: 118, energy: 45 },
      { id: 'd', camelot: '2A', bpm: 128, energy: 80 },
    ];
    const r1 = ordenarHarmonicamente(faixas).map((f) => f.id);
    const r2 = ordenarHarmonicamente(faixas).map((f) => f.id);
    expect(r1).toEqual(r2);
    expect([...r1].sort()).toEqual(['a', 'b', 'c', 'd']);
  });

  it('reduz o salto harmônico total comparado à ordem de entrada', () => {
    const faixas: FaixaOrdenavel[] = [
      { id: 'a', camelot: '8A', energy: 10 },
      { id: 'b', camelot: '2A', energy: 90 },
      { id: 'c', camelot: '9A', energy: 20 },
      { id: 'd', camelot: '8B', energy: 30 },
    ];
    const custoSequencia = (ids: string[]) => {
      const by = new Map(faixas.map((f) => [f.id, f]));
      let total = 0;
      for (let i = 1; i < ids.length; i++) {
        total += distanciaHarmonica(by.get(ids[i - 1])!.camelot, by.get(ids[i])!.camelot);
      }
      return total;
    };
    const original = custoSequencia(faixas.map((f) => f.id));
    const ordenado = custoSequencia(ordenarHarmonicamente(faixas).map((f) => f.id));
    expect(ordenado).toBeLessThanOrEqual(original);
  });
});
