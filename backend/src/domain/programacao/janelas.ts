// Derivação das janelas horárias do dia a partir do horário de funcionamento
// do cliente (RF015/RF032/RN012). Função pura de domínio.

export interface JanelaDef {
  nome: string;
  inicioMin: number;
  fimMin: number;
}

interface HorarioDia {
  abreMin: number;
  fechaMin: number;
}

/** Blocos padrão do dia (minutos desde 00:00). */
const BLOCOS_PADRAO: readonly JanelaDef[] = [
  { nome: 'manhã', inicioMin: 6 * 60, fimMin: 11 * 60 },
  { nome: 'almoço', inicioMin: 11 * 60, fimMin: 14 * 60 },
  { nome: 'tarde', inicioMin: 14 * 60, fimMin: 18 * 60 },
  { nome: 'jantar', inicioMin: 18 * 60, fimMin: 21 * 60 },
  { nome: 'noite', inicioMin: 21 * 60, fimMin: 24 * 60 },
];

/**
 * Recorta os blocos padrão pelo intervalo de funcionamento do dia. Mantém
 * apenas janelas com sobreposição positiva. Se a operação não cobrir nenhum
 * bloco padrão, devolve uma única janela com todo o período de funcionamento.
 */
export function derivarJanelas(horario: HorarioDia): JanelaDef[] {
  const janelas: JanelaDef[] = [];
  for (const bloco of BLOCOS_PADRAO) {
    const inicio = Math.max(bloco.inicioMin, horario.abreMin);
    const fim = Math.min(bloco.fimMin, horario.fechaMin);
    if (fim - inicio >= 30) {
      janelas.push({ nome: bloco.nome, inicioMin: inicio, fimMin: fim });
    }
  }
  if (janelas.length === 0 && horario.fechaMin - horario.abreMin >= 30) {
    janelas.push({ nome: 'expediente', inicioMin: horario.abreMin, fimMin: horario.fechaMin });
  }
  return janelas;
}
