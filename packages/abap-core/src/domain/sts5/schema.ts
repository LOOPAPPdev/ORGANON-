/**
 * STS5 study of a project (SYS-01): the content of the six domains, in one document. Pure, Zod.
 * Every statement says what it is (fact, hypothesis, inference, projection). A fact needs a source.
 */
import { z } from "zod";

export const STUDY_ID = "SYS-01";
export const BASES = ["fato", "hipotese", "inferencia", "projecao"] as const;
export type Basis = (typeof BASES)[number];
/** Horizons drawn with seven exact points (0 to 6/6). */
export const HORIZONS = [6, 12, 24, 36, 60] as const;
export const TIME_UNITS = ["dias", "semanas", "meses", "anos"] as const;

const name = z.string().trim().min(2, "escreva ao menos 2 letras").max(40, "use até 40 letras");
const text = z.string().trim().max(600, "use até 600 letras");
const line = z.string().trim().min(1).max(160, "use até 160 letras por linha");
const lines = z.array(line).max(12, "use até 12 linhas");
const id = z.string().regex(/^[A-Z]\d{1,4}$/);
const amount = z.number({ error: "informe um número" }).min(-1e12).max(1e12);
const positive = amount.min(0, "use zero ou mais");

const claim = { basis: z.enum(BASES), source: z.string().trim().max(300).default("") };
export const sourced = <T extends { basis: Basis; source: string }>(v: T) => v.basis !== "fato" || v.source.length > 0;
export const NEEDS_SOURCE = { message: "um fato precisa de fonte", path: ["source"] };

export const problemSchema = z.object({ statement: text, affected: text });
export const boundarySchema = z.object({ inside: lines, outside: lines });
export const icebergSchema = z.object({ events: lines, patterns: lines, structures: lines, mental: lines });
export const hypothesisSchema = z.object({ statement: text });
export const horizonSchema = z.object({ length: z.number().refine((n) => (HORIZONS as readonly number[]).includes(n), "horizonte fora da lista"), unit: z.enum(TIME_UNITS) });

export const actorSchema = z.object({ name, role: text.max(120).default(""), interest: text.max(200).default("") });
export const tieSchema = z.object({ from: id, to: id, label: z.string().trim().min(2).max(120), ...claim }).refine(sourced, NEEDS_SOURCE);
export const factorSchema = z.object({ name, unit: z.string().trim().max(30).default(""), ...claim }).refine(sourced, NEEDS_SOURCE);
export const linkSchema = z.object({ from: id, to: id, polarity: z.enum(["+", "-"]), delay: z.boolean().default(false), why: text.max(200).default(""), ...claim }).refine(sourced, NEEDS_SOURCE);
export const stockSchema = z.object({ name, unit: z.string().trim().max(30).default(""), initial: positive, ...claim }).refine(sourced, NEEDS_SOURCE);
/** Rate per time unit: fixed amount · share of a stock · correction of the gap to a goal in `value` time units. */
export const RATE_KINDS = ["constante", "proporcional", "meta"] as const;
export const flowSchema = z
  .object({ name, from: id.nullable(), to: id.nullable(), rate: z.enum(RATE_KINDS), value: positive, of: id.nullable().default(null), goal: positive.nullable().default(null), ...claim })
  .refine(sourced, NEEDS_SOURCE)
  .refine((f) => f.from !== null || f.to !== null, { message: "ligue o fluxo a ao menos um estoque", path: ["to"] })
  .refine((f) => f.from !== f.to, { message: "a origem e o destino são iguais", path: ["to"] })
  .refine((f) => f.rate === "constante" || f.of !== null, { message: "diga qual estoque define o ritmo", path: ["of"] })
  .refine((f) => f.rate !== "meta" || (f.goal !== null && f.value > 0), { message: "informe a meta e um tempo maior que zero", path: ["goal"] });
export const scenarioSchema = z.object({ name, flow: id, percent: z.number({ error: "informe um número" }).min(-100, "o menor valor é -100").max(1000, "o maior valor é 1000"), assumption: text.min(2, "escreva a premissa do cenário").max(300) });
export const interventionSchema = z.object({
  problem: z.string().trim().min(2, "descreva o problema").max(200),
  /** The link of the causal model the intervention acts on. */
  mechanism: id,
  point: z.number().int().min(1).max(12),
  action: z.string().trim().min(2, "descreva a intervenção").max(200),
  effect: z.string().trim().min(2, "descreva o efeito esperado").max(200),
  assumption: z.string().trim().min(2, "escreva a premissa").max(200),
  criterion: z.string().trim().min(2, "escreva como validar").max(200),
  source: z.string().trim().min(2, "informe a fonte").max(300),
});
export const statementSchema = z.object({ text: z.string().trim().min(2, "escreva a afirmação").max(300), ...claim }).refine(sourced, NEEDS_SOURCE);
export const indicatorSchema = z.object({
  name,
  unit: z.string().trim().max(30).default(""),
  baseline: amount,
  target: amount,
  current: amount.nullable().default(null),
  measuredAt: z.iso.date("use uma data válida").nullable().default(null),
  source: z.string().trim().min(2, "informe a fonte").max(300),
})
  .refine((i) => i.baseline !== i.target, { message: "a meta é igual ao ponto de partida", path: ["target"] })
  .refine((i) => i.current === null || i.measuredAt !== null, { message: "informe a data da medição", path: ["measuredAt"] });

