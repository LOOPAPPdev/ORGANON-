import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { PanelLeft, PanelRight, X } from 'lucide-react';
import { cn } from '../lib/cn';
import { useFocusTrap } from '../lib/focus-trap';

/**
 * App Shell ORGANON — diretriz Apple HIG + Microsoft Fluent (docs/design-system/app-shell.md).
 *
 * Zonas: Toolbar · [Rail] · Sidebar · Main Canvas · [Inspector] · [Tab bar] · [Footer].
 * Modelo Persistent → Overlay → Stacked:
 *   xl ≥ 1280: sidebar e inspector fixos (redimensionáveis);
 *   lg 1024–1279: sidebar fixa, inspector em overlay;
 *   md 768–1023: sidebar em drawer, inspector em overlay;
 *   sm < 768: com `tabBar`, a navegação vai para a barra inferior; inspector em bottom sheet.
 * A partir de lg o shell ocupa 100dvh e cada coluna rola sozinha (SH-1).
 */
export interface AppShellProps {
  /** Conteúdo da Toolbar (marca · contexto · ações). O shell põe [≡] antes e [◫] depois. */
  header?: ReactNode;
  /** Primary Sidebar (navegação, filtros). */
  nav?: ReactNode;
  navLabel?: string;
  /** App Rail opcional (troca de módulo), a partir de lg. */
  rail?: ReactNode;
  railLabel?: string;
  /** Tab bar inferior abaixo de md (Apple HIG): máx. 5 itens. */
  tabBar?: ReactNode;
  tabBarLabel?: string;
  /** Inspector (trailing): propriedades, status, saídas. */
  aside?: ReactNode;
  asideLabel?: string;
  /** Rodapé fixo (ação primária única). */
  footer?: ReactNode;
  children: ReactNode;
  mainId?: string;
  /** Tela cheia (ex.: /polis/dashboard): tira o padding do `<main>`; a tela controla o próprio respiro. */
  bleed?: boolean;
  skipLabel?: string;
  sidebarToggleLabel?: string;
  inspectorToggleLabel?: string;
  closeLabel?: string;
  /** Prefixo das chaves de localStorage (aberto/fechado, largura). */
  persistKey?: string;
  className?: string;
}

// Margem lateral que respeita o notch em paisagem (viewport-fit=cover).
const PX = 'pl-[max(var(--gutter),env(safe-area-inset-left))] pr-[max(var(--gutter),env(safe-area-inset-right))]';
const STEP = 16;
const MQ_LG = '(min-width: 64rem)';
const MQ_XL = '(min-width: 80rem)';

/** Lê um número de uma var CSS em px (os limites vêm dos tokens --shell-*). */
function cssPx(name: string, fallback: number): number {
  if (typeof window === 'undefined') return fallback;
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
  return Number.isFinite(v) ? v : fallback;
}

interface PanelState { open: boolean; width: number | null }

function usePanel(key: string, defaultOpen: boolean) {
  const [state, setState] = useState<PanelState>({ open: defaultOpen, width: null });
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setState((s) => ({ ...s, ...(JSON.parse(raw) as Partial<PanelState>) }));
    } catch { /* sem storage */ }
  }, [key]);
  const update = useCallback((patch: Partial<PanelState>) => {
    setState((s) => {
      const next = { ...s, ...patch };
      try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* sem storage */ }
      return next;
    });
  }, [key]);
  return [state, update] as const;
}

const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

/** Redimensionador acessível (SH-7): arrastar, ←/→ (16 px), Home/End. */
function Resizer({ label, value, min, max, onChange, side, controls }: {
  label: string; value: number; min: number; max: number; onChange: (w: number) => void; side: 'left' | 'right'; controls: string;
}) {
  const clamp = (w: number) => Math.min(max, Math.max(min, Math.round(w)));
  const onKey = (e: ReactKeyboardEvent) => {
    const dir = side === 'left' ? 1 : -1;
    const map: Record<string, number> = { ArrowRight: value + STEP * dir, ArrowLeft: value - STEP * dir, Home: min, End: max };
    if (!(e.key in map)) return;
    e.preventDefault();
    onChange(clamp(map[e.key] ?? value));
  };
  const onPointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    const x0 = e.clientX;
    const w0 = value;
    const move = (ev: PointerEvent) => onChange(clamp(w0 + (ev.clientX - x0) * (side === 'left' ? 1 : -1)));
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-controls={controls}
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      onKeyDown={onKey}
      onPointerDown={onPointerDown}
      className={cn(
        'absolute inset-y-0 z-[var(--z-nav)] w-[var(--space-6)] cursor-col-resize touch-none outline-none',
        'after:absolute after:inset-y-0 after:left-1/2 after:w-px after:-translate-x-1/2 after:bg-transparent hover:after:bg-action focus-visible:after:bg-action',
        side === 'left' ? '-right-[calc(var(--space-6)/2)]' : '-left-[calc(var(--space-6)/2)]',
      )}
    />
  );
}

