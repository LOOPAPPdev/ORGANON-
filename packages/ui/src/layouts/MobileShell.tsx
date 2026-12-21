import { useCallback, useId, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, Menu, X } from 'lucide-react';
import { cn } from '../lib/cn';
import { useFocusTrap } from '../lib/focus-trap';

export interface MobileShellProps {
  title: string;
  subtitle?: string;
  /** Com `onBack`, o botão da esquerda é "Voltar" (pilha > 1); sem ele, abre o drawer (raiz). */
  onBack?: () => void;
  backLabel?: string;
  /** Ações à direita do header (ex.: sino com contagem). Alvos ≥ --hit-min. */
  actions?: ReactNode;
  /** Barra inferior (zona do polegar): ex. grid `1fr auto 1fr` com ação central. */
  bottomBar?: ReactNode;
  bottomBarLabel?: string;
  /** Conteúdo do drawer lateral (itens de navegação). */
  drawer?: ReactNode;
  drawerTitle?: string;
  menuLabel?: string;
  closeLabel?: string;
  /** Drawer controlado (opcional). */
  drawerOpen?: boolean;
  onDrawerOpenChange?: (open: boolean) => void;
  children: ReactNode;
  className?: string;
}

/**
 * Shell móvel 390×844 (comportamento do handoff CLEMA, pele SOT).
 * Medidas pelos tokens do design-system: --mobile-header-h (56), --mobile-bottom-bar-h (68),
 * --mobile-drawer-w (296), --mobile-touch (48) e --space-*.
 * Drawer: role=dialog modal, scrim fecha, Esc fecha, foco preso e devolvido ao botão de menu.
 */
export function MobileShell({
  title, subtitle, onBack, backLabel = 'Voltar', actions, bottomBar, bottomBarLabel = 'Ações principais',
  drawer, drawerTitle = 'Menu', menuLabel = 'Abrir menu', closeLabel = 'Fechar menu',
  drawerOpen, onDrawerOpenChange, children, className,
}: MobileShellProps) {
  const [inner, setInner] = useState(false);
  const open = drawerOpen ?? inner;
  const setOpen = useCallback((v: boolean) => { if (drawerOpen === undefined) setInner(v); onDrawerOpenChange?.(v); }, [drawerOpen, onDrawerOpenChange]);
  const close = useCallback(() => setOpen(false), [setOpen]);
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useFocusTrap(ref, open && !!drawer, close);

  const iconBtn = 'inline-flex size-[var(--mobile-touch)] shrink-0 items-center justify-center rounded-pill hover:bg-field';
  return (
    <div className={cn('relative mx-auto flex min-h-dvh w-full max-w-md flex-col bg-bg text-text', className)}>
      <header className="sticky top-0 z-[var(--z-nav)] flex h-[var(--mobile-header-h)] shrink-0 items-center gap-[var(--space-1)] border-b border-line bg-bg px-[var(--space-1)]">
        {onBack ? (
          <button type="button" onClick={onBack} aria-label={backLabel} className={iconBtn}><ArrowLeft aria-hidden className="size-5" /></button>
        ) : drawer ? (
          <button type="button" onClick={() => setOpen(true)} aria-label={menuLabel} aria-expanded={open} aria-haspopup="dialog" className={iconBtn}>
            <Menu aria-hidden className="size-5" />
          </button>
        ) : <span aria-hidden className="w-[var(--space-3)]" />}
        <div className="flex min-w-0 flex-1 flex-col">
          <h1 className="truncate text-title text-text" title={title}>{title}</h1>
          {subtitle && <p className="truncate text-label text-muted">{subtitle}</p>}
        </div>
        {actions && <div className="flex shrink-0 items-center">{actions}</div>}
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto px-[var(--mobile-content-pad)] py-[var(--mobile-content-pad)]">{children}</main>

      {bottomBar && (
        <nav aria-label={bottomBarLabel} className="sticky bottom-0 z-[var(--z-nav)] flex h-[var(--mobile-bottom-bar-h)] shrink-0 items-center border-t border-line bg-bg px-[var(--space-2)] pb-[env(safe-area-inset-bottom)]">
          {bottomBar}
        </nav>
      )}

      {drawer && open && (
        <div className="fixed inset-0 z-[var(--z-sheet)]">
          <div aria-hidden data-testid="drawer-scrim" className="absolute inset-0 bg-[var(--color-overlay)]" onClick={close} />
          <div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="absolute inset-y-0 left-0 flex w-[var(--mobile-drawer-w)] max-w-[85vw] flex-col bg-surface shadow-overlay"
          >
            <div className="flex h-[var(--mobile-header-h)] shrink-0 items-center justify-between gap-[var(--space-2)] border-b border-line pl-[var(--space-4)] pr-[var(--space-1)]">
              <h2 id={titleId} className="truncate text-title">{drawerTitle}</h2>
              <button type="button" onClick={close} aria-label={closeLabel} className={iconBtn}><X aria-hidden className="size-5" /></button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-[var(--space-2)]">{drawer}</div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Item da bottom bar / drawer: ≥ 48 de alvo, ativo = action-soft + texto action + `aria-current`. */
export function MobileNavItem({ icon, label, active, onClick, href }: { icon?: ReactNode; label: string; active?: boolean; onClick?: () => void; href?: string }) {
  const cls = cn(
    'flex min-h-[var(--mobile-touch)] w-full items-center gap-[var(--space-3)] rounded-field px-[var(--space-3)] text-cta font-[var(--weight-title)]',
    active ? 'bg-action-soft text-action' : 'text-text hover:bg-field',
  );
  const inner = (<>{icon && <span aria-hidden className="shrink-0">{icon}</span>}<span className="truncate">{label}</span></>);
  return href ? (
    <a href={href} aria-current={active ? 'page' : undefined} className={cls} onClick={onClick}>{inner}</a>
  ) : (
    <button type="button" aria-current={active ? 'page' : undefined} className={cls} onClick={onClick}>{inner}</button>
  );
}
