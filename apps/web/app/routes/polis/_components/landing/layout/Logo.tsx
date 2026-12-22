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

const SIZES = { xs: 'sm', sm: 'sm', md: 'md' } as const;

/**
 * Arquitetura de marca (ADR-0005): o logo é sempre o escrito ÓRGANON; o subproduto entra ao lado,
 * separado por um fio, na fonte da interface. O monograma "P." ficou só para os mockups.
 */
export function Logo({ className, size = 'md', href = '#top' }: { className?: string; size?: keyof typeof SIZES; href?: string }) {
  return (
    <a
      href={href}
      className={cn('inline-flex min-h-[var(--hit-min)] items-center gap-[var(--space-2)] rounded-field text-cta font-[var(--weight-title)] text-text', className)}
      aria-label={`${siteConfig.brand} · ${siteConfig.name}, início`}
    >
      <OrganonLogo size={SIZES[size]} label="" />
      <span className="border-l border-line pl-[var(--space-2)]">{siteConfig.name}</span>
    </a>
  );
}
