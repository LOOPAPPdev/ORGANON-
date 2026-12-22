import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { useState } from 'react';
import {
  BulkActionBar, Col, CommandPalette, ConfirmDialog, Diagram, FileDrop, FilterBar, Grid, HelpTip, LockedAction, OfflineBanner, ReorderList, SaveStatus, Table,
  type Command, type ReorderItem,
} from '../src';
import { axeViolations } from './axe';

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('Grid', () => {
  it('KPI ocupa 3/12, 4/8 e 2/4 colunas', () => {
    const { container } = render(<Grid><Col span={3}>k</Col></Grid>);
    expect(container.querySelector('.col-span-2')).toHaveClass('md:col-span-4', 'lg:col-span-3');
  });
});

describe('Diagram', () => {
  it('camadas em ordem, setas entre elas e itens com interpunct', async () => {
    render(<Diagram title="Camadas" layers={[{ id: 'r', kind: 'root', nodes: [{ title: 'App' }] }, { id: 'c', kind: 'core', nodes: [{ title: 'Core', items: ['Auth', 'Dados'] }] }]} />);
    expect(screen.getByRole('figure', { name: 'Camadas' })).toHaveTextContent('App↓CoreAuth · Dados');
    expect(await axeViolations()).toEqual([]);
  });
});

describe('CommandPalette', () => {
  const go = vi.fn();
  const cmds: Command[] = [{ id: 'hub', label: 'Hub', onSelect: () => go('hub') }, { id: 'adm', label: 'Administração', onSelect: () => go('adm') }];
  const Demo = () => { const [o, s] = useState(false); return <CommandPalette open={o} onOpenChange={s} commands={cmds} />; };
  it('⌘K abre, busca sem acento, Enter executa e guarda o recente', async () => {
    render(<Demo />);
    fireEvent.keyDown(document, { key: 'k', metaKey: true });
    const box = screen.getByRole('combobox');
    expect(await axeViolations()).toEqual([]);
    fireEvent.change(box, { target: { value: 'administracao' } });
    await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(1));
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(go).toHaveBeenCalledWith('adm');
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.keyDown(document, { key: 'k', ctrlKey: true });
    expect(screen.getAllByRole('option')[0]).toHaveTextContent('Administração');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('Feedback', () => {
  it('ConfirmDialog: verbo específico e nome digitado', async () => {
    const ok = vi.fn();
    render(<ConfirmDialog open onClose={() => {}} onConfirm={ok} title="Excluir projeto" description="Não há como desfazer." confirmLabel="Excluir projeto" typeToConfirm="Alfa" />);
    const b = screen.getByRole('button', { name: 'Excluir projeto' });
    expect(b).toBeDisabled();
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Alfa' } });
    fireEvent.click(b);
    expect(ok).toHaveBeenCalledOnce();
    expect(await axeViolations()).toEqual([]);
  });
  it('OfflineBanner aparece quando a rede cai', () => {
    render(<OfflineBanner />);
    expect(screen.queryByText(/Sem conexão/)).toBeNull();
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    act(() => { window.dispatchEvent(new Event('offline')); });
    expect(screen.getByText(/Sem conexão/)).toBeInTheDocument();
  });
  it('SaveStatus mostra a hora; LockedAction explica o motivo; HelpTip abre por clique', async () => {
    render(<><SaveStatus state="saved" at={new Date(2026, 0, 1, 14, 22)} /><LockedAction label="Exportar" reason="Só administradores exportam." /><HelpTip term="CMO">Custo por mil.</HelpTip></>);
    expect(screen.getByText(/Salvo às 14:22/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Exportar' })).toHaveAccessibleDescription(/Só administradores/);
    fireEvent.click(screen.getByRole('button', { name: 'O que é CMO?' }));
    expect(screen.getByRole('note')).toBeVisible();
    expect(await axeViolations()).toEqual([]);
  });
});

describe('Dados', () => {
  it('Table: caixa mestre fica mista e seleciona tudo', async () => {
    const Demo = () => {
      const [keys, setKeys] = useState<Set<string>>(new Set());
      return <><Table caption="T" columns={[{ id: 'n', header: 'Nome', cell: (r: string) => r }]} rows={['a', 'b']} rowKey={(r) => r} selection={{ keys, onChange: setKeys, rowLabel: (r) => r }} /><BulkActionBar count={keys.size} onClear={() => setKeys(new Set())}>x</BulkActionBar></>;
    };
    render(<Demo />);
    expect(screen.queryByRole('region')).toBeNull();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Selecionar a' }));
    const all = screen.getByRole<HTMLInputElement>('checkbox', { name: 'Selecionar todas as linhas' });
    expect(all.indeterminate).toBe(true);
    fireEvent.click(all);
    expect(within(screen.getByRole('region')).getByText('2 itens selecionados')).toBeInTheDocument();
    expect(await axeViolations()).toEqual([]);
  });
  it('FilterBar remove, limpa e conta', () => {
    const rm = vi.fn(); const clear = vi.fn();
    render(<FilterBar filters={[{ id: 's', label: 'Status: feito' }]} onRemove={rm} onClear={clear} count={1} />);
    fireEvent.click(screen.getByRole('button', { name: 'Remover filtro Status: feito' }));
    fireEvent.click(screen.getByRole('button', { name: 'Limpar todos' }));
    expect(rm).toHaveBeenCalledWith('s'); expect(clear).toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent('1 resultado');
  });
  it('ReorderList move por botão e anuncia a posição', () => {
    const Demo = () => { const [x, s] = useState<ReorderItem[]>([{ id: '1', label: 'Um' }, { id: '2', label: 'Dois' }]); return <ReorderList label="Ordem" items={x} onChange={s} />; };
    render(<Demo />);
    fireEvent.click(screen.getByRole('button', { name: 'Mover Dois para cima' }));
    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('Dois');
    expect(screen.getByRole('status')).toHaveTextContent('Dois: posição 1 de 2');
  });
  it('FileDrop recusa formato e tamanho antes de entregar', async () => {
    const on = vi.fn();
    render(<FileDrop label="Escolher arquivos" accept={['.pdf']} maxBytes={5} onFiles={on} />);
    fireEvent.change(screen.getByTestId('file-input'), { target: { files: [new File(['a'], 'ok.pdf'), new File(['a'], 'x.exe'), new File(['123456'], 'g.pdf')] } });
    expect(on.mock.calls[0]?.[0]).toHaveLength(1);
    expect(screen.getByRole('alert')).toHaveTextContent('formato não aceito');
    expect(await axeViolations()).toEqual([]);
  });
});
