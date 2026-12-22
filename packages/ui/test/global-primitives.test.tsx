import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { useState } from 'react';
import {
  BulkActionBar, Col, GettingStarted, Input, Dialog, toCsv, CommandPalette, ConfirmDialog, Diagram, FileDrop, FilterBar, Grid, HelpTip, LockedAction, OfflineBanner, ReorderList, SaveStatus, Table,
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

describe('Table: páginas, larguras e memória', () => {
  const rows = Array.from({ length: 60 }, (_, i) => ({ id: `r${String(i).padStart(2, '0')}` }));
  const view = () => render(<Table caption="Itens" rows={rows} rowKey={(r) => r.id} columns={[{ id: 'id', header: 'Id', sortValue: (r) => r.id }]} pageSize={25} resizable storageKey="t" />);
  it('mostra 25 por vez; a última página tem 10', async () => {
    view();
    expect(screen.getAllByRole('row')).toHaveLength(26);
    fireEvent.click(screen.getByRole('button', { name: 'Próxima página' }));
    fireEvent.click(screen.getByRole('button', { name: 'Próxima página' }));
    expect(screen.getByRole('status')).toHaveTextContent('51–60 de 60');
    expect(screen.getByRole('button', { name: 'Próxima página' })).toBeDisabled();
    expect(await axeViolations()).toEqual([]);
  });
  it('setas mudam a largura; ordem e largura voltam depois', () => {
    const { unmount } = view();
    const sep = screen.getByRole('separator', { name: 'Largura da coluna Id' });
    fireEvent.keyDown(sep, { key: 'ArrowRight' });
    fireEvent.keyDown(sep, { key: 'ArrowRight' });
    const w = Number(sep.getAttribute('aria-valuenow'));
    expect(w).toBeGreaterThan(64);
    fireEvent.click(screen.getByRole('button', { name: /^Id/ }));
    fireEvent.click(screen.getByRole('button', { name: /^Id/ }));
    unmount();
    view();
    expect(screen.getByRole('columnheader', { name: /Id/ })).toHaveAttribute('aria-sort', 'descending');
    expect(screen.getByRole('separator')).toHaveAttribute('aria-valuenow', String(w));
  });
});

describe('CSV', () => {
  it('escapa separador, aspas e quebra; neutraliza fórmula; decimal com vírgula', () => {
    expect(toCsv(['A', 'B'], [['a;b', 1.5], ['x "y"', null], ['=1+1', 'l1\nl2']])).toBe('A;B\r\n"a;b";1,5\r\n"x ""y""";\r\n\'=1+1;"l1\nl2"');
  });
});

describe('GettingStarted, validação e foco', () => {
  it('mostra progresso e deixa pular', async () => {
    const skip = vi.fn();
    render(<GettingStarted steps={[{ id: 'a', title: 'A', desc: 'a', action: null }, { id: 'b', title: 'B', desc: 'b', action: null }]} done={new Set(['a'])} onSkip={skip} />);
    expect(screen.getByText('1 de 2')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Pular' }));
    expect(skip).toHaveBeenCalled();
    expect(await axeViolations()).toEqual([]);
  });
  it('valida ao sair do campo e limpa quando corrige', () => {
    render(<Input label="Código" validate={(v) => (v === 'ok' ? undefined : 'Use ok.')} />);
    const i = screen.getByLabelText('Código');
    fireEvent.change(i, { target: { value: 'no' } });
    expect(screen.queryByText('Use ok.')).toBeNull();
    fireEvent.blur(i);
    expect(i).toHaveAccessibleDescription(/Use ok/);
    fireEvent.change(i, { target: { value: 'ok' } });
    expect(screen.queryByText('Use ok.')).toBeNull();
  });
  it('Dialog não rouba o foco quando o pai renderiza de novo', () => {
    const D = () => { const [v, s] = useState(''); return <Dialog open onClose={() => s('')} title="T" closeLabel="Fechar"><input aria-label="campo" value={v} onChange={(e) => s(e.target.value)} /></Dialog>; };
    render(<D />);
    const f = screen.getByLabelText('campo');
    f.focus();
    fireEvent.change(f, { target: { value: 'a' } });
    expect(f).toHaveFocus();
  });
});