/** Sections edited as a whole. */
export const SECTIONS = { problem: problemSchema, boundary: boundarySchema, iceberg: icebergSchema, hypothesis: hypothesisSchema, horizon: horizonSchema } as const;
export type Section = keyof typeof SECTIONS;
/** Lists edited one item at a time: id prefix, limit and schema. */
export const LISTS = {
  actors: { prefix: "A", max: 24, schema: actorSchema },
  ties: { prefix: "R", max: 48, schema: tieSchema },
  factors: { prefix: "V", max: 24, schema: factorSchema },
  links: { prefix: "L", max: 60, schema: linkSchema },
  stocks: { prefix: "S", max: 8, schema: stockSchema },
  flows: { prefix: "F", max: 16, schema: flowSchema },
  scenarios: { prefix: "C", max: 3, schema: scenarioSchema },
  interventions: { prefix: "I", max: 24, schema: interventionSchema },
  statements: { prefix: "E", max: 60, schema: statementSchema },
  indicators: { prefix: "K", max: 24, schema: indicatorSchema },
} as const;
export type ListName = keyof typeof LISTS;
export const LIST_NAMES = Object.keys(LISTS) as ListName[];

const items = <S extends z.ZodType>(schema: S, max: number) => z.array(z.intersection(z.object({ id }), schema)).max(max).default([]);

export const studySchema = z
  .object({
    id: z.literal(STUDY_ID),
    schema: z.literal("sts5-study"),
    title: z.string().trim().min(2).max(120),
    /** Raised on every write. Protects against two people writing at the same time. */
    revision: z.number().int().nonnegative().default(0),
    /** Last number used in an id. Ids are never reused. */
    seq: z.number().int().nonnegative().default(0),
    /** Revision in which each section last changed. */
    touched: z.partialRecord(z.enum(Object.keys(SECTIONS) as [Section, ...Section[]]), z.number().int()).default({}),
    problem: problemSchema.default({ statement: "", affected: "" }),
    boundary: boundarySchema.default({ inside: [], outside: [] }),
    iceberg: icebergSchema.default({ events: [], patterns: [], structures: [], mental: [] }),
    hypothesis: hypothesisSchema.default({ statement: "" }),
    horizon: horizonSchema.default({ length: 12, unit: "meses" }),
    actors: items(actorSchema, 24),
    ties: items(tieSchema, 48),
    factors: items(factorSchema, 24),
    links: items(linkSchema, 60),
    stocks: items(stockSchema, 8),
    flows: items(flowSchema, 16),
    scenarios: items(scenarioSchema, 3),
    interventions: items(interventionSchema, 24),
    statements: items(statementSchema, 60),
    indicators: items(indicatorSchema, 24),
  })
  .superRefine((s, ctx) => {
    const seen = new Set<string>();
    for (const l of LIST_NAMES)
      for (const it of s[l]) {
        if (seen.has(it.id) || !it.id.startsWith(LISTS[l].prefix) || Number(it.id.slice(1)) > s.seq) ctx.addIssue({ code: "custom", path: [l], message: `identificador inválido: ${it.id}` });
        seen.add(it.id);
      }
    for (const p of brokenReferences(s)) ctx.addIssue({ code: "custom", path: [p.list], message: p.message });
  });
export type Study = z.output<typeof studySchema>;
export type Item<L extends ListName> = Study[L][number];

type Lists = Pick<Study, ListName>;
/** Every reference between items: who points to whom. */
export function references(s: Lists): { list: ListName; id: string; target: ListName; ref: string }[] {
  const out: { list: ListName; id: string; target: ListName; ref: string }[] = [];
  const add = (list: ListName, id: string, target: ListName, ref: string | null) => ref !== null && out.push({ list, id, target, ref });
  for (const t of s.ties) (add("ties", t.id, "actors", t.from), add("ties", t.id, "actors", t.to));
  for (const l of s.links) (add("links", l.id, "factors", l.from), add("links", l.id, "factors", l.to));
  for (const f of s.flows) (add("flows", f.id, "stocks", f.from), add("flows", f.id, "stocks", f.to), add("flows", f.id, "stocks", f.of));
  for (const c of s.scenarios) add("scenarios", c.id, "flows", c.flow);
  for (const i of s.interventions) add("interventions", i.id, "links", i.mechanism);
  return out;
}

export function brokenReferences(s: Lists): { list: ListName; message: string }[] {
  const out: { list: ListName; message: string }[] = references(s)
    .filter((r) => !s[r.target].some((x) => x.id === r.ref))
    .map((r) => ({ list: r.list, message: `${r.id} aponta para ${r.ref}, que não existe` }));
  for (const [list, pairs] of [["ties", s.ties], ["links", s.links]] as const) {
    const seen = new Set<string>();
    for (const p of pairs) {
      if (p.from === p.to) out.push({ list, message: "a origem e o destino são iguais" });
      if (seen.has(`${p.from}>${p.to}`)) out.push({ list, message: "esta relação já existe" });
      seen.add(`${p.from}>${p.to}`);
    }
  }
  return out;
}

export const newStudy = (project: string): Study => studySchema.parse({ id: STUDY_ID, schema: "sts5-study", title: `Estudo sistêmico · ${project}`.slice(0, 120) });
