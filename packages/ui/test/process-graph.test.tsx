import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Accordion, Card, ProcessGraph, type GraphNode } from '../src';
import { axeViolations } from './axe';

const nodes: GraphNode[] = [
  { id: 'a', label: 'Entrada', x: 10, y: 50, type: 'task' },
  { id: 'b', label: 'Validação humana', x: 90, y: 50, type: 'human' },
];

describe('ProcessGraph', () => {
  it('nós são botões, com seleção e lista textual das relações', async () => {
    const onSelect = vi.fn();
    render(<ProcessGraph label="Etapas" nodes={nodes} edges={[{ from: 'a', to: 'b' }]} selectedId="a" onSelect={onSelect} />);
    expect(screen.getByRole('button', { name: 'Entrada' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Validação humana' }));
    expect(onSelect).toHaveBeenCalledWith('b');
    expect(screen.getByRole('listitem')).toHaveTextContent('Entrada → Validação humana');
    expect(await axeViolations()).toEqual([]);
  });
  it('sem onSelect não cria botões; nó oculto sai da lista', () => {
    render(<ProcessGraph label="Etapas" nodes={[nodes[0]!, { ...nodes[1]!, hidden: true }]} edges={[{ from: 'a', to: 'b' }]} />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByRole('listitem')).toBeNull();
  });
});

describe('Accordion · keepMounted e clamp', () => {
  it('mantém o painel fechado no HTML, inerte, e avisa a abertura', () => {
    const onOpenChange = vi.fn();
    render(<Accordion items={[{ q: 'P', a: 'Resposta' }]} defaultOpen={null} keepMounted clamp={false} onOpenChange={onOpenChange} />);
    const panel = screen.getByText('Resposta').parentElement!;
    expect(panel).toHaveAttribute('inert');
    expect(screen.getByText('Resposta').className).not.toMatch(/line-clamp/);
    fireEvent.click(screen.getByRole('button', { name: 'P' }));
    expect(onOpenChange).toHaveBeenCalledWith(0);
    expect(panel).not.toHaveAttribute('inert');
  });
  it('padrão segue igual: painel fechado fora do HTML', () => {
    render(<Accordion items={[{ q: 'P', a: 'Resposta' }]} defaultOpen={null} />);
    expect(screen.queryByText('Resposta')).toBeNull();
  });
});

it('Card active usa a borda em gradiente', () => {
  render(<Card active data-testid="c" />);
  expect(screen.getByTestId('c').className).toContain('--gradient-accent');
});
