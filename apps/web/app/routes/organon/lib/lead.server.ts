import type { Lead } from './lead';

const TIMEOUT_MS = 10_000;

/**
 * Entrega a solicitação em `ORGANON_FORM_ENDPOINT` (variável do Worker, HTTPS). Devolve `true` só com 2xx.
 * Sem o endereço configurado devolve `false`: a página mostra o erro de envio, nunca um sucesso falso.
 */
export async function deliverLead(env: object, lead: Lead, send: typeof fetch = fetch): Promise<boolean> {
  const url = (env as { ORGANON_FORM_ENDPOINT?: string }).ORGANON_FORM_ENDPOINT;
  if (!url?.startsWith('https://')) {
    console.error('[organon] ORGANON_FORM_ENDPOINT ausente ou sem HTTPS: solicitação não entregue');
    return false;
  }
  try {
    const res = await send(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...lead, consentimento: true, origem: 'landing-organon' }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) console.error(`[organon] entrega da solicitação falhou: HTTP ${res.status}`);
    return res.ok;
  } catch (e) {
    console.error(`[organon] entrega da solicitação falhou: ${e instanceof Error ? e.name : 'erro'}`);
    return false;
  }
}
