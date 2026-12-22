import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { WORDMARK } from '@organon/design-system/brand';
import { Logo } from '../src';
import { axeViolations } from './axe';

describe('Logo', () => {
  it('é só o escrito, em vetor, com o nome da marca', async () => {
    render(<Logo />);
    const svg = screen.getByRole('img', { name: 'ÓRGANON' });
    expect(svg.tagName.toLowerCase()).toBe('svg');
    expect(svg.querySelectorAll('path')).toHaveLength(1);
    expect(svg.querySelector('path')?.getAttribute('d')).toBe(WORDMARK.d);
    expect(svg.querySelector('rect, image')).toBeNull();
    expect(await axeViolations()).toEqual([]);
  });

  it('decorativo some da árvore de acessibilidade', () => {
    const { container } = render(<Logo label="" size="xl" />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('img')).toBeNull();
  });
});
