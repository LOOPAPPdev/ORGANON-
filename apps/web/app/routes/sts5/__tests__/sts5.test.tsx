// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, screen, within } from '@testing-library/react';

vi.mock('@organon/abap-core/server', () => import('../../projects/__tests__/server-mock'));

import * as area from '../index';
import * as domain from '../$domain';
import { STS5_DOMAINS } from '../domains';
import { DOMAINS, newStudy, applyCommand, StudyError, studyCommandSchema, type StudyCommand } from '@organon/abap-core/sts5';
import { commandFrom, LIST_FIELDS, SECTION_FIELDS, toNumber } from '../lib/fields';
import { layoutMap } from '../lib/map-layout';
import { clientService, projectFrom, projectService, RunError, runService, studyService } from '../../projects/__tests__/server-mock';
import { bodyOf, ctx, formRequest, renderRoute, statusOf } from '../../projects/__tests__/helpers';

const P = 'prj-02-acme';
const waitUntil = vi.fn();
const context = (role: 'staff' | 'guest' = 'staff') => {
  const c = ctx(role, [P]);
  c.cloudflare.ctx = { waitUntil } as never;
  return c;
};
const args = (url: string, o: { fields?: Record<string, string>; role?: 'staff' | 'guest'; slug?: string } = {}) =>
  ({ context: context(o.role), params: { domain: o.slug }, request: o.fields ? formRequest(url, o.fields) : new Request(`http://localhost${url}`) }) as never;
const caught = async (f: () => unknown) => { try { return await f(); } catch (e) { return e; } };
const SEEN = `?projeto=${P}`;

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

