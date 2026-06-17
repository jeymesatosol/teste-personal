import { derivarJanelas } from './janelas';

describe('Derivação de janelas a partir do horário (RF015/RN012)', () => {
  it('recorta os blocos padrão pelo horário de funcionamento', () => {
    // 11:00–22:00 → almoço, tarde, jantar, noite (parcial)
    const janelas = derivarJanelas({ abreMin: 11 * 60, fechaMin: 22 * 60 });
    const nomes = janelas.map((j) => j.nome);
    expect(nomes).toEqual(['almoço', 'tarde', 'jantar', 'noite']);
    // noite recortada: começa 21:00, termina 22:00
    const noite = janelas.find((j) => j.nome === 'noite')!;
    expect(noite.inicioMin).toBe(21 * 60);
    expect(noite.fimMin).toBe(22 * 60);
  });

  it('descarta blocos sem sobreposição relevante', () => {
    const janelas = derivarJanelas({ abreMin: 18 * 60, fechaMin: 23 * 60 });
    expect(janelas.map((j) => j.nome)).toEqual(['jantar', 'noite']);
  });

  it('cai para uma janela única quando não cobre nenhum bloco padrão', () => {
    // 02:00–05:00: nenhum bloco padrão → "expediente"
    const janelas = derivarJanelas({ abreMin: 2 * 60, fechaMin: 5 * 60 });
    expect(janelas).toHaveLength(1);
    expect(janelas[0].nome).toBe('expediente');
  });
});
