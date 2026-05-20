// Mapeamento de tom musical para a roda de Camelot, usada por DJs e curadores
// para encontrar faixas harmonicamente compatíveis.

/** Normaliza nomes enarmônicos com bemol para a forma com sustenido. */
const FLAT_TO_SHARP: Record<string, string> = {
  Db: 'C#',
  Eb: 'D#',
  Gb: 'F#',
  Ab: 'G#',
  Bb: 'A#',
};

/** Tons maiores → código Camelot (sufixo B). */
const MAJOR_TO_CAMELOT: Record<string, string> = {
  C: '8B',
  'C#': '3B',
  D: '10B',
  'D#': '5B',
  E: '12B',
  F: '7B',
  'F#': '2B',
  G: '9B',
  'G#': '4B',
  A: '11B',
  'A#': '6B',
  B: '1B',
};

/** Tons menores → código Camelot (sufixo A). */
const MINOR_TO_CAMELOT: Record<string, string> = {
  C: '5A',
  'C#': '12A',
  D: '7A',
  'D#': '2A',
  E: '9A',
  F: '4A',
  'F#': '11A',
  G: '6A',
  'G#': '1A',
  A: '8A',
  'A#': '3A',
  B: '10A',
};

function normalizeNote(key: string): string {
  return FLAT_TO_SHARP[key] ?? key;
}

/** Converte um tom (nota + escala) no código equivalente da roda de Camelot. */
export function toCamelot(key: string, scale: string): string {
  const note = normalizeNote(key);
  const table = scale === 'minor' ? MINOR_TO_CAMELOT : MAJOR_TO_CAMELOT;
  return table[note] ?? '—';
}

/** Monta um rótulo amigável do tom, ex.: "A menor". */
export function keyLabel(key: string, scale: string): string {
  return `${normalizeNote(key)} ${scale === 'minor' ? 'menor' : 'maior'}`;
}
