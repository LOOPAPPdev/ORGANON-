// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import type { Graph } from '../lib/diagram';
import { ctx, renderRoute } from './helpers';

afterEach(cleanup);

const svc = vi.hoisted(() => ({ projectFrom: vi.fn(), listEvaluated: vi.fn(), listFull: vi.fn(), fromGovernance: vi.fn() }));
vi.mock('@organon/abap-core/server', async (orig) => ({
  ...(await orig<typeof import('@organon/abap-core/server')>()),
  projectFrom: svc.projectFrom,
  serviceFrom: () => ({ listEvaluated: svc.listEvaluated }),
  modelsFrom: () => ({ listFull: svc.listFull }),
  projectsFrom: () => ({ list: async () => [] }),
}));
vi.mock('../lib/diagram', async (orig) => ({
  ...(await orig<typeof import('../lib/diagram')>()),
  fromGovernance: svc.fromGovernance,
}));

const canvas = await import('../canvas');
const showcase = await import('../showcase');

const GRAPH: Graph = {
  id: 'gov',
  title: 'PRJ-01 · CleanSea',
  status: 'operacional',
  lanes: ['Governança'],
  groups: [{ id: 'F1', label: 'Fase 1' }],
  notes: [],
  nodes: [
    { id: 'ACT-01', type: 'process', label: 'Kick-off', subtitle: 'ACT-01', lane: 'Governança', group: 'F1', order: 1, status: 'DONE', data: { owner: 'Ana' }, href: '/projects/prj-01-cleansea/activities/ACT-01' },
    { id: 'ACT-02', type: 'process', label: 'Diagnóstico', subtitle: 'ACT-02', lane: 'Governança', group: 'F1', order: 2, status: 'IN PROGRESS', unvalidated: true, data: { owner: 'Bia' } },
  ],
  edges: [{ id: 'e1', from: 'ACT-01', to: 'ACT-02', kind: 'dependency' }],
};

beforeEach(() => {
  svc.projectFrom.mockResolvedValue({ id: 'prj-01-cleansea', code: 'PRJ-01', name: 'CleanSea' });
  svc.listEvaluated.mockResolvedValue([]);
  svc.listFull.mockResolvedValue([]);
  svc.fromGovernance.mockReturnValue(GRAPH);
});

const showCanvas = (url = '/abap/canvas?project=prj-01-cleansea') => renderRoute({ path: '/abap/canvas', url, Component: canvas.default, loader: canvas.loader, ErrorBoundary: canvas.ErrorBoundary, context: ctx() });

describe('/abap/canvas (A-R16)', () => {
  it('abre na visão Diagrama complexo com nós, conectores e estrutura textual', async () => {
    showCanvas();
    expect((await screen.findByRole('heading', { level: 1 })).textContent).toBe('PRJ-01 · CleanSea — Diagrama complexo');
    const svg = screen.getByRole('group', { name: 'Diagrama: PRJ-01 · CleanSea' });
    expect(within(svg).getAllByRole('button')).toHaveLength(2);
    expect(within(screen.getByTestId('outline')).getAllByRole('button')).toHaveLength(2);
    expect(screen.getByRole('tab', { name: 'Diagrama complexo' }).getAttribute('aria-selected')).toBe('true');
  });

  it('selecionar um nó mostra o inspector com dados, relações e link de edição', async () => {
    showCanvas();
    const node = await screen.findByRole('button', { name: /ATIVIDADE · ACT-01.*Kick-off/ });
    // Accessible name comes from the visible text (no aria-label that could diverge from it).
    expect(node.getAttribute('aria-label')).toBeNull();
    fireEvent.click(node);
    await screen.findByRole('link', { name: /Abrir ACT-01/ });
    const data = screen.getByTestId('inspector-data');
    expect(within(data).getByText('Kick-off')).toBeTruthy();
    expect(within(data).getByText('Ana')).toBeTruthy();
    expect(within(data).getByRole('button', { name: 'ACT-02' })).toBeTruthy();
    expect(within(data).getByRole('link', { name: /Abrir ACT-01/ }).getAttribute('href')).toBe('/projects/prj-01-cleansea/activities/ACT-01');
  });

  it('trocar de visão mantém a seleção (tutorial na etapa do nó selecionado)', async () => {
    showCanvas('/abap/canvas?project=prj-01-cleansea&node=ACT-02');
    fireEvent.click(await screen.findByRole('tab', { name: 'Tutorial' }));
    expect((await screen.findByTestId('tutorial-position')).textContent).toContain('Etapa 2 de 2');
    fireEvent.click(screen.getByRole('button', { name: '← Anterior' }));
    await waitFor(() => expect(screen.getByTestId('tutorial-position').textContent).toContain('Etapa 1 de 2'));
  });

  it('zoom limitado e metanota sob demanda', async () => {
    showCanvas();
    const plus = await screen.findByRole('button', { name: 'Aumentar zoom' });
    for (let i = 0; i < 15; i += 1) fireEvent.click(plus);
    expect(screen.getByTestId('zoom-level').textContent).toBe('200%');
    fireEvent.click(screen.getByRole('button', { name: 'Metanota: Context bar' }));
    expect((await screen.findByTestId('metanote')).getAttribute('data-component')).toBe('context-bar');
  });

  it('erro de acesso vira ErrorState', async () => {
    svc.projectFrom.mockRejectedValue(new Response('x', { status: 403 }));
    showCanvas();
    expect(await screen.findByText('Sem acesso a este projeto')).toBeTruthy();
  });
});

describe('/abap/showcase (A-R17)', () => {
  it('renderiza o catálogo do @organon/ui com componentes vivos', async () => {
    renderRoute({ path: '/abap/showcase', url: '/abap/showcase', Component: showcase.default });
    const list = await screen.findByTestId('ui-catalog');
    expect(list.querySelectorAll('[data-component]').length).toBeGreaterThanOrEqual(10);
    expect(screen.getByRole('table', { name: 'Exemplo de tabela ordenável' })).toBeTruthy();
    expect(screen.getByRole('switch', { name: /Leitura automática/ })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Abrir diálogo' }));
    expect(await screen.findByRole('dialog')).toBeTruthy();
  });
});
