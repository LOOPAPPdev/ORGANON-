import { useRef, useState, type KeyboardEvent } from 'react';
import { cn } from '../lib/cn';
import { Region, type RegionProps } from './Region';
import { REGION_IDS, type ActivityStatus, type RegionId } from './types';

const COLS = 3;
const BASE_COLS = [1.1, 1, 1];
const GROW = 1.5;

/** Colunas/linhas em fr; a região selecionada ganha espaço (morph por transição de grid-template). */
export function gridTemplate(selected: RegionId | null) {
  const i = selected ? REGION_IDS.indexOf(selected) : -1;
  const cols = BASE_COLS.map((v, c) => (i >= 0 && i % COLS === c ? v * GROW : v));
  const rows = [1, 1].map((v, r) => (i >= 0 && Math.floor(i / COLS) === r ? v * 1.3 : v));
  return { gridTemplateColumns: cols.map((v) => `minmax(0,${v}fr)`).join(' '), gridTemplateRows: rows.map((v) => `minmax(0,${v}fr)`).join(' ') };
}

/** Dados de uma região; seleção, foco e callbacks ficam com a grade. */
export type RegionGridItem = Omit<RegionProps, 'selected' | 'tabIndex' | 'onSelect' | 'onRetry' | 'onFocusIndex'>;

export interface RegionGridProps {
  /** Regiões A–F (as que faltarem não são renderizadas). */
  regions: readonly RegionGridItem[];
  selected: RegionId | null;
  onSelect: (id: RegionId) => void;
  onRetry?: (id: RegionId) => void;
  /** grid3x2 (≥768) · focus (<768: uma região por vez, a `selected` ou A). */
  layout?: 'grid3x2' | 'focus';
  /** Nome acessível do grupo, ex.: "Regiões da Fase 01". */
  label: string;
  className?: string;
}

/**
 * A grade A–F é UM componente (SOT §2.2): container único, divisórias hairline (gap-px sobre bg-line).
 * Roving tabindex com setas 2D, Home/End. Desacoplada da máquina: dados e callbacks por props.
 */
export function RegionGrid({ regions, selected, onSelect, onRetry, layout = 'grid3x2', label, className }: RegionGridProps) {
  const [focusIdx, setFocusIdx] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const byId = new Map(regions.map((r) => [r.id, r]));
  const visible: readonly RegionId[] = layout === 'focus' ? [selected ?? 'A'] : REGION_IDS;

  const onKey = (e: KeyboardEvent) => {
    if (layout === 'focus') return;
    const delta: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: COLS, ArrowUp: -COLS };
    let next: number;
    if (e.key in delta) next = focusIdx + (delta[e.key] ?? 0);
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = REGION_IDS.length - 1;
    else return;
    e.preventDefault();
    e.stopPropagation();
    if (next < 0 || next >= REGION_IDS.length) return;
    setFocusIdx(next);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="group"
      aria-label={label}
      data-roving
      onKeyDown={onKey}
      className={cn('grid min-h-0 flex-1 gap-px overflow-hidden rounded-media bg-line ring-1 ring-line', layout === 'focus' && 'grid-cols-1 grid-rows-1', className)}
      style={layout === 'grid3x2' ? { ...gridTemplate(selected), transition: 'grid-template-columns var(--dur-base) var(--ease-standard), grid-template-rows var(--dur-base) var(--ease-standard)' } : undefined}
    >
      {visible.map((rid) => {
        const i = REGION_IDS.indexOf(rid);
        const r = byId.get(rid);
        if (!r) return null;
        return (
          <Region
            key={rid}
            {...r}
            ref={(el) => { refs.current[i] = el; }}
            selected={selected === rid}
            tabIndex={layout === 'focus' || i === focusIdx ? 0 : -1}
            onSelect={() => onSelect(rid)}
            onRetry={onRetry ? () => onRetry(rid) : undefined}
            onFocusIndex={() => setFocusIdx(i)}
          />
        );
      })}
    </div>
  );
}

export interface RegionChipItem { id: RegionId; title: string; state: ActivityStatus }

/** Navegação de regiões no smartphone (chipsSnap): A–F com estado redundante (ponto + texto sr-only). */
export function RegionChips({ items, value, onChange, label = 'Regiões' }: { items: readonly RegionChipItem[]; value: RegionId | null; onChange: (id: RegionId) => void; label?: string }) {
  const cur = value ?? 'A';
  return (
    <div role="tablist" aria-label={label} className="-mx-[var(--gutter)] flex snap-x gap-2 overflow-x-auto px-[var(--gutter)] pb-1">
      {items.map((it) => {
        const sel = cur === it.id;
        return (
          <button
            key={it.id}
            role="tab"
            type="button"
            aria-selected={sel}
            onClick={() => onChange(it.id)}
            className={cn(
              'relative flex h-12 shrink-0 snap-start items-center gap-2 rounded-pill px-4 text-cta font-[var(--weight-title)]',
              sel ? 'bg-action-soft text-action' : 'bg-field text-text',
            )}
          >
            <span>{it.id}</span>
            <span className="max-w-28 truncate">{it.title}</span>
            <span className="sr-only">{it.state}</span>
            {it.state === 'concluida' && <span aria-hidden className="size-1.5 rounded-pill bg-action" />}
          </button>
        );
      })}
    </div>
  );
}