/** Painel em overlay (SH-5): scrim com blur, foco preso, Esc/scrim fecham, foco volta ao gatilho. */
function OverlayPanel({ open, onClose, label, side, closeLabel, id, children }: {
  open: boolean; onClose: () => void; label: string; side: 'left' | 'right'; closeLabel: string; id: string; children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, open, onClose);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[var(--z-sheet)]">
      <div
        aria-hidden
        onClick={onClose}
        className="absolute inset-0 bg-[color-mix(in_srgb,var(--color-brand-black)_calc(var(--shell-backdrop-opacity)*100%),transparent)] backdrop-blur-[var(--shell-backdrop-blur)] animate-[shell-fade_var(--dur-overlay)_var(--ease-overlay)]"
      />
      <div
        ref={ref}
        id={id}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={cn(
          'absolute flex flex-col overflow-y-auto bg-surface shadow-overlay outline-none',
          side === 'left'
            ? 'inset-y-0 left-0 w-[min(var(--shell-sidebar-w-max),85vw)] pl-[env(safe-area-inset-left)] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] animate-[shell-in-left_var(--dur-overlay)_var(--ease-overlay)]'
            : 'inset-x-0 bottom-0 max-h-[85dvh] rounded-t-media pb-[env(safe-area-inset-bottom)] animate-[shell-in-up_var(--dur-overlay)_var(--ease-overlay)] md:inset-x-auto md:inset-y-0 md:right-0 md:max-h-none md:w-[min(var(--shell-inspector-w-max),85vw)] md:rounded-none md:pt-[env(safe-area-inset-top)] md:pr-[env(safe-area-inset-right)] md:animate-[shell-in-right_var(--dur-overlay)_var(--ease-overlay)]',
        )}
      >
        <div className="flex h-[var(--shell-toolbar-h)] shrink-0 items-center justify-between gap-[var(--space-3)] border-b border-line px-[var(--space-4)]">
          <p className="truncate text-cta font-[var(--weight-title)] text-text">{label}</p>
          <button type="button" onClick={onClose} aria-label={closeLabel} className="inline-flex size-[var(--hit-min)] items-center justify-center rounded-pill hover:bg-field">
            <X aria-hidden className="size-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 p-[var(--space-4)]">{children}</div>
      </div>
    </div>
  );
}

const toggleBtn = 'inline-flex size-[var(--hit-min)] shrink-0 items-center justify-center rounded-pill text-muted hover:bg-field hover:text-text aria-expanded:text-text';

