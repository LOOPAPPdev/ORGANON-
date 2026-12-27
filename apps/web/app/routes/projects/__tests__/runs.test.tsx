import { act, cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@organon/abap-core/server', () => import('./server-mock'));
vi.mock('@organon/database', () => ({ getDb: vi.fn() }));

import * as list from '../$projectId.runs';
import * as detail from '../$projectId.runs.$runId';
import { clientService, RunError, runService } from './server-mock';
import { bodyOf, ctx, formRequest, renderRoute, statusOf } from './helpers';

const P = 'prj-02-acme';
const R = 'run-1';
const waitUntil = vi.fn();
const context = (role: 'staff' | 'guest' = 'staff') => {
  const c = ctx(role, [P]);
  c.cloudflare.ctx = { waitUntil } as never;
  return c;
};
const args = (fields?: Record<string, string>, role?: 'staff' | 'guest') =>
  ({ context: context(role), params: { projectId: P, runId: R }, request: fields ? formRequest('/x', fields) : new Request('http://localhost/x') }) as never;
const caught = (p: Promise<unknown>) => p.catch((e: unknown) => e);
const run = (over: object = {}) => ({ id: R, projectId: P, status: 'WAITING_APPROVAL', workflowVersion: 1, errorCode: null, resumable: false, createdBy: 'ana', createdAt: '2026-12-01T10:00:00Z', updatedAt: '2026-12-01T10:00:00Z', ...over });

/** EventSource controlado pelo teste. */
class FakeSource {
  static last: FakeSource;
  static CLOSED = 2;
  readyState = 0;
  onopen: (() => void) | null = null;
  onerror: (() => void) | null = null;
  closed = false;
  private on = new Map<string, (e: { data: string }) => void>();
  constructor(readonly url: string) {
    FakeSource.last = this;
  }
  addEventListener(t: string, f: (e: { data: string }) => void) {
    this.on.set(t, f);
  }
  emit(t: string, d: unknown) {
    this.on.get(t)!({ data: JSON.stringify(d) });
  }
  close() {
    this.closed = true;
  }
}

beforeEach(() => vi.clearAllMocks());
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('/projects/:projectId/runs', () => {
  it('convidado do projeto não lê nem executa', async () => {
    expect(statusOf(await caught(list.loader(args(undefined, 'guest'))))).toBe(403);
    expect(statusOf(await caught(list.action(args({ intent: 'start', workflow: 'w' }, 'guest'))))).toBe(403);
    expect(statusOf(await caught(list.action(args({ intent: 'client', name: 'Acme' }, 'guest'))))).toBe(403);
    expect(runService.start).not.toHaveBeenCalled();
  });

  it('executar: usa a chave da tela, segue em segundo plano e abre a execução; repetição não executa de novo', async () => {
    runService.start.mockResolvedValue({ run: { id: R }, created: true });
    const r = (await list.action(args({ intent: 'start', workflow: 'w', key: 'chave-da-tela' }))) as Response;
    expect(r.headers.get('location')).toBe(`/projects/${P}/runs/${R}`);
    expect(runService.start).toHaveBeenCalledWith({ projectId: P, workflowId: 'w', input: {} }, 'pessoa@exemplo.test', 'chave-da-tela');
    expect(waitUntil).toHaveBeenCalledTimes(1);
    runService.start.mockResolvedValue({ run: { id: R }, created: false });
    await list.action(args({ intent: 'start', workflow: 'w', key: 'chave-da-tela' }));
    expect(waitUntil).toHaveBeenCalledTimes(1);
  });

  it('vincular: cria o cliente com identificador simples; nome vazio é recusado', async () => {
    clientService.create.mockImplementation(async (c: object) => c);
    clientService.linkProject.mockResolvedValue({ name: 'Água & Cia' });
    expect(bodyOf(await list.action(args({ intent: 'client', name: 'Água & Cia' })))).toEqual({ ok: 'Projeto vinculado ao cliente Água & Cia.' });
    expect(clientService.linkProject).toHaveBeenCalledWith(P, 'agua-cia', 'pessoa@exemplo.test');
    expect(statusOf(await list.action(args({ intent: 'client', name: '' })))).toBe(400);
  });

  it('sem cliente mostra só o vínculo; com cliente mostra Executar', async () => {
    const base = { project: { id: P, code: 'PRJ-02', name: 'Acme' }, client: null, clients: [], canLink: true, canRun: true, workflows: [{ id: 'w', version: 1, title: 'Roadmap', description: 'x' }], runs: [], deliverables: [], key: 'k' };
    renderRoute('/projects/:projectId/runs', `/projects/${P}/runs`, list, () => base);
    expect(await screen.findByRole('button', { name: 'Vincular cliente' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Executar/ })).toBeNull();
    cleanup();
    renderRoute('/projects/:projectId/runs', `/projects/${P}/runs`, list, () => ({ ...base, client: { id: 'acme', name: 'Acme' } }));
    expect(await screen.findByRole('button', { name: /^Executar/ })).toBeTruthy();
  });
});

describe('/projects/:projectId/runs/:runId', () => {
  it('execução de outro projeto responde 404 ao ler e ao agir', async () => {
    runService.detail.mockResolvedValue({ run: run({ projectId: 'prj-09-outro' }), steps: [], approvals: [], preview: null, title: 'x' });
    expect(statusOf(await caught(detail.loader(args())))).toBe(404);
    expect(statusOf(await caught(detail.action(args({ intent: 'approve', approval: 'a' }))))).toBe(404);
    runService.detail.mockRejectedValue(new RunError('not_found', 'x'));
    expect(statusOf(await caught(detail.loader(args())))).toBe(404);
    expect(runService.decide).not.toHaveBeenCalled();
  });

  it('aprovar continua a execução; rejeitar não; decisão repetida vira aviso', async () => {
    runService.detail.mockResolvedValue({ run: run(), steps: [], approvals: [], preview: null, title: 'x' });
    await detail.action(args({ intent: 'approve', approval: 'a', note: ' ok ' }));
    expect(runService.decide).toHaveBeenCalledWith(R, 'a', 'approved', 'pessoa@exemplo.test', 'ok');
    expect(waitUntil).toHaveBeenCalledTimes(1);
    await detail.action(args({ intent: 'reject', approval: 'a' }));
    expect(waitUntil).toHaveBeenCalledTimes(1);
    runService.decide.mockRejectedValue(new RunError('already_decided', 'Esta aprovação já foi decidida.'));
    const again = await detail.action(args({ intent: 'approve', approval: 'a' }));
    expect(statusOf(again)).toBe(409);
    expect(bodyOf(again)).toEqual({ error: 'Esta aprovação já foi decidida.' });
  });

  it('ao vivo: começa depois do último evento, não repete, mostra a queda e fecha no fim', async () => {
    vi.stubGlobal('EventSource', FakeSource);
    const event = (sequence: number, type: string, payload: object = {}) => ({ eventId: `e${sequence}`, runId: R, tenantId: 'acme', projectId: P, sequence, type, occurredAt: 'x', payload });
    let status = 'RUNNING';
    renderRoute('/projects/:projectId/runs/:runId', `/projects/${P}/runs/${R}`, detail, () => ({
      projectId: P, run: { id: R, status, version: 1, errorCode: null, resumable: false, createdBy: 'ana', createdAt: '2026-12-01T10:00:00Z' },
      title: 'Roadmap', steps: [{ id: 'ler', title: 'Ler', kind: 'skill', agent: 'A', state: 'current' }], approval: null, roadmap: null, events: [event(1, 'run.started')], canRun: true, canApprove: true,
    }));
    await waitFor(() => expect(FakeSource.last?.url).toBe(`/api/v1/runs/${R}/events?after=1`));
    const s = FakeSource.last;
    act(() => s.onopen!());
    expect(screen.getByTestId('live').textContent).toBe('Ao vivo');
    act(() => {
      s.emit('run', event(2, 'message.delta', { text: '14 atividades lidas' }));
      s.emit('run', event(2, 'message.delta', { text: '14 atividades lidas' }));
    });
    expect(screen.getAllByText(/14 atividades lidas/)).toHaveLength(1);
    act(() => s.onerror!());
    expect(screen.getByTestId('live').textContent).toBe('Reconectando…');
    status = 'COMPLETED';
    act(() => s.emit('end', { status }));
    expect(s.closed).toBe(true);
    await waitFor(() => expect(screen.getByTestId('run-status').dataset.status).toBe('COMPLETED'));
  });
});
