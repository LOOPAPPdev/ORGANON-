/** E8 — STS5 Package: system map, causal diagram and the 12 points of Meadows, compiled from the study. Pure. */
import { z } from "zod";
import { activitiesOf } from "./activities";
import { findLoops } from "./loops";
import { LEVERAGE_POINTS } from "./meadows";
import { simulate, testModel } from "./simulation";
import { BASES, studySchema, type Study } from "./schema";

/** Without these three parts there is no package. */
export const PACKAGE_NEEDS = ["relacoes", "lacos", "alavancas"] as const;

export const packageSchema = z.object({
  kind: z.literal("sts5-package"),
  title: z.string(),
  /** Exact study used: the version of a deliverable never changes, the study does. */
  study: z.object({ id: z.string(), revision: z.number().int() }),
  content: studySchema,
  loops: z.array(z.object({ id: z.string(), kind: z.enum(["R", "B"]), factors: z.array(z.string()), links: z.array(z.string()), delay: z.boolean() })).min(1),
  leverage: z.array(z.object({ point: z.number().int(), name: z.string(), interventions: z.array(z.string()) })).length(12),
  /** Only when every model test passed. */
  simulation: z.object({ runs: z.array(z.object({ id: z.string(), name: z.string(), series: z.array(z.object({ stock: z.string(), values: z.array(z.number()) })) })) }).nullable(),
  claims: z.record(z.enum(BASES), z.number().int()),
  /** What the study does not have yet. Shown, never filled in. */
  gaps: z.array(z.string()),
});
export type Sts5Package = z.output<typeof packageSchema>;

export const missingForPackage = (s: Study) => activitiesOf(s).filter((a) => (PACKAGE_NEEDS as readonly string[]).includes(a.id) && a.state !== "concluida").map((a) => a.title);

/** Baseline first, then each scenario. */
export const simulationRuns = (s: Study) => [
  { id: "base", name: "Sem mudança", series: simulate(s).series },
  ...s.scenarios.map((c) => ({ id: c.id, name: c.name, series: simulate(s, c).series })),
];

export function compilePackage(s: Study): Sts5Package {
  const missing = missingForPackage(s);
  if (missing.length) throw new Error(`Falta: ${missing.join(", ")}`);
  const { loops, truncated } = findLoops(s);
  const tests = testModel(s);
  const claims = Object.fromEntries(BASES.map((b) => [b, [...s.ties, ...s.factors, ...s.links, ...s.stocks, ...s.flows, ...s.statements].filter((x) => x.basis === b).length])) as Sts5Package["claims"];
  return {
    kind: "sts5-package",
    title: s.title,
    study: { id: s.id, revision: s.revision },
    content: s,
    loops,
    leverage: LEVERAGE_POINTS.map((p) => ({ ...p, interventions: s.interventions.filter((i) => i.point === p.point).map((i) => i.id) })),
    simulation: tests.length > 0 && tests.every((t) => t.ok) ? { runs: simulationRuns(s) } : null,
    claims,
    gaps: [
      ...activitiesOf(s).filter((a) => a.state !== "concluida").map((a) => `${a.title}: não concluída`),
      ...s.indicators.filter((i) => i.current === null).map((i) => `${i.name}: sem medição`),
      ...(truncated ? ["Há mais laços do que os listados"] : []),
    ],
  };
}
