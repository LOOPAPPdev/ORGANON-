import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CATEGORY_ICONS, ILLUSTRATIONS, Illustration, SEMANTIC_ICONS, SemanticIcon, isSemanticIconName, resolveIcon, type IllustrationSlug } from '../src';

afterEach(cleanup);

describe('roteamento semântico', () => {
  it('toda chave segue grupo.significado e resolve para um componente Lucide', () => {
    for (const name of Object.keys(SEMANTIC_ICONS)) {
      expect(name).toMatch(/^[a-z0-9-]+\.[a-z0-9-]+$/);
      expect(resolveIcon(name as keyof typeof SEMANTIC_ICONS).icon).toBeTruthy();
    }
    expect(isSemanticIconName('saude.vacina')).toBe(true);
    expect(isSemanticIconName('nao.existe')).toBe(false);
  });

  it('toda categoria do kit tem fallback e todo slug ligado existe no manifest', () => {
    const slugs = Object.keys(ILLUSTRATIONS);
    expect(slugs).toHaveLength(200);
    for (const s of slugs) expect(CATEGORY_ICONS[ILLUSTRATIONS[s as IllustrationSlug].categoria]).toBeTruthy();
    for (const e of Object.values(SEMANTIC_ICONS)) if ('illustration' in e) expect(slugs).toContain(e.illustration);
  });

  it('ui: role=img com o rótulo do registro; decorative some da árvore acessível', () => {
    render(<><SemanticIcon name="saude.vacina" /><SemanticIcon name="status.sucesso" decorative /></>);
    expect(screen.getByRole('img', { name: 'Vacinação' })).toBeTruthy();
    expect(screen.getAllByRole('img')).toHaveLength(1);
  });

  it('illustration: usa o sprite quando há SVG; o tile da categoria só aparece se houver pendente', () => {
    const pending = Object.entries(ILLUSTRATIONS).find(([, m]) => m.status === 'pendente')?.[0] as IllustrationSlug | undefined;
    const { container } = render(<><SemanticIcon name="lugares.escola" variant="illustration" />{pending ? <Illustration name={pending} /> : null}</>);
    expect(container.querySelector('[data-illustration="escola-estudante"] use')?.getAttribute('href')).toMatch(/#escola-estudante$/);
    if (pending) {
      expect(container.querySelector(`[data-illustration="${pending}"]`)?.getAttribute('data-status')).toBe('pendente');
      expect(screen.getByRole('img', { name: ILLUSTRATIONS[pending].alt })).toBeTruthy();
    } else {
      expect(Object.values(ILLUSTRATIONS).every((m) => m.status !== 'pendente')).toBe(true);
    }
  });

  it('o sprite tem um <symbol> por slug com SVG e usa as cores por token', () => {
    const sprite = readFileSync(fileURLToPath(import.meta.resolve('@organon/design-system/illustrations.svg')), 'utf8');
    const built = Object.entries(ILLUSTRATIONS).filter(([, m]) => m.status !== 'pendente').map(([s]) => s);
    for (const s of built) expect(sprite).toContain(`<symbol id="${s}"`);
    expect(sprite).not.toMatch(/fill="#/);
    expect(sprite).toContain('var(--illus-red');
  });
});
