import { place, rectOf, route, segHitsRect, VB, type Edge, type Node, type Placed } from '@organon/ui/charts';

export interface MapInput { nodes: readonly { id: string; label: string; kind?: Node['kind'] }[]; edges: readonly { from: string; to: string; pol?: '+' | '-' }[] }
/** Tamanho do quadro por número de nós. Fixo, para o desenho conferido ser o desenho mostrado. */
export const FRAMES = [
  { max: 6, w: 704, h: 320, className: 'h-[20rem] w-[44rem]' },
  { max: 12, w: 896, h: 576, className: 'h-[36rem] w-[56rem]' },
  { max: 24, w: 1216, h: 1152, className: 'h-[72rem] w-[76rem]' },
] as const;
const MAX_LABEL = 22;
/** Trabalho máximo da busca. Mapas grandes tentam menos vezes, para a página não demorar. */
const WORK = 120_000;

/** Gerador simples com semente: o mesmo estudo gera sempre o mesmo desenho, no servidor e no navegador. */
function random(seed: number) {
  let s = seed;
  return () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
}

/** Quantos outros nós a ligação atravessa. Mesma regra de `validateNetwork`. */
const crossings = (all: readonly Placed[], a: Placed, b: Placed, via: 'hv' | 'vh') => {
  const pts = route(a, b, via);
  return all.filter((o) => o !== a && o !== b && pts.some((q, i) => i > 0 && segHitsRect(pts[i - 1]!, q, rectOf(o), VB.band / 2 - 2))).length;
};

interface Option { via: 'hv' | 'vh'; out: string; into: string; cross: number; lost: number; cost: number }
type Pts = ReturnType<typeof route>;
/** Lado do nó onde o traço toca: `from` olha o começo, `to` olha o fim. */
const side = (pts: Pts, end: 'from' | 'to') => {
  const line = end === 'from' ? pts : [...pts].reverse();
  const [x, y] = line[0]!;
  const next = line.find(([a, b]) => Math.abs(a - x) + Math.abs(b - y) > 1) ?? line[0]!;
  return Math.abs(next[0] - x) > 1 ? (next[0] > x ? 'r' : 'l') : next[1] > y ? 'b' : 't';
};

/**
 * Posições para um mapa qualquer. Cada nó tem sua linha, então o trecho horizontal nunca cruza outro nó;
 * a busca troca linhas e colunas e guarda a posição com menos cruzamentos no trecho vertical.
 */
export function layoutMap({ nodes, edges }: MapInput) {
  const frame = FRAMES.find((f) => nodes.length <= f.max) ?? FRAMES[2];
  const cols = nodes.length <= 6 ? 3 : nodes.length <= 12 ? 4 : 6;
  const next = random(nodes.length * 31 + edges.length + 7);
  const labels = nodes.map((n) => (n.label.length > MAX_LABEL ? `${n.label.slice(0, MAX_LABEL - 1)}…` : n.label));
  const n = nodes.length;
  const tries = Math.min(900, Math.max(40, Math.floor(WORK / (n * Math.max(1, edges.length)))));
  let row = nodes.map((_, i) => i);
  let col = nodes.map((_, i) => i % cols);
  let best: { nodes: Node[]; edges: Edge[]; errors: number; hidden: number; cost: number } | null = null;
  for (let t = 0; t < tries && best?.cost !== 0; t++) {
    const [r, c] = [[...row], [...col]];
    if (t > 0) {
      const [i, j] = [Math.floor(next() * n), Math.floor(next() * n)];
      if (next() < 0.5) [r[i], r[j]] = [r[j]!, r[i]!];
      else c[i] = Math.floor(next() * cols);
    }
    const placed = nodes.map((x, i): Node => ({ id: x.id, label: labels[i]!, kind: x.kind, x: (c[i]! / (cols - 1)) * 100, y: n === 1 ? 30 : (r[i]! / (n - 1)) * 60 }));
    const at = place(placed, frame.w, frame.h);
    const all = [...at.values()];
    // Cada lado de cada nó recebe, de preferência, uma ligação só: duas chegadas no mesmo lado cobrem o sinal uma da outra.
    const arrivals = new Map<string, string>();
    const exits = new Set<string>();
    let [errors, hidden, cost] = [0, 0, 0];
    const routed = edges.map((e): Edge => {
      const [a, b] = [at.get(e.from)!, at.get(e.to)!];
      const [first, second] = (['hv', 'vh'] as const).map((via) => {
        const pts = route(a, b, via);
        const [out, into] = [`${e.from}${side(pts, 'from')}`, `${e.to}${side(pts, 'to')}`];
        const cross = crossings(all, a, b, via);
        const met = arrivals.get(into);
        const lost = met !== undefined && met !== (e.pol ?? '') ? 1 : 0;
        const shared = (met === undefined ? 0 : 1) + (exits.has(into) ? 1 : 0) + (arrivals.has(out) ? 1 : 0);
        return { via, out, into, cross, lost, cost: cross * 20 + lost * 10 + shared };
      }) as [Option, Option];
      const o = first.cost <= second.cost ? first : second;
      arrivals.set(o.into, e.pol ?? '');
      exits.add(o.out);
      errors += o.cross;
      hidden += o.lost;
      cost += o.cost;
      return { ...e, via: o.via };
    });
    if (!best || cost <= best.cost) [best, row, col] = [{ nodes: placed, edges: routed, errors, hidden, cost }, r, c];
  }
  return { frame, ...best! };
}
