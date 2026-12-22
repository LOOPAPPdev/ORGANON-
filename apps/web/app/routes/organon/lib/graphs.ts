import { Copy, Mail, Eye, RotateCcw, Search, Table2, type LucideIcon } from 'lucide-react';
import type { GraphEdge, GraphNode, GraphNodeType } from '@organon/ui';
import { diagnosis, hero, processCopy } from '../content/pt-BR';

export type Axis = 'horizontal' | 'vertical';
type XY = readonly [x: number, y: number];

/* ---------- Hero: 6 tarefas soltas → fluxo ---------- */
const LOOSE_ICONS: readonly LucideIcon[] = [Mail, Table2, Search, Copy, Eye, RotateCcw];
const FLOW_TYPES: readonly GraphNodeType[] = ['task', 'ai', 'human', 'task'];
const HERO: Record<Axis, { scattered: readonly XY[]; docked: readonly XY[]; flow: readonly XY[] }> = {
  horizontal: {
    scattered: [[14, 22], [38, 74], [60, 18], [30, 40], [84, 66], [66, 48]],
    docked: [[9, 12], [9, 27], [9, 42], [9, 58], [9, 73], [9, 88]],
    flow: [[33, 50], [52.5, 50], [72, 50], [91, 50]],
  },
  vertical: {
    scattered: [[28, 14], [70, 28], [30, 44], [72, 58], [28, 72], [68, 88]],
    docked: [[25, 7], [75, 7], [25, 17], [75, 17], [25, 27], [75, 27]],
    flow: [[50, 44], [50, 60], [50, 76], [50, 92]],
  },
};

export function heroGraph(axis: Axis, converged: boolean): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const g = HERO[axis];
  const loose = hero.loose.map((label, i): GraphNode => {
    const [x, y] = (converged ? g.docked : g.scattered)[i]!;
    return { id: `t${i}`, label, x, y, type: 'task', size: 'chip', icon: LOOSE_ICONS[i] };
  });
  const flow = hero.flow.map((label, i): GraphNode => {
    const [x, y] = g.flow[converged ? i : 0]!;
    return { id: `f${i}`, label, x, y, type: FLOW_TYPES[i]!, hidden: !converged };
  });
  return {
    nodes: [...loose, ...flow],
    edges: [...loose.map((n) => ({ from: n.id, to: 'f0' })), ...chain(flow).map((e) => ({ ...e, strong: true }))],
  };
}

const chain = (nodes: readonly GraphNode[]): GraphEdge[] => nodes.slice(1).map((n, i) => ({ from: nodes[i]!.id, to: n.id }));

/* ---------- Antes/depois ---------- */
export type ProcessMode = keyof typeof processCopy.modes;
const STEP_XY: Record<Axis, Record<ProcessMode, readonly XY[]>> = {
  horizontal: { atual: [[12, 28], [37, 74], [63, 26], [88, 72]], proposto: [[12, 50], [37, 50], [63, 50], [88, 50]] },
  vertical: { atual: [[30, 11], [70, 37], [30, 63], [70, 89]], proposto: [[50, 11], [50, 37], [50, 63], [50, 89]] },
};
const STEP_TYPES: Record<ProcessMode, readonly GraphNodeType[]> = {
  atual: ['task', 'task', 'task', 'human'],
  proposto: ['task', 'ai', 'human', 'task'],
};

export function processGraph(axis: Axis, mode: ProcessMode): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const nodes = processCopy.nodes[mode].map((label, i): GraphNode => {
    const [x, y] = STEP_XY[axis][mode][i]!;
    return { id: `s${i}`, label, x, y, type: STEP_TYPES[mode][i]! };
  });
  // "Erros voltam ao início": o retorno só existe no processo atual.
  return { nodes, edges: [...chain(nodes), { from: 's3', to: 's0', back: true, hidden: mode !== 'atual' }] };
}

/* ---------- Mapa sistêmico ---------- */
/** 0 = nada · 1 = atividades · 2 = relações · 3 = pontos de alavancagem. */
export type MapLayer = 0 | 1 | 2 | 3;
export const MAP_LAYERS = diagnosis.cards.length;
const MAP: readonly { label: string; h: XY; v: XY; lever?: boolean }[] = [
  { label: processCopy.nodes.atual[0], h: [14, 26], v: [26, 12] },
  { label: processCopy.nodes.atual[1], h: [42, 18], v: [74, 30], lever: true },
  { label: processCopy.nodes.atual[2], h: [60, 52], v: [26, 50], lever: true },
  { label: processCopy.nodes.atual[3], h: [86, 30], v: [74, 68] },
  { label: hero.loose[1], h: [26, 80], v: [26, 88] },
  { label: hero.loose[5], h: [82, 82], v: [74, 90] },
];
const MAP_EDGES: readonly GraphEdge[] = [
  { from: 'm0', to: 'm1' }, { from: 'm1', to: 'm2' }, { from: 'm2', to: 'm3' },
  { from: 'm4', to: 'm1' }, { from: 'm4', to: 'm2' }, { from: 'm3', to: 'm5', back: true }, { from: 'm5', to: 'm2', back: true },
];

/** `revealed`: camadas já mostradas. `focus`: camada destacada pelo card (0 = nenhuma). */
export function systemGraph(axis: Axis, revealed: MapLayer, focus: MapLayer): { nodes: GraphNode[]; edges: GraphEdge[] } {
  return {
    nodes: MAP.map((m, i) => {
      const [x, y] = axis === 'horizontal' ? m.h : m.v;
      const lever = !!m.lever && revealed >= 3 && (focus === 0 || focus === 3);
      return { id: `m${i}`, label: m.label, x, y, type: lever ? 'ai' : 'task', lever, hidden: revealed < 1, dim: focus === 3 && !m.lever };
    }),
    edges: MAP_EDGES.map((e) => ({ ...e, hidden: revealed < 2 || focus === 1, strong: focus === 2 && !!e.back })),
  };
}
