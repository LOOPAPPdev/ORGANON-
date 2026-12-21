import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Prototype } from '../prototype/Prototype';
import { AI_UNKNOWN, AIQ, SCREENS, type RoleKey, type ScreenId } from '../data';

afterEach(() => { cleanup(); vi.useRealTimers(); });

const phone = () => screen.getByRole('region', { name: /Protótipo CLEMA/ });
const open = (screenId: ScreenId, role: RoleKey = 'felipe', extra: Record<string, unknown> = {}) =>
  render(<Prototype role={role} screen={screenId} {...extra} />);

/** Toque ≥ 44 (classes), igual ao teste das rotas. */
const TOUCH_RE = /(min-h-\[var\(--hit-min\)\]|h-\[var\(--hit-min\)\]|h-\[var\(--control-h-(md|lg)\)\]|min-h-\[var\(--control-h-(md|lg)\)\]|(min-h|h|size)-(11|12|13|14)|(min-h|h|size)-\[var\(--mobile-(fab|touch)\)\])/;
const expectTouch = (root: HTMLElement) => {
  const small = [...root.querySelectorAll<HTMLElement>('button, a[href], select')]
    .filter((e) => !TOUCH_RE.test(e.className) && !TOUCH_RE.test(e.closest('label')?.className ?? ''));
  expect(small.map((e) => e.outerHTML.slice(0, 120))).toEqual([]);
};

describe('every CLEMA screen is built on the SOT', () => {
  const ids = (Object.keys(SCREENS) as ScreenId[]).filter((k) => k !== 'login');
  it.each(ids)('%s renders without the pending placeholder, with touch ≥ 44', (id) => {
    open(id);
    expect(within(phone()).queryByText(/Tela pendente/)).toBeNull();
    expect(phone().querySelector(`[data-screen-label^="${SCREENS[id].code}"]`)).not.toBeNull();
    expectTouch(phone());
  });
});

describe('M03 Nova operação', () => {
  it('finds a recurring vessel, autofills and validates', () => {
    open('nova', 'cecilia');
    const p = phone();
    fireEvent.change(within(p).getByLabelText('Buscar navio (nome ou IMO)'), { target: { value: 'STAR' } });
    fireEvent.click(within(p).getByRole('button', { name: /STAR GENESIS/ }));
    expect((within(p).getByLabelText('Agência') as HTMLInputElement).value).toBe('CARGONAVE');
    fireEvent.click(within(p).getByRole('button', { name: 'Abrir operação' }));
    expect(within(p).getByLabelText('ETB (dd/mm)').getAttribute('aria-invalid')).toBe('true');
    fireEvent.change(within(p).getByLabelText('ETB (dd/mm)'), { target: { value: '20/11' } });
    fireEvent.change(within(p).getByLabelText('ETC (dd/mm)'), { target: { value: '19/11' } });
    fireEvent.change(within(p).getByLabelText('Sludge previsto (m³)'), { target: { value: '15' } });
    fireEvent.click(within(p).getByRole('button', { name: 'Abrir operação' }));
    expect(within(p).getByLabelText('ETC (dd/mm)').getAttribute('aria-invalid')).toBe('true');
    fireEvent.change(within(p).getByLabelText('ETC (dd/mm)'), { target: { value: '21/11' } });
    fireEvent.click(within(p).getByRole('button', { name: 'Abrir operação' }));
    expect(p.querySelector('[data-screen-label="M15 Operações"]')).not.toBeNull();
    expect(within(p).getByText('STAR GENESIS')).toBeTruthy();
  });
  it('is denied to roles without permission', () => {
    open('nova', 'joao');
    expect(within(phone()).getByText(/Seu papel não tem acesso/)).toBeTruthy();
  });
});

describe('M04 Fluxo', () => {
  it('shows 5 phases, the G-01 gateway and “A definir” steps', () => {
    open('fluxo');
    const p = phone();
    fireEvent.click(within(p).getByRole('button', { name: /Preparação e monitoramento/ }));
    expect(within(p).getByText(/G-01 · Chegada confirmada\?/)).toBeTruthy();
    expect(within(p).getAllByText('A definir').length).toBeGreaterThan(0);
  });
});

