import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { createRoutesStub } from 'react-router';
import OrganonLanding, { action, clientAction } from '../index';
import * as copy from '../content/pt-BR';
import { deliverLead } from '../lib/lead.server';
import { parseLead } from '../lib/lead';

beforeAll(() => {
  vi.stubGlobal('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} });
  window.matchMedia ??= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never;
});
beforeEach(() => { (window as { dataLayer?: unknown[] }).dataLayer = []; });
afterEach(cleanup);

const events = () => ((window as unknown as { dataLayer: { event: string }[] }).dataLayer).map((e) => e.event);
const mount = (run: () => unknown = () => ({ ok: true })) => {
  const Stub = createRoutesStub([{ path: '/organon', Component: OrganonLanding, action: run as never }]);
  render(<Stub initialEntries={['/organon']} />);
  return screen.getByLabelText<HTMLInputElement>('Nome').form!;
};
const VALID = { nome: 'Ana', empresa: 'Acme', cargo: 'Analista', email: 'ana@acme.com.br', processo: 'Montar propostas' };
const fill = (form: HTMLFormElement, v: Record<string, string> = VALID) => {
  for (const [k, x] of Object.entries(v)) fireEvent.change(form.querySelector(`[name=${k}]`)!, { target: { value: x } });
  fireEvent.click(form.querySelector('[name=consentimento]')!);
};
const body = (v: Record<string, string>) => { const f = new FormData(); for (const [k, x] of Object.entries(v)) f.set(k, x); return f; };

/** Todas as frases do conteúdo, menos nomes acessíveis, dados pendentes e textos de estado do formulário. */
function strings(v: unknown): string[] {
  if (typeof v === 'string') return [v];
  if (v && typeof v === 'object') return Object.values(v).flatMap(strings);
  return [];
}

describe('texto', () => {
  const Stub = createRoutesStub([{ path: '/organon', Component: OrganonLanding }]);
  const host = document.createElement('div');
  host.innerHTML = renderToString(<Stub initialEntries={['/organon']} />);
  const text = host.textContent!.replaceAll('\u00a0', ' ');

  it('o HTML do servidor (sem JavaScript) contém todo o texto do briefing', () => {
    const { success: _s, sending: _e, errors: _x, ...form } = copy.form;
    const { brand, nav, course, hero, processCopy, diagnosis, criteria, meetings, workspace, followUp, deliverables, scope, faq, footer } = copy;
    const all = strings({ brand, nav, course, hero, processCopy, diagnosis, criteria, meetings, workspace, followUp, deliverables, scope, faq, footer, form })
      .filter((s) => !/^(dia-\d|processo|diagnostico|encontros|acompanhamento|escopo|perguntas)$/.test(s));
    expect(all.filter((s) => !text.includes(s))).toEqual([]);
  });
  it('sem marcador pendente, sem termo proibido e com um só H1', () => {
    expect(host.innerHTML).not.toMatch(/\{\{|null|undefined/);
    expect(text).not.toMatch(/transforme|potencialize|revolucione|impulsione|desbloqueie|solução completa|de ponta|inovador|sem esforço|próximo nível|blockchain|cripto|carteira/i);
    expect(host.querySelectorAll('h1')).toHaveLength(1);
  });
  it('todo link interno tem destino; todo CTA leva ao formulário', () => {
    const hrefs = [...host.querySelectorAll('a')].map((a) => a.getAttribute('href')!);
    expect(hrefs.filter((h) => !h.startsWith('#') || !host.querySelector(h))).toEqual([]);
    for (const a of host.querySelectorAll('a')) if (/^Solicitar/.test(a.textContent!)) expect(a.getAttribute('href')).toBe('#solicitar');
  });
  it('limites de caracteres (§5)', () => {
    const titles = [copy.hero, copy.processCopy, copy.diagnosis, copy.criteria, copy.meetings, copy.workspace, copy.followUp, copy.deliverables, copy.scope, copy.faq, copy.form].map((s) => s.title);
    expect(titles.filter((t) => t.length > 60)).toEqual([]);
    expect([...copy.processCopy.nodes.atual, ...copy.processCopy.nodes.proposto, ...copy.hero.loose, ...copy.hero.flow].filter((t) => t.length > 22)).toEqual([]);
  });
});

describe('antes/depois', () => {
  it('troca a versão e mostra a etapa escolhida', () => {
    mount();
    fireEvent.click(screen.getByRole('tab', { name: 'Processo proposto' }));
    const grid = within(screen.getByRole('group', { name: 'Regiões do processo' }));
    fireEvent.click(grid.getByRole('button', { name: /^Validação humana/ }));
    expect(grid.getByText('Editar o rascunho.')).toBeTruthy();
    expect(grid.queryByText('Formato irregular.')).toBeNull();
    expect(events().filter((e) => e === 'before_after_interaction')).toHaveLength(2);
  });
});

describe('SOT', () => {
  it('sem tema próprio: só o escuro do design system nas seções de contraste', () => {
    mount();
    const themes = [...document.querySelectorAll('[data-theme]')].map((e) => e.getAttribute('data-theme'));
    expect(new Set(themes)).toEqual(new Set(['dark']));
  });
  it('ambiente: Aprovar e Devolver mudam o estado da cena', () => {
    mount();
    const status = () => screen.getAllByRole('status').map((e) => e.textContent);
    fireEvent.click(screen.getByRole('button', { name: 'Aprovar' }));
    expect(status()).toContain('Resultado revisado');
    fireEvent.click(screen.getByRole('button', { name: 'Devolver' }));
    expect(status()).toContain('Editar o rascunho.');
    expect(events().filter((e) => e === 'implementation_demo_interaction')).toHaveLength(2);
  });
});

describe('formulário', () => {
  it('vazio: um erro por campo, ligado por aria-describedby, foco no primeiro', () => {
    const form = mount();
    fireEvent.submit(form);
    expect(screen.getAllByText('Preencha este campo.')).toHaveLength(5);
    const nome = screen.getByLabelText('Nome');
    expect(document.activeElement).toBe(nome);
    expect(document.getElementById(nome.getAttribute('aria-describedby')!)?.textContent).toBe('Preencha este campo.');
    expect(screen.getByText('Marque a caixa para podermos responder.')).toBeTruthy();
    expect(events()).not.toContain('diagnosis_form_submit');
  });
  it('sucesso só com confirmação do servidor; envio duplo bloqueado; analytics sem conteúdo', async () => {
    let release!: (v: unknown) => void;
    const run = vi.fn(() => new Promise((r) => { release = r; }));
    const form = mount(run);
    fill(form);
    fireEvent.submit(form);
    expect(await screen.findByRole('button', { name: 'Enviando…' })).toHaveProperty('disabled', true);
    fireEvent.submit(form);
    release({ ok: true });
    expect(await screen.findByText(copy.form.success, {}, { timeout: 5000 })).toBeTruthy();
    expect(run).toHaveBeenCalledTimes(1);
    expect(events()).toContain('diagnosis_form_submit');
    expect(events()).not.toContain('diagnosis_booked');
    expect(JSON.stringify((window as unknown as { dataLayer: unknown }).dataLayer)).not.toMatch(/Ana|Acme|propostas/);
    // The inner findByText may wait 5 s, and a loaded CI runner needs more than the 5 s default.
  }, 20_000);
  it('falha preserva os campos', async () => {
    const form = mount(() => ({ ok: false }));
    fill(form);
    fireEvent.submit(form);
    await waitFor(() => expect(screen.getByRole('alert').textContent).toMatch(/^Não foi possível enviar\. Seus dados continuam no formulário\. Tente novamente\.$/));
    for (const [k, v] of Object.entries(VALID)) expect(form.querySelector<HTMLInputElement>(`[name=${k}]`)!.value).toBe(v);
  });
  it('validação de e-mail e consentimento', () => {
    expect(parseLead(body({ ...VALID, email: 'ana@acme' })).errors).toEqual({ email: 'email', consentimento: 'consent' });
    expect(parseLead(body({ ...VALID, consentimento: 'sim' })).errors).toEqual({});
  });
});

describe('servidor', () => {
  const call = (v: Record<string, string>) => action({ request: new Request('https://o.test/organon', { method: 'POST', body: body(v) }), context: { cloudflare: { env: {} } }, params: {} } as never);
  beforeEach(() => { vi.spyOn(console, 'error').mockImplementation(() => {}); });
  afterEach(() => vi.restoreAllMocks());

  it('sem endereço de entrega configurado nunca diz que recebeu', async () => {
    const r = await call({ ...VALID, consentimento: 'sim' });
    expect(r.data).toEqual({ ok: false });
    expect(r.init?.status).toBe(502);
  });
  it('dados inválidos: 400', async () => { expect((await call({})).init?.status).toBe(400); });
  it('entrega por HTTPS; 5xx e queda contam como falha', async () => {
    const env = { ORGANON_FORM_ENDPOINT: 'https://crm.test/lead' };
    const send = vi.fn(async () => new Response(null, { status: 204 }));
    expect(await deliverLead(env, VALID, send as never)).toBe(true);
    expect(await deliverLead(env, VALID, (async () => new Response(null, { status: 500 })) as never)).toBe(false);
    expect(await deliverLead(env, VALID, (async () => { throw new TypeError('rede'); }) as never)).toBe(false);
    expect(await deliverLead({ ORGANON_FORM_ENDPOINT: 'http://crm.test' }, VALID, send as never)).toBe(false);
    expect(send).toHaveBeenCalledTimes(1);
  });
  it('queda de rede no cliente vira erro de envio', async () => {
    expect(await clientAction({ serverAction: () => Promise.reject(new TypeError('rede')) } as never)).toEqual({ ok: false });
  });
});
