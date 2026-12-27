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
  system: 'Estudo STS5',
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

/** Estado de uma execução gravada → estado visual + texto. */
export const RUN_STATUS: Record<string, { state: StatusState; label: string }> = {
  QUEUED: { state: 'pendente', label: 'Na fila' },
  RUNNING: { state: 'executando', label: 'Em andamento' },
  WAITING_APPROVAL: { state: 'pronta', label: 'Aguarda aprovação' },
  COMPLETED: { state: 'concluida', label: 'Concluída' },
  FAILED: { state: 'erro', label: 'Falhou' },
  CANCELLED: { state: 'bloqueada', label: 'Cancelada' },
};
export const runStatus = (s: string) => RUN_STATUS[s] ?? { state: 'pendente' as const, label: s };

export const RUN_EVENT_LABEL: Record<string, string> = {
  'run.started': 'Execução criada',
  'step.started': 'Etapa iniciada',
  'message.delta': 'Mensagem',
  'tool.requested': 'Ferramenta acionada',
  'approval.required': 'Aprovação pedida',
  'approval.resolved': 'Aprovação decidida',
  'step.completed': 'Etapa concluída',
  'run.completed': 'Execução concluída',
  'run.failed': 'Execução falhou',
  'run.cancelled': 'Execução cancelada',
};

export const RUN_ERROR_LABEL: Record<string, string> = {
  step_timeout: 'A etapa passou do tempo limite.',
  skill_input_invalid: 'A etapa recebeu dados fora do formato. Confira se os dados que ela lê estão preenchidos.',
  skill_output_invalid: 'A etapa devolveu dados fora do formato. Nada foi gravado.',
  study_incomplete: 'O estudo STS5 ainda não tem mapa, laços e intervenções. Conclua essas partes e retome.',
  process_incomplete: 'O processo ainda não está completo. Abra o Diagnóstico, resolva o que falta e gere de novo.',
  approval_missing: 'Faltou a aprovação de uma pessoa. Nada foi gravado.',
  workflow_version_missing: 'A versão deste workflow não existe mais.',
};

export const DELIVERABLE_STATUS: Record<string, { state: StatusState; label: string }> = {
  draft: { state: 'pendente', label: 'Rascunho' },
  approved: { state: 'concluida', label: 'Aprovado' },
};
