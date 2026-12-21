import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import {
  PipelineStepper, REGION_IDS, RegionChips, RegionGrid, TechniqueHeader, WorkspaceFooter, WorkspaceHeader, gridTemplate,
  type RegionGridItem,
} from '../src/workspace';
import { VIZ } from './fixtures/viz-demo';
import { axeViolations } from './axe';

const regions: RegionGridItem[] = REGION_IDS.map((id, i) => ({
  id,
  title: `Região ${id}`,
  question: `Pergunta ${id}?`,
  technique: 'Iceberg',
  agent: 'Analista',
  steps: 3,
  done: i === 0 ? 3 : 0,
  running: false,
  state: i === 0 ? 'concluida' : i === 1 ? 'pronta' : i === 5 ? 'erro' : 'pendente',
  waiting: i > 1 ? ['Diagnóstico'] : [],
  evidence: i === 0 ? 'extraido' : undefined,
  viz: i === 0 ? VIZ['p01.diagnostico'] : undefined,
}));

describe('RegionGrid', () => {
  it('grupo único com 6 regiões, roving tabindex e setas 2D', async () => {
    const onSelect = vi.fn();
    render(<RegionGrid label="Regiões da Fase 01" regions={regions} selected={null} onSelect={onSelect} onRetry={() => {}} />);
    const group = screen.getByRole('group', { name: 'Regiões da Fase 01' });
    const btns = within(group).getAllByRole('button', { expanded: false });
    expect(btns).toHaveLength(6);
    expect(btns.filter((b) => b.tabIndex === 0)).toHaveLength(1);
    btns[0]!.focus();
    fireEvent.keyDown(group, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(btns[3]);
    fireEvent.click(btns[3]!);
    expect(onSelect).toHaveBeenCalledWith('D');
    expect(screen.getAllByText('Aguardando: Diagnóstico', { selector: 'p' })).toHaveLength(3);
    expect(screen.getByText('Tentar novamente')).toBeInTheDocument();
    expect(screen.getByText('Concluída')).toBeInTheDocument();
    expect(await axeViolations()).toEqual([]);
  });
  it('focus mostra só a selecionada; gridTemplate cresce a selecionada', () => {
    render(<RegionGrid label="g" layout="focus" regions={regions} selected="B" onSelect={() => {}} />);
    expect(screen.getAllByRole('region')).toHaveLength(1);
    expect(gridTemplate('B').gridTemplateColumns).toBe('minmax(0,1.1fr) minmax(0,1.5fr) minmax(0,1fr)');
  });
  it('Ver como tabela alterna a viz', () => {
    render(<RegionGrid label="g" regions={regions} selected={null} onSelect={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Ver como tabela' }));
    expect(screen.getByRole('table', { name: /dados em tabela/ })).toBeInTheDocument();
  });
  it('RegionChips: tabs com estado em texto', () => {
    const onChange = vi.fn();
    render(<RegionChips items={regions.map((r) => ({ id: r.id, title: r.title, state: r.state }))} value="A" onChange={onChange} />);
    expect(screen.getByRole('tab', { selected: true })).toHaveTextContent('concluida');
    fireEvent.click(screen.getByRole('tab', { name: /Região C/ }));
    expect(onChange).toHaveBeenCalledWith('C');
  });
});

describe('PipelineStepper', () => {
  it('aria-current na vista; bloqueada aria-disabled + motivo', async () => {
    const onSelect = vi.fn();
    render(
      <PipelineStepper
        current="f1"
        onSelect={onSelect}
        phases={[
          { id: 'f1', label: 'Fase 01', name: 'Systems Thinking', order: 1, status: 'concluida' },
          { id: 'f2', label: 'Fase 02', name: 'System Modeling', order: 2, status: 'bloqueada', waiting: ['Fase 01'] },
        ]}
      />,
    );
    const [a, b] = screen.getAllByRole('button');
    expect(a).toHaveAttribute('aria-current', 'step');
    expect(b).toHaveAttribute('aria-disabled', 'true');
    expect(document.getElementById(b!.getAttribute('aria-describedby')!)).toHaveTextContent('Aguardando: Fase 01');
    fireEvent.click(b!);
    expect(onSelect).not.toHaveBeenCalled();
    fireEvent.click(a!);
    expect(onSelect).toHaveBeenCalledWith('f1');
    expect(await axeViolations()).toEqual([]);
  });
});

describe('Header / Footer / TechniqueHeader', () => {
  it('progressbar com valor; footer com primária única', () => {
    const onClick = vi.fn();
    render(
      <>
        <WorkspaceHeader brandName="POLIS" brandLabel="POLIS, início" meta="PL 123/2025" title="Mobilidade" progress={{ done: 3, total: 48, pct: 6.25 }} />
        <TechniqueHeader eyebrow="Fase 01" title="Systems Thinking" focus={{ technique: 'Iceberg', agent: 'Analista', step: 'Etapa 1/3' }} />
        <WorkspaceFooter status="Pauta carregada" counters="6 fases • 48 tarefas • 12 entregáveis" primary={{ label: 'Avançar etapa', onClick }} onBack={() => {}} canBack={false} />
      </>,
    );
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '6');
    expect(screen.getByLabelText('Técnica em foco')).toHaveTextContent('Iceberg');
    fireEvent.click(screen.getByTestId('primary-action'));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Voltar a visão' })).toBeDisabled();
  });
  it('primária desabilitada não dispara', () => {
    const onClick = vi.fn();
    render(<WorkspaceFooter status="s" primary={{ label: 'Ir', onClick, disabled: true }} />);
    fireEvent.click(screen.getByTestId('primary-action'));
    expect(onClick).not.toHaveBeenCalled();
  });
});
