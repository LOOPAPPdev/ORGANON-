import type { RegionGridItem } from '@organon/ui/workspace';
import type { VizSpec } from '@organon/ui/charts';
import { a11y, processCopy as p } from '../content/pt-BR';

export type ProcessMode = keyof typeof p.modes;
const OTHER = { atual: 'proposto', proposto: 'atual' } as const;
const STEP_IDS = ['A', 'B', 'C', 'D'] as const;
/** Cantos do quadro (0–100 × 0–60), em sentido horário: mesma malha das redes do workspace POLIS. */
const CORNERS = [[0, 0], [100, 0], [100, 60], [0, 60]] as const;

function flow(mode: ProcessMode): VizSpec {
  const last = p.steps.length - 1;
  const edges = [0, 1, 2].map((i) => ({ from: `n${i}`, to: `n${i + 1}` }));
  return {
    kind: 'network',
    nodes: p.nodes[mode].map((label, i) => ({ id: `n${i}`, label, x: CORNERS[i]![0], y: CORNERS[i]![1], outcome: mode === 'proposto' && i === last })),
    // Hoje os erros voltam ao início: o fluxo atual fecha o ciclo.
    edges: mode === 'atual' ? [...edges, { from: `n${last}`, to: 'n0' }] : edges,
  };
}

/** O que toda região de uma versão tem em comum. */
const shared = (mode: ProcessMode) => ({
  state: mode === 'proposto' ? ('concluida' as const) : ('pendente' as const),
  steps: 1, done: 1, running: false,
  technique: p.modes[mode], agent: p.modes[mode],
  labels: { pendente: p.labels.today, concluida: p.labels.ai },
});

/** Seis regiões do workspace: A–D = etapas, E = fluxo, F = a outra versão do processo. */
export function processRegions(mode: ProcessMode): RegionGridItem[] {
  const done = mode === 'proposto';
  const base = shared(mode);
  const other = OTHER[mode];
  return [
    ...p.steps.map((s, i): RegionGridItem => ({
      ...base,
      id: STEP_IDS[i]!,
      title: p.nodes[mode][i]!,
      question: done ? `${p.labels.ai} · ${p.labels.human}` : `${p.labels.today} · ${p.labels.bottleneck}`,
      viz: {
        kind: 'list',
        items: done
          ? [{ id: 'ai', label: s.ai, meta: p.labels.ai }, { id: 'human', label: s.human, meta: p.labels.human }]
          : [{ id: 'today', label: s.today, meta: p.labels.today }, { id: 'bottleneck', label: s.bottleneck, meta: p.labels.bottleneck }],
      },
    })),
    { ...base, id: 'E', title: p.modes[mode], question: a11y.steps, viz: flow(mode) },
    { ...shared(other), id: 'F', title: p.modes[other], question: a11y.steps, viz: { kind: 'list', items: p.nodes[other].map((label, i) => ({ id: `o${i}`, label })) } },
  ];
}
