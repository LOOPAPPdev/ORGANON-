import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import {
  BottomSheet, EmptyState, ErrorState, Field, PageHeader, Select, Switch, Table, Tabs, Textarea, ToastProvider, Tooltip, useToast,
  type TableColumn,
} from '../src';
import { axeViolations } from './axe';

interface Row { id: string; name: string; n: number }
const rows: Row[] = [{ id: 'a', name: 'Beta', n: 2 }, { id: 'b', name: 'Alfa', n: 10 }, { id: 'c', name: 'Gama', n: 1 }];
const cols: TableColumn<Row>[] = [
  { id: 'name', header: 'Nome', sortValue: (r) => r.name, rowHeader: true },
  { id: 'n', header: 'Qtd', sortValue: (r) => r.n, align: 'end' },
];

describe('Table', () => {
  it('ordena por cabeçalho com aria-sort e texto', async () => {
    render(<Table caption="Atividades" columns={cols} rows={rows} rowKey={(r) => r.id} />);
    const th = screen.getByRole('columnheader', { name: /Nome/ });
    expect(th).toHaveAttribute('aria-sort', 'none');
    fireEvent.click(within(th).getByRole('button'));
    expect(th).toHaveAttribute('aria-sort', 'ascending');
    expect(screen.getAllByRole('rowheader').map((c) => c.textContent)).toEqual(['Alfa', 'Beta', 'Gama']);
    expect(within(th).getByText(/ordenado crescente/)).toBeInTheDocument();
    fireEvent.click(within(th).getByRole('button'));
    expect(th).toHaveAttribute('aria-sort', 'descending');
    expect(screen.getAllByRole('rowheader')[0]).toHaveTextContent('Gama');
    expect(await axeViolations()).toEqual([]);
  });
  it('só recebe foco e nome quando rola para o lado', async () => {
    const { unmount } = render(<Table caption="Larga" columns={cols} rows={rows} rowKey={(r) => r.id} />);
    expect(screen.queryByRole('region')).toBeNull();
    unmount();
    const wide = vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(900);
    try {
      render(<Table caption="Larga" columns={cols} rows={rows} rowKey={(r) => r.id} />);
      expect(screen.getByRole('region', { name: 'Larga' })).toHaveAttribute('tabindex', '0');
      expect(await axeViolations()).toEqual([]);
    } finally { wide.mockRestore(); }
  });
  it('numérico, vazio e loading', () => {
    const { rerender } = render(<Table caption="t" columns={cols} rows={rows} rowKey={(r) => r.id} defaultSort={{ id: 'n', dir: 'desc' }} />);
    expect(screen.getAllByRole('rowheader')[0]).toHaveTextContent('Alfa');
    rerender(<Table caption="t" columns={cols} rows={[]} rowKey={(r) => r.id} empty="Nada aqui" />);
    expect(screen.getByText('Nada aqui')).toBeInTheDocument();
    rerender(<Table caption="t" columns={cols} rows={rows} rowKey={(r) => r.id} loading />);
    expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true');
  });
  it('seleção e clique de linha', () => {
    const onRowClick = vi.fn();
    render(<Table caption="t" columns={cols} rows={rows} rowKey={(r) => r.id} selectedKey="b" onRowClick={onRowClick} />);
    const sel = screen.getAllByRole('row').find((r) => r.getAttribute('aria-selected') === 'true');
    expect(sel).toHaveTextContent('Alfa');
    fireEvent.click(sel!);
    expect(onRowClick).toHaveBeenCalledWith(rows[1]);
  });
});

function ToastDemo() {
  const t = useToast();
  return (
    <>
      <button type="button" onClick={() => t.show('Salvo', { tone: 'success' })}>ok</button>
      <button type="button" onClick={() => t.show('Falhou', { tone: 'danger', duration: 0 })}>erro</button>
    </>
  );
}

describe('Toast', () => {
  it('anuncia em aria-live, some sozinho e falha vai em alert', () => {
    vi.useFakeTimers();
    render(<ToastProvider><ToastDemo /></ToastProvider>);
    fireEvent.click(screen.getByText('ok'));
    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(within(status).getByText('Salvo')).toBeInTheDocument();
    expect(within(status).getByText(/Sucesso/)).toBeInTheDocument();
    fireEvent.click(screen.getByText('erro'));
    expect(within(screen.getByRole('alert')).getByText('Falhou')).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(3300); });
    expect(screen.queryByText('Salvo')).toBeNull();
    expect(screen.getByText('Falhou')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Fechar aviso' }));
    expect(screen.queryByText('Falhou')).toBeNull();
    vi.useRealTimers();
  });
  it('useToast fora do provider lança', () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<ToastDemo />)).toThrow(/ToastProvider/);
    err.mockRestore();
  });
});

function SheetDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>abrir</button>
      <BottomSheet open={open} onClose={() => setOpen(false)} title="Ações rápidas" snap="peek" footer={<button type="button">Confirmar</button>}>
        <button type="button">Nova operação</button>
      </BottomSheet>
    </>
  );
}

