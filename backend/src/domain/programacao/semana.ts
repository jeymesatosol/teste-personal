// Utilidades de semana de referência da programação (DAT §6.3). A semana é
// identificada pela segunda-feira (UTC), evitando ambiguidade de fuso.

/** Normaliza uma data (YYYY-MM-DD ou Date) para a segunda-feira UTC da semana. */
export function normalizarParaSegunda(data: string | Date): Date {
  const d = typeof data === 'string' ? new Date(`${data}T00:00:00.000Z`) : new Date(data);
  if (Number.isNaN(d.getTime())) {
    throw new Error('Data de semana inválida (use YYYY-MM-DD).');
  }
  const dia = d.getUTCDay(); // 0=domingo..6=sábado
  const recuo = (dia + 6) % 7; // dias desde a última segunda
  d.setUTCDate(d.getUTCDate() - recuo);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

/** Semana seguinte (segunda) à da data informada. */
export function proximaSemana(data: string | Date): Date {
  const segunda = normalizarParaSegunda(data);
  segunda.setUTCDate(segunda.getUTCDate() + 7);
  return segunda;
}
