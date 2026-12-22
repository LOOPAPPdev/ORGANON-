/** Solicitação de diagnóstico: regras únicas para cliente e servidor. */
export const LEAD_FIELDS = ['nome', 'empresa', 'cargo', 'email', 'processo'] as const;
export type LeadField = (typeof LEAD_FIELDS)[number];
export type LeadErrorKey = 'empty' | 'email' | 'consent';
export type LeadErrors = Partial<Record<LeadField | 'consentimento', LeadErrorKey>>;
export type Lead = Record<LeadField, string>;

export const LEAD_MAX: Record<LeadField, number> = { nome: 120, empresa: 160, cargo: 120, email: 254, processo: 1000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function parseLead(data: FormData): { lead: Lead; errors: LeadErrors } {
  const errors: LeadErrors = {};
  const lead = {} as Lead;
  for (const f of LEAD_FIELDS) {
    const raw = data.get(f);
    lead[f] = (typeof raw === 'string' ? raw : '').trim().slice(0, LEAD_MAX[f]);
    if (!lead[f]) errors[f] = 'empty';
  }
  if (lead.email && !EMAIL_RE.test(lead.email)) errors.email = 'email';
  if (data.get('consentimento') !== 'sim') errors.consentimento = 'consent';
  return { lead, errors };
}