describe('BottomSheet', () => {
  it('dialog modal, snap pela alça, Esc fecha e devolve foco', async () => {
    render(<SheetDemo />);
    const trigger = screen.getByText('abrir');
    trigger.focus();
    fireEvent.click(trigger);
    const dlg = screen.getByRole('dialog', { name: 'Ações rápidas' });
    expect(dlg).toHaveAttribute('aria-modal', 'true');
    expect(dlg).toHaveAttribute('data-snap', 'peek');
    expect(dlg.contains(document.activeElement)).toBe(true);
    const handle = screen.getByRole('button', { name: /Alternar altura/ });
    fireEvent.keyDown(handle, { key: 'ArrowUp' });
    expect(dlg).toHaveAttribute('data-snap', 'half');
    fireEvent.click(handle);
    expect(dlg).toHaveAttribute('data-snap', 'full');
    expect(await axeViolations()).toEqual([]);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });
  it('foco preso: Tab no último volta ao primeiro; scrim fecha', () => {
    render(<SheetDemo />);
    fireEvent.click(screen.getByText('abrir'));
    const last = screen.getByText('Confirmar');
    last.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.activeElement).toBe(screen.getByRole('button', { name: /Alternar altura/ }));
    fireEvent.click(screen.getByTestId('sheet-scrim'));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('Tooltip', () => {
  it('abre no foco com role=tooltip + aria-describedby; Esc fecha', () => {
    render(<Tooltip content="Ajuda"><button type="button">?</button></Tooltip>);
    const btn = screen.getByRole('button', { name: '?' });
    fireEvent.focus(btn);
    const tip = screen.getByRole('tooltip');
    expect(btn.getAttribute('aria-describedby')).toContain(tip.id);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('tooltip')).toBeNull();
    fireEvent.pointerEnter(btn);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Ajuda');
    fireEvent.pointerLeave(btn);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });
});

describe('Field / Select / Textarea / Switch', () => {
  it('Field liga label, hint e erro ao controle', async () => {
    render(
      <>
        <Field label="Papel" hint="Escolha um"><Select options={[{ value: 'a', label: 'Admin' }]} defaultValue="a" /></Field>
        <Field label="Notas" error="Obrigatório" required><Textarea /></Field>
      </>,
    );
    const sel = screen.getByLabelText('Papel');
    expect(sel.tagName).toBe('SELECT');
    expect(sel.getAttribute('aria-describedby')).toBeTruthy();
    expect(screen.getByText('Escolha um').id).toBe(sel.getAttribute('aria-describedby'));
    const ta = screen.getByLabelText(/Notas/);
    expect(ta).toHaveAttribute('aria-invalid', 'true');
    expect(ta).toBeRequired();
    expect(screen.getByText('Obrigatório')).toBeInTheDocument();
    expect(await axeViolations()).toEqual([]);
  });
  it('Field aceita render-prop', () => {
    render(<Field label="Email">{(c) => <input {...c} />}</Field>);
    expect(screen.getByLabelText('Email').tagName).toBe('INPUT');
  });
  it('Switch: role=switch, aria-checked e texto de estado', async () => {
    const onChange = vi.fn();
    const { rerender } = render(<Switch label="Modo offline" checked={false} onCheckedChange={onChange} />);
    const sw = screen.getByRole('switch', { name: /Modo offline/ });
    expect(sw).toHaveAttribute('aria-checked', 'false');
    expect(screen.getByText('Inativo')).toBeInTheDocument();
    fireEvent.click(sw);
    expect(onChange).toHaveBeenCalledWith(true);
    rerender(<Switch label="Modo offline" checked onCheckedChange={onChange} />);
    expect(sw).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByText('Ativo')).toBeInTheDocument();
    expect(await axeViolations()).toEqual([]);
  });
});

describe('Tabs', () => {
  it('tablist + tabpanel ligados', async () => {
    function Demo() {
      const [v, setV] = useState<'a' | 'b'>('a');
      return <Tabs label="Visões" value={v} onChange={setV} items={[{ id: 'a', label: 'Lista', content: 'painel A' }, { id: 'b', label: 'Mapa', content: 'painel B' }]} />;
    }
    render(<Demo />);
    expect(screen.getByRole('tablist', { name: 'Visões' })).toBeInTheDocument();
    const panel = screen.getByRole('tabpanel');
    expect(panel).toHaveTextContent('painel A');
    expect(panel.getAttribute('aria-labelledby')).toBe(screen.getByRole('tab', { name: 'Lista' }).id);
    fireEvent.click(screen.getByRole('tab', { name: 'Mapa' }));
    expect(screen.getByRole('tabpanel')).toHaveTextContent('painel B');
    expect(await axeViolations()).toEqual([]);
  });
});

describe('PageHeader / EmptyState / ErrorState', () => {
  it('PageHeader: h1 + ações', () => {
    render(<PageHeader title="Projetos" subtitle="Todos os clientes" actions={<button type="button">Novo</button>} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Projetos' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Novo' })).toBeInTheDocument();
  });
  it('EmptyState com ação; ErrorState é alert com retry', async () => {
    const onRetry = vi.fn();
    render(
      <>
        <EmptyState title="Nenhuma pauta" description="Carregue uma pauta" action={<button type="button">Carregar pauta</button>} />
        <ErrorState title="Falhou" description="Tente de novo" onRetry={onRetry} />
      </>,
    );
    expect(screen.getByText('Nenhuma pauta')).toBeInTheDocument();
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Falhou');
    fireEvent.click(within(alert).getByRole('button', { name: 'Tentar novamente' }));
    expect(onRetry).toHaveBeenCalled();
    expect(await axeViolations()).toEqual([]);
  });
});
