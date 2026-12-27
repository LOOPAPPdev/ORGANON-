/**
 * Process design kept inside a diagnostic session: AS-IS steps, infrastructure, problems and the changes that turn
 * it into the TO-BE (ADR-0013). The TO-BE is never stored: it is computed, so both sides always compare.
 */
import { z } from "zod";
import { BASES, NEEDS_SOURCE, sourced } from "../sts5/schema";

export const END = "fim";
const id = z.string().regex(/^[PTGM]\d{1,4}$/);
const ref = id.or(z.literal(END)).nullable().default(null);
const text = (max: number) => z.string().trim().max(max).default("");
const required = (max: number, message: string) => z.string().trim().min(2, message).max(max);
const minutes = z.number({ error: "informe um número" }).min(0, "use zero ou mais").max(1e6);
const claim = { basis: z.enum(BASES), source: text(300) };

export const stepSchema = z
  .object({
    name: required(80, "dê um nome à etapa"),
    kind: z.enum(["tarefa", "decisao"]).default("tarefa"),
    actor: required(60, "diga quem faz"),
    system: id.nullable().default(null),
    /** Runs without a person. */
    auto: z.boolean().default(false),
    minutes: minutes.nullable().default(null),
    /** `null` = the step that comes right after in the list. */
    next: ref,
    /** Only for a decision: where the "no" goes. */
    no: ref,
    ...claim,
  })
  .refine(sourced, NEEDS_SOURCE)
  .refine((s) => s.kind !== "decisao" || s.no !== null, { message: "diga para onde vai o não", path: ["no"] })
  .overwrite((s) => (s.kind === "decisao" ? s : { ...s, no: null }));

export const LINKS = ["nenhuma", "manual", "arquivo", "api"] as const;
export const systemSchema = z.object({ name: required(60, "dê um nome ao sistema"), use: text(200), link: z.enum(LINKS), ...claim }).refine(sourced, NEEDS_SOURCE);
export const problemSchema = z.object({ text: required(300, "descreva o problema"), step: id.nullable().default(null), ...claim }).refine(sourced, NEEDS_SOURCE);

export const CHANGE_KINDS = ["remover", "automatizar", "alterar", "incluir"] as const;
export const changeSchema = z
  .object({
    kind: z.enum(CHANGE_KINDS),
    /** The step it changes. For `incluir`, the step it comes after (`null` = first). */
    step: id.nullable().default(null),
    name: text(80),
    actor: text(60),
    system: id.nullable().default(null),
    minutes: minutes.nullable().default(null),
    /** The problem it solves. */
    solves: id.nullable().default(null),
    effect: required(200, "descreva o efeito esperado"),
    assumption: required(200, "escreva a premissa"),
    criterion: required(200, "escreva como validar"),
    /** Intervention of the project's STS5 study, when there is one. */
    lever: z.string().regex(/^I\d{1,4}$/).nullable().default(null),
  })
  .refine((c) => c.kind === "incluir" || c.step !== null, { message: "escolha a etapa que muda", path: ["step"] })
  .refine((c) => c.kind !== "incluir" || (c.name.length > 1 && c.actor.length > 1), { message: "a etapa nova precisa de nome e de quem faz", path: ["name"] })
  .refine((c) => c.kind !== "automatizar" || c.minutes !== null, { message: "informe o tempo depois da automação", path: ["minutes"] })
  .refine((c) => c.kind !== "alterar" || c.name !== "" || c.actor !== "" || c.system !== null || c.minutes !== null, { message: "diga o que muda na etapa", path: ["name"] });

export const LISTS = {
  steps: { prefix: "P", max: 40, schema: stepSchema },
  systems: { prefix: "T", max: 24, schema: systemSchema },
  problems: { prefix: "G", max: 40, schema: problemSchema },
  changes: { prefix: "M", max: 40, schema: changeSchema },
} as const;
export type ListName = keyof typeof LISTS;
export const LIST_NAMES = Object.keys(LISTS) as ListName[];

/** `rev` = design revision in which the item last changed. */
const items = <S extends z.ZodType>(schema: S, max: number) => z.array(z.intersection(z.object({ id, rev: z.number().int().nonnegative().default(0) }), schema)).max(max).default([]);

export const designSchema = z
  .object({
    /** Raised on every write. */
    revision: z.number().int().nonnegative().default(0),
    /** Last number used in an id. Ids are never reused. */
    seq: z.number().int().nonnegative().default(0),
    steps: items(stepSchema, LISTS.steps.max),
    systems: items(systemSchema, LISTS.systems.max),
    problems: items(problemSchema, LISTS.problems.max),
    changes: items(changeSchema, LISTS.changes.max),
  })
  .superRefine((d, ctx) => {
    const seen = new Set<string>();
    for (const l of LIST_NAMES)
      for (const x of d[l]) {
        if (seen.has(x.id) || !x.id.startsWith(LISTS[l].prefix) || Number(x.id.slice(1)) > d.seq) ctx.addIssue({ code: "custom", path: [l], message: `identificador inválido: ${x.id}` });
        seen.add(x.id);
      }
    for (const m of broken(d)) ctx.addIssue({ code: "custom", message: m });
  });
export type Design = z.output<typeof designSchema>;
export type Item<L extends ListName> = Design[L][number];
export type Step = Item<"steps">;
export type Change = Item<"changes">;

export const newDesign = (): Design => ({ revision: 0, seq: 0, steps: [], systems: [], problems: [], changes: [] });

/** Every reference of the document: who uses, which list, which id. */
export const references = (d: Pick<Design, ListName>): { id: string; target: ListName; ref: string }[] =>
  [
    ...d.steps.flatMap((s) => [{ id: s.id, target: "steps", ref: s.next }, { id: s.id, target: "steps", ref: s.no }, { id: s.id, target: "systems", ref: s.system }]),
    ...d.problems.map((g) => ({ id: g.id, target: "steps", ref: g.step })),
    ...d.changes.flatMap((c) => [{ id: c.id, target: "steps", ref: c.step }, { id: c.id, target: "systems", ref: c.system }, { id: c.id, target: "problems", ref: c.solves }]),
  ].filter((r): r is { id: string; target: ListName; ref: string } => r.ref !== null && r.ref !== END);

function broken(d: Pick<Design, ListName>): string[] {
  const out = references(d).filter((r) => !d[r.target].some((x) => x.id === r.ref)).map((r) => `${r.id} aponta para ${r.ref}, que não existe`);
  for (const s of d.steps) if (s.next === s.id || s.no === s.id) out.push("uma etapa não pode ir para ela mesma");
  const changed = d.changes.filter((c) => c.kind !== "incluir").map((c) => c.step);
  if (new Set(changed).size < changed.length) out.push("esta etapa já tem uma mudança");
  return out;
}
export const brokenRules = broken;
