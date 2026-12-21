import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

export interface AppShellProps {
  /** TopBar (marca · título · status). */
  header?: ReactNode;
  /** Navegação principal: rail à esquerda a partir de `lg`; acima do conteúdo abaixo disso. */
  nav?: ReactNode;
  navLabel?: string;
  /** Painel lateral (documento, entregáveis): coluna direita a partir de `xl` (≈30%, SOT §6). */
  aside?: ReactNode;
  asideLabel?: string;
  /** Rodapé fixo (ação primária única). */
  footer?: ReactNode;
  children: ReactNode;
  mainId?: string;
  /** Tela cheia (ex.: /polis/dashboard): tira o padding do `<main>`; a tela controla o próprio respiro. */
  bleed?: boolean;
  skipLabel?: string;
  className?: string;
}

/**
 * Layout global web (SOT Workspace): header · nav · main · aside · footer.
 * Landmarks nativos, link "Pular para o conteúdo", altura da janela a partir de `xl`.
 */
export function AppShell({
  header, nav, navLabel = 'Navegação principal', aside, asideLabel = 'Painel lateral', footer, children,
  mainId = 'conteudo', skipLabel = 'Pular para o conteúdo', bleed = false, className,
}: AppShellProps) {
  return (
    <div className={cn('flex min-h-dvh flex-col bg-bg text-text xl:h-dvh', className)}>
      <a
        href={`#${mainId}`}
        className="sr-only focus:not-sr-only focus:fixed focus:top-[var(--space-2)] focus:left-[var(--space-2)] focus:z-[var(--z-modal)] focus:rounded-pill focus:bg-surface focus:px-[var(--space-4)] focus:py-[var(--space-2)]"
      >
        {skipLabel}
      </a>
      {header && <header className="sticky top-0 z-[var(--z-nav)] flex min-h-[var(--space-8)] items-center gap-[var(--space-5)] border-b border-line bg-bg px-[var(--gutter)]">{header}</header>}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {nav && (
          <nav aria-label={navLabel} className="shrink-0 border-b border-line px-[var(--gutter)] py-[var(--space-3)] lg:w-[calc(var(--space-8)*4)] lg:overflow-y-auto lg:border-r lg:border-b-0 lg:px-[var(--space-4)] lg:py-[var(--space-5)]">
            {nav}
          </nav>
        )}
        <div className={cn('grid min-h-0 flex-1 grid-cols-1', aside && 'xl:grid-cols-[minmax(0,70fr)_minmax(0,30fr)]')}>
          <main
            id={mainId}
            tabIndex={-1}
            data-bleed={bleed || undefined}
            className={cn('min-h-0 min-w-0 outline-none xl:overflow-y-auto', !bleed && 'px-[var(--gutter)] py-[var(--space-5)] xl:px-[var(--space-5)]')}
          >
            {children}
          </main>
          {aside && (
            <aside aria-label={asideLabel} className="min-h-0 border-t border-line px-[var(--gutter)] py-[var(--space-5)] xl:overflow-y-auto xl:border-t-0 xl:border-l xl:px-[var(--space-5)]">
              {aside}
            </aside>
          )}
        </div>
      </div>
      {footer && <footer className="sticky bottom-0 z-[var(--z-nav)] border-t border-line bg-bg px-[var(--gutter)] py-[var(--space-3)]">{footer}</footer>}
    </div>
  );
}
