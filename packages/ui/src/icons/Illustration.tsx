import { useEffect, type CSSProperties, type SVGProps } from 'react';
import spriteUrl from '@organon/design-system/illustrations.svg?no-inline';
import { ILLUSTRATIONS, ILLUSTRATION_SIZES, type IllustrationSlug } from '@organon/design-system/illustrations';
import { cn } from '../lib/cn';
import { CATEGORY_ICONS } from './generated';

const SPRITE_ID = 'organon-illustrations-sprite';
let spriteLoad: Promise<void> | null = null;

/**
 * Insere o sprite uma vez no documento. <use href="#slug"> local funciona em todos os navegadores;
 * com arquivo externo o Safari (WebKit) não resolve o filter url(#rough-…) e não desenha nada.
 */
export function ensureIllustrationSprite(): Promise<void> {
  if (typeof document === 'undefined' || typeof fetch === 'undefined') return Promise.resolve();
  if (document.getElementById(SPRITE_ID)) return Promise.resolve();
  spriteLoad ??= fetch(spriteUrl)
    .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`sprite ${r.status}`))))
    .then((svg) => {
      if (document.getElementById(SPRITE_ID)) return;
      const host = document.createElement('div');
      host.id = SPRITE_ID;
      host.setAttribute('aria-hidden', 'true');
      // Tamanho zero em vez de display:none: dentro de display:none, filtros e defs podem não aplicar.
      host.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
      host.innerHTML = svg.replace('style="display:none"', 'width="0" height="0" focusable="false"');
      document.body.insertBefore(host, document.body.firstChild);
    })
    .catch(() => { spriteLoad = null; });
  return spriteLoad;
}

export type IllustrationSize = keyof typeof ILLUSTRATION_SIZES;

export interface IllustrationProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  /** Slug do kit (packages/design-system/illustrations/manifest.json). */
  name: IllustrationSlug;
  size?: IllustrationSize;
  /** Texto alternativo em pt-BR. Padrão: o alt do manifest (descreve a política, não o desenho). */
  label?: string;
  /** Ao lado de texto que já diz o mesmo: aria-hidden. */
  decorative?: boolean;
}

/**
 * Ilustração temática para cards e infográficos (paleta --illus-*).
 * WHEN o slug ainda não tem SVG (status "pendente"), THEN mostra o ícone Lucide da categoria num tile,
 * para a publicação nunca quebrar.
 */
export function Illustration({ name, size = 'md', label, decorative = false, className, style, ...rest }: IllustrationProps) {
  const meta = ILLUSTRATIONS[name];
  useEffect(() => { void ensureIllustrationSprite(); }, []);
  // Placa clara (--illus-bg) sempre: a arte foi desenhada para fundo claro; no tema escuro o
  // azul-marinho e a tinta sumiriam (auditoria P1, WCAG 1.4.11).
  const dim: CSSProperties = { width: ILLUSTRATION_SIZES[size], height: ILLUSTRATION_SIZES[size], background: 'var(--illus-bg)', ...style };
  const a11y = decorative ? { 'aria-hidden': true as const } : { role: 'img' as const, 'aria-label': label ?? meta.alt };
  if (meta.status === 'pendente') {
    const Fallback = CATEGORY_ICONS[meta.categoria];
    return (
      <span {...a11y} data-illustration={name} data-status="pendente" className={cn('inline-flex shrink-0 items-center justify-center rounded-panel bg-action-soft text-action', className)} style={dim}>
        {Fallback ? <Fallback aria-hidden className="size-1/2" strokeWidth={1.75} /> : null}
      </span>
    );
  }
  return (
    <svg viewBox="0 0 96 96" focusable="false" data-illustration={name} data-status={meta.status} className={cn('inline-block shrink-0 rounded-field', className)} style={dim} {...a11y} {...rest}>
      <use href={`#${name}`} />
    </svg>
  );
}
