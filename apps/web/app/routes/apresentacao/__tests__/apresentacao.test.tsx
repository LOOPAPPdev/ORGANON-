import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRoutesStub, Outlet } from 'react-router';
import Layout, { handle, headers, meta as layoutMeta } from '../layout';
import Guiada, { meta as guiadaMeta } from '../guiada';
import Roteiro from '../roteiro';
import ProtoLivre from '../app';
import routes from '../routes';
import { DEMO, readSeconds, READ } from '../data';

afterEach(() => { cleanup(); vi.useRealTimers(); });

function renderAt(url: string) {
  const Stub = createRoutesStub([
    {
      Component: () => <Outlet />,
      children: [{
        path: '/apresentacao',
        Component: Layout,
        children: [
          { index: true, Component: Guiada },
          { path: 'roteiro', Component: Roteiro },
          { path: 'app', Component: ProtoLivre },
        ],
      }],
    },
  ]);
  return render(<Stub initialEntries={[url]} />);
}

/** Toque ≥ 44: cada alvo usa um token de alvo/controle ou a escala Tailwind ≥ 11 (44). */
const TOUCH_RE = /(min-h-\[var\(--hit-min\)\]|h-\[var\(--hit-min\)\]|h-\[var\(--control-h-(md|lg)\)\]|min-h-\[var\(--control-h-(md|lg)\)\]|\b(min-h|h|size)-(11|12|13|14)\b|(min-h|h|size)-\[var\(--mobile-(fab|touch)\)\])/;
function expectTouch(root: HTMLElement) {
  const els = [...root.querySelectorAll<HTMLElement>('button, a[href], select')];
  expect(els.length).toBeGreaterThan(0);
  const small = els.filter((e) => !TOUCH_RE.test(e.className) && !TOUCH_RE.test(e.closest('label')?.className ?? ''));
  expect(small.map((e) => e.outerHTML.slice(0, 120))).toEqual([]);
}

const stepLabel = () => screen.getByText(/^Etapa \d+ de 12/).textContent;

describe('routes.ts', () => {
  it('declares /apresentacao, /roteiro and /app under one layout', () => {
    const [l] = routes;
    expect(l?.file).toBe('routes/apresentacao/layout.tsx');
    expect(l?.children?.map((c) => (c.index ? '' : c.path))).toEqual(['', 'roteiro', 'app']);
  });
  it('keeps noindex and hides the global chrome', () => {
    expect(handle.chrome).toBe('none');
    expect(headers()['X-Robots-Tag']).toBe('noindex, nofollow');
    expect(layoutMeta()).toContainEqual({ name: 'robots', content: 'noindex, nofollow' });
    expect(guiadaMeta()).toContainEqual({ name: 'robots', content: 'noindex, nofollow' });
  });
});

