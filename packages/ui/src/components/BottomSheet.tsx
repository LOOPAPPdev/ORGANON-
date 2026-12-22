import { useCallback, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '../lib/cn';
import { useFocusTrap } from '../lib/focus-trap';

export type SheetSnap = 'peek' | 'half' | 'full';
const ORDER: readonly SheetSnap[] = ['peek', 'half', 'full'];
const HEIGHT: Record<SheetSnap, string> = { peek: 'h-[30dvh]', half: 'h-[55dvh]', full: 'h-[92dvh]' };
const SNAP_LABEL: Record<SheetSnap, string> = { peek: 'mínima', half: 'média', full: 'cheia' };

export interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  /** Altura controlada. Sem `onSnapChange`, o sheet guarda a própria altura a partir de `snap`. */
  snap?: SheetSnap;
  onSnapChange?: (snap: SheetSnap) => void;
  closeLabel?: string;
  /** Rodapé fixo (ação primária na zona do polegar). */
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
  /** `data-theme` do portal: o sheet abre em `document.body`, fora do escopo de tema da página. */
  theme?: string;
}

/**
 * Bottom sheet (SOT §4.8 + CLEMA): elevação de overlay, raio de mídia no topo, scrim que fecha ao toque.
 * `role=dialog` + `aria-modal`, foco preso, Esc fecha, foco volta ao gatilho.
 * Alça = botão: clique alterna a altura; ↑/↓ sobem/descem entre peek · half · full.
 */
export function BottomSheet({
  open, onClose, title, description, snap, onSnapChange, closeLabel = 'Fechar', footer, children, className, theme,
}: BottomSheetProps) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descId = useId();
  const [inner, setInner] = useState<SheetSnap>(snap ?? 'half');
  const current = onSnapChange ? snap ?? 'half' : inner;
  const setSnap = (s: SheetSnap) => { if (!onSnapChange) setInner(s); onSnapChange?.(s); };
  const close = useCallback(() => onClose(), [onClose]);
  useFocusTrap(ref, open, close);

  if (!open) return null;
  const i = ORDER.indexOf(current);
  const onHandleKey = (e: KeyboardEvent) => {
    const next = e.key === 'ArrowUp' ? ORDER[i + 1] : e.key === 'ArrowDown' ? ORDER[i - 1] : undefined;
    if (!next) return;
    e.preventDefault();
    setSnap(next);
  };

  return createPortal(
    <div data-theme={theme} className="fixed inset-0 z-[var(--z-sheet)] flex items-end justify-center">
      <div aria-hidden data-testid="sheet-scrim" className="absolute inset-0 bg-[var(--color-overlay)]" onClick={onClose} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        data-snap={current}
        tabIndex={-1}
        className={cn(
          'relative flex w-full max-w-2xl flex-col overflow-hidden rounded-t-media bg-surface shadow-overlay',
          'transition-[height] duration-[var(--dur-base)] ease-standard motion-reduce:transition-none',
          HEIGHT[current],
          className,
        )}
      >
        <button
          type="button"
          onClick={() => setSnap(ORDER[(i + 1) % ORDER.length] ?? 'half')}
          onKeyDown={onHandleKey}
          aria-label={`Altura do painel: ${SNAP_LABEL[current]}. Alternar altura`}
          className="mx-auto flex h-[var(--hit-min)] w-24 shrink-0 items-center justify-center"
        >
          <span aria-hidden className="h-1 w-10 rounded-pill bg-line-strong" />
        </button>
        <div className="flex items-start justify-between gap-4 px-6">
          <div className="min-w-0">
            <h2 id={titleId} className="truncate text-title text-text">{title}</h2>
            {description && <p id={descId} className="line-clamp-3 text-cta text-muted">{description}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label={closeLabel} className="inline-flex size-11 shrink-0 items-center justify-center rounded-pill hover:bg-field">
            <X aria-hidden className="size-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">{children}</div>
        {footer && <div className="flex flex-col gap-2 border-t border-line px-6 py-4">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
