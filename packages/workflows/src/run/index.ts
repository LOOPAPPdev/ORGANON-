/**
 * Contrato das execuções gravadas (ADR-0008, ADR-0010, ADR-0011). Puro: sem banco, sem rede, sem provedor de IA.
 * A máquina XState diz quais mudanças de estado existem; quem grava é o serviço do servidor.
 */
import { createMachine, transition } from 'xstate';
import { z } from 'zod';

export const RUN_STATUSES = ['QUEUED', 'RUNNING', 'WAITING_APPROVAL', 'COMPLETED', 'FAILED', 'CANCELLED'] as const;
export type RunStatus = (typeof RUN_STATUSES)[number];

export type RunSignal = 'START' | 'WAIT' | 'APPROVE' | 'REJECT' | 'COMPLETE' | 'FAIL' | 'RETRY' | 'CANCEL';

const runMachine = createMachine({
  id: 'run',
  initial: 'QUEUED',
  types: {} as { events: { type: RunSignal } },
  states: {
    QUEUED: { on: { START: 'RUNNING', CANCEL: 'CANCELLED' } },
    RUNNING: { on: { WAIT: 'WAITING_APPROVAL', COMPLETE: 'COMPLETED', FAIL: 'FAILED', CANCEL: 'CANCELLED' } },
    WAITING_APPROVAL: { on: { APPROVE: 'RUNNING', REJECT: 'CANCELLED', CANCEL: 'CANCELLED' } },
    FAILED: { on: { RETRY: 'RUNNING' } },
    COMPLETED: { type: 'final' },
    CANCELLED: { type: 'final' },
  },
});

/** Próximo estado, ou `null` quando a mudança não existe. */
export function nextRunStatus(from: RunStatus, signal: RunSignal): RunStatus | null {
  const snapshot = runMachine.resolveState({ value: from });
  if (!snapshot.can({ type: signal })) return null;
  return transition(runMachine, snapshot, { type: signal })[0].value as RunStatus;
}

/** Estados em que nada mais acontece sem uma pessoa: o streaming pode fechar. */
export const isSettled = (s: RunStatus) => s === 'COMPLETED' || s === 'FAILED' || s === 'CANCELLED';

export const RUN_EVENT_TYPES = [
  'run.started',
  'step.started',
  'message.delta',
  'tool.requested',
  'approval.required',
  'approval.resolved',
  'step.completed',
  'run.completed',
  'run.failed',
  'run.cancelled',
] as const;
export type RunEventType = (typeof RUN_EVENT_TYPES)[number];

/** Envelope da especificação STS5 (§11). `tenantId` é o cliente do projeto. */
export const runEventSchema = z.object({
  eventId: z.string().min(1),
  runId: z.string().min(1),
  tenantId: z.string().min(1),
  projectId: z.string().min(1),
  sequence: z.number().int().positive(),
  type: z.enum(RUN_EVENT_TYPES),
  occurredAt: z.string().min(1),
  actorId: z.string().optional(),
  stepId: z.string().optional(),
  payload: z.record(z.string(), z.unknown()),
});
export type RunEvent = z.infer<typeof runEventSchema>;

export const startRunSchema = z.object({
  projectId: z.string().min(1).max(60),
  workflowId: z.string().min(1).max(80),
  threadId: z.string().trim().min(1).max(80).optional(),
  input: z.record(z.string(), z.unknown()).default({}),
});
export const idempotencyKeySchema = z.string().trim().min(8).max(120);
export const approvalDecisionSchema = z.object({
  decision: z.enum(['approved', 'rejected']),
  note: z.string().trim().max(500).optional(),
});

const SENSITIVE = /secret|token|password|senha|authorization|cookie|credential|api[-_]?key/i;
const MAX_TEXT = 500;

/** Conteúdo do evento: sem chave sensível e sem documento completo (texto longo é cortado). */
export function safePayload(value: Record<string, unknown>): Record<string, unknown> {
  const clean = (v: unknown, depth: number): unknown => {
    if (typeof v === 'string') return v.length > MAX_TEXT ? `${v.slice(0, MAX_TEXT)}…` : v;
    if (v === null || typeof v === 'number' || typeof v === 'boolean') return v;
    if (typeof v !== 'object' || depth > 3) return '[removido]';
    if (Array.isArray(v)) return v.slice(0, 20).map((i) => clean(i, depth + 1));
    return Object.fromEntries(Object.entries(v).slice(0, 30).map(([k, i]) => [k, SENSITIVE.test(k) ? '[removido]' : clean(i, depth + 1)]));
  };
  return clean(value, 0) as Record<string, unknown>;
}
