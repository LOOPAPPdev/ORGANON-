/** Deliverables E3 (AS-IS and infrastructure) and E4 (TO-BE). Fixed rules, no AI. Pure. */
import { z } from "zod";
import { flowIssues, metricsOf, targetSteps } from "./flow";
import { designSchema, stepSchema, type Design, type Step } from "./schema";
import { NOBODY } from "./convert";

export const SIDES = ["as-is", "to-be"] as const;
export type Side = (typeof SIDES)[number];

const metricsSchema = z.object({ steps: z.number(), auto: z.number(), handoffs: z.number(), peopleMinutes: z.number().nullable(), withoutTime: z.number(), monthlyHours: z.number().nullable() });
export const processPackageSchema = z.object({
  schema: z.literal("process-package"),
  side: z.enum(SIDES),
  title: z.string(),
  diagnostic: z.object({ id: z.string(), revision: z.number().int(), organization: z.string() }),
  perMonth: z.number().nullable(),
  design: designSchema,
  /** Only in the TO-BE: the computed flow, frozen with the package. */
  target: z.array(z.intersection(z.object({ id: z.string(), rev: z.number() }), stepSchema)).nullable(),
  before: metricsSchema,
  after: metricsSchema.nullable(),
  gaps: z.array(z.string()),
});
export type ProcessPackage = z.infer<typeof processPackageSchema>;

export const missingFor = (d: Design, side: Side): string[] => [
  ...flowIssues(d.steps),
  ...(side === "to-be" && flowIssues(d.steps).length === 0 ? (d.changes.length === 0 ? ["Registre ao menos uma mudança."] : flowIssues(targetSteps(d))) : []),
];

const list = (xs: readonly { id: string }[]) => xs.map((x) => x.id).join(", ");

/** What the person should know before approving. Never blocks. */
export function gapsFor(d: Design, side: Side, perMonth: number | null): string[] {
  const steps: Step[] = side === "to-be" ? targetSteps(d) : d.steps;
  const noOne = steps.filter((s) => s.actor === NOBODY);
  const noTime = steps.filter((s) => !s.auto && s.minutes === null);
  const open = side === "to-be" ? d.problems.filter((g) => !d.changes.some((c) => c.solves === g.id)) : [];
  const facts = d.steps.filter((s) => s.basis === "fato").length;
  return [
    ...(noOne.length ? [`Sem responsável: ${list(noOne)}`] : []),
    ...(noTime.length ? [`Sem tempo informado: ${list(noTime)}`] : []),
    ...(perMonth === null ? ["Sem volume por mês nas respostas"] : []),
    ...(side === "as-is" && d.systems.length === 0 ? ["Nenhum sistema registrado"] : []),
    ...(open.length ? [`Problemas sem mudança: ${list(open)}`] : []),
    ...(side === "as-is" && facts < d.steps.length ? [`${d.steps.length - facts} de ${d.steps.length} etapas ainda não são fato confirmado`] : []),
  ];
}

export function compileProcess(d: Design, side: Side, about: { id: string; name: string; organization: string; perMonth: number | null }): ProcessPackage {
  const target = side === "to-be" ? targetSteps(d) : null;
  return {
    schema: "process-package",
    side,
    title: `${side === "to-be" ? "TO-BE" : "AS-IS e infraestrutura"} · ${about.name}`.slice(0, 120),
    diagnostic: { id: about.id, revision: d.revision, organization: about.organization },
    perMonth: about.perMonth,
    design: d,
    target,
    before: metricsOf(d.steps, about.perMonth),
    after: target && metricsOf(target, about.perMonth),
    gaps: gapsFor(d, side, about.perMonth),
  };
}
