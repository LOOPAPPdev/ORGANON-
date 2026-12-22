import { cloneElement, isValidElement, useEffect, useId, useState, type ReactElement, type ReactNode } from 'react';
import { cn } from '../lib/cn';

type TriggerProps = {
  'aria-describedby'?: string;
  onPointerEnter?: (e: unknown) => void;
  onPointerLeave?: (e: unknown) => void;
  onFocus?: (e: unknown) => void;
  onBlur?: (e: unknown) => void;
};

export interface TooltipProps {
  content: ReactNode;
  /** Um único elemento focável (botão, link). O tooltip descreve, não nomeia: o gatilho precisa de nome próprio. */
  children: ReactElement<TriggerProps>;
  side?: 'top' | 'bottom';
  className?: string;
}

const SIDE = { top: 'bottom-full mb-2', bottom: 'top-full mt-2' } as const;

/**
 * Ajuda contextual. Abre em hover e foco, fecha em blur, saída do ponteiro e Esc (WCAG 1.4.13).
 * `role=tooltip` ligado ao gatilho por `aria-describedby`. Nunca contém ações.
 */
export function Tooltip({ content, children, side = 'top', className }: TooltipProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
  if (!isValidElement(children)) return <>{children}</>;
  const p = children.props;
  const describedBy = [p['aria-describedby'], open ? id : null].filter(Boolean).join(' ') || undefined;
  const trigger = cloneElement(children, {
    'aria-describedby': describedBy,
    onPointerEnter: (e: unknown) => { p.onPointerEnter?.(e); setOpen(true); },
    onPointerLeave: (e: unknown) => { p.onPointerLeave?.(e); setOpen(false); },
    onFocus: (e: unknown) => { p.onFocus?.(e); setOpen(true); },
    onBlur: (e: unknown) => { p.onBlur?.(e); setOpen(false); },
  });
  return (
    <span className="relative inline-flex">
      {trigger}
      {open && (
        <span
          id={id}
          role="tooltip"
          className={cn(
            'pointer-events-none absolute left-1/2 z-[var(--z-tooltip)] w-max max-w-64 -translate-x-1/2 rounded-tag bg-text px-2 py-1 text-label text-bg shadow-float',
            SIDE[side],
            className,
          )}
        >
          {content}
        </span>
      )}
    </span>
  );
}
