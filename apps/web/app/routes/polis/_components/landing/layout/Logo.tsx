import { Logo as OrganonLogo, cn } from '@organon/ui';
import { siteConfig } from '../content/site';

/** Monograma SVG (placeholder de marca, siteConfig.name). */
export function Monogram({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 32 32" className={className}>
      <rect width="32" height="32" rx="10" fill="var(--color-action)" />
      <path d="M10 22V10h6.5a4 4 0 0 1 0 8H10" fill="none" stroke="var(--color-on-action)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="22" cy="22" r="2" fill="var(--color-on-action)" />
    </svg>
  );
}

/** Marca do hero: traço azul manuscrito, sem fundo (posição e escala do símbolo da referência). */
export function HeroMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 120 84" className={cn('h-[5.2rem] w-auto', className)}>
      <path
        d="M14 72C20 52 26 30 30 14c2-8 10-6 9 2-2 14-6 30-8 44 6-16 14-34 24-44 6-6 12-2 10 6-3 12-8 26-10 36 6-14 14-28 24-36 7-5 12 0 10 8-2 9-6 18-6 26 0 6 6 6 12 0"
        fill="none"
        stroke="var(--color-action)"
        strokeWidth="11"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const SIZES = { xs: { mark: 16, h: 'h-4', text: 'text-label' }, sm: { mark: 22, h: 'h-6', text: 'text-cta' }, md: { mark: 32, h: 'h-8', text: 'text-title' } } as const;

/**
 * Arquitetura de marca (ADR-0005, auditoria C2): o símbolo é sempre o do ÓRGANON; o subproduto
 * entra como descritor ("ÓRGANON · POLIS"). O monograma "P." ficou só para os mockups.
 */
export function Logo({ className, size = 'md', href = '#top' }: { className?: string; size?: keyof typeof SIZES; href?: string }) {
  const s = SIZES[size];
  return (
    <a
      href={href}
      className={cn('inline-flex min-h-[var(--hit-min)] items-center gap-1.5 rounded-field font-[var(--weight-title)] text-text', className)}
      aria-label={`${siteConfig.brand} · ${siteConfig.name}, início`}
    >
      <OrganonLogo variant="symbol" tone="blue" label="" className={cn(s.h, 'w-auto')} />
      <span className={cn(s.text, 'tracking-[-0.01em]')}>{siteConfig.name}</span>
    </a>
  );
}
