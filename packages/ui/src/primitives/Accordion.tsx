import { useEffect, useId, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '../lib/cn';

/** `list`: itens numerados antes do texto (ementa de um módulo). */
export interface AccordionItem { q: string; a: string; list?: readonly string[] }

/**
 * Disclosure group (App Shell §4): um item aberto por vez. Botão com aria-expanded/controls; painel role=region.
 * Cabeçalho ≥ 36 px com mouse e ≥ 44 px com toque (--control-h-sm); chevron gira 90° em --dur-chevron;
 * altura anima com --dur-disclosure (Reduce Motion: 120 ms). Com `persistKey`, o item aberto fica no localStorage.
 */
export function Accordion({ items, defaultOpen = 0, persistKey, onOpenChange, clamp = true, className }: {
  items: readonly AccordionItem[]; defaultOpen?: number | null; persistKey?: string;
  /** Índice aberto (ou `null`) a cada clique. */
  onOpenChange?: (open: number | null) => void;
  /** `false`: nunca corta o texto com reticências (texto comercial ou legal). */
  clamp?: boolean;
  className?: string;
}) {
  const [open, setOpenState] = useState<number | null>(defaultOpen);
  const base = useId();
  useEffect(() => {
    if (!persistKey) return;
    try {
      const raw = localStorage.getItem(persistKey);
      if (raw !== null) setOpenState(raw === 'null' ? null : Number(raw));
    } catch { /* sem storage */ }
  }, [persistKey]);
  const setOpen = (v: number | null) => {
    setOpenState(v);
    if (persistKey) try { localStorage.setItem(persistKey, String(v)); } catch { /* sem storage */ }
  };
  return (
    <div className={cn('border-t border-line', className)}>
      {items.map((it, i) => {
        const isOpen = open === i;
        const btnId = `${base}-b${i}`;
        const panelId = `${base}-p${i}`;
        return (
          <div key={btnId} className="border-b border-line">
            <h3 className="text-body">
              <button
                id={btnId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => { const next = isOpen ? null : i; setOpen(next); onOpenChange?.(next); }}
                className="flex min-h-[var(--control-h-lg)] w-full items-center justify-between gap-4 py-4 text-left font-[var(--weight-title)] text-text"
              >
                <span className={clamp ? 'line-clamp-2' : undefined} title={clamp ? it.q : undefined}>{it.q}</span>
                <span aria-hidden className="inline-flex size-8 shrink-0 items-center justify-center rounded-pill bg-field">
                  <ChevronRight className={cn('size-4 transition-transform duration-[var(--dur-chevron)] ease-[var(--ease-disclosure)]', isOpen && 'rotate-90')} />
                </span>
              </button>
            </h3>
            <div
              data-accordion-panel=""
              id={panelId}
              role="region"
              aria-labelledby={btnId}
              inert={!isOpen || undefined}
              className={cn(
                'grid transition-[grid-template-rows,opacity] duration-[var(--dur-disclosure)] ease-[var(--ease-disclosure)]',
                isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
              )}
            >
              <div className="min-h-0 overflow-hidden">
                {it.list && <ol className="list-decimal pb-3 pl-5 text-body text-muted marker:text-muted">{it.list.map((t) => <li key={t} className="py-1 pl-1">{t}</li>)}</ol>}
                <p className={cn('pb-5 pr-12 text-body text-muted', clamp && 'line-clamp-6')} title={clamp ? it.a : undefined}>{it.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
