/** Pure rules over an ordered list of steps: connections, TO-BE, numbers and checks. */
import { END, type Change, type Design, type Step } from "./schema";

export interface FlowEdge { from: string; to: string; label?: "Sim" | "Não" }

/** Connections. A step without a target goes to the next one in the list; the last one goes to the end. */
export function edgesOf(steps: readonly Step[]): FlowEdge[] {
  return steps.flatMap((s, i): FlowEdge[] => {
    const to = s.next ?? steps[i + 1]?.id ?? END;
    return s.kind === "decisao" ? [{ from: s.id, to, label: "Sim" }, { from: s.id, to: s.no ?? END, label: "Não" }] : [{ from: s.id, to }];
  });
}

/** AS-IS + changes → TO-BE. Added steps keep the id of the change that created them. */
export function targetSteps(d: Pick<Design, "steps" | "changes">): Step[] {
  const added = (after: string | null, last: string | null): Step[] => {
    const list = d.changes.filter((c) => c.kind === "incluir" && c.step === after);
    return list.map((c, i) => ({ id: c.id, rev: c.rev, name: c.name, kind: "tarefa", actor: c.actor, system: c.system, auto: false, minutes: c.minutes, next: i === list.length - 1 ? last : null, no: null, basis: "projecao", source: "" }));
  };
  const steps = [
    ...added(null, null),
    ...d.steps.flatMap((s): Step[] => {
      const extra = added(s.id, s.next);
      return [extra.length ? { ...s, next: null } : s, ...extra];
    }),
  ];
  const changeOf = new Map<string, Change>(d.changes.filter((c) => c.kind !== "incluir").map((c) => [c.step!, c]));
  const goes = new Map(steps.map((s, i) => [s.id, s.next ?? steps[i + 1]?.id ?? END]));
  const removed = (id: string) => changeOf.get(id)?.kind === "remover";
  /** A removed step hands its place to the one after it. A loop made only of removed steps ends the flow. */
  const land = (id: string | null): string | null => {
    let at = id;
    for (let i = 0; at !== null && at !== END && removed(at); i++) at = i > steps.length ? END : goes.get(at)!;
    return at;
  };
  const kept = steps.filter((s) => !removed(s.id));
  return kept.map((s, i) => {
    const c = changeOf.get(s.id);
    const direct = land(goes.get(s.id)!)!;
    const next = direct === (kept[i + 1]?.id ?? END) ? null : direct;
    const base = { ...s, next, no: s.kind === "decisao" ? land(s.no) : null };
    if (!c) return base;
    return { ...base, name: c.name || s.name, actor: c.actor || s.actor, system: c.system ?? s.system, minutes: c.minutes ?? s.minutes, auto: s.auto || c.kind === "automatizar", basis: "projecao", source: "" };
  });
}

/** What prevents the flow from being executed or delivered. Empty = complete. */
export function flowIssues(steps: readonly Step[]): string[] {
  if (steps.length < 2) return ["O fluxo precisa de ao menos duas etapas."];
  const edges = edgesOf(steps);
  const walk = (start: string, next: (id: string) => string[]) => {
    const seen = new Set([start]);
    const queue = [start];
    for (let id = queue.pop(); id !== undefined; id = queue.pop()) for (const n of next(id)) if (!seen.has(n)) (seen.add(n), queue.push(n));
    return seen;
  };
  const reached = walk(steps[0]!.id, (id) => edges.filter((e) => e.from === id).map((e) => e.to));
  const ends = walk(END, (id) => edges.filter((e) => e.to === id).map((e) => e.from));
  const out: string[] = [];
  for (const s of steps) {
    if (!reached.has(s.id)) out.push(`Nada leva até ${s.id} · ${s.name}.`);
    if (!ends.has(s.id)) out.push(`${s.id} · ${s.name} nunca chega ao fim.`);
    const mine = edges.filter((e) => e.from === s.id);
    if (mine.some((e) => e.to === s.id)) out.push(`${s.id} · ${s.name} volta para ela mesma.`);
    if (mine.length === 2 && mine[0]!.to === mine[1]!.to) out.push(`Em ${s.id} · ${s.name}, o sim e o não vão para o mesmo lugar.`);
  }
  return out;
}

export interface Metrics {
  steps: number;
  auto: number;
  /** Times the work moves from one person to another on the main path. */
  handoffs: number;
  /** Minutes of people, each step once. `null` when some step has no time. */
  peopleMinutes: number | null;
  withoutTime: number;
  /** Hours of people per month. `null` without the monthly volume or without every time. */
  monthlyHours: number | null;
}

export function metricsOf(steps: readonly Step[], perMonth: number | null): Metrics {
  const people = steps.filter((s) => !s.auto);
  const withoutTime = people.filter((s) => s.minutes === null).length;
  const peopleMinutes = withoutTime || steps.length === 0 ? null : people.reduce((n, s) => n + s.minutes!, 0);
  const byId = new Map(steps.map((s) => [s.id, s]));
  const handoffs = edgesOf(steps).filter((e) => {
    const [a, b] = [byId.get(e.from)!, byId.get(e.to)];
    return e.label !== "Não" && b !== undefined && a.actor.toLowerCase() !== b.actor.toLowerCase();
  }).length;
  return { steps: steps.length, auto: steps.length - people.length, handoffs, peopleMinutes, withoutTime, monthlyHours: peopleMinutes === null || perMonth === null ? null : (peopleMinutes * perMonth) / 60 };
}
