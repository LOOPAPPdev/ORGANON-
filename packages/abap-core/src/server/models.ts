import { and, asc, eq, sql } from "drizzle-orm";
import {
  applyStageAnswers,
  buildProcess,
  detectModelKind,
  DIAGNOSTIC_TEMPLATE,
  diagnosticSessionSchema,
  emptySession,
  flowModelSchema,
  getTemplate,
  orgModelSchema,
  processName,
  processOf,
  systemsOf,
  type DiagnosticSession,
  type FlowModel,
  type ModelKind,
  type OrgModel,
  type Template,
} from "../domain/models";
import { applyDesign, fromProcess, missingFor, newDesign, targetSteps, toBpmn, type Design, type DesignCommand, type DesignErrorCode, type Side } from "../domain/process";
import { SECTIONS, studySchema, type Study } from "../domain/sts5";
import { getDb } from "@organon/database";
import { projectEvents, projectModels } from "@organon/database";
import type { Clock } from "./governance-service";

export class ModelError extends Error {
  constructor(
    readonly code: "invalid_model" | "model_exists" | "not_found" | "unknown_template" | "wrong_kind" | "in_design" | "busy",
    message: string,
  ) {
    super(message);
  }
}

export const DESIGN_STATUS: Record<DesignErrorCode, 400 | 404 | 409> = { invalid_design: 400, limit: 400, not_found: 404, in_use: 409, stale: 409, not_empty: 409, busy: 409 };

/** BPMN 2.0 file of one side of a diagnostic. `null` while the flow is not complete. */
export function bpmnFile(m: Diagnostic, side: Side): { name: string; xml: string } | null {
  const d = m.data.design;
  if (!d || missingFor(d, side).length) return null;
  const steps = side === "to-be" ? targetSteps(d) : d.steps;
  return { name: `${m.id.toLowerCase()}-${side}.bpmn`, xml: toBpmn(steps, m.id, `${processName(m.data)} · ${side.toUpperCase()}`, (id) => d.systems.find((t) => t.id === id)?.name ?? null) };
}

/** Someone else wrote first. Nothing was written. */
const lostRace = (e: unknown): boolean => e instanceof Error && (/constraint/i.test(e.message) || lostRace(e.cause));

type Row = typeof projectModels.$inferSelect;
export type ModelSummary = Omit<Row, "dataJson">;
export type StoredModel =
  | (ModelSummary & { kind: "diagnostic"; data: DiagnosticSession })
  | (ModelSummary & { kind: "org"; data: OrgModel })
  | (ModelSummary & { kind: "flow"; data: FlowModel })
  | (ModelSummary & { kind: "system"; data: Study });

export type Diagnostic = Extract<StoredModel, { kind: "diagnostic" }>;

const SCHEMAS = { diagnostic: diagnosticSessionSchema, org: orgModelSchema, flow: flowModelSchema, system: studySchema } as const;
const parseByKind = (kind: ModelKind, raw: unknown) => SCHEMAS[kind].safeParse(raw);

function hydrate(r: Row): StoredModel {
  const { dataJson, ...rest } = r;
  const parsed = parseByKind(r.kind as ModelKind, JSON.parse(dataJson));
  if (!parsed.success) throw new ModelError("invalid_model", `${r.id}: dados armazenados inválidos`);
  return { ...rest, data: parsed.data } as StoredModel;
}

/** Project models (diagnostic sessions, org charts, flows). Every write is audited in project_events. */
export class ModelService {
  private readonly db;
  constructor(
    d1: D1Database,
    private readonly clock: Clock,
    private readonly projectId: string,
  ) {
    this.db = getDb(d1);
  }

  async list(): Promise<ModelSummary[]> {
    const rows = await this.db.select().from(projectModels).where(eq(projectModels.projectId, this.projectId)).orderBy(asc(projectModels.id));
    return rows.map(({ dataJson: _d, ...r }) => r);
  }

  async listFull(): Promise<StoredModel[]> {
    const rows = await this.db.select().from(projectModels).where(eq(projectModels.projectId, this.projectId)).orderBy(asc(projectModels.id));
    return rows.flatMap((r) => {
      try {
        return [hydrate(r)];
      } catch {
        return [];
      }
    });
  }

  async get(id: string): Promise<StoredModel | null> {
    const [r] = await this.db.select().from(projectModels).where(and(eq(projectModels.projectId, this.projectId), eq(projectModels.id, id)));
    return r ? hydrate(r) : null;
  }

