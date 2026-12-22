import type { ReactNode } from 'react';
import { BookOpen, Check, CornerUpLeft, Folder, Sparkles, UserRound } from 'lucide-react';
import { cn } from '@organon/ui';
import { Bar } from './shared';

/* Miniaturas decorativas em HTML: só formas. Sempre dentro de um contêiner aria-hidden. */

export function FieldsDetail() {
  return (
    <span className="flex flex-col gap-2">
      {(['3/4', 'full', '1/2'] as const).map((w) => (
        <span key={w} className="flex h-6 items-center rounded-hair bg-field px-2"><Bar w={w} /></span>
      ))}
    </span>
  );
}
export function AiDetail() {
  return (
    <span className="flex flex-col gap-2 rounded-field bg-action-soft p-3">
      <Bar tone="action" w="1/3" /><Bar tone="action" /><Bar tone="action" w="3/4" /><Bar tone="action" w="2/3" />
    </span>
  );
}
export function HumanDetail() {
  return (
    <span className="flex flex-col gap-3">
      <Bar w="full" /><Bar w="2/3" />
      <span className="grid grid-cols-2 gap-2">
        <span className="flex h-8 items-center justify-center rounded-pill border border-success text-success"><Check className="size-4" /></span>
        <span className="flex h-8 items-center justify-center rounded-pill bg-field text-muted"><CornerUpLeft className="size-4" /></span>
      </span>
    </span>
  );
}
export function ResultDetail() {
  return (
    <span className="flex items-start gap-3 rounded-field bg-field p-3">
      <span className="flex flex-1 flex-col gap-2"><Bar w="1/2" /><Bar /><Bar /><Bar w="3/4" /></span>
      <Check className="size-4 shrink-0 text-success" />
    </span>
  );
}

function Sheet({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn('flex h-40 flex-col gap-3 overflow-hidden rounded-t-panel border border-b-0 border-line bg-surface p-4 shadow-float', className)}>{children}</span>;
}
const dot = 'size-6 shrink-0';

/** S08, na ordem dos entregáveis. */
export const DOCS: readonly ReactNode[] = [
  <Sheet key="processo">
    {(['bg-gray', 'bg-action'] as const).map((c, r) => (
      <span key={c} className="flex items-center rounded-field bg-field px-3 py-4">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={cn('flex items-center', i > 0 && 'flex-1')}>
            {i > 0 && <span className={cn('h-px flex-1', c)} />}
            <span className={cn(dot, r === 0 ? 'rounded-hair border border-gray' : i === 2 ? 'rounded-pill border border-success' : 'rounded-field border border-action')} />
          </span>
        ))}
      </span>
    ))}
  </Sheet>,
  <Sheet key="ambiente" className="flex-row p-0">
    <span className="flex w-1/4 flex-col gap-3 border-r border-line bg-field p-3">{[0, 1, 2].map((i) => <Folder key={i} className={cn('size-4', i ? 'text-muted' : 'text-action')} />)}</span>
    <span className="flex flex-1 flex-col gap-3 p-4"><Bar w="1/2" /><Bar /><span className="flex flex-col gap-2 rounded-field bg-action-soft p-3"><Sparkles className="size-4 text-action" /><Bar tone="action" /><Bar tone="action" w="2/3" /></span></span>
  </Sheet>,
  <Sheet key="protocolos">
    {(['3/4', 'full', '2/3', '1/2'] as const).map((w, i) => (
      <span key={w} className="flex items-center gap-3">
        <span className={cn('inline-flex size-5 shrink-0 items-center justify-center rounded-hair border', i < 3 ? 'border-success text-success' : 'border-line-strong')}>{i < 3 && <Check className="size-3.5" />}</span>
        <Bar w={w} />
      </span>
    ))}
  </Sheet>,
  <Sheet key="guia" className="flex-row gap-4">
    <span className="flex w-1/3 flex-col justify-between rounded-field bg-action p-3 text-on-action"><BookOpen className="size-5" /><span className="h-1.5 w-2/3 rounded-pill bg-on-action" /></span>
    <span className="flex flex-1 flex-col gap-3">{[0, 1, 2].map((i) => <span key={i} className="flex items-start gap-2"><span className="mt-0.5 size-3 shrink-0 rounded-pill bg-viz-3" /><span className="flex flex-1 flex-col gap-1.5"><Bar /><Bar w="1/2" /></span></span>)}</span>
  </Sheet>,
];

/** S04, na ordem dos critérios. */
export const CRITERIA_ART: readonly ReactNode[] = [
  <span key="pessoa" className="flex h-32 items-center gap-4 rounded-field bg-bg-subtle p-4">
    <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-pill border border-success text-success"><UserRound className="size-6" /></span>
    <span className="flex flex-1 flex-col gap-3">{(['3/4', '1/2', 'full', '2/3'] as const).map((w) => <span key={w} className="h-1.5 w-full rounded-pill bg-field-hover"><Bar tone="action" w={w} /></span>)}</span>
  </span>,
  <svg key="processo" viewBox="0 0 240 128" className="h-32 w-full rounded-field bg-bg-subtle">
    <path d="M44 38L120 64M44 92L120 64M120 64L196 38M120 64L196 92" className="stroke-gray" strokeWidth="1" />
    {[[44, 38], [44, 92], [196, 38], [196, 92]].map(([x, y]) => <rect key={`${x}${y}`} x={x! - 16} y={y! - 12} width="32" height="24" rx="6" className="fill-surface stroke-line-strong" />)}
    <rect x="98" y="46" width="44" height="36" rx="12" className="fill-action-soft stroke-action" />
  </svg>,
  <span key="riscos" className="flex h-32 items-end gap-3 rounded-field bg-bg-subtle p-4">
    {(['h-1/3', 'h-1/2', 'h-3/4', 'h-full'] as const).map((h, i) => (
      <span key={h} className={cn('flex flex-1 items-start justify-center rounded-field border pt-2', h, i === 3 ? 'border-success text-success' : 'border-line-strong bg-surface')}>{i === 3 && <UserRound className="size-4" />}</span>
    ))}
  </span>,
];
