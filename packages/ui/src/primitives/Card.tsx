import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

const TONE = {
  outline: 'bg-surface border border-line',
  muted: 'bg-field border border-line',
  soft: 'bg-action-soft border border-line',
  panel: 'bg-gradient-panel border border-line',
  elevated: 'bg-surface shadow-float',
} as const;

const RADIUS = { md: 'rounded-panel', lg: 'rounded-panel', xl: 'rounded-xl' } as const;

export interface CardProps extends ComponentProps<'div'> {
  tone?: keyof typeof TONE;
  radius?: keyof typeof RADIUS;
  interactive?: boolean;
  /** Card ativo: borda em --gradient-accent sobre surface. */
  active?: boolean;
  /** `density`: padding do token, que segue Comfortable (20) / Compact (16). */
  pad?: 'none' | 'density';
}

/** Contêiner de raio 12, plano (hairline). overflow:hidden sempre. */
export function Card({ tone = 'outline', radius = 'lg', interactive, active, pad = 'none', className, ...rest }: CardProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden',
        TONE[tone],
        RADIUS[radius],
        pad === 'density' && 'p-[var(--density-card-pad)]',
        interactive && 'transition-[transform,box-shadow] duration-[var(--dur-base)] ease-standard hover:-translate-y-0.5 hover:shadow-float',
        active && 'border-transparent [background:linear-gradient(var(--color-surface),var(--color-surface))_padding-box,var(--gradient-accent)_border-box]',
        className,
      )}
      {...rest}
    />
  );
}
