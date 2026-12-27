import { describe, expect, it } from 'vitest';
import { nextRunStatus, RUN_STATUSES, runEventSchema, safePayload, type RunSignal } from '../src/run';

const SIGNALS: RunSignal[] = ['START', 'WAIT', 'APPROVE', 'REJECT', 'COMPLETE', 'FAIL', 'RETRY', 'CANCEL'];

describe('estados de uma execução', () => {
  it('só existem as mudanças declaradas', () => {
    const allowed = RUN_STATUSES.flatMap((s) => SIGNALS.flatMap((e) => { const n = nextRunStatus(s, e); return n ? [`${s} ${e} ${n}`] : []; }));
    expect(allowed).toEqual([
      'QUEUED START RUNNING',
      'QUEUED CANCEL CANCELLED',
      'RUNNING WAIT WAITING_APPROVAL',
      'RUNNING COMPLETE COMPLETED',
      'RUNNING FAIL FAILED',
      'RUNNING CANCEL CANCELLED',
      'WAITING_APPROVAL APPROVE RUNNING',
      'WAITING_APPROVAL REJECT CANCELLED',
      'WAITING_APPROVAL CANCEL CANCELLED',
      'FAILED RETRY RUNNING',
    ]);
  });
});

describe('eventos', () => {
  it('tira chave sensível em qualquer nível e corta texto longo', () => {
    const p = safePayload({ apiKey: 'x', nested: { Authorization: 'Bearer x', ok: 1 }, text: 'a'.repeat(900) });
    expect(p).toMatchObject({ apiKey: '[removido]', nested: { Authorization: '[removido]', ok: 1 } });
    expect((p.text as string).length).toBe(501);
  });
  it('recusa sequence zero e tipo desconhecido', () => {
    const e = { eventId: 'e', runId: 'r', tenantId: 't', projectId: 'p', sequence: 1, type: 'run.started', occurredAt: 'x', payload: {} };
    expect(runEventSchema.safeParse(e).success).toBe(true);
    expect(runEventSchema.safeParse({ ...e, sequence: 0 }).success).toBe(false);
    expect(runEventSchema.safeParse({ ...e, type: 'run.exploded' }).success).toBe(false);
  });
});
