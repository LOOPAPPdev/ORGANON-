import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { FileText, Sparkles, UserRound, type LucideIcon } from 'lucide-react';
import { dur, ease } from '@organon/design-system/tokens';
import { cn } from '../lib/cn';
import { useReducedMotion } from '../lib/use-media';

export type GraphNodeType = 'task' | 'ai' | 'human';

export interface GraphNode {
  /** Estável entre estados: o mesmo id se move e muda de forma, sem sumir. */
  id: string;
  label: string;
  /** Centro do nó, em % da área do grafo. */
  x: number;
  y: number;
  type: GraphNodeType;
  icon?: LucideIcon;
  /** Miniatura decorativa abaixo do rótulo. */
  detail?: ReactNode;
  size?: 'chip' | 'node';
  /** Ponto de alavancagem: borda ativa em gradiente. */
  lever?: boolean;
  dim?: boolean;
  hidden?: boolean;
}
export interface GraphEdge {
  from: string;
  to: string;
  /** Retorno (retrabalho): linha tracejada. */
  back?: boolean;
  strong?: boolean;
  hidden?: boolean;
}

export interface ProcessGraphProps {
  nodes: readonly GraphNode[];
  edges: readonly GraphEdge[];
  /** Nome acessível do grafo. */
  label: string;
  selectedId?: string;
  /** Com `onSelect`, cada nó é um `button`. */
  onSelect?: (id: string) => void;
  /** Segundos. Com movimento reduzido, a troca é imediata. */
  duration?: number;
  easing?: readonly [number, number, number, number];
  className?: string;
}

const ICON: Record<GraphNodeType, LucideIcon> = { task: FileText, ai: Sparkles, human: UserRound };
/** Tipo = forma + ícone + cor, nunca só cor. */
const SHAPE: Record<GraphNodeType, string> = {
  task: 'rounded-field border-line-strong',
  ai: 'rounded-panel border-action',
  human: 'rounded-xl border-success',
};
const TILE: Record<GraphNodeType, string> = { task: 'bg-field text-muted', ai: 'bg-action-soft text-action', human: 'text-success' };

/**
 * Grafo de processo: nós (task · ai · human) e arestas de 1px na mesma linguagem visual.
 * Mudar `nodes`/`edges` anima posição e forma. Preenche o pai, que define a altura.
 */
export function ProcessGraph({
  nodes, edges, label, selectedId, onSelect, duration = dur.slow, easing = ease.standard, className,
}: ProcessGraphProps) {
  const reduced = useReducedMotion();
  const transition = { duration: reduced ? 0 : duration, ease: [...easing] as [number, number, number, number] };
  const at = new Map(nodes.map((n) => [n.id, n]));
  const shown = edges.filter((e) => !e.hidden && !at.get(e.from)?.hidden && !at.get(e.to)?.hidden);

  return (
    <div role="group" aria-label={label} className={cn('relative size-full', className)}>
      <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
        {edges.map((e) => {
          const a = at.get(e.from);
          const b = at.get(e.to);
          if (!a || !b) return null;
          const on = e.strong || (selectedId !== undefined && (e.from === selectedId || e.to === selectedId));
          return (
            <motion.line
              key={`${e.from}-${e.to}`}
              initial={false}
              animate={{ x1: a.x, y1: a.y, x2: b.x, y2: b.y, opacity: shown.includes(e) ? 1 : 0 }}
              transition={transition}
              className={on ? 'stroke-action' : 'stroke-gray'}
              strokeWidth={1}
              strokeDasharray={e.back ? '5 5' : undefined}
              vectorEffect="non-scaling-stroke"
            />
          );
        })}
      </svg>
      {nodes.map((n) => {
        const Icon = n.icon ?? ICON[n.type];
        const chip = n.size === 'chip';
        const selected = n.id === selectedId;
        const cls = cn(
          'glass pointer-events-auto absolute top-0 left-0 flex -translate-x-1/2 -translate-y-1/2 flex-col border bg-surface text-text shadow-float transition-[border-radius,border-color] duration-[var(--dur-base)]',
          chip ? 'w-32 gap-2 rounded-field border-line-strong p-2' : 'w-40 gap-3 p-3 lg:w-36 xl:w-44',
          !chip && SHAPE[n.type],
          onSelect && 'min-h-[var(--hit-min)] cursor-pointer text-left hover:border-action',
          (selected || n.lever) && 'edge-active',
        );
        const body = (
          <>
            <span className={cn('flex w-full items-center gap-2', !chip && 'lg:max-xl:flex-col lg:max-xl:items-start')}>
              <span aria-hidden className={cn('inline-flex shrink-0 items-center justify-center rounded-field', chip ? 'size-7' : 'size-8', TILE[n.type])}>
                <Icon className="size-4" />
              </span>
              <span className="font-mono text-label">{n.label}</span>
            </span>
            {n.detail && <span aria-hidden className="block w-full">{n.detail}</span>}
          </>
        );
        // A camada tem o tamanho do grafo: mover por `transform` em % não causa layout shift.
        return (
          <motion.div
            key={n.id}
            data-node={n.id}
            className="pointer-events-none absolute inset-0"
            initial={false}
            animate={{ x: `${n.x}%`, y: `${n.y}%`, opacity: n.hidden ? 0 : n.dim ? 0.55 : 1 }}
            transition={transition}
          >
            {onSelect ? (
              <button type="button" aria-pressed={selected} disabled={n.hidden} onClick={() => onSelect(n.id)} className={cls}>{body}</button>
            ) : (
              <div aria-hidden className={cls}>{body}</div>
            )}
          </motion.div>
        );
      })}
      <ul className="sr-only">
        {shown.map((e) => <li key={`${e.from}-${e.to}`}>{`${at.get(e.from)?.label} → ${at.get(e.to)?.label}`}</li>)}
      </ul>
    </div>
  );
}
