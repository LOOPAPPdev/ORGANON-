import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@organon/abap-core/server', () => import('./server-mock'));

import * as list from '../$projectId.activities';
import * as detail from '../$projectId.activities.$activityId';
import { governance, projectFrom } from './server-mock';
import { bodyOf, ctx, forbidden, formRequest, renderRoute, statusOf } from './helpers';

afterEach(cleanup);
beforeEach(() => vi.clearAllMocks());

const row = (id: string, over: Record<string, unknown> = {}) => ({ id, title: `Atividade ${id}`, area: 'Product', dependencyId: null, status: 'NOT STARTED', evidenceCount: 0, flag: null, ...over });
const listData = (activities = [row('ACT-01'), row('ACT-02', { status: 'BLOCKED', flag: 'BLOCKED' })]) => ({
  projectId: 'prj-02-acme', total: 14, activities, area: '', flag: '', areas: ['Product', 'Design'], flags: ['BLOCKED', 'NO EVIDENCE'], bulkStatuses: ['NOT STARTED', 'IN PROGRESS', 'BLOCKED'], canWrite: true,
});

describe('/projects/:projectId/activities (A-R05)', () => {
  it('lista com status por forma+texto e link escopado ao projeto', async () => {
    renderRoute('/projects/:projectId/activities', '/projects/prj-02-acme/activities', list, () => listData());
    const link = await screen.findByRole('link', { name: 'ACT-01' });
    expect(link.getAttribute('href')).toBe('/projects/prj-02-acme/activities/ACT-01');
    expect(screen.getAllByText('BLOCKED').length).toBeGreaterThan(0);
  });

  it('filtro sem resultado mostra EmptyState com limpar filtros', async () => {
    renderRoute('/projects/:projectId/activities', '/projects/prj-02-acme/activities?area=Design', list, () => ({ ...listData([]), area: 'Design' }));
    expect(await screen.findByText('Nenhuma atividade corresponde ao filtro')).toBeTruthy();
  });

  it('403 vira "Sem acesso a este projeto"', async () => {
    renderRoute('/projects/:projectId/activities', '/projects/prj-09/activities', list, forbidden);
    expect(await screen.findByText('Sem acesso a este projeto')).toBeTruthy();
  });

  it('lote: DONE/VERIFIED não aparecem e a troca oferece Desfazer', async () => {
    const sent = vi.fn();
    renderRoute('/projects/:projectId/activities', '/projects/prj-02-acme/activities', list, () => listData(), () => { sent(); return { changed: [{ id: 'ACT-01', from: 'NOT STARTED', to: 'IN PROGRESS' }], skipped: [], undo: false }; });
    fireEvent.click(await screen.findByRole('checkbox', { name: /ACT-01/ }));
    const options = within(screen.getByLabelText('Novo status')).getAllByRole('option').map((o) => o.textContent);
    expect(options).not.toContain('DONE');
    fireEvent.click(screen.getByRole('button', { name: 'Mudar status' }));
    await waitFor(() => expect(sent).toHaveBeenCalledTimes(1));
    expect(await screen.findByText(/Status salvo em 1 atividade/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Desfazer' }));
    await waitFor(() => expect(sent).toHaveBeenCalledTimes(2));
  });

  const bulk = (changes: unknown) => list.action({ context: ctx(), params: { projectId: 'prj-02-acme' }, request: formRequest('/x', { changes: JSON.stringify(changes) }) } as never);
  it('lote: o servidor recusa DONE e VERIFIED, id e status inválidos, sem gravar nada', async () => {
    for (const c of [[{ id: 'ACT-01', status: 'DONE' }], [{ id: 'ACT-02', status: 'BLOCKED' }, { id: 'ACT-01', status: 'VERIFIED' }], [{ id: 'x', status: 'BLOCKED' }], [], 'x']) expect(statusOf(await bulk(c))).toBe(400);
    expect(governance.changeStatus).not.toHaveBeenCalled();
  });
  it('lote: atividade já concluída fica como está; as outras mudam com autor', async () => {
    governance.listEvaluated.mockResolvedValue([row('ACT-01'), row('ACT-02', { status: 'DONE' })]);
    const r = await bulk([{ id: 'ACT-01', status: 'BLOCKED' }, { id: 'ACT-02', status: 'BLOCKED' }]);
    expect(bodyOf(r)).toMatchObject({ changed: [{ id: 'ACT-01', from: 'NOT STARTED', to: 'BLOCKED' }], skipped: ['ACT-02'] });
    expect(governance.changeStatus.mock.calls).toEqual([['ACT-01', 'BLOCKED', 'pessoa@exemplo.test']]);
  });
  it('lote: convidado de outro projeto não grava', async () => {
    const thrown = await Promise.resolve(list.action({ context: ctx('guest', ['prj-09-x']), params: { projectId: 'prj-02-acme' }, request: formRequest('/x', { changes: '[]' }) } as never)).catch((e: unknown) => e);
    expect(statusOf(thrown)).toBe(403);
    expect(governance.changeStatus).not.toHaveBeenCalled();
  });

  it('loader só lê o projeto do parâmetro (projectFrom recebe params.projectId)', async () => {
    governance.listEvaluated.mockResolvedValue([row('ACT-01')]);
    const r = await list.loader({ context: ctx(), params: { projectId: 'prj-02-acme' }, request: new Request('http://localhost/projects/prj-02-acme/activities?project=outro') } as never);
    expect(projectFrom).toHaveBeenCalledWith(expect.anything(), 'prj-02-acme');
    expect(r.projectId).toBe('prj-02-acme');
  });
});

const detailData = (evidenceCount: number) => ({
  projectId: 'prj-02-acme',
  activity: {
    id: 'ACT-03', title: 'Arquitetura', phase: 'P1', area: 'Engineering', objective: 'o', deliverable: 'd', tutorial: '', knowledge: '', tool: '', owner: 'Ana', priority: 'High', due: null,
    reference: 'https://exemplo.test', acceptance: 'aceite', status: 'IN REVIEW', flag: null, effectivelyDone: false, dependencySatisfied: true, evidenceCount,
  },
  dependency: null,
  dependents: [],
  evidence: evidenceCount ? [{ id: 1, kind: 'link', ref: 'https://exemplo.test/pr/1', note: null, createdBy: 'ana', createdAt: '2026-12-01' }] : [],
  events: [],
  statuses: ['NOT STARTED', 'IN PROGRESS', 'BLOCKED', 'PREPARED', 'IN REVIEW', 'APPROVED', 'VERIFIED', 'DONE'],
  evidenceKinds: ['link', 'commit', 'file', 'text'],
  canWrite: true,
  canComplete: true,
});

describe('/projects/:projectId/activities/:activityId (A-R06)', () => {
  const path = '/projects/:projectId/activities/:activityId';
  const url = '/projects/prj-02-acme/activities/ACT-03';

  it('sem evidência: DONE e VERIFIED indisponíveis', async () => {
    renderRoute(path, url, detail, () => detailData(0));
    const done = (await screen.findByRole('option', { name: 'DONE (exige evidência)' })) as HTMLOptionElement;
    const verified = screen.getByRole('option', { name: 'VERIFIED (exige evidência)' }) as HTMLOptionElement;
    expect(done.disabled).toBe(true);
    expect(verified.disabled).toBe(true);
    expect((screen.getByRole('option', { name: 'APPROVED' }) as HTMLOptionElement).disabled).toBe(false);
    expect(screen.getByText(/ficam indisponíveis até haver uma evidência/)).toBeTruthy();
  });

  it('com evidência: DONE disponível', async () => {
    renderRoute(path, url, detail, () => detailData(1));
    expect(((await screen.findByRole('option', { name: 'DONE' })) as HTMLOptionElement).disabled).toBe(false);
  });

  it('ação recusa DONE sem evidência (400) e não chama changeStatus', async () => {
    governance.getActivity.mockResolvedValue(detailData(0));
    const r = await detail.action({ context: ctx(), params: { projectId: 'prj-02-acme', activityId: 'ACT-03' }, request: formRequest(url, { intent: 'status', status: 'DONE' }) } as never);
    expect(statusOf(r)).toBe(400);
    expect((bodyOf(r) as { errors: string[] }).errors[0]).toContain('exige pelo menos uma evidência');
    expect(governance.changeStatus).not.toHaveBeenCalled();
  });

  it('ação aceita DONE com evidência e repassa avisos do serviço', async () => {
    governance.getActivity.mockResolvedValue(detailData(1));
    governance.changeStatus.mockResolvedValue({ warnings: [] });
    const r = await detail.action({ context: ctx(), params: { projectId: 'prj-02-acme', activityId: 'ACT-03' }, request: formRequest(url, { intent: 'status', status: 'DONE' }) } as never);
    expect(governance.changeStatus).toHaveBeenCalledWith('ACT-03', 'DONE', 'pessoa@exemplo.test');
    expect(bodyOf(r)).toMatchObject({ intent: 'status', errors: [] });
  });

  it('ação: EvidenceRequiredError do serviço vira 400 com a mensagem (nunca 500)', async () => {
    const { EvidenceRequiredError } = await import('@organon/abap-core/governance');
    governance.getActivity.mockResolvedValue(detailData(1));
    governance.changeStatus.mockRejectedValue(new EvidenceRequiredError('ACT-03', 'DONE'));
    const r = await detail.action({ context: ctx(), params: { projectId: 'prj-02-acme', activityId: 'ACT-03' }, request: formRequest(url, { intent: 'status', status: 'DONE' }) } as never);
    expect(statusOf(r)).toBe(400);
    expect((bodyOf(r) as { errors: string[] }).errors[0]).toBe('ACT-03: DONE exige evidência. Anexe a evidência antes de concluir.');
  });

  it('id inválido → 404', async () => {
    const thrown = await detail.loader({ context: ctx(), params: { projectId: 'prj-02-acme', activityId: 'xx' }, request: new Request('http://localhost') } as never).catch((e: unknown) => e);
    expect(statusOf(thrown)).toBe(404);
  });

  it('403 vira "Sem acesso a este projeto"', async () => {
    renderRoute(path, url, detail, forbidden);
    expect(await screen.findByText('Sem acesso a este projeto')).toBeTruthy();
  });
});
