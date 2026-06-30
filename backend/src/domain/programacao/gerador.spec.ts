import { gerarJanelaAvulsa, gerarPlanoSemana, type DiaParaGerar, type FaixaGeracao } from './gerador';
import type { JanelaDef } from './janelas';

function faixas(qtd: number, durSeg = 200): FaixaGeracao[] {
  const camelots = ['8A', '9A', '8B', '7A', '10A', '2A', '5B', '11B'];
  return Array.from({ length: qtd }, (_, i) => ({
    id: `m${i}`,
    durationSec: durSeg,
    camelot: camelots[i % camelots.length],
    bpm: 110 + (i % 20),
    energy: (i * 7) % 100,
  }));
}

const janelasDia: JanelaDef[] = [
  { nome: 'almoço', inicioMin: 11 * 60, fimMin: 14 * 60 },
  { nome: 'tarde', inicioMin: 14 * 60, fimMin: 18 * 60 },
  { nome: 'jantar', inicioMin: 18 * 60, fimMin: 21 * 60 },
];

const semana: DiaParaGerar[] = [0, 1, 2, 3, 4, 5, 6].map((diaSemana) => ({ diaSemana, janelas: janelasDia }));

describe('Gerador semanal (RF016/RF017/RN006/CA005)', () => {
  it('NÃO repete a mesma música no mesmo dia (CA005)', () => {
    const plano = gerarPlanoSemana(semana, faixas(300), 42);
    for (const dia of plano.dias) {
      const ids = dia.janelas.flatMap((j) => j.musicaIds);
      expect(new Set(ids).size).toBe(ids.length); // sem duplicata no dia
      expect(ids.length).toBeGreaterThan(0);
    }
  });

  it('respeita a não-repetição mesmo com catálogo menor que o necessário', () => {
    // 20 faixas para janelas que pediriam dezenas: ainda assim, sem repetir no dia.
    const plano = gerarPlanoSemana(semana, faixas(20), 7);
    for (const dia of plano.dias) {
      const ids = dia.janelas.flatMap((j) => j.musicaIds);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids.length).toBeLessThanOrEqual(20);
    }
  });

  it('permite repetição em dias diferentes (RN007)', () => {
    const plano = gerarPlanoSemana(semana, faixas(50), 99);
    const idsDia0 = new Set(plano.dias[0].janelas.flatMap((j) => j.musicaIds));
    const idsDia1 = plano.dias[1].janelas.flatMap((j) => j.musicaIds);
    const houveReuso = idsDia1.some((id) => idsDia0.has(id));
    expect(houveReuso).toBe(true);
  });

  it('é determinística para o mesmo seed e varia com seed diferente (RN008)', () => {
    const a = gerarPlanoSemana(semana, faixas(80), 1);
    const b = gerarPlanoSemana(semana, faixas(80), 1);
    const c = gerarPlanoSemana(semana, faixas(80), 2);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    expect(JSON.stringify(a)).not.toBe(JSON.stringify(c));
  });

  it('gerarJanelaAvulsa exclui faixas já usadas no dia (RF019/RN006)', () => {
    const usadas = new Set(['m0', 'm1', 'm2', 'm3', 'm4']);
    const ids = gerarJanelaAvulsa(janelasDia[0], faixas(30), usadas, 3);
    expect(ids.some((id) => usadas.has(id))).toBe(false);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
