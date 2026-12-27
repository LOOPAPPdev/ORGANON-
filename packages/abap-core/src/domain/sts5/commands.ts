import { z } from "zod";
import { activitiesOf, ownerOf } from "./activities";
import { brokenReferences, LIST_NAMES, LISTS, references, SECTIONS, type ListName, type Section, type Study } from "./schema";

/** The only ways to change a study. The server applies them; the screen never sends the whole document. */
export const studyCommandSchema = z.discriminatedUnion("op", [
  /** `revision` = the one the person was looking at. Refused if someone changed the same section since. */
  z.object({ op: z.literal("set"), section: z.enum(Object.keys(SECTIONS) as [Section, ...Section[]]), value: z.unknown(), revision: z.number().int().nonnegative() }).strict(),
  z.object({ op: z.literal("add"), list: z.enum(LIST_NAMES as [ListName, ...ListName[]]), item: z.unknown() }).strict(),
  z.object({ op: z.literal("remove"), list: z.enum(LIST_NAMES as [ListName, ...ListName[]]), id: z.string().max(8) }).strict(),
]);
export type StudyCommand = z.output<typeof studyCommandSchema>;

export type StudyErrorCode = "invalid_study" | "blocked" | "in_use" | "stale" | "limit" | "not_found" | "busy";
export class StudyError extends Error {
  constructor(
    readonly code: StudyErrorCode,
    message: string,
  ) {
    super(message);
  }
}

/** Messages for the rules that have no text of their own in the schema. */
export const plainMessage: z.core.$ZodErrorMap = (i) =>
  i.code === "too_small" ? (i.origin === "string" ? "preencha os campos obrigatórios" : `o menor valor é ${i.minimum}`)
  : i.code === "too_big" ? (i.origin === "string" ? `use até ${i.maximum} letras` : `o maior valor é ${i.maximum}`)
  : i.code === "invalid_type" ? "preencha os campos obrigatórios"
  : "escolha uma opção da lista";
export const sentence = (t: string) => `${t.charAt(0).toUpperCase()}${t.slice(1)}.`;

const parse = <S extends z.ZodType>(schema: S, v: unknown): z.output<S> => {
  const r = schema.safeParse(v, { error: plainMessage });
  if (!r.success) throw new StudyError("invalid_study", sentence([...new Set(r.error.issues.map((i) => i.message))].slice(0, 3).join("; ")));
  return r.data;
};

/** Pure: returns the next study, or throws and changes nothing. */
export function applyCommand(s: Study, c: StudyCommand): Study {
  const revision = s.revision + 1;
  if (c.op === "remove") {
    if (!s[c.list].some((x) => x.id === c.id)) throw new StudyError("not_found", `${c.id} não existe mais.`);
    const users = [...new Set(references(s).filter((r) => r.target === c.list && r.ref === c.id).map((r) => r.id))];
    if (users.length) throw new StudyError("in_use", `${c.id} está em uso por ${users.join(", ")}. Remova o uso primeiro.`);
    return { ...s, revision, [c.list]: (s[c.list] as { id: string }[]).filter((x) => x.id !== c.id) };
  }
  const owner = ownerOf(c.op === "set" ? c.section : c.list);
  const state = activitiesOf(s).find((a) => a.id === owner.id)!;
  if (state.state === "bloqueada") throw new StudyError("blocked", `Conclua antes: ${state.waiting.join(", ")}.`);
  if (c.op === "set") {
    if ((s.touched[c.section] ?? 0) > c.revision) throw new StudyError("stale", "Outra pessoa mudou esta parte. Confira o texto atual e salve de novo.");
    return { ...s, revision, touched: { ...s.touched, [c.section]: revision }, [c.section]: parse(SECTIONS[c.section], c.value) };
  }
  const { prefix, max, schema } = LISTS[c.list];
  if (s[c.list].length >= max) throw new StudyError("limit", `O limite é ${max} itens.`);
  const seq = s.seq + 1;
  const next = { ...s, revision, seq, [c.list]: [...s[c.list], { ...(parse(schema, c.item) as object), id: `${prefix}${seq}` }] } as Study;
  const broken = brokenReferences(next);
  if (broken.length) throw new StudyError("invalid_study", sentence(broken[0]!.message));
  return next;
}