describe('/sts5', () => {
  it('sem projeto, pede para escolher; mostra seis domínios e mantém a demonstração', async () => {
    projectService.list.mockResolvedValue([{ id: P, code: 'PRJ-02', name: 'Acme' }]);
    const d = await area.loader(args('/sts5'));
    expect(studyService.get).not.toHaveBeenCalled();
    renderRoute('/sts5', '/sts5', area, () => d);
    expect(await screen.findByRole('option', { name: 'PRJ-02 · Acme' })).toBeTruthy();
    expect(within(screen.getByRole('region', { name: 'Domínios' })).getAllByRole('listitem')).toHaveLength(6);
    expect(screen.getByRole('link', { name: 'Ver demonstração' }).getAttribute('href')).toBe('/polis/dashboard');
  });

  it('convidado não lê, não edita e não gera, mesmo com o próprio projeto', async () => {
    expect(statusOf(await caught(() => area.loader(args(`/sts5${SEEN}`, { role: 'guest' }))))).toBe(403);
    expect(statusOf(await caught(() => area.action(args(`/sts5${SEEN}`, { role: 'guest', fields: { intent: 'package' } }))))).toBe(403);
    expect(statusOf(await caught(() => domain.loader(args(`/sts5/mapping${SEEN}`, { role: 'guest', slug: 'mapping' }))))).toBe(403);
    expect(statusOf(await caught(() => domain.action(args(`/sts5/mapping${SEEN}`, { role: 'guest', slug: 'mapping', fields: { intent: 'add', list: 'actors', name: 'Ana' } }))))).toBe(403);
    expect(studyService.get).not.toHaveBeenCalled();
    expect(studyService.apply).not.toHaveBeenCalled();
    expect(runService.start).not.toHaveBeenCalled();
  });

  it('estudo novo: começa pelo problema e diz o que falta para o pacote', async () => {
    const d = await area.loader(args(`/sts5${SEEN}`));
    renderRoute('/sts5', `/sts5${SEEN}`, area, () => d);
    expect((await screen.findByRole('link', { name: 'Começar: Problema' })).getAttribute('href')).toBe(`/sts5/system-thinking?projeto=${P}#problema`);
    expect(screen.getByText('0 de 15 atividades concluídas.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Gerar pacote' })).toBeNull();
    expect(screen.getByText(/Falta concluir: Relações entre atores, Laços, Intervenções/)).toBeTruthy();
  });

  it('gerar pacote abre a execução; erro de regra aparece na tela', async () => {
    runService.start.mockResolvedValue({ run: { id: 'r1' }, created: true });
    const r = (await area.action(args(`/sts5${SEEN}`, { fields: { intent: 'package', key: 'chave-da-tela' } }))) as Response;
    expect(r.headers.get('location')).toBe(`/projects/${P}/runs/r1`);
    expect(runService.start).toHaveBeenCalledWith({ projectId: P, workflowId: 'sts5-package', input: {} }, 'pessoa@exemplo.test', 'chave-da-tela');
    expect(waitUntil).toHaveBeenCalledTimes(1);
    runService.start.mockRejectedValue(new RunError('client_required', 'Vincule um cliente.'));
    expect(bodyOf(await area.action(args(`/sts5${SEEN}`, { fields: { intent: 'package' } })))).toEqual({ error: 'Vincule um cliente.' });
  });

  it('403 vira uma tela clara, sem botão de tentar de novo', async () => {
    renderRoute('/sts5', '/sts5', area, () => { throw new Response('x', { status: 403 }); });
    expect(await screen.findByText('Sem acesso à área STS5')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('/sts5/:domain', () => {
  it('os endereços são os seis domínios; outro responde 404; sem projeto volta à área', async () => {
    expect(STS5_DOMAINS.map((d) => d.slug)).toEqual([...DOMAINS]);
    expect(statusOf(await caught(() => domain.loader(args(`/sts5/outro${SEEN}`, { slug: 'outro' }))))).toBe(404);
    expect(((await caught(() => domain.loader(args('/sts5/mapping', { slug: 'mapping' })))) as Response).headers.get('location')).toBe('/sts5');
    expect(projectFrom).not.toHaveBeenCalled();
  });

  it('atividade bloqueada mostra o que falta e nenhum formulário', async () => {
    const d = await domain.loader(args(`/sts5/dynamics${SEEN}`, { slug: 'dynamics' }));
    renderRoute('/sts5/:domain', `/sts5/dynamics${SEEN}`, domain, () => d);
    expect(await screen.findByText('Conclua antes: Hipótese dinâmica.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Salvar|Adicionar/ })).toBeNull();
  });

  it('grava pelo comando do domínio e mostra a recusa da regra', async () => {
    const post = (fields: Record<string, string>) => domain.action(args(`/sts5/mapping${SEEN}`, { slug: 'mapping', fields }));
    expect(bodyOf(await post({ intent: 'add', list: 'actors', name: 'Ana', role: '', interest: '' }))).toEqual({ ok: 'Item adicionado.' });
    expect(studyService.apply).toHaveBeenCalledWith('Cliente', { op: 'add', list: 'actors', item: { name: 'Ana', role: '', interest: '' } }, 'pessoa@exemplo.test');
    studyService.apply.mockRejectedValue(new StudyError('in_use', 'A1 está em uso por R3.'));
    const r = await post({ intent: 'remove', list: 'actors', id: 'A1' });
    expect([statusOf(r), bodyOf(r)]).toEqual([409, { error: 'A1 está em uso por R3.' }]);
    for (const bad of [{ intent: 'add', list: 'constructor' }, { intent: 'set', section: '__proto__' }, { intent: 'x' }]) expect(statusOf(await post(bad as never))).toBe(400);
  });
});

describe('formulário → comando', () => {
  const cmd = (f: Record<string, string>) => {
    const d = new FormData();
    for (const [k, v] of Object.entries(f)) d.set(k, v);
    return studyCommandSchema.parse(commandFrom(d)) as StudyCommand;
  };
  it('lê número no formato brasileiro e nunca troca texto inválido por zero', () => {
    expect([toNumber('0,25'), toNumber('1.250,5'), toNumber('1250.5'), toNumber(' '), toNumber('-20'), toNumber('1.000'), toNumber('0.250')]).toEqual([0.25, 1250.5, 1250.5, null, -20, 1000, 0.25]);
    expect(toNumber('dez')).toBeNaN();
  });

  it('os campos da tela preenchem um estudo inteiro, aceito pelo domínio', () => {
    const b = { basis: 'hipotese', source: '' };
    const steps: Record<string, string>[] = [
      { intent: 'set', section: 'problem', statement: 'Atraso', affected: 'Clientes', revision: '0' },
      { intent: 'set', section: 'boundary', inside: 'Operação\n\n Vendas ', outside: 'Transporte', revision: '1' },
      { intent: 'add', list: 'actors', name: 'Ana' }, { intent: 'add', list: 'actors', name: 'Beto' },
      { intent: 'add', list: 'ties', from: 'A1', to: 'A2', label: 'cobra', ...b },
      ...['Fila', 'Pressa', 'Erros'].map((name) => ({ intent: 'add', list: 'factors', name, ...b })),
      { intent: 'add', list: 'links', from: 'V4', to: 'V5', polarity: '+', ...b }, { intent: 'add', list: 'links', from: 'V5', to: 'V6', polarity: '+', delay: 'on', ...b }, { intent: 'add', list: 'links', from: 'V6', to: 'V4', polarity: '+', ...b },
      { intent: 'set', section: 'hypothesis', statement: 'A pressa gera erro.', revision: '11' },
      { intent: 'set', section: 'horizon', length: '24', unit: 'semanas', revision: '12' },
      { intent: 'add', list: 'stocks', name: 'Fila', initial: '1.000', ...b },
      { intent: 'add', list: 'flows', name: 'Entrega', from: 'S10', to: '', rate: 'proporcional', value: '0,1', of: 'S10', goal: '', ...b },
      { intent: 'add', list: 'scenarios', name: 'Mais rápido', flow: 'F11', percent: '20', assumption: 'Uma pessoa a mais' },
      { intent: 'add', list: 'interventions', problem: 'Atraso', mechanism: 'L8', point: '9', action: 'Reduzir pressa', effect: 'Menos erros', assumption: 'Equipe igual', criterion: 'Erros por semana', source: 'Entrevista' },
      { intent: 'add', list: 'statements', text: 'A fila cresceu', basis: 'fato', source: 'Planilha' },
      { intent: 'add', list: 'indicators', name: 'Prazo', baseline: '10', target: '5', current: '', measuredAt: '', source: 'Sistema' },
    ];
    const s = steps.reduce((acc, f) => applyCommand(acc, cmd(f)), newStudy('x'));
    expect(s.boundary.inside).toEqual(['Operação', 'Vendas']);
    expect(s.stocks[0]!.initial).toBe(1000);
    expect(s.flows[0]).toMatchObject({ from: 'S10', to: null, value: 0.1, goal: null });
    expect(s.links[1]!.delay).toBe(true);
    expect(s.horizon).toEqual({ length: 24, unit: 'semanas' });
    expect(() => applyCommand(s, cmd({ intent: 'add', list: 'stocks', name: 'Ruim', initial: 'dez', ...b }))).toThrow(StudyError);
    expect(Object.keys(LIST_FIELDS)).toHaveLength(10);
    expect(Object.keys(SECTION_FIELDS)).toHaveLength(5);
  });
});

describe('desenho do mapa', () => {
  const ring = (n: number, extra = 0) => ({
    nodes: Array.from({ length: n }, (_, i) => ({ id: `n${i}`, label: `Fator número ${i}` })),
    edges: Array.from({ length: n + extra }, (_, i) => (i < n ? { from: `n${i}`, to: `n${(i + 1) % n}`, pol: '+' as const } : { from: `n${i - n}`, to: `n${(i - n + 3) % n}`, pol: '-' as const })),
  });
  it('é igual no servidor e no navegador, e nenhuma ligação cruza outro nó em mapas comuns', () => {
    for (const [n, extra] of [[2, 0], [3, 0], [6, 2], [8, 3], [12, 3]] as const) {
      const a = layoutMap(ring(n, extra));
      expect(layoutMap(ring(n, extra))).toEqual(a);
      expect([a.errors, a.hidden], `${n} nós`).toEqual([0, 0]);
    }
  });
  it('dois efeitos opostos no mesmo fator chegam por lados diferentes: nenhum sinal some', () => {
    const m = layoutMap({ nodes: ['Atraso', 'Horas extras', 'Cansaço'].map((label, i) => ({ id: `n${i}`, label })), edges: [{ from: 'n0', to: 'n1', pol: '+' }, { from: 'n1', to: 'n0', pol: '-' }, { from: 'n1', to: 'n2', pol: '+' }, { from: 'n2', to: 'n0', pol: '+' }] });
    expect([m.errors, m.hidden]).toEqual([0, 0]);
  });
  it('no limite (24 nós, 60 ligações) responde rápido e desenha tudo', () => {
    const big = { ...ring(24), edges: Array.from({ length: 60 }, (_, i) => ({ from: `n${i % 24}`, to: `n${(i * 7 + 5) % 24}` })).filter((e) => e.from !== e.to) };
    layoutMap(ring(6));
    const t = performance.now();
    const m = layoutMap(big);
    const ms = performance.now() - t;
    expect(ms).toBeLessThan(400);
    expect(m.edges).toHaveLength(big.edges.length);
  });
});

it('cliente vinculado é lido só do projeto conferido', async () => {
  await area.loader(args(`/sts5${SEEN}`));
  expect(clientService.ofProject).toHaveBeenCalledWith(P);
});
