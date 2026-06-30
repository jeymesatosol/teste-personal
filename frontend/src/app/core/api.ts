/** Base da API. Relativo: o proxy de dev (proxy.conf.json) encaminha para o backend. */
export const API_BASE = '/api';

/** URL pública de um ativo no storage (faixa de stream, logo). Rota @Public no backend. */
export function assetUrl(chave: string): string {
  return `${API_BASE}/assets/${encodeURIComponent(chave)}`;
}
