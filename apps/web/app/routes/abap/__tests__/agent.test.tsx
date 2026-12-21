// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { zipFiles } from '@organon/abap-core/agents';
import { ctx, renderRoute } from './helpers';

afterEach(cleanup);

const svc = vi.hoisted(() => ({ get: vi.fn(), history: vi.fn(), generate: vi.fn(), models: vi.fn(), projectFrom: vi.fn() }));
vi.mock('@organon/abap-core/server', async (orig) => ({
  ...(await orig<typeof import('@organon/abap-core/server')>()),
  projectFrom: svc.projectFrom,
  ClientAgentService: class {
    get = svc.get;
    history = svc.history;
    generate = svc.generate;
  },
  modelsFrom: () => ({ list: svc.models }),
  projectsFrom: () => ({ list: async () => [] }),
  actorFrom: () => 'staff@abap.local',
}));

const { default: Agent, loader, action, ErrorBoundary } = await import('../agent');
const zipRoute = await import('../agent-zip');

const V1 = { revision: 1, name: 'prj-01-cleansea-agent', version: '1.0.0', generator: '1', createdAt: '2026-12-20T10:15:00.000Z', createdBy: 'a@abap.local', hash: 'h1', projectId: 'prj-01-cleansea', files: [{ path: 'a.md', content: 'A' }] };
const V2 = { ...V1, revision: 2, version: '1.0.1', hash: 'h2', files: [{ path: 'a.md', content: 'A2' }, { path: 'b.md', content: 'B' }] };

beforeEach(() => {
  vi.clearAllMocks();
  svc.projectFrom.mockImplementation(async (_c: unknown, id: string) => ({ id, code: 'PRJ-01', name: 'CleanSea' }));
  svc.history.mockResolvedValue([]);
  svc.models.mockResolvedValue([{ id: 'DIAG-01', kind: 'diagnostic' }]);
});

const show = () => renderRoute({ path: '/abap/agent', url: '/abap/agent?project=prj-01-cleansea', Component: Agent, loader, action, ErrorBoundary, context: ctx() });

describe('/abap/agent (A-R12)', () => {
  it('vazio: ainda não gerado, botão Gerar agente, sem download', async () => {
    svc.get.mockResolvedValue(null);
    show();
    expect(await screen.findByText('Ainda não gerado')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Gerar agente' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Baixar .zip' })).toBeNull();
    expect(screen.getByTestId('agent-sources').textContent).toContain('Fontes: DIAG-01 + 14 atividades.');
  });

  it('com revisão 2: diff contra a anterior, arquivos e link do zip do projeto', async () => {
    svc.get.mockImplementation(async (rev?: number) => (rev === 1 ? V1 : V2));
    svc.history.mockResolvedValue([V2, V1]);
    show();
    expect((await screen.findByTestId('agent-diff')).textContent).toBe('Desde a revisão anterior: 1 alterado(s), 1 novo(s), 0 removido(s).');
    expect(screen.getByRole('link', { name: 'Baixar .zip' }).getAttribute('href')).toBe('/abap/agent.zip?project=prj-01-cleansea');
    expect(screen.getByText('Gerado em 2026-12-20 10:15 por a@abap.local.', { exact: false })).toBeTruthy();
    expect(screen.getByTestId('agent-history').textContent).toContain('v1.0.1 · 2026-12-20 10:15 · a@abap.local · fábrica v1');
  });

  it('ação: gera e mostra o status (nada mudou = sem revisão nova)', async () => {
    svc.get.mockResolvedValue(V1);
    svc.generate.mockResolvedValue({ agent: V1, changed: false });
    show();
    fireEvent.click(await screen.findByRole('button', { name: 'Atualizar agente' }));
    expect((await screen.findByTestId('agent-status')).textContent).toBe('Nada mudou desde a v1.0.0: nenhuma revisão nova foi criada.');
    expect(svc.generate).toHaveBeenCalledWith('staff@abap.local');
  });

  it('erro: 404 de projeto vira ErrorState', async () => {
    svc.projectFrom.mockRejectedValue(new Response('Projeto inexistente.', { status: 404 }));
    show();
    expect(await screen.findByText('Não encontrado')).toBeTruthy();
  });
});

describe('/abap/agent.zip (A-R13)', () => {
  const args = (url: string) => ({ context: ctx(), request: new Request(`https://organon.test${url}`), params: {} }) as never;

  it('mesmo zip do ABAP: entradas <nome>/<path> e zipFiles do abap-core, byte a byte', async () => {
    svc.get.mockResolvedValue(V2);
    const res = (await zipRoute.loader(args('/abap/agent.zip?project=prj-01-cleansea'))) as Response;
    expect(res.headers.get('content-type')).toBe('application/zip');
    expect(res.headers.get('content-disposition')).toBe('attachment; filename="prj-01-cleansea-agent-1.0.1.zip"');
    expect(res.headers.get('cache-control')).toBe('no-store');
    const got = new Uint8Array(await res.arrayBuffer());
    const expected = zipFiles(V2.files.map((f) => ({ path: `${V2.name}/${f.path}`, content: f.content })));
    expect(Array.from(got)).toEqual(Array.from(expected));
  });

  it('404 quando o agente não foi gerado', async () => {
    svc.get.mockResolvedValue(null);
    await expect(zipRoute.loader(args('/abap/agent.zip'))).rejects.toMatchObject({ status: 404 });
  });
});
