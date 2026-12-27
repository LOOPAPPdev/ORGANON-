// @vitest-environment jsdom
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@organon/abap-core/server', () => import('./server-mock'));

import { emptySession, perMonthOf } from '@organon/abap-core/models';
import { applyDesign, DesignError, designCommandSchema, newDesign, type Design, type DesignCommand } from '@organon/abap-core/process';
import * as list from '../$projectId.diagnostico';
import * as page from '../$projectId.diagnostico.$modelId';
import { designCommandFrom, PROCESS_FIELDS } from '../lib/process-fields';
import { clientService, modelsFrom, ProcessError, processService, runService, studyService } from './server-mock';
import { bodyOf, ctx, formRequest, renderRoute, statusOf } from './helpers';

const P = 'prj-02-acme';
const URL_ = `/projects/${P}/diagnostico/DIAG-01`;
const waitUntil = vi.fn();
const svc = { get: vi.fn(), listFull: vi.fn(), createFromTemplate: vi.fn(), design: vi.fn() };
const args = (o: { parte?: string; id?: string; fields?: Record<string, string>; role?: 'staff' | 'guest' } = {}) => {
  const context = ctx(o.role, [P]);
  context.cloudflare.ctx = { waitUntil } as never;
  return { context, params: { projectId: P, modelId: o.id ?? 'DIAG-01', parte: o.parte }, request: o.fields ? formRequest(URL_, o.fields) : new Request(`http://localhost${URL_}`) } as never;
};
const caught = async (f: () => unknown) => { try { return await f(); } catch (e) { return e; } };

const cmd = (f: Record<string, string>) => {
  const d = new FormData();
  for (const [k, v] of Object.entries(f)) d.set(k, v);
  return designCommandSchema.parse(designCommandFrom(d)) as DesignCommand;
};
const b = { basis: 'hipotese', source: '' };
const FORMS: Record<string, string>[] = [
  { intent: 'add', list: 'steps', kind: 'tarefa', name: 'Digitar pedido', actor: 'Vendas', minutes: '12,5', system: '', next: '', ...b },
  { intent: 'add', list: 'steps', kind: 'decisao', name: 'Está certo?', actor: 'Operação', minutes: '', system: '', next: 'fim', no: 'P1', ...b },
  { intent: 'add', list: 'problems', text: 'Digitação dupla', step: 'P1', ...b },
  { intent: 'add', list: 'changes', kind: 'automatizar', step: 'P1', minutes: '1', system: '', solves: 'G3', effect: 'Menos digitação', assumption: 'Pedido digital', criterion: 'Tempo', lever: 'I9' },
];
const design = (n = FORMS.length): Design => FORMS.slice(0, n).reduce((d, f) => applyDesign(d, cmd(f), newDesign), newDesign());
const model = (d?: Design) => {
  const data = emptySession('Acme', 's1', '2026-12-27');
  data.questionnaire.answers.frequency_month = { value: 100, origin: 'consultant', verification: 'needs_review' } as never;
  data.questionnaire.answers.activities = { value: 'Receber - Vendas\nEntregar - Operação', origin: 'consultant', verification: 'needs_review' } as never;
  return { id: 'DIAG-01', projectId: P, kind: 'diagnostic', title: 't', templateId: null, status: 'x', source: 's', updatedAt: '2026-12-27T10:00:00Z', updatedBy: 'ana', data: d ? { ...data, design: d } : data };
};
const show = async (parte?: string) => {
  const d = await page.loader(args({ parte }));
  renderRoute('/projects/:projectId/diagnostico/:modelId/:parte?', `${URL_}${parte ? `/${parte}` : ''}`, page, () => d);
  await screen.findByTestId('saved');
};

beforeEach(() => {
  vi.clearAllMocks();
  modelsFrom.mockReturnValue(svc);
  svc.get.mockResolvedValue(model(design()));
  clientService.ofProject.mockResolvedValue({ id: 'c', name: 'C' });
});
afterEach(cleanup);