  private async nextDiagnosticId(): Promise<string> {
    const ids = (await this.list()).map((m) => m.id).filter((i) => i.startsWith("DIAG-"));
    const n = ids.reduce((max, i) => Math.max(max, Number(i.slice(5))), 0) + 1;
    return `DIAG-${String(n).padStart(2, "0")}`;
  }

  private write(row: Omit<Row, "createdAt" | "updatedAt" | "updatedBy">, actor: string, action: string, detail: string, insert: boolean) {
    const now = this.clock().toISOString();
    const audit = this.db.insert(projectEvents).values({ projectId: this.projectId, actor, action, detail, at: now });
    const op = insert
      ? this.db.insert(projectModels).values({ ...row, createdAt: now, updatedAt: now, updatedBy: actor })
      : this.db
          .update(projectModels)
          .set({ title: row.title, status: row.status, dataJson: row.dataJson, updatedAt: now, updatedBy: actor })
          .where(and(eq(projectModels.projectId, this.projectId), eq(projectModels.id, row.id)));
    return this.db.batch([op, audit]);
  }

  /** New diagnostic session from a template (company name prefilled, marked "a validar"). */
  async createFromTemplate(templateId: string, company: string, actor: string): Promise<StoredModel> {
    const t = getTemplate(templateId);
    if (!t) throw new ModelError("unknown_template", `modelo ${templateId} não existe`);
    const id = await this.nextDiagnosticId();
    const now = this.clock().toISOString();
    const session = emptySession(company, `${this.projectId}-${id}`.toLowerCase(), now.slice(0, 10));
    await this.write(
      { projectId: this.projectId, id, kind: "diagnostic", templateId: t.id, title: `${t.name} · ${company}`, status: "rascunho", dataJson: JSON.stringify(session), source: `template:${t.id}@${t.templateVersion}` },
      actor,
      "model.created",
      `${id} a partir do modelo ${t.name} v${t.templateVersion}`,
      true,
    );
    return (await this.get(id))!;
  }

  /** Imports a JSON document (bundle session, ORG-xx, FLW-xx). `replace` overwrites an existing model with the same id. */
  async importModel(raw: unknown, source: string, actor: string, replace = false): Promise<StoredModel> {
    const kind = detectModelKind(raw);
    if (!kind) throw new ModelError("invalid_model", "formato não reconhecido: esperado sessão de diagnóstico, organograma (ORG-xx), fluxo (FLW-xx) ou estudo STS5 (SYS-01)");
    const parsed = parseByKind(kind, raw);
    if (!parsed.success) throw new ModelError("invalid_model", parsed.error.issues.slice(0, 3).map((i) => `${i.path.join(".")}: ${i.message}`).join("; "));
    let data = parsed.data;
    let id: string;
    let title: string;
    let status: string;
    if (kind === "diagnostic") {
      const s = data as DiagnosticSession;
      id = replace && typeof (raw as { model_id?: unknown }).model_id === "string" ? String((raw as { model_id: string }).model_id) : await this.nextDiagnosticId();
      title = `Diagnóstico de processos · ${s.organization.name}`;
      status = s.process?.status ?? "rascunho";
    } else if (kind === "system") {
      ({ id, title } = data as Study);
      status = "rascunho";
    } else {
      const m = data as OrgModel | FlowModel;
      id = m.id;
      title = m.title;
      status = m.status;
    }
    const exists = await this.get(id);
    if (exists && !replace) throw new ModelError("model_exists", `${id} já existe neste projeto`);
    if (exists && exists.kind !== kind) throw new ModelError("wrong_kind", `${id} já existe com outro tipo`);
    if (kind === "system") {
      // The number only goes up, so a screen opened before the import cannot overwrite it.
      const revision = Math.max((data as Study).revision, exists?.kind === "system" ? exists.data.revision : 0) + 1;
      data = { ...(data as Study), revision, touched: Object.fromEntries(Object.keys(SECTIONS).map((k) => [k, revision])) };
    }
    if (kind === "diagnostic" && exists?.kind === "diagnostic" && exists.data.design) {
      const [old, now] = [exists.data.design, (data as DiagnosticSession).design ?? newDesign()];
      const revision = Math.max(old.revision, now.revision) + 1;
      const rev = <T extends object>(xs: T[]) => xs.map((x) => ({ ...x, rev: revision }));
      data = { ...(data as DiagnosticSession), design: { revision, seq: Math.max(old.seq, now.seq), steps: rev(now.steps), systems: rev(now.systems), problems: rev(now.problems), changes: rev(now.changes) } };
    }
    await this.write(
      { projectId: this.projectId, id, kind, templateId: kind === "diagnostic" ? DIAGNOSTIC_TEMPLATE : null, title, status, dataJson: JSON.stringify(data), source: source.slice(0, 200) },
      actor,
      exists ? "model.replaced" : "model.imported",
      `${id} (${kind}) de ${source.slice(0, 120)}`,
      !exists,
    );
    return (await this.get(id))!;
  }

