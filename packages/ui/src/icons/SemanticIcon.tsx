import type { LucideIcon, LucideProps } from 'lucide-react';
import type { IllustrationSlug } from '@organon/design-system/illustrations';
import { cn } from '../lib/cn';
import { SEMANTIC_ICONS, type SemanticIconName } from './generated';
import { Illustration, type IllustrationSize } from './Illustration';

export interface ResolvedIcon {
  readonly name: SemanticIconName;
  readonly label: string;
  readonly group: string;
  readonly icon: LucideIcon;
  readonly illustration?: IllustrationSlug;
}

/** Roteamento semântico: chave → ícone de interface e ilustração (quando houver). */
export function resolveIcon(name: SemanticIconName): ResolvedIcon {
  const e = SEMANTIC_ICONS[name] as Omit<ResolvedIcon, 'name'>;
  return { name, ...e };
}

export function isSemanticIconName(name: string): name is SemanticIconName {
  return Object.prototype.hasOwnProperty.call(SEMANTIC_ICONS, name);
}

export interface SemanticIconProps extends Omit<LucideProps, 'name' | 'ref'> {
  name: SemanticIconName;
  /** ui = Lucide (interface). illustration = ilustração do kit (cards, infográficos), com fallback Lucide. */
  variant?: 'ui' | 'illustration';
  /** Tamanho só da variante illustration. A variante ui segue o className (padrão size-5). */
  illustrationSize?: IllustrationSize;
  label?: string;
  decorative?: boolean;
}

export function SemanticIcon({ name, variant = 'ui', illustrationSize = 'md', label, decorative = false, className, ...rest }: SemanticIconProps) {
  const r = resolveIcon(name);
  const text = label ?? r.label;
  if (variant === 'illustration' && r.illustration) {
    return <Illustration name={r.illustration} size={illustrationSize} label={text} decorative={decorative} className={className} />;
  }
  const Icon = r.icon;
  const a11y = decorative ? { 'aria-hidden': true as const } : { role: 'img' as const, 'aria-label': text };
  return <Icon data-icon={name} strokeWidth={1.75} className={cn('size-5 shrink-0', className)} {...a11y} {...rest} />;
}