describe('acesso', () => {
  it('convidado não lê, não edita e não gera; endereço errado responde 404', async () => {
    for (const f of [() => page.loader(args({ role: 'guest' })), () => list.loader(args({ role: 'guest' })), () => list.action(args({ role: 'guest', fields: { intent: 'new' } })), () => page.action(args({ role: 'guest', fields: { intent: 'bring' } })), () => page.action(args({ role: 'guest', fields: { intent: 'package', side: 'as-is' } })), ...['publish', 'case-start', 'case-decide', 'case-cancel', 'case-retry', 'sync'].map((intent) => () => page.action(args({ role: 'guest', fields: { intent } })))])
      expect(statusOf(await caught(f))).toBe(403);
    expect(svc.design).not.toHaveBeenCalled();
    expect(runService.start).not.toHaveBeenCalled();
    expect(processService.sync).not.toHaveBeenCalled();
    expect(statusOf(await caught(() => page.loader(args({ parte: 'outra' }))))).toBe(404);
    expect(statusOf(await caught(() => page.loader(args({ id: '../x' }))))).toBe(404);
    svc.get.mockResolvedValue({ ...model(), kind: 'org' });
    expect(statusOf(await caught(() => page.loader(args())))).toBe(404);
  });
});

describe('formulário → comando', () => {
  it('os campos da tela montam o processo, aceito pelo domínio', () => {
    const d = design();
    expect(d.steps).toMatchObject([{ kind: 'tarefa', minutes: 12.5, next: null, no: null }, { kind: 'decisao', minutes: null, next: 'fim', no: 'P1' }]);
    expect(d.changes[0]).toMatchObject({ kind: 'automatizar', step: 'P1', minutes: 1, lever: 'I9' });
  });
  it('só envia os campos do tipo escolhido; intenção estranha é recusada', () => {
    expect(designCommandFrom((() => { const f = new FormData(); for (const [k, v] of Object.entries({ intent: 'add', list: 'changes', kind: 'remover', step: 'P1', name: 'resto', minutes: '9' })) f.set(k, v); return f; })())).toMatchObject({ item: { kind: 'remover', step: 'P1' } });
    for (const l of ['constructor', '__proto__', '']) { const f = new FormData(); f.set('intent', 'add'); f.set('list', l); expect(designCommandFrom(f)).toBeNull(); }
    for (const fields of Object.values(PROCESS_FIELDS)) expect(fields.length).toBeGreaterThan(0);
  });
});

