import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Logo, LOGO_SOURCES } from '../src';
import { axeViolations } from './axe';

describe('Logo', () => {
  it('renderiza o lockup azul com alt da marca', async () => {
    render(<Logo />);
    const img = screen.getByRole('img', { name: 'ÓRGANON' });
    expect(img.getAttribute('src')).toBe(LOGO_SOURCES.lockup.blue);
    expect(await axeViolations()).toEqual([]);
  });

  it('variante decorativa some da árvore de acessibilidade', () => {
    const { container } = render(<Logo variant="symbol" tone="black" label="" />);
    const img = container.querySelector('img')!;
    expect(img).toHaveAttribute('aria-hidden', 'true');
    expect(img.getAttribute('src')).toBe(LOGO_SOURCES.symbol.black);
  });
});