describe('/apresentacao (12 passos)', () => {
  it('shows the notice, SIMULADO and starts on step 1', async () => {
    renderAt('/apresentacao');
    expect((await screen.findByRole('note')).textContent).toMatch(/SIMULADO/);
    expect(screen.getAllByText('SIMULADO').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar apresentação' }));
    expect(stepLabel()).toMatch(/^Etapa 1 de 12/);
    expect(within(screen.getByRole('region', { name: 'Narração' })).getByRole('heading', { level: 1, name: 'Painel' })).toBeTruthy();
  });

  it('navigates all 12 steps with the keyboard and the timeline', async () => {
    renderAt('/apresentacao');
    fireEvent.click(await screen.findByRole('button', { name: 'Iniciar apresentação' }));
    for (let i = 2; i <= 12; i++) {
      fireEvent.keyDown(window, { key: 'ArrowRight' });
      expect(stepLabel()).toMatch(new RegExp(`^Etapa ${i} de 12`));
      expect(within(screen.getByRole('region', { name: 'Narração' })).getByRole('heading', { level: 1, name: DEMO[i - 1]!.title })).toBeTruthy();
    }
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(stepLabel()).toMatch(/^Etapa 11 de 12/);
    const tl = screen.getByRole('navigation', { name: 'Etapas' });
    expect(within(tl).getAllByRole('button')).toHaveLength(12);
    fireEvent.click(within(tl).getByRole('button', { name: 'Etapa 3: Medições' }));
    expect(stepLabel()).toMatch(/^Etapa 3 de 12/);
    expect(within(tl).getByRole('button', { name: 'Etapa 3: Medições' }).getAttribute('aria-current')).toBe('step');
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    for (let i = 4; i <= 12; i++) fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(screen.getByRole('heading', { name: 'Uma operação, um só lugar' })).toBeTruthy();
  });

  it('auto-plays and pauses with space', async () => {
    vi.useFakeTimers();
    renderAt('/apresentacao');
    await act(async () => { await vi.runOnlyPendingTimersAsync(); });
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar apresentação' }));
    const first = DEMO[0]!.beats;
    expect(screen.getByTestId('caption').textContent).toContain(first[0]!);
    await act(async () => { await vi.advanceTimersByTimeAsync(readSeconds(first[0]!) * 1000 + 10); });
    expect(screen.getByTestId('caption').textContent).toContain(first[1]!);
    fireEvent.keyDown(window, { key: ' ' });
    expect(screen.getByRole('button', { name: 'Reproduzir' })).toBeTruthy();
    await act(async () => { await vi.advanceTimersByTimeAsync(READ.maxS * 3 * 1000); });
    expect(screen.getByTestId('caption').textContent).toContain(first[1]!);
    fireEvent.keyDown(window, { key: ' ' });
    expect(screen.getByRole('button', { name: 'Pausar' })).toBeTruthy();
  });

  it('keeps touch targets ≥ 44 (classes)', async () => {
    renderAt('/apresentacao');
    fireEvent.click(await screen.findByRole('button', { name: 'Iniciar apresentação' }));
    expectTouch(document.body);
  });
});

describe('/apresentacao/roteiro', () => {
  it('lists the 12 steps, decisions and risks', async () => {
    renderAt('/apresentacao/roteiro');
    expect(await screen.findByRole('heading', { name: /12 etapas/, level: 1 })).toBeTruthy();
    expect(screen.getAllByRole('checkbox', { name: 'Etapa apresentada' })).toHaveLength(12);
    expect(screen.getByRole('heading', { name: 'Decisões a recolher do cliente' })).toBeTruthy();
    expect(screen.getAllByText('SIMULADO').length).toBeGreaterThan(0);
    fireEvent.click(screen.getAllByRole('checkbox', { name: 'Etapa apresentada' })[0]!);
    expect(window.localStorage.getItem('organon-apresentacao-roteiro')).toContain('true');
    expectTouch(document.body);
  });
});

describe('/apresentacao/app (protótipo 390×844)', () => {
  it('logs in by role and walks M01 → M02 → M05 with validation', async () => {
    renderAt('/apresentacao/app');
    const phone = await screen.findByRole('region', { name: /Protótipo CLEMA/ });
    expect(phone.getAttribute('data-device')).toBe('390x844');
    expect(phone.className).toContain('w-[var(--mobile-frame-w)]');
    expect(phone.className).toContain('h-[var(--mobile-frame-h)]');
    fireEvent.click(within(phone).getByRole('button', { name: /Felipe/ }));
    expect(within(phone).getByText('Resumo da empresa · Coletas')).toBeTruthy();
    expect(within(phone).getAllByText('SIMULADO').length).toBeGreaterThan(0);
    expect(within(phone).getByRole('img', { name: /Mapa estático/ })).toBeTruthy();
    fireEvent.click(within(phone).getByRole('button', { name: 'Abrir operação' }));
    expect(within(phone).getByRole('heading', { name: 'ANADOLU S' })).toBeTruthy();
    fireEvent.click(within(phone).getByRole('button', { name: /MEDIÇÃO/ }));
    const input = within(phone).getByLabelText('Medição PRE (m³)');
    fireEvent.change(input, { target: { value: 'abc' } });
    fireEvent.click(within(phone).getByRole('button', { name: 'Salvar PRE' }));
    expect(input.getAttribute('aria-invalid')).toBe('true');
    fireEvent.change(input, { target: { value: '16,5' } });
    fireEvent.click(within(phone).getByRole('button', { name: 'Salvar PRE' }));
    expect(within(phone).getByText('16.5 m³')).toBeTruthy();
    expectTouch(phone);
  });

  it('denies the painel to the driver and lists pending screens', async () => {
    renderAt('/apresentacao/app');
    fireEvent.click(await screen.findByRole('button', { name: 'Paulo · Motorista' }));
    const phone = screen.getByRole('region', { name: /Protótipo CLEMA/ });
    expect(within(phone).getByText(/Tela pendente/)).toBeTruthy(); // M10 é a home do Paulo (pendente)
    const pend = screen.getByRole('list', { name: 'Telas pendentes' });
    expect(within(pend).getAllByRole('listitem').length).toBe(10);
  });
});