describe('telas', () => {
  it('lista: diagnósticos do projeto, com o ponto em que cada um está', async () => {
    svc.listFull.mockResolvedValue([model(), { ...model(design()), id: 'DIAG-02' }, { ...model(), kind: 'org', id: 'ORG-01' }]);
    const d = await list.loader(args());
    renderRoute('/projects/:projectId/diagnostico', `/projects/${P}/diagnostico`, list, () => d);
    expect(within(await screen.findByTestId('diagnostics')).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual([URL_, `${URL_.slice(0, -1)}2`]);
    expect(screen.getByText(/AS-IS ainda vazio/)).toBeTruthy();
    expect(screen.getByText(/2 etapas · 1 mudança/)).toBeTruthy();
  });

  it('vazio: oferece trazer das respostas; TO-BE e resultado dizem o que falta', async () => {
    svc.get.mockResolvedValue(model());
    await show();
    expect(screen.getByRole('button', { name: 'Trazer 2 etapas das respostas' })).toBeTruthy();
    expect(within(screen.getByTestId('trail')).getAllByText('Falta o AS-IS')).toHaveLength(2);
    cleanup();
    await show('to-be');
    expect(screen.getByRole('link', { name: 'Abrir o AS-IS' }).getAttribute('href')).toBe(`${URL_}/as-is`);
    expect(screen.queryByRole('button', { name: /Adicionar/ })).toBeNull();
  });

  it('AS-IS: o tipo escolhido troca os campos; editar abre com os dados atuais', async () => {
    await show('as-is');
    const box = screen.getByTestId('list-steps');
    fireEvent.click(within(box).getByRole('button', { name: 'Adicionar etapa' }));
    const form = within(screen.getByTestId('new-steps'));
    expect(form.queryByLabelText('Se não, vai para')).toBeNull();
    fireEvent.change(form.getByLabelText('Tipo'), { target: { value: 'decisao' } });
    expect(form.getByLabelText('Se não, vai para')).toBeTruthy();
    fireEvent.click(within(box).getByRole('button', { name: 'Editar P1' }));
    const edit = within(screen.getByTestId('edit-steps'));
    expect((edit.getByLabelText('Etapa', { exact: false }) as HTMLInputElement).value).toBe('Digitar pedido');
    expect((edit.getByLabelText(/Minutos por vez/) as HTMLInputElement).value).toBe('12,5');
    expect(document.activeElement).toBe(screen.getByTestId('edit-steps'));
    expect(within(box).queryByRole('button', { name: 'Subir P1' })).toBeNull();
    expect(screen.getAllByText('Não').length).toBeGreaterThan(0);
  });

  it('TO-BE: mostra o que resolve e avisa se a intervenção do STS5 sumiu', async () => {
    await show('to-be');
    expect(screen.getByText('STS5 I9: não existe mais no estudo')).toBeTruthy();
    cleanup();
    studyService.get.mockResolvedValueOnce({ study: { interventions: [{ id: 'I9', action: 'Limitar horas' }] } });
    await show('to-be');
    expect(screen.getByText('STS5 I9: Limitar horas')).toBeTruthy();
  });

  it('resultado: sem tempo informado mostra traço, nunca zero; gera os dois documentos e baixa o BPMN', async () => {
    await show('resultado');
    const row = within(screen.getByTestId('numbers')).getByRole('row', { name: /Horas de pessoas por mês/ });
    expect(row.textContent).toBe('Horas de pessoas por mês———');
    expect(screen.getByRole('button', { name: 'Gerar documento E4 · TO-BE' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Baixar BPMN do TO-BE' }).getAttribute('href')).toBe(`/api/v1/projects/${P}/diagnostics/DIAG-01/bpmn?side=to-be`);
    cleanup();
    clientService.ofProject.mockResolvedValue(null);
    await show('resultado');
    expect(screen.queryByRole('button', { name: /^Gerar/ })).toBeNull();
    expect(screen.getByRole('link', { name: 'vincule um cliente ao projeto' })).toBeTruthy();
  });
});

describe('gravação', () => {
  it('avisa as ligações perdidas; devolve o texto digitado quando outra pessoa mudou o item', async () => {
    svc.design.mockResolvedValue({ model: model(), lost: 1 });
    expect(bodyOf(await page.action(args({ fields: { intent: 'bring' } })))).toEqual({ ok: 'Etapas trazidas. 1 ligação do diagrama não coube: confira o caminho.' });
    svc.design.mockRejectedValue(new DesignError('stale', 'Outra pessoa mudou este item.'));
    const r = await page.action(args({ fields: { ...FORMS[0]!, intent: 'edit', id: 'P1', rev: '1' } }));
    expect(statusOf(r)).toBe(409);
    expect((bodyOf(r) as { typed: { text: string }[] }).typed.map((t) => t.text)).toContain('Digitar pedido');
    expect(statusOf(await page.action(args({ fields: { intent: 'x' } })))).toBe(400);
  });

  it('gerar usa uma chave por documento e o diagnóstico da tela', async () => {
    runService.start.mockResolvedValue({ run: { id: 'r1' }, created: true });
    const r = (await page.action(args({ fields: { intent: 'package', side: 'to-be', key: 'k1' } }))) as Response;
    expect(r.headers.get('location')).toBe(`/projects/${P}/runs/r1`);
    expect(runService.start).toHaveBeenCalledWith({ projectId: P, workflowId: 'to-be-package', input: { modelId: 'DIAG-01' } }, 'pessoa@exemplo.test', 'k1-to-be');
    expect(waitUntil).toHaveBeenCalledTimes(1);
    expect(statusOf(await page.action(args({ fields: { intent: 'package', side: 'outro' } })))).toBe(400);
    expect(perMonthOf(model().data as never)).toBe(100);
  });
});

describe('execução no Flowable', () => {
  const version = { id: 'v', version: 1, name: 'Pedidos', status: 'published', error: null, publishedBy: 'ana', createdAt: '2026-12-27T10:00:00Z', steps: 2 };
  const task = { id: 't1', step: 'P1', name: 'Digitar pedido', actor: 'Vendas', decision: false, auto: true, status: 'open', answer: null, note: null, decidedBy: null, decidedAt: null };
  const item = { id: 'c1', title: 'Pedido 42', status: 'active', error: null, version: 1, createdBy: 'ana', createdAt: '2026-12-27T10:00:00Z', finishedAt: null, waiting: false, tasks: [task] };
  beforeEach(() => ((processService.configured = true), processService.list.mockResolvedValue({ versions: [version], instances: [item] }), processService.latest.mockResolvedValue({ name: 'x', stepsJson: '[]' })));

  it('mostra versão, caso e etapa atual; etapa automática pede confirmação; o desenho mudou', async () => {
    await show('execucao');
    expect(screen.getByTestId('version-status').dataset.status).toBe('published');
    expect(within(screen.getByRole('list', { name: 'Caminho percorrido' })).getByText(/P1 · Digitar pedido/)).toBeTruthy();
    expect(screen.getByText(/automação ainda não está ligada/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Publicar de novo' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Concluir etapa' })).toBeTruthy();
  });
  it('decisão pede sim ou não; caso recusado diz o motivo', async () => {
    processService.list.mockResolvedValue({ versions: [version], instances: [{ ...item, tasks: [{ ...task, decision: true, auto: false }] }, { ...item, id: 'c2', title: 'Outro', status: 'failed', error: 'O Flowable respondeu HTTP 404.', tasks: [] }] });
    await show('execucao');
    expect(screen.getByRole('button', { name: 'Sim' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Não' })).toBeTruthy();
    expect(screen.getByText('O Flowable respondeu HTTP 404.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Tentar de novo: Outro' })).toBeTruthy();
  });
  it('motor parado: avisa que nada se perdeu; sem configuração: não oferece ações', async () => {
    processService.list.mockResolvedValue({ versions: [version], instances: [{ ...item, status: 'starting', waiting: true, error: 'O Flowable não respondeu.', tasks: [] }] });
    await show('execucao');
    expect(screen.getByTestId('engine').textContent).toContain('O Flowable não respondeu. Nada se perdeu');
    cleanup();
    processService.configured = false;
    await show('execucao');
    expect(screen.getByText(/não está ligado neste ambiente/)).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });
  it('grava primeiro e envia ao motor depois da resposta; recusa vira aviso', async () => {
    processService.start.mockResolvedValue({});
    await page.action(args({ fields: { intent: 'case-start', title: 'Pedido 42', key: 'chave-123' } }));
    expect(processService.start).toHaveBeenCalledWith(P, 'DIAG-01', 'Pedido 42', 'pessoa@exemplo.test', 'chave-123');
    await page.action(args({ fields: { intent: 'case-decide', case: 'c1', task: 't1', answer: 'nao', note: 'ok' } }));
    expect(processService.decide).toHaveBeenCalledWith(P, 'c1', 't1', { answer: 'nao', note: 'ok' }, 'pessoa@exemplo.test');
    expect(processService.sync).toHaveBeenCalledTimes(2);
    expect(waitUntil).toHaveBeenCalledTimes(2);
    processService.decide.mockRejectedValueOnce(new ProcessError('already_decided', 'Outra pessoa já concluiu esta etapa.'));
    expect(bodyOf(await page.action(args({ fields: { intent: 'case-decide', case: 'c1', task: 't1' } })))).toEqual({ error: 'Outra pessoa já concluiu esta etapa.' });
    expect(statusOf(await page.action(args({ fields: { intent: 'case-start', title: '' } })))).toBe(400);
  });
});
