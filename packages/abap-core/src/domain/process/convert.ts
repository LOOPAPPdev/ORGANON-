/** Bridges between the design, the stored AS-IS process of the template and BPMN 2.0. Pure. */
import type { Process } from "../models/schemas";
import { edgesOf } from "./flow";
import { END, newDesign, type Design, type Step } from "./schema";

export const NOBODY = "A definir";

/** Steps → the process format every diagram view already reads. */
export function toProcess(steps: readonly Step[], id: string, name: string, risks: readonly string[] = []): Process {
  const node = (type: "start" | "end", nid: string, label: string) => ({ id: nid, type, label, verification: "confirmed" });
  return {
    id,
    name,
    version: 1,
    status: "review_required",
    risks: [...risks],
    nodes: steps.length
      ? [node("start", "inicio", "Início"), ...steps.map((s) => ({ id: s.id, type: s.kind === "decisao" ? ("decision" as const) : ("task" as const), label: s.name, actor: s.actor, verification: s.basis === "fato" ? "confirmed" : "unverified", origin: s.basis, source_ref: s.source })), node("end", END, "Fim")]
      : [],
    edges: steps.length
      ? [{ id: "e0", source: "inicio", target: steps[0]!.id, kind: "sequence" }, ...edgesOf(steps).map((e, i) => ({ id: `e${i + 1}`, source: e.from, target: e.to, kind: "sequence", ...(e.label ? { label: e.label } : {}) }))]
      : [],
  };
}

const clip = (s: string, n: number) => (s.trim().length > n ? `${s.trim().slice(0, n - 1)}…` : s.trim());

/** First version of the design from what the diagnostic already knows. `lost` = connections that did not fit. */
export function fromProcess(p: Process, systems: readonly string[], origin: string): { design: Design; lost: number } {
  const work = p.nodes.filter((n) => n.type === "task" || n.type === "decision").slice(0, 40);
  const kept = new Map(work.map((n, i) => [n.id, `P${i + 1}`]));
  const ends = new Set(p.nodes.filter((n) => n.type === "end").map((n) => n.id));
  const target = (id: string) => kept.get(id) ?? (ends.has(id) ? END : null);
  let lost = 0;
  const steps = work.map((n, i): Step => {
    const outs = p.edges.filter((e) => e.source === n.id && target(e.target) !== null && e.target !== n.id);
    const no = n.type === "decision" && outs.length > 1 ? (outs.find((e) => /^\s*n[ãa]o\b/i.test(e.label ?? "")) ?? outs[1]!) : undefined;
    const yes = outs.find((e) => e !== no);
    lost += p.edges.filter((e) => e.source === n.id).length - (yes ? 1 : 0) - (no ? 1 : 0);
    const to = yes ? target(yes.target)! : END;
    const confirmed = n.verification === "confirmed";
    return {
      id: `P${i + 1}`,
      rev: 0,
      name: clip(n.label, 80).padEnd(2, "."),
      kind: no ? "decisao" : "tarefa",
      actor: n.actor && n.actor.trim().length > 1 ? clip(n.actor, 60) : NOBODY,
      system: null,
      auto: false,
      minutes: null,
      next: to === (work[i + 1] ? `P${i + 2}` : END) ? null : to,
      no: no ? target(no.target) : null,
      basis: confirmed ? "fato" : "hipotese",
      source: clip(n.source_ref || (confirmed ? origin : ""), 300),
    };
  });
  let seq = steps.length;
  const unique = [...new Map(systems.map((s) => [s.trim().toLowerCase(), clip(s, 60)])).values()].filter((s) => s.length > 1);
  const claim = { rev: 0, basis: "hipotese" as const, source: origin };
  const design: Design = {
    ...newDesign(),
    steps,
    problems: p.risks.map((r) => clip(r, 300)).filter((r) => r.length > 1).slice(0, 40).map((r) => ({ id: `G${++seq}`, text: r, step: null, ...claim })),
    systems: unique.slice(0, 24).map((name) => ({ id: `T${++seq}`, name, use: "", link: "nenhuma" as const, ...claim })),
  };
  return { design: { ...design, seq }, lost };
}
