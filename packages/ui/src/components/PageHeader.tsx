import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

export interface PageHeaderProps {
  title: string;
  subtitle?: ReactNode;
  /** Rótulo acima do título (seção, projeto). */
  eyebrow?: ReactNode;
  /** Ações à direita: no máximo uma `Button` primária (DNA Muse #4). */
  actions?: ReactNode;
  /** Trilha/voltar acima de tudo. */
  breadcrumb?: ReactNode;
  as?: 'h1' | 'h2';
  className?: string;
}

/** Topo de cada tela (SectionHeader do SOT alinhado à esquerda, compacto). Título em 500, nunca bold. */
export function PageHeader({ title, subtitle, eyebrow, actions, breadcrumb, as: H = 'h1', className }: PageHeaderProps) {
  return (
    <header className={cn('flex flex-col gap-3 border-b border-line pb-5', className)}>
      {breadcrumb && <div className="text-label text-muted">{breadcrumb}</div>}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          {eyebrow && <p className="text-label font-[var(--weight-title)] text-muted">{eyebrow}</p>}
          <H className="line-clamp-2 text-h3 text-text" title={title}>{title}</H>
          {subtitle && <p className="line-clamp-2 text-body text-muted">{subtitle}</p>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}
