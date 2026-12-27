// @vitest-environment jsdom
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@organon/abap-core/server', () => import('./server-mock'));

import { emptySession, perMonthOf } from '@organon/abap-core/models';
import { applyDesign, DesignError, designCommandSchema, newDesign, type Design, type DesignCommand } from '@organon/abap-core/process';
import * as list from '../$projectId.diagnostico';
import * as page from '../$projectId.diagnostico.$modelId';
import { designCommandFrom, PROCESS_FIELDS } from '../lib/process-fields';
import { clientService, modelsFrom, runService, studyService } from './server-mock';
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
    for (const f of [() => page.loader(args({ role: 'guest' })), () => list.loader(args({ role: 'guest' })), () => list.action(args({ role: 'guest', fields: { intent: 'new' } })), () => page.action(args({ role: 'guest', fields: { intent: 'bring' } })), () => page.action(args({ role: 'guest', fields: { intent: 'package', side: 'as-is' } }))])
      expect(statusOf(await caught(f))).toBe(403);
    expect(svc.design).not.toHaveBeenCalled();
    expect(runService.start).not.toHaveBeenCalled();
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
