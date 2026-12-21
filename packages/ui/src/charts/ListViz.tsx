import { motion } from 'motion/react';
import { EvidenceTag } from '../primitives/EvidenceTag';
import { useBrushHandlers } from './brushing';
import { cn } from '../lib/cn';
import { dur, ease } from '@organon/design-system/tokens';
import { revealCount, type Item, type VizProps, type VizSpec } from './types';

type Spec = Extract<VizSpec, { kind: 'list' }>;

function Row({ it, i }: { it: Item & { meta?: string }; i: number }) {
  const { active, handlers } = useBrushHandlers(it.span, 'canvas');
  return (
    <motion.li
      data-span={it.span}
      {...handlers}
      tabIndex={it.span ? 0 : undefined}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: dur.base * 0.6, delay: i * 0.06, ease: ease.decel }}
      className={cn('flex min-h-8 items-center gap-2 border-b border-line px-1 last:border-b-0', active && 'bg-action-soft', it.span && 'cursor-pointer')}
    >
      <span className={cn('min-w-0 flex-1 truncate text-cta', active ? 'text-action' : 'text-text')} title={it.label}>{it.label}</span>
      {it.meta && <span className="hidden shrink-0 text-label text-muted @sm:inline">{it.meta}</span>}
      {it.kind && <EvidenceTag kind={it.kind} />}
    </motion.li>
  );
}

/** Lista de achados (extração, fontes, arquétipos, relatório, roteiro): reveal progressivo. */
export function ListViz({ spec, fraction = 1, label }: VizProps<Spec>) {
  const items = spec.items.slice(0, revealCount(spec.items.length, fraction));
  return (
    <ul aria-label={label} className="flex size-full flex-col justify-center">
      {items.map((it, i) => <Row key={it.id} it={it} i={i} />)}
    </ul>
  );
}
