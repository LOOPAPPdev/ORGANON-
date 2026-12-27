import type { Item, Study } from "./schema";

type Model = Pick<Study, "stocks" | "flows" | "horizon" | "scenarios">;
/** Points drawn: the start and six equal parts of the horizon. */
export const POINTS = 7;
/** Integration steps inside one time unit. */
const SUBSTEPS = 16;

export interface Series {
  stock: string;
  values: number[];
}
export interface SimulationRun {
  series: Series[];
  /** Total moved by each flow. */
  moved: Record<string, number>;
  finite: boolean;
}

function rateOf(f: Item<"flows">, level: Record<string, number>, factor: number) {
  if (f.rate === "constante") return f.value * factor;
  const base = level[f.of!]!;
  if (f.rate === "proporcional") return f.value * base * factor;
  return (Math.max(0, f.goal! - base) / f.value) * factor;
}

/**
 * Stock-and-flow simulation, Euler method. A stock never goes below zero: when the outflows ask for more than it has,
 * each one gets its share. `change` scales one flow (a scenario).
 */
export function simulate(m: Model, change?: { flow: string; percent: number }, substeps = SUBSTEPS): SimulationRun {
  const dt = 1 / substeps;
  const level: Record<string, number> = Object.fromEntries(m.stocks.map((s) => [s.id, s.initial]));
  const moved: Record<string, number> = Object.fromEntries(m.flows.map((f) => [f.id, 0]));
  const series = m.stocks.map((s) => ({ stock: s.id, values: [s.initial] }));
  const every = (m.horizon.length / (POINTS - 1)) * substeps;
  for (let i = 1; i <= m.horizon.length * substeps; i++) {
    const want = m.flows.map((f) => rateOf(f, level, change?.flow === f.id ? 1 + change.percent / 100 : 1) * dt);
    const asked: Record<string, number> = {};
    m.flows.forEach((f, k) => f.from && (asked[f.from] = (asked[f.from] ?? 0) + want[k]!));
    const delta: Record<string, number> = {};
    m.flows.forEach((f, k) => {
      const share = f.from && asked[f.from]! > level[f.from]! ? level[f.from]! / asked[f.from]! : 1;
      const q = want[k]! * share;
      moved[f.id]! += q;
      if (f.from) delta[f.from] = (delta[f.from] ?? 0) - q;
      if (f.to) delta[f.to] = (delta[f.to] ?? 0) + q;
    });
    for (const [k, d] of Object.entries(delta)) level[k] = Math.max(0, level[k]! + d);
    if (i % every === 0) for (const s of series) s.values.push(level[s.stock]!);
  }
  return { series, moved, finite: series.every((s) => s.values.every((v) => Number.isFinite(v) && Math.abs(v) < 1e15)) };
}

export interface ModelTest {
  id: string;
  title: string;
  ok: boolean;
  detail: string;
}

const last = (r: SimulationRun, stock: string) => r.series.find((s) => s.stock === stock)!.values.at(-1)!;
const near = (a: number, b: number, tolerance: number) => Math.abs(a - b) <= tolerance * Math.max(1, Math.abs(a), Math.abs(b));

/** Automatic tests of the quantitative model. They check the arithmetic, not whether the model describes reality. */
export function testModel(m: Model): ModelTest[] {
  if (m.stocks.length === 0) return [];
  const base = simulate(m);
  const fine = simulate(m, undefined, SUBSTEPS * 2);
  const idle = m.stocks.filter((s) => !m.flows.some((f) => f.from === s.id || f.to === s.id));
  const unbalanced = m.stocks.filter((s) => {
    const net = m.flows.reduce((n, f) => n + (f.to === s.id ? base.moved[f.id]! : 0) - (f.from === s.id ? base.moved[f.id]! : 0), 0);
    return !near(last(base, s.id), s.initial + net, 1e-6);
  });
  const rough = m.stocks.filter((s) => !near(last(base, s.id), last(fine, s.id), 0.02));
  const names = (l: readonly { name: string }[]) => l.map((s) => s.name).join(", ");
  return [
    { id: "ligado", title: "Todo estoque tem fluxo", ok: idle.length === 0, detail: idle.length ? `Sem fluxo: ${names(idle)}.` : "Nenhum estoque está parado." },
    { id: "finito", title: "Os valores não explodem", ok: base.finite, detail: base.finite ? "Todos os valores ficam em faixa calculável." : "Um valor cresce sem limite. Reveja os ritmos." },
    { id: "conserva", title: "Nada some nem aparece", ok: base.finite && unbalanced.length === 0, detail: unbalanced.length ? `Não fecha: ${names(unbalanced)}.` : "Final = início + entradas − saídas." },
    { id: "passo", title: "O resultado não depende do passo", ok: base.finite && rough.length === 0, detail: rough.length ? `Muda com passo menor: ${names(rough)}. Reduza o ritmo ou use uma unidade de tempo menor.` : "Metade do passo muda o final em até 2%." },
  ];
}
