import { WORDMARK } from '@organon/design-system/brand';
import { cn } from '../lib/cn';

const SIZE = {
  sm: 'h-[var(--logo-h-sm)]',
  md: 'h-[var(--logo-h-md)]',
  lg: 'h-[var(--logo-h-lg)]',
  xl: 'h-[var(--logo-h-xl)]',
} as const;

export interface LogoProps {
  /** sm 16 (rodapé) · md 20 (toolbar) · lg 28 (login) · xl 48 (hero). Altura total, com o acento. */
  size?: keyof typeof SIZE;
  /** Vazio = decorativo (quando o nome já está no link ou no texto ao lado). */
  label?: string;
  className?: string;
}

/**
 * Marca ÓRGANON (BRAND-1): só o escrito, com a letra própria da marca, em SVG inline.
 * A cor vem de --color-brand-wordmark e acompanha o tema; nunca escreva o nome com outra fonte no lugar do logo.
 */
export function Logo({ size = 'md', label = 'ÓRGANON', className }: LogoProps) {
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };
  return (
    <svg
      viewBox={`0 0 ${WORDMARK.width} ${WORDMARK.height}`}
      className={cn('block w-auto max-w-full shrink-0 select-none fill-brand-wordmark', SIZE[size], className)}
      preserveAspectRatio="xMinYMid meet"
      data-logo
      {...a11y}
    >
      <path fillRule="evenodd" d={WORDMARK.d} />
    </svg>
  );
}
