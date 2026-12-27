import { z } from "zod";
import { plainMessage, sentence } from "../sts5/commands";
import { brokenRules, LIST_NAMES, LISTS, references, type Design, type ListName } from "./schema";

const list = z.enum(LIST_NAMES as [ListName, ...ListName[]]);
const itemId = z.string().max(8);
/** The only ways to change a process design. The server applies them; the screen never sends the whole document. */
export const designCommandSchema = z.discriminatedUnion("op", [
  /** First steps, problems and systems taken from the questionnaire or from the imported diagram. */
  z.object({ op: z.literal("bring") }).strict(),
  z.object({ op: z.literal("add"), list, item: z.unknown() }).strict(),
  /** `rev` = the version of the item the person was looking at. */
  z.object({ op: z.literal("edit"), list, id: itemId, item: z.unknown(), rev: z.number().int().nonnegative() }).strict(),
  z.object({ op: z.literal("remove"), list, id: itemId }).strict(),
  z.object({ op: z.literal("move"), id: itemId, to: z.enum(["up", "down"]) }).strict(),
]);
export type DesignCommand = z.output<typeof designCommandSchema>;

export type DesignErrorCode = "invalid_design" | "in_use" | "stale" | "limit" | "not_found" | "not_empty" | "busy";
export class DesignError extends Error {
  constructor(
    readonly code: DesignErrorCode,
    message: string,
  ) {
    super(message);
  }
}

const parse = (l: ListName, v: unknown): object => {
  const r = (LISTS[l].schema as z.ZodType).safeParse(v, { error: plainMessage });
  if (!r.success) throw new DesignError("invalid_design", sentence([...new Set(r.error.issues.map((i) => i.message))].slice(0, 3).join("; ")));
  return r.data as object;
};

/** Pure: returns the next design, or throws and changes nothing. `seed` answers "bring". */
export function applyDesign(d: Design, c: DesignCommand, seed: () => Design): Design {
  const revision = d.revision + 1;
  const checked = (next: Design): Design => {
    const [problem] = brokenRules(next);
    if (problem) throw new DesignError("invalid_design", sentence(problem));
    return next;
  };
  if (c.op === "bring") {
    if (d.steps.length) throw new DesignError("not_empty", "O AS-IS já tem etapas. Edite as que existem.");
    const s = seed();
    if (!s.steps.length) throw new DesignError("not_found", "As respostas ainda não descrevem as atividades do processo.");
    // Ids continue from the current number, so nothing already written is lost or repeated.
    const move = (x: string | null) => x && x.replace(/^([PTGM])(\d+)$/, (_, p: string, n: string) => `${p}${Number(n) + d.seq}`);
    const shift = <T extends { id: string }>(xs: readonly T[], keys: readonly (keyof T)[]) =>
      xs.map((x) => ({ ...x, id: move(x.id)!, rev: revision, ...Object.fromEntries(keys.map((k) => [k, move(x[k] as string | null)])) }));
    const known = new Set(d.systems.map((t) => t.name.toLowerCase()));
    const next = { ...d, revision, seq: d.seq + s.seq, steps: shift(s.steps, ["next", "no", "system"]), problems: [...d.problems, ...shift(s.problems, ["step"])], systems: [...d.systems, ...shift(s.systems.filter((t) => !known.has(t.name.toLowerCase())), [])] };
    for (const l of LIST_NAMES) if (next[l].length > LISTS[l].max) throw new DesignError("limit", `O limite é ${LISTS[l].max} itens.`);
    return checked(next);
  }
  if (c.op === "move") {
    const i = d.steps.findIndex((s) => s.id === c.id);
    const j = c.to === "up" ? i - 1 : i + 1;
    if (i < 0) throw new DesignError("not_found", `${c.id} não existe mais.`);
    if (j < 0 || j >= d.steps.length) return d;
    const steps = [...d.steps];
    [steps[i], steps[j]] = [steps[j]!, steps[i]!];
    return { ...d, revision, steps };
  }
  if (c.op === "add") {
    if (d[c.list].length >= LISTS[c.list].max) throw new DesignError("limit", `O limite é ${LISTS[c.list].max} itens.`);
    const seq = d.seq + 1;
    return checked({ ...d, revision, seq, [c.list]: [...d[c.list], { ...parse(c.list, c.item), id: `${LISTS[c.list].prefix}${seq}`, rev: revision }] });
  }
  const current = d[c.list].find((x) => x.id === c.id);
  if (!current) throw new DesignError("not_found", `${c.id} não existe mais.`);
  if (c.op === "edit") {
    if (current.rev !== c.rev) throw new DesignError("stale", "Outra pessoa mudou este item. Confira os dados atuais e salve de novo.");
    const item = parse(c.list, c.item);
    return checked({ ...d, revision, [c.list]: (d[c.list] as { id: string }[]).map((x) => (x.id === c.id ? { ...item, id: c.id, rev: revision } : x)) });
  }
  const users = [...new Set(references(d).filter((r) => r.target === c.list && r.ref === c.id && r.id !== c.id).map((r) => r.id))];
  if (users.length) throw new DesignError("in_use", `${c.id} está em uso por ${users.join(", ")}. Mude ou remova o uso primeiro.`);
  return { ...d, revision, [c.list]: (d[c.list] as { id: string }[]).filter((x) => x.id !== c.id) };
}