export function AppShell({
  header, nav, navLabel = 'Navegação principal', rail, railLabel = 'Módulos', tabBar, tabBarLabel = 'Áreas',
  aside, asideLabel = 'Painel lateral', footer, children, mainId = 'conteudo', skipLabel = 'Pular para o conteúdo',
  sidebarToggleLabel = 'Barra lateral', inspectorToggleLabel = 'Inspetor', closeLabel = 'Fechar',
  persistKey = 'organon-shell', bleed = false, className,
}: AppShellProps) {
  const sidebarId = useId();
  const inspectorId = useId();
  const [sb, setSb] = usePanel(`${persistKey}-sidebar`, true);
  const [ins, setIns] = usePanel(`${persistKey}-inspector`, true);
  const [sbOverlay, setSbOverlay] = useState(false);
  const [insOverlay, setInsOverlay] = useState(false);
  const [limits, setLimits] = useState({ sbMin: 200, sbMax: 320, sbDef: 260, inMin: 240, inMax: 360, inDef: 300 });
  useEffect(() => {
    setLimits({
      sbMin: cssPx('--shell-sidebar-w-min', 200), sbMax: cssPx('--shell-sidebar-w-max', 320), sbDef: cssPx('--shell-sidebar-w', 260),
      inMin: cssPx('--shell-inspector-w-min', 240), inMax: cssPx('--shell-inspector-w-max', 360), inDef: cssPx('--shell-inspector-w', 300),
    });
  }, []);
  const sbW = sb.width ?? limits.sbDef;
  const inW = ins.width ?? limits.inDef;
  const closeSb = useCallback(() => setSbOverlay(false), []);
  const closeIns = useCallback(() => setInsOverlay(false), []);

  const toggleSidebar = useCallback(() => {
    if (window.matchMedia(MQ_LG).matches) setSb({ open: !sb.open });
    else setSbOverlay((v) => !v);
  }, [sb.open, setSb]);
  const toggleInspector = useCallback(() => {
    if (window.matchMedia(MQ_XL).matches) setIns({ open: !ins.open });
    else setInsOverlay((v) => !v);
  }, [ins.open, setIns]);

  // SH-4: ⌘/Ctrl + B (sidebar) e ⌘/Ctrl + I (inspector), fora de campos de texto.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey || isTyping(e.target)) return;
      const k = e.key.toLowerCase();
      if (k === 'b' && nav) { e.preventDefault(); toggleSidebar(); }
      else if (k === 'i' && aside) { e.preventDefault(); toggleInspector(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [nav, aside, toggleSidebar, toggleInspector]);

  // Fecha overlays quando o breakpoint passa a mostrar o painel fixo.
  useEffect(() => {
    const lg = window.matchMedia(MQ_LG);
    const xl = window.matchMedia(MQ_XL);
    const on = () => { if (lg.matches) setSbOverlay(false); if (xl.matches) setInsOverlay(false); };
    lg.addEventListener('change', on); xl.addEventListener('change', on);
    return () => { lg.removeEventListener('change', on); xl.removeEventListener('change', on); };
  }, []);

  const sbExpanded = sb.open || sbOverlay;
  const insExpanded = ins.open || insOverlay;

  return (
    <div data-shell className={cn('flex min-h-dvh flex-col bg-bg text-text lg:h-dvh', className)}>
      <a
        href={`#${mainId}`}
        className="sr-only focus:not-sr-only focus:fixed focus:top-[var(--space-2)] focus:left-[var(--space-2)] focus:z-[var(--z-modal)] focus:rounded-pill focus:bg-surface focus:px-[var(--space-4)] focus:py-[var(--space-2)]"
      >
        {skipLabel}
      </a>
      {(header || nav || aside) && (
        <header data-shell-chrome className={cn('sticky top-0 z-[var(--z-nav)] flex min-h-[calc(var(--shell-toolbar-h)+env(safe-area-inset-top))] shrink-0 items-center gap-[var(--space-2)] border-b border-line bg-bg pt-[env(safe-area-inset-top)] pl-[max(var(--space-2),env(safe-area-inset-left))] pr-[max(var(--space-2),env(safe-area-inset-right))] md:gap-[var(--space-3)] md:pl-[max(var(--space-3),env(safe-area-inset-left))] md:pr-[max(var(--space-3),env(safe-area-inset-right))]')}>
          {nav && (
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label={sidebarToggleLabel}
              aria-expanded={sbExpanded}
              aria-controls={sidebarId}
              aria-keyshortcuts="Control+B Meta+B"
              title={`${sidebarToggleLabel} (⌘/Ctrl + B)`}
              className={cn(toggleBtn, tabBar && 'hidden md:inline-flex')}
            >
              <PanelLeft aria-hidden className="size-5" strokeWidth={1.75} />
            </button>
          )}
          <div className="flex min-w-0 flex-1 items-center gap-[var(--space-3)]">{header}</div>
          {aside && (
            <button
              type="button"
              onClick={toggleInspector}
              aria-label={inspectorToggleLabel}
              aria-expanded={insExpanded}
              aria-controls={inspectorId}
              aria-keyshortcuts="Control+I Meta+I"
              title={`${inspectorToggleLabel} (⌘/Ctrl + I)`}
              className={toggleBtn}
            >
              <PanelRight aria-hidden className="size-5" strokeWidth={1.75} />
            </button>
          )}
        </header>
      )}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {rail && (
          <nav data-shell-chrome aria-label={railLabel} className="hidden w-[var(--shell-rail-w)] shrink-0 flex-col items-center gap-[var(--space-1)] overflow-y-auto border-r border-line py-[var(--space-3)] lg:flex">
            {rail}
          </nav>
        )}
        {nav && (
          <nav
            data-shell-chrome
            id={sidebarId}
            aria-label={navLabel}
            aria-hidden={!sb.open || undefined}
            className={cn(
              'relative hidden shrink-0 border-line lg:flex',
              'transition-[width] duration-[var(--dur-panel)] ease-[var(--ease-panel)] motion-reduce:transition-none',
              sb.open && 'border-r',
            )}
            style={{ width: sb.open ? sbW : 0 }}
          >
            <div
              inert={!sb.open || undefined}
              className={cn(
                'flex h-full w-full flex-col overflow-y-auto overflow-x-hidden px-[var(--space-4)] py-[var(--space-6)] pb-[max(var(--space-6),env(safe-area-inset-bottom))] pl-[max(var(--space-4),env(safe-area-inset-left))]',
                'transition-opacity duration-[var(--dur-panel)] ease-[var(--ease-panel)]',
                sb.open ? 'opacity-100' : 'opacity-0',
              )}
            >
              {nav}
            </div>
            {sb.open && (
              <Resizer label={`Largura: ${navLabel}`} controls={sidebarId} value={sbW} min={limits.sbMin} max={limits.sbMax} side="left" onChange={(w) => setSb({ width: w })} />
            )}
          </nav>
        )}
        <main
          id={mainId}
          tabIndex={-1}
          data-bleed={bleed || undefined}
          className={cn(
            'min-h-0 min-w-0 flex-1 outline-none lg:min-w-[var(--shell-canvas-w-min)] lg:overflow-y-auto',
            !bleed && cn(PX, 'py-[var(--space-6)]'),
            tabBar && 'pb-[calc(var(--mobile-bottom-bar-h)+env(safe-area-inset-bottom)+var(--space-6))] md:pb-[var(--space-6)]',
          )}
        >
          {bleed ? children : <div className="mx-auto w-full max-w-[var(--grid-max-w)]">{children}</div>}
        </main>
        {aside && (
          <aside
            data-shell-chrome
            id={inspectorId}
            aria-label={asideLabel}
            aria-hidden={!ins.open || undefined}
            className={cn(
              'relative hidden shrink-0 border-line xl:flex',
              'transition-[width] duration-[var(--dur-panel)] ease-[var(--ease-panel)] motion-reduce:transition-none',
              ins.open && 'border-l',
            )}
            style={{ width: ins.open ? inW : 0 }}
          >
            {ins.open && (
              <Resizer label={`Largura: ${asideLabel}`} controls={inspectorId} value={inW} min={limits.inMin} max={limits.inMax} side="right" onChange={(w) => setIns({ width: w })} />
            )}
            <div
              inert={!ins.open || undefined}
              className={cn(
                'h-full w-full overflow-y-auto overflow-x-hidden px-[var(--space-6)] py-[var(--space-6)] pr-[max(var(--space-6),env(safe-area-inset-right))]',
                'transition-opacity duration-[var(--dur-panel)] ease-[var(--ease-panel)]',
                ins.open ? 'opacity-100' : 'opacity-0',
              )}
            >
              {aside}
            </div>
          </aside>
        )}
      </div>
      {tabBar && (
        <nav
          data-shell-chrome
          aria-label={tabBarLabel}
          className="fixed inset-x-0 bottom-0 z-[var(--z-nav)] border-t border-line bg-bg pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] md:hidden"
        >
          {tabBar}
        </nav>
      )}
      {footer && <footer data-shell-chrome className="sticky bottom-0 z-[var(--z-nav)] border-t border-line bg-bg px-[var(--gutter)] py-[var(--space-3)]">{footer}</footer>}
      {nav && (
        <OverlayPanel open={sbOverlay} onClose={closeSb} label={navLabel} side="left" closeLabel={closeLabel} id={`${sidebarId}-overlay`}>
          <nav aria-label={navLabel}>{nav}</nav>
        </OverlayPanel>
      )}
      {aside && (
        <OverlayPanel open={insOverlay} onClose={closeIns} label={asideLabel} side="right" closeLabel={closeLabel} id={`${inspectorId}-overlay`}>
          {aside}
        </OverlayPanel>
      )}
    </div>
  );
}
