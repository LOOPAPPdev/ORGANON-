// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, screen, within } from '@testing-library/react';
import { ctx, renderRoute } from './helpers';

afterEach(cleanup);

const svc = vi.hoisted(() => ({
  projectFrom: vi.fn(),
  dashboard: vi.fn(),
  autoSyncIfDue: vi.fn(),
  list: vi.fn(),
}));
vi.mock('@organon/abap-core/server', async (orig) => ({
  ...(await orig<typeof import('@organon/abap-core/server')>()),
  projectFrom: svc.projectFrom,
  serviceFrom: () => ({ dashboard: svc.dashboard }),
  syncFrom: () => ({ autoSyncIfDue: svc.autoSyncIfDue }),
  projectsFrom: () => ({ list: svc.list }),
  actorFrom: () => 'staff@abap.local',
}));

const { default: Dashboard, loader, ErrorBoundary } = await import('../dashboard');
const { bannerFrom, bannerText } = await import('../lib/banner');

const DASH = {
  overall: { done: 3, total: 14, ratio: 3 / 14 },
  byArea: [
    { area: 'Governança', done: 2, total: 4, ratio: 0.5, inProgress: 1, blocked: 0, gatePassed: false },
    { area: 'Dados', done: 3, total: 3, ratio: 1, inProgress: 0, blocked: 0, gatePassed: true },
  ],
  byStatus: {},
  flags: [{ id: 'ACT-04', flag: 'BLOCKED' }],
  phaseGates: [],
  nextGate: { phase: 'F1', activityIds: ['ACT-01', 'ACT-02'], openIds: ['ACT-02'], passed: false },
};

beforeEach(() => {
  vi.clearAllMocks();
  svc.projectFrom.mockImplementation(async (_c: unknown, id: string) => ({ id, code: 'PRJ-01', name: 'CleanSea', spreadsheetId: null }));
  svc.dashboard.mockResolvedValue(DASH);
  svc.autoSyncIfDue.mockResolvedValue(null);
  svc.list.mockResolvedValue([
    { id: 'default', code: null, name: 'Default' },
    { id: 'prj-01-cleansea', code: 'PRJ-01', name: 'CleanSea' },
  ]);
});

const show = (url: string, context = ctx()) => renderRoute({ path: '/abap/dashboard', url, Component: Dashboard, loader, ErrorBoundary, context });

describe('/abap/dashboard (A-R03)', () => {
  it('mostra os mesmos números do ABAP (pct arredondado, done/total)', async () => {
    show('/abap/dashboard?project=prj-01-cleansea');
    expect((await screen.findByTestId('overall-progress')).textContent).toBe('21%');
    expect(screen.getByTestId('overall-count').textContent).toBe('3 de 14 atividades efetivamente concluídas');
    const areas = screen.getByTestId('area-list');
    expect(within(areas).getByText('50%')).toBeTruthy();
    expect(within(areas).getByText('100%')).toBeTruthy();
    expect(svc.projectFrom).toHaveBeenCalledWith(expect.anything(), 'prj-01-cleansea');
  });

  it('links de projeto vão para /projects/:projectId/...', async () => {
    show('/abap/dashboard?project=prj-01-cleansea');
    const flag = await screen.findByRole('link', { name: 'ACT-04' });
    expect(flag.getAttribute('href')).toBe('/projects/prj-01-cleansea/activities/ACT-04');
    expect(screen.getByRole('link', { name: 'ACT-02' }).getAttribute('href')).toBe('/projects/prj-01-cleansea/activities/ACT-02');
    expect(screen.getByRole('navigation', { name: 'Projeto' })).toBeTruthy();
  });

  it('sem ?project= usa o fallback do ABAP (default)', async () => {
    show('/abap/dashboard');
    await screen.findByTestId('overall-progress');
    expect(svc.projectFrom).toHaveBeenCalledWith(expect.anything(), 'default');
  });

  it('?sync=1 força a leitura da planilha e mostra o banner', async () => {
    svc.autoSyncIfDue.mockResolvedValue({ result: { applied: { changes: 2, evidence: 1 }, skippedConflicts: [1], plan: { issues: [] }, invalidEvidence: [] } });
    show('/abap/dashboard?project=prj-01-cleansea&sync=1');
    expect((await screen.findByTestId('sync-banner')).textContent).toContain('Planilha lida agora: 3 alteração(ões) aplicada(s), 1 conflito(s) aguardando decisão.');
    expect(svc.autoSyncIfDue).toHaveBeenCalledWith('staff@abap.local', true);
  });

  it('vazio: sem áreas mostra EmptyState, não gráfico vazio', async () => {
    svc.dashboard.mockResolvedValue({ ...DASH, byArea: [], flags: [], nextGate: null });
    show('/abap/dashboard?project=prj-01-cleansea');
    expect(await screen.findByText('Sem atividades neste projeto')).toBeTruthy();
    expect(screen.queryByTestId('area-chart')).toBeNull();
    expect(screen.getByText('Nenhuma sinalização.')).toBeTruthy();
  });

  it('erro: 403 do projectFrom vira ErrorState', async () => {
    svc.projectFrom.mockRejectedValue(new Response('Sem acesso', { status: 403 }));
    show('/abap/dashboard?project=outro');
    expect(await screen.findByText('Sem acesso a este projeto')).toBeTruthy();
  });

  it('banner: mesma aritmética e textos do ABAP', () => {
    expect(bannerFrom(null)).toBeNull();
    expect(bannerText({ applied: 0, conflicts: 0, invalid: 0, error: null, notConnected: true })).toBe('Planilha ainda não conectada: os dados mostrados são os do app.');
    expect(bannerText({ applied: 0, conflicts: 0, invalid: 0, error: 'x', notConnected: false })).toBe('Não foi possível ler a planilha: x');
    expect(bannerFrom({ result: { applied: { changes: 1, evidence: 0 }, skippedConflicts: [], plan: { issues: [1] }, invalidEvidence: [1] } })).toEqual({ applied: 1, conflicts: 0, invalid: 2, error: null, notConnected: false });
  });
});
