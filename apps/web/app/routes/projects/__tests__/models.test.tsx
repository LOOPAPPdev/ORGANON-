import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DIAGNOSTIC_TEMPLATE } from '@organon/abap-core/models';

vi.mock('@organon/abap-core/server', () => import('./server-mock'));

import * as models from '../$projectId.models';
import * as model from '../$projectId.models.$modelId';
import { forbidden, renderRoute } from './helpers';

afterEach(cleanup);
const P = 'prj-02-acme';
const project = { id: P, code: 'PRJ-02', name: 'Acme' };

describe('/models (A-R10)', () => {
  it('vazio + modelos de interface para quem escreve', async () => {
    renderRoute('/projects/:projectId/models', `/projects/${P}/models`, models, () => ({
      project, canWrite: true, models: [], templates: [{ id: 'diag', name: 'Diagnóstico de processos', version: '1', outputs: ['AS-IS'], stages: ['A · Contexto'] }],
    }));
    expect(await screen.findByText('Nenhum modelo ainda')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Novo diagnóstico' })).toBeTruthy();
  });
  it('lista DIAG/ORG/FLW com links por projeto; leitura sem formulários', async () => {
    renderRoute('/projects/:projectId/models', `/projects/${P}/models`, models, () => ({
      project, canWrite: false, templates: [],
      models: [
        { id: 'DIAG-01', kind: 'diagnostic', title: 'Diagnóstico', status: 'rascunho', updatedAt: '2026-12-01T10:00', updatedBy: 'ana' },
        { id: 'FLW-01', kind: 'flow', title: 'Fluxo de compras', status: 'rascunho', updatedAt: '2026-12-02T10:00', updatedBy: 'ana' },
      ],
    }));
    const list = await screen.findByTestId('model-list');
    expect(within(list).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual([`/projects/${P}/models/DIAG-01`, `/projects/${P}/models/FLW-01`]);
    expect(screen.queryByText('Importar modelo (JSON)')).toBeNull();
  });
  it('403', async () => {
    renderRoute('/projects/:projectId/models', `/projects/${P}/models`, models, forbidden);
    expect(await screen.findByText('Sem acesso a este projeto')).toBeTruthy();
  });
});

const flow = {
  id: 'FLW-01', kind: 'flow', title: 'Fluxo de compras', status: 'rascunho', source: 'import:flw.json', updatedAt: '2026-12-02T10:00:00Z', updatedBy: 'ana', templateId: null,
  data: {
    id: 'FLW-01', title: 'Fluxo de compras', version: '1.0', type: 'AS-IS', status: 'rascunho', context: {}, phases: [],
    steps: [
      { id: 'S1', number: 1, title: 'Pedir', detail: '', owner: 'Ana', output: 'Pedido', source: 'doc', area: 'Compras' },
      { id: 'S2', number: 2, title: 'Aprovar', detail: '', owner: 'Bia', output: 'Aprovação', source: 'doc', area: 'Financeiro' },
    ],
    documents: [], assumptions: ['Volume estável'], outstanding: [],
  },
};

describe('/models/:modelId (A-R11)', () => {
  const path = '/projects/:projectId/models/:modelId';
  it('fluxo abre no canvas; selecionar nó mostra o Inspector', async () => {
    renderRoute(path, `/projects/${P}/models/FLW-01`, model, () => ({ project, model: flow, canWrite: true }));
    const canvas = await screen.findByTestId('model-diagram');
    const nodes = canvas.querySelectorAll('[data-node-id]');
    expect(nodes.length).toBeGreaterThanOrEqual(2);
    fireEvent.click(nodes[0]!);
    expect(screen.getByTestId('inspector')).toBeTruthy();
    expect(screen.getByRole('table', { name: 'Etapas do fluxo FLW-01' })).toBeTruthy();
    expect(screen.getByText('Volume estável')).toBeTruthy();
  });
  it('trocar a visão mantém os mesmos nós do grafo (Estrutura)', async () => {
    renderRoute(path, `/projects/${P}/models/FLW-01`, model, () => ({ project, model: flow, canWrite: true }));
    const structure = await screen.findByTestId('model-structure');
    const before = structure.querySelectorAll('li').length;
    fireEvent.click(screen.getByRole('tab', { name: 'Diagrama complexo' }));
    expect(screen.getByTestId('model-structure').querySelectorAll('li').length).toBe(before);
  });
  it('diagnóstico: questionário por etapa e abas de saída', async () => {
    const diag = {
      id: 'DIAG-01', kind: 'diagnostic', title: 'Diagnóstico', status: 'rascunho', source: 'template', updatedAt: '2026-12-02T10:00:00Z', updatedBy: 'ana', templateId: DIAGNOSTIC_TEMPLATE,
      data: { schema_version: '1.0.0', session_id: 's1', organization: { name: 'Acme' }, questionnaire: { current_stage: 'A', answers: {} }, sources: [] },
    };
    renderRoute(path, `/projects/${P}/models/DIAG-01`, model, () => ({ project, model: diag, canWrite: true }));
    expect(await screen.findByRole('navigation', { name: 'Etapas do questionário' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Salvar etapa' })).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Plano adaptativo' }));
    expect(screen.getByTestId('adaptive-plan').querySelectorAll('li').length).toBeGreaterThan(0);
  });
  it('404 de modelo', async () => {
    renderRoute(path, `/projects/${P}/models/FLW-99`, model, () => {
      throw new Response('Modelo não encontrado neste projeto', { status: 404 });
    });
    expect(await screen.findByText('Não encontrado')).toBeTruthy();
  });
});