describe('M06 Navio', () => {
  it('toggles weather delay, reschedules and launches a manual ETA', () => {
    open('navio');
    const p = phone();
    fireEvent.click(within(p).getByRole('switch', { name: /Atraso por clima/ }));
    expect(within(p).getByText('41 kn')).toBeTruthy();
    fireEvent.click(within(p).getByRole('button', { name: 'Reprogramar' }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Reprogramar' }));
    expect(within(p).getByText(/Reprogramada/)).toBeTruthy();
    fireEvent.change(within(p).getByRole('textbox', { name: 'ETA manual' }), { target: { value: '14/11 16:10' } });
    fireEvent.click(within(p).getByRole('button', { name: 'Lançar ETA' }));
    expect(within(p).getByText('14/11 16:10')).toBeTruthy();
  });
});

describe('M08 Chat + M13 Fila', () => {
  it('queues an offline message and sends it when the signal returns', () => {
    open('chat', 'cecilia', { offline: true });
    const p = phone();
    fireEvent.change(within(p).getByLabelText('Mensagem'), { target: { value: 'Praticagem às 15h.' } });
    fireEvent.click(within(p).getByRole('button', { name: 'Enviar' }));
    expect(within(p).getByText('pendente de envio')).toBeTruthy();
    fireEvent.click(within(p).getByRole('button', { name: /Fila \(1\)/ }));
    fireEvent.click(within(p).getByRole('switch', { name: /Sem sinal/ }));
    expect(within(p).getByText('Fila vazia')).toBeTruthy();
  });
});

describe('M09 Ask AI', () => {
  it('answers with sources after “Respondendo…” and says when nothing is found', async () => {
    vi.useFakeTimers();
    open('ai');
    const p = phone();
    fireEvent.click(within(p).getByRole('button', { name: AIQ[1]!.q }));
    expect(within(p).getByText('Respondendo…')).toBeTruthy();
    await act(async () => { await vi.advanceTimersByTimeAsync(1000); });
    expect(within(p).getByText(AIQ[1]!.a)).toBeTruthy();
    expect(within(p).getByText('Fontes')).toBeTruthy();
    fireEvent.change(within(p).getByLabelText('Pergunta'), { target: { value: 'Qual a cor do navio?' } });
    fireEvent.click(within(p).getByRole('button', { name: 'Perguntar' }));
    await act(async () => { await vi.advanceTimersByTimeAsync(1000); });
    expect(within(p).getByText(AI_UNKNOWN)).toBeTruthy();
  });
  it('is read-only and denied to field roles', () => {
    open('ai', 'joao');
    expect(within(phone()).getByText(/Seu papel não tem acesso/)).toBeTruthy();
  });
});

describe('M10 Mobilização', () => {
  it('Felipe dispatches; Paulo confirms', () => {
    open('mob', 'felipe');
    fireEvent.click(within(phone()).getByRole('button', { name: 'Enviar convocação' }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Enviar' }));
    expect(within(phone()).getAllByText('aguardando')).toHaveLength(2);
    cleanup();
    render(<Prototype role="paulo" dispatch={{ paulo: 'aguardando' }} />);
    fireEvent.click(within(phone()).getByRole('button', { name: 'Confirmo' }));
    expect(within(phone()).getByText('confirmou')).toBeTruthy();
  });
});

describe('M11, M14, M15', () => {
  it('opens a vessel history', () => {
    open('cliente');
    fireEvent.click(within(phone()).getByRole('button', { name: /PERSEAS/ }));
    expect(within(phone()).getByText(/TGG não permite/)).toBeTruthy();
  });
  it('clears the unread badge when notifications open', () => {
    open('painel');
    expect(within(phone()).getByText('não lidas', { exact: false })).toBeTruthy();
    fireEvent.click(within(phone()).getByRole('button', { name: /Notificações/ }));
    expect(within(phone()).queryByText('não lidas', { exact: false })).toBeNull();
    expect(within(phone()).getByText(/navio fundeado/)).toBeTruthy();
  });
  it('filters operations', () => {
    open('ops');
    fireEvent.click(within(phone()).getByRole('button', { name: 'Fechadas' }));
    expect(within(phone()).queryByText('ANADOLU S')).toBeNull();
    expect(within(phone()).getByText('LEADER')).toBeTruthy();
  });
});
