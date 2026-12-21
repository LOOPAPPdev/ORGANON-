import type { StatusState } from '@organon/ui';

/** Status do workbook → estado visual do SOT (forma + ícone + texto, nunca só cor). O texto mantém o valor original. */
export const STATUS_STATE: Record<string, StatusState> = {
  'NOT STARTED': 'pendente',
  'IN PROGRESS': 'pronta',
  PREPARED: 'pronta',
  'IN REVIEW': 'pronta',
  APPROVED: 'pronta',
  VERIFIED: 'concluida',
  DONE: 'concluida',
  BLOCKED: 'bloqueada',
};

export const statusState = (s: string): StatusState => STATUS_STATE[s] ?? 'pendente';

/** Status que exigem evidência registrada antes de serem oferecidos (regra de governança). */
export const EVIDENCE_REQUIRED = ['DONE', 'VERIFIED'] as const;
export const requiresEvidence = (s: string) => (EVIDENCE_REQUIRED as readonly string[]).includes(s);

export const MODEL_KIND_LABEL: Record<string, string> = {
  diagnostic: 'Diagnóstico de processos',
  org: 'Organograma',
  flow: 'Fluxo operacional',
};

export const SYNC_FIELD_LABEL: Record<string, string> = { status: 'Status', priority: 'Prioridade', owner: 'Responsável', due: 'Prazo', notes: 'Notas' };
export const SYNC_MODE_LABEL: Record<string, string> = { auto: 'Automático ao abrir', preview: 'Prévia + Aplicar' };

export const MEMBER_STATUS_LABEL: Record<string, string> = { invited: 'convidado', active: 'ativo', revoked: 'revogado' };
export const MEMBER_ROLE_LABEL: Record<string, string> = { client: 'cliente', consultant: 'consultor(a)' };

export const GAP_LABEL: Record<string, string> = { required: 'Obrigatório', review: 'Validar', risk: 'Risco', unverified: 'Diagrama' };

/** ISO → "AAAA-MM-DD HH:MM" (estável no SSR; sem fuso do navegador). */
export const isoMinute = (iso: string | null | undefined) => (iso ? iso.slice(0, 16).replace('T', ' ') : '—');

export const projectLabel = (p: { code?: string | null; name: string }) => (p.code ? `${p.code} · ${p.name}` : p.name);

/** Prefixo de todas as rotas de um projeto. */
export const projectPath = (projectId: string, sub = '') => `/projects/${encodeURIComponent(projectId)}${sub ? `/${sub}` : ''}`;

/** Chave de conflito da sincronização (mesma regra de `conflictKey` do serviço; local para não levar código de servidor ao cliente). */
export const conflictKey = (c: { activityId: string; field: string }) => `${c.activityId}:${c.field}`;
