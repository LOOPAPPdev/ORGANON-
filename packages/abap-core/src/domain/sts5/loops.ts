import type { Item, Study } from "./schema";

export interface Loop {
  /** R1, R2… reinforcing · B1, B2… balancing. */
  id: string;
  kind: "R" | "B";
  factors: string[];
  links: string[];
  delay: boolean;
}

/** More than this and the list stops: a dense model has too many cycles to read. */
export const MAX_LOOPS = 40;
/** Work limit of the search, so a dense model cannot hold the server. */
const MAX_STEPS = 200_000;

/**
 * Elementary feedback loops of the causal model. An even number of "−" links reinforces, an odd number balances.
 * Each cycle is found once: from its first factor, visiting only factors that come later in the list.
 */
export function findLoops(s: Pick<Study, "factors" | "links">): { loops: Loop[]; truncated: boolean } {
  const order = new Map(s.factors.map((f, i) => [f.id, i]));
  const out = new Map<string, Item<"links">[]>();
  for (const l of s.links) out.set(l.from, [...(out.get(l.from) ?? []), l]);
  const found: Omit<Loop, "id">[] = [];
  let steps = 0;
  let truncated = false;
  const walk = (start: string, at: string, path: Item<"links">[], seen: Set<string>) => {
    for (const l of out.get(at) ?? []) {
      if (found.length >= MAX_LOOPS || ++steps > MAX_STEPS) return void (truncated = true);
      if (l.to === start) {
        const links = [...path, l];
        found.push({ kind: links.filter((x) => x.polarity === "-").length % 2 ? "B" : "R", factors: links.map((x) => x.from), links: links.map((x) => x.id), delay: links.some((x) => x.delay) });
      } else if (!seen.has(l.to) && order.get(l.to)! > order.get(start)!) {
        seen.add(l.to);
        walk(start, l.to, [...path, l], seen);
        seen.delete(l.to);
      }
    }
  };
  for (const f of s.factors) walk(f.id, f.id, [], new Set([f.id]));
  const n = { R: 0, B: 0 };
  return { loops: found.sort((a, b) => a.links.length - b.links.length).map((l) => ({ id: `${l.kind}${++n[l.kind]}`, ...l })), truncated };
}
