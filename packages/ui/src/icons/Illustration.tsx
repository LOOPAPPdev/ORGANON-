import type { CSSProperties, SVGProps } from 'react';
import spriteUrl from '@organon/design-system/illustrations.svg?no-inline';
import { ILLUSTRATIONS, ILLUSTRATION_SIZES, type IllustrationSlug } from '@organon/design-system/illustrations';
import { cn } from '../lib/cn';
import { CATEGORY_ICONS } from './generated';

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
  const dim: CSSProperties = { width: ILLUSTRATION_SIZES[size], height: ILLUSTRATION_SIZES[size], ...style };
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
    <svg viewBox="0 0 96 96" focusable="false" data-illustration={name} data-status={meta.status} className={cn('inline-block shrink-0', className)} style={dim} {...a11y} {...rest}>
      <use href={`${spriteUrl}#${name}`} />
    </svg>
  );
}
