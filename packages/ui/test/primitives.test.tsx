import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Accordion, Button, Input, SectionHeader, SegmentedControl, StatusPill, Text } from '../src/primitives';

describe('primitives', () => {
  it('Button loading: aria-busy e clique bloqueado por CSS', () => {
    render(<Button loading>Go</Button>);
    expect(screen.getByRole('button', { name: 'Go' })).toHaveAttribute('aria-busy', 'true');
  });
  it('Input error: aria-invalid + describedby', () => {
    render(<Input label="Email" error="Bad" />);
    const input = screen.getByLabelText('Email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input.getAttribute('aria-describedby')).toBeTruthy();
    expect(screen.getByText('Bad')).toBeInTheDocument();
  });
  it('Accordion: um aberto por vez', () => {
    render(<Accordion items={[{ q: 'A?', a: 'a' }, { q: 'B?', a: 'b' }]} />);
    const [a, b] = screen.getAllByRole('button');
    expect(a).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(b!);
    expect(b).toHaveAttribute('aria-expanded', 'true');
    expect(a).toHaveAttribute('aria-expanded', 'false');
  });
  it('SegmentedControl: setas mudam a aba', () => {
    const onChange = vi.fn();
    render(<SegmentedControl items={[{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }]} value="a" onChange={onChange} label="t" />);
    fireEvent.keyDown(screen.getByRole('tablist'), { key: 'ArrowRight' });
    expect(onChange).toHaveBeenCalledWith('b');
  });
  it('SegmentedControl choice: grupo de rádio, sem painel', () => {
    const onChange = vi.fn();
    render(<SegmentedControl kind="choice" items={[{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }]} value="a" onChange={onChange} label="t" />);
    const a = screen.getByRole('radio', { name: 'A' });
    expect(a).toHaveAttribute('aria-checked', 'true');
    expect(a).not.toHaveAttribute('aria-controls');
    fireEvent.keyDown(screen.getByRole('radiogroup', { name: 't' }), { key: 'ArrowDown' });
    expect(onChange).toHaveBeenCalledWith('b');
  });
  it('StatusPill: estado tem texto (nunca só cor)', () => {
    render(<StatusPill state="erro" label="Falhou" />);
    expect(screen.getByText('Falhou')).toBeInTheDocument();
  });
  it('Text: adiciona title quando há clamp', () => {
    render(<Text limit="cardBody">Lorem ipsum</Text>);
    expect(screen.getByText('Lorem ipsum')).toHaveAttribute('title', 'Lorem ipsum');
  });
});

describe('texto que não pode ser cortado', () => {
  it('Accordion clamp={false}: painel fechado fica no HTML, inerte, e onOpenChange avisa a abertura', () => {
    const onOpenChange = vi.fn();
    render(<Accordion items={[{ q: 'P', a: 'Resposta' }]} defaultOpen={null} clamp={false} onOpenChange={onOpenChange} />);
    const panel = screen.getByText('Resposta').closest('[data-accordion-panel]')!;
    expect(panel).toHaveAttribute('inert');
    expect(screen.getByText('Resposta').className).not.toMatch(/line-clamp/);
    fireEvent.click(screen.getByRole('button', { name: 'P' }));
    expect(onOpenChange).toHaveBeenCalledWith(0);
    expect(panel).not.toHaveAttribute('inert');
  });
  it('SectionHeader: corta por padrão; clamp={false} mostra tudo', () => {
    render(<><SectionHeader id="a" title="A" subtitle="curto" /><SectionHeader id="b" title="B" subtitle="inteiro" clamp={false} /></>);
    expect(screen.getByText('curto').className).toMatch(/line-clamp/);
    expect(screen.getByText('inteiro').className).not.toMatch(/line-clamp/);
  });
});