  private async diagnostic(id: string) {
    const m = await this.get(id);
    if (!m) throw new ModelError("not_found", `${id} não existe`);
    if (m.kind !== "diagnostic") throw new ModelError("wrong_kind", `${id} não é um diagnóstico`);
    const t = getTemplate(m.templateId ?? DIAGNOSTIC_TEMPLATE);
    if (!t) throw new ModelError("unknown_template", `modelo ${m.templateId} não existe`);
    return { m: m as Diagnostic, t };
  }

  /**
   * Reads, computes and writes a diagnostic only if nobody wrote in between; otherwise reads again.
   * `change` may run more than once and must not have side effects.
   */
  private async mutate(id: string, actor: string, change: (m: Diagnostic, t: Template) => { data: DiagnosticSession; status?: string; action: string; detail: string } | null): Promise<Diagnostic> {
    for (let i = 0; i < 10; i++) {
      const { m, t } = await this.diagnostic(id);
      const next = change(m, t);
      if (!next) return m;
      // Strictly after the version that was read, even within the same millisecond.
      const at = new Date(Math.max(this.clock().getTime(), Date.parse(m.updatedAt) + 1)).toISOString();
      const mine = and(eq(projectModels.projectId, this.projectId), eq(projectModels.id, id));
      // If the version moved, the sub-select is NULL, the NOT NULL column refuses it and the whole batch is undone.
      const guard = sql<string>`(select project_id from project_models where project_id = ${this.projectId} and id = ${id} and updated_at = ${m.updatedAt})`;
      const row = { title: `${t.name} · ${next.data.organization.name}`, status: next.status ?? m.status, dataJson: JSON.stringify(next.data), updatedAt: at, updatedBy: actor };
      try {
        await this.db.batch([
          this.db.insert(projectEvents).values({ projectId: guard as unknown as string, actor, action: next.action, detail: next.detail, at }),
          this.db.update(projectModels).set(row).where(mine),
        ]);
        return (await this.diagnostic(id)).m;
      } catch (e) {
        if (!lostRace(e)) throw e;
      }
    }
    throw new ModelError("busy", "O diagnóstico está mudando agora. Tente de novo.");
  }

  /** Saves the answers of one questionnaire stage. */
  saveStage(id: string, stage: string, form: Record<string, string | undefined>, actor: string): Promise<StoredModel> {
    const today = this.clock().toISOString().slice(0, 10);
    return this.mutate(id, actor, (m, t) => ({ data: applyStageAnswers(m.data, t, stage, form, today), action: "model.answers", detail: `${id} etapa ${stage}` }));
  }

  /** Replaces the stored AS-IS process with the one derived from the current answers. */
  regenerateProcess(id: string, actor: string): Promise<StoredModel> {
    return this.mutate(id, actor, (m) => {
      if (m.data.design?.steps.length) throw new ModelError("in_design", "O AS-IS deste diagnóstico já está em edição. Mude as etapas na área Diagnóstico.");
      const process = buildProcess(m.data);
      return { data: { ...m.data, process }, status: process.status, action: "model.process", detail: `${id} diagrama gerado das respostas (${process.nodes.length} nós)` };
    });
  }

  /** Applies one command to the process design (AS-IS, infrastructure, problems, changes). */
  async design(id: string, command: DesignCommand, actor: string): Promise<{ model: Diagnostic; lost: number }> {
    let lost = 0;
    const model = await this.mutate(id, actor, (m) => {
      const current: Design = m.data.design ?? newDesign();
      const next = applyDesign(current, command, () => {
        const seed = fromProcess(processOf({ ...m.data, design: undefined }), systemsOf(m.data), `Respostas de ${id}`);
        lost = seed.lost;
        return seed.design;
      });
      if (next === current) return null;
      const what = command.op === "bring" ? `${next.steps.length} etapas trazidas das respostas` : command.op === "add" ? `${command.list} + ${next[command.list].at(-1)!.id}` : command.op === "edit" ? `${command.id} alterado` : command.op === "remove" ? `${command.list} − ${command.id}` : `${command.id} mudou de lugar`;
      return { data: { ...m.data, design: next }, action: "model.design", detail: `${id} r${next.revision}: ${what}` };
    });
    return { model, lost };
  }
}
