import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { counters } from '@organon/workflows';
import { createModel } from '@organon/workflows/engine';
import { bootResult } from '@organon/workflows/load';
import { WorkspaceProvider } from '../_components/dashboard/context';
import { Workspace } from '../_components/dashboard/Workspace';

beforeAll(() => {
  window.matchMedia ??= ((q: string) => ({ matches: false, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as typeof window.matchMedia;
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

if (!bootResult.ok) throw new Error(JSON.stringify(bootResult.errors));
const wf = bootResult.workflow;

function mount(speed = 4) {
  return render(<WorkspaceProvider input={{ model: createModel(wf), speed, falhas: [] }}><Workspace /></WorkspaceProvider>);
}

describe('Dashboard /polis/dashboard (máquina ligada ao @organon/ui/workspace)', () => {
  it('contadores do rodapé derivados do YAML', () => {
    mount();
    const k = counters(wf);
    expect(screen.getByText(`${k.fases} fases • ${k.tarefas} tarefas • ${k.entregaveis} entregáveis`)).toBeTruthy();
  });

  it('ação primária: Carregar pauta → Avançar etapa (um evento por clique)', async () => {
    vi.useFakeTimers();
    mount();
    fireEvent.click(screen.getByRole('button', { name: 'Carregar pauta' }));
    await act(async () => { await vi.advanceTimersByTimeAsync(2000); });
    expect(screen.getByRole('button', { name: /Avançar etapa/ })).toBeTruthy();
    expect(screen.getByText(/Pauta carregada/)).toBeTruthy();
  });

  it('grade A–F é um único grupo com 6 regiões', () => {
    mount();
    const group = screen.getByRole('group', { name: /Regiões da/ });
    expect(group.querySelectorAll('[data-region]').length).toBe(6);
  });
});
