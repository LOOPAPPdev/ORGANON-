import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@organon/abap-core/server', () => import('./server-mock'));
vi.mock('@organon/database', () => ({ getDb: vi.fn() }));

import * as layout from '../$projectId';
import * as evidence from '../$projectId.evidence';
import * as sheets from '../$projectId.sheets';
import * as docs from '../$projectId.docs';
import * as studio from '../$projectId.studio';
import * as unknown from '../$projectId.$';
import { driveService } from './server-mock';
import { bodyOf, ctx, forbidden, formRequest, renderRoute, statusOf } from './helpers';

afterEach(cleanup);
beforeEach(() => vi.clearAllMocks());

const P = 'prj-02-acme';

describe('layout /projects/:projectId', () => {
  it('convidado vê só a seção Studio', async () => {
    renderRoute('/projects/:projectId', `/projects/${P}`, layout, () => ({ project: { id: P, code: 'PRJ-02', name: 'Acme' }, staff: false }));
    const nav = await screen.findByRole('navigation', { name: 'Seções do projeto Acme' });
    expect([...nav.querySelectorAll('a')].map((a) => a.textContent)).toEqual(['Studio']);
  });
  it('equipe vê todas as seções, com links por :projectId', async () => {
    renderRoute('/projects/:projectId', `/projects/${P}`, layout, () => ({ project: { id: P, code: 'PRJ-02', name: 'Acme' }, staff: true }));
    const nav = await screen.findByRole('navigation', { name: 'Seções do projeto Acme' });
    expect([...nav.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toContain(`/projects/${P}/sheets`);
  });
  it('403 vira "Sem acesso a este projeto"', async () => {
    renderRoute('/projects/:projectId', `/projects/${P}`, layout, forbidden);
    expect(await screen.findByText('Sem acesso a este projeto')).toBeTruthy();
  });
  it('seção desconhecida → 404 depois de validar acesso', async () => {
    const thrown = await unknown.loader({ context: ctx(), params: { projectId: P, '*': 'xyz' }, request: new Request('http://localhost') } as never).catch((e: unknown) => e);
    expect(statusOf(thrown)).toBe(404);
  });
});

describe('/evidence (A-R07)', () => {
  it('vazio', async () => {
    renderRoute('/projects/:projectId/evidence', `/projects/${P}/evidence`, evidence, () => ({ projectId: P, evidence: [] }));
    expect(await screen.findByText('Nenhuma evidência registrada')).toBeTruthy();
  });
  it('lista com link para a atividade do mesmo projeto', async () => {
    renderRoute('/projects/:projectId/evidence', `/projects/${P}/evidence`, evidence, () => ({
      projectId: P,
      evidence: [{ id: 1, activityId: 'ACT-04', kind: 'commit', ref: 'abc123', note: null, createdBy: 'ana', createdAt: '2026-12-01' }],
    }));
    expect((await screen.findByRole('link', { name: 'ACT-04' })).getAttribute('href')).toBe(`/projects/${P}/activities/ACT-04`);
  });
  it('403', async () => {
    renderRoute('/projects/:projectId/evidence', `/projects/${P}/evidence`, evidence, forbidden);
    expect(await screen.findByText('Sem acesso a este projeto')).toBeTruthy();
  });
});

const sheetBase = {
  projectId: P, mode: 'preview', modes: ['auto', 'preview'], canSync: true, sourceKind: 'google', connectUrl: '/auth/sheets/connect?returnTo=x',
  spreadsheetUrl: null, connection: null, connected: false,
};
describe('/sheets (A-R08)', () => {
  it('não conectada: erro + botão conectar', async () => {
    renderRoute('/projects/:projectId/sheets', `/projects/${P}/sheets`, sheets, () => ({ ...sheetBase, view: null, error: 'Google não conectado.', notConnected: true }));
    expect(await screen.findByText('Planilha não conectada')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Conectar Google Sheets' })).toBeTruthy();
  });
  it('prévia: alterações e conflitos selecionáveis + aplicar', async () => {
    const plan = {
      changes: [{ activityId: 'ACT-01', field: 'status', from: 'NOT STARTED', to: 'IN PROGRESS' }],
      conflicts: [{ activityId: 'ACT-02', field: 'owner', from: 'Ana', to: 'Bia', base: 'Caio' }],
      evidence: [], issues: [], unknownIds: [], missingIds: [],
    };
    renderRoute('/projects/:projectId/sheets', `/projects/${P}/sheets`, sheets, () => ({
      ...sheetBase, view: { source: { kind: 'google', label: 'Google Sheets' }, readAt: '2026-12-21T10:00:00Z', plan, invalidEvidence: [], rowCount: 14 }, error: null, notConnected: false,
    }));
    expect(await screen.findByText('Alterações da planilha a aplicar (1)')).toBeTruthy();
    expect(screen.getByRole('checkbox', { name: 'Usar valor da planilha em ACT-02 Responsável' })).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Aplicar no app' }) as HTMLButtonElement).disabled).toBe(false);
  });
  it('convidado não sincroniza (403)', async () => {
    const thrown = await sheets.action({ context: ctx('guest', [P]), params: { projectId: P }, request: formRequest('/x', { intent: 'apply' }) } as never).catch((e: unknown) => e);
    expect(statusOf(thrown)).toBe(403);
  });
});

const docsBase = {
  project: { id: P, code: 'PRJ-02', name: 'Acme' }, folderUrl: null, canWrite: true, canLink: true, connectUrl: '/auth/sheets/connect', events: [], opened: null,
};
describe('/docs (A-R09)', () => {
  it('pasta não vinculada: ErrorState + link para Projetos', async () => {
    renderRoute('/projects/:projectId/docs', `/projects/${P}/docs`, docs, () => ({ ...docsBase, files: [], error: 'Nenhuma pasta do Drive vinculada.', reason: 'not_linked' }));
    expect(await screen.findByText('Drive indisponível para este projeto')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Vincular a pasta em Projetos' })).toBeTruthy();
  });
  it('publicar só habilita com confirmação explícita marcada', async () => {
    renderRoute('/projects/:projectId/docs', `/projects/${P}/docs`, docs, () => ({ ...docsBase, files: [], error: null, reason: null }));
    const publish = (await screen.findByRole('button', { name: 'Publicar no Drive' })) as HTMLButtonElement;
    expect(publish.disabled).toBe(true);
    fireEvent.click(screen.getByRole('checkbox'));
    expect(publish.disabled).toBe(false);
  });
  it('ação sem confirmação → 400 e nada é escrito no Drive', async () => {
    const r = await docs.action({ context: ctx(), params: { projectId: P }, request: formRequest('/x', { intent: 'publish', title: 'Charter', markdown: '# x' }) } as never);
    expect(statusOf(r)).toBe(400);
    expect(driveService.createDocument).not.toHaveBeenCalled();
  });
  it('ação com confirmação cria o documento (auditado pelo serviço com o ator)', async () => {
    driveService.createDocument.mockResolvedValue({ name: 'Charter', webViewLink: null });
    const r = await docs.action({ context: ctx(), params: { projectId: P }, request: formRequest('/x', { intent: 'publish', title: 'Charter', markdown: '# x', confirm: 'on' }) } as never);
    expect(driveService.createDocument).toHaveBeenCalledWith({ title: 'Charter', markdown: '# x', confirm: true }, 'pessoa@exemplo.test');
    expect(bodyOf(r)).toMatchObject({ ok: expect.stringContaining('Charter') });
  });
  it('convidado não escreve no Drive (403)', async () => {
    const thrown = await docs.action({ context: ctx('guest', [P]), params: { projectId: P }, request: formRequest('/x', { intent: 'publish', title: 'Charter', markdown: '# x', confirm: 'on' }) } as never).catch((e: unknown) => e);
    expect(statusOf(thrown)).toBe(403);
    expect(driveService.createDocument).not.toHaveBeenCalled();
  });
});

const studioBase = { project: { id: P, code: 'PRJ-02', name: 'Acme' }, canArchive: false, selected: null, members: [] };
describe('/studio (A-R15)', () => {
  it('convidado: vazio sem comando de publicação nem membros', async () => {
    renderRoute('/projects/:projectId/studio', `/projects/${P}/studio`, studio, () => ({ ...studioBase, staff: false, artifacts: [] }));
    expect(await screen.findByText('A equipe ainda não publicou nada neste studio.')).toBeTruthy();
    expect(screen.queryByText('Membros convidados')).toBeNull();
  });
  it('equipe: artefato em iframe sandbox + membros com revogar', async () => {
    renderRoute('/projects/:projectId/studio', `/projects/${P}/studio`, studio, () => ({
      ...studioBase,
      staff: true,
      canArchive: true,
      artifacts: [{ slug: 'proto', title: 'Protótipo', description: null, notice: 'Ilustrativo', revision: 2, publishedAt: '2026-12-01', publishedBy: 'ana' }],
      selected: { slug: 'proto', title: 'Protótipo', notice: 'Ilustrativo', url: '/studio/raw/x' },
      members: [{ email: 'cliente@exemplo.test', role: 'client', status: 'active', invitedAt: '2026-12-01', acceptedAt: null }],
    }));
    const frame = await screen.findByTitle('Protótipo');
    expect(frame.getAttribute('sandbox')).toBe('allow-scripts allow-forms allow-popups allow-modals');
    expect(screen.getByRole('button', { name: 'Revogar cliente@exemplo.test' })).toBeTruthy();
  });
  it('convidado não convida (403)', async () => {
    const thrown = await studio.action({ context: ctx('guest', [P]), params: { projectId: P }, request: formRequest('/x', { intent: 'invite', email: 'x@y.test' }) } as never).catch((e: unknown) => e);
    expect(statusOf(thrown)).toBe(403);
  });
  it('403 de projeto', async () => {
    renderRoute('/projects/:projectId/studio', `/projects/${P}/studio`, studio, forbidden);
    expect(await screen.findByText('Sem acesso a este projeto')).toBeTruthy();
  });
});
