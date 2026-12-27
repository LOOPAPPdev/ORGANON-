import { and, asc, desc, eq, exists, inArray, isNull, lt, lte, or, sql } from "drizzle-orm";
import { getDb, processInstances, processTasks, processVersions, projectEvents } from "@organon/database";
import { z } from "zod";
import { ANSWERS, missingFor, targetSteps, toExecutable, type Step } from "../domain/process";
import { processName } from "../domain/models";
import type { Clock } from "./governance-service";
import { ClientService } from "./clients";
import { EngineError, flowable, tenantOf, type EngineConfig, type EngineFetch } from "./flowable";
import { ModelService } from "./models";

export type ProcessErrorCode = "not_found" | "client_required" | "process_incomplete" | "not_published" | "engine_off" | "already_decided" | "invalid_answer" | "invalid_state";
export const PROCESS_STATUS: Record<ProcessErrorCode, 400 | 404 | 409> = { not_found: 404, client_required: 409, process_incomplete: 409, not_published: 409, engine_off: 409, already_decided: 409, invalid_answer: 400, invalid_state: 409 };
export class ProcessError extends Error {
  constructor(readonly code: ProcessErrorCode, message: string) {
    super(message);
  }
}
export const processTitleSchema = z.string().trim().min(2, "dê um nome ao caso").max(120);
export const taskDecisionSchema = z.object({ answer: z.enum(ANSWERS).nullable().default(null), note: z.string().trim().max(500).default("") });

type Version = typeof processVersions.$inferSelect;
type Instance = typeof processInstances.$inferSelect;
export interface ProcessOptions { fetch?: EngineFetch; leaseMs?: number }

const LIVE = ["starting", "active", "cancelling"] as const;

/**
 * Processes run by the Flowable (ADR-0014). Every request is written in D1 first; `sync` takes D1 and the engine to the
 * same state and may run any number of times. With the engine down, nothing is lost: the work waits and is tried again.
 */
export class ProcessService {
  private readonly db;
  private readonly leaseMs: number;
  constructor(
    private readonly d1: D1Database,
    private readonly clock: Clock,
    private readonly config: EngineConfig | null,
    private readonly o: ProcessOptions = {},
  ) {
    this.db = getDb(d1);
    this.leaseMs = o.leaseMs ?? 90_000;
  }

  private now = (plus = 0) => new Date(this.clock().getTime() + plus).toISOString();
  private engine(row: { clientId: string; projectId: string }) {
    if (!this.config) throw new ProcessError("engine_off", "O Flowable não está configurado neste ambiente.");
    return flowable(this.config, tenantOf(row.clientId, row.projectId), this.o.fetch);
  }
  private audit = (projectId: string, actor: string, action: string, detail: string) => this.db.insert(projectEvents).values({ projectId, actor, action, detail, at: this.now() });
  get configured() {
    return this.config !== null;
  }

  // ---------- What people do ----------

  /** Freezes the TO-BE of today as a new version. The same steps again return the version that already exists. */
  async publish(projectId: string, modelId: string, actor: string): Promise<Version> {
    this.engine({ clientId: "", projectId });
    const client = await new ClientService(this.d1, this.clock).ofProject(projectId);
    if (!client) throw new ProcessError("client_required", "Vincule um cliente ao projeto antes de publicar.");
    const m = await new ModelService(this.d1, this.clock, projectId).get(modelId);
    if (m?.kind !== "diagnostic") throw new ProcessError("not_found", "Este diagnóstico não existe neste projeto.");
    const missing = m.data.design ? missingFor(m.data.design, "to-be") : ["O diagnóstico ainda não tem etapas."];
    if (missing.length) throw new ProcessError("process_incomplete", missing.join(" "));
    const steps = targetSteps(m.data.design!);
    const name = processName(m.data).slice(0, 120);
    const stepsJson = JSON.stringify(steps);
    const last = await this.latest(projectId, modelId);
    if (last && last.stepsJson === stepsJson && last.name === name) {
      if (last.status === "failed") await this.db.update(processVersions).set({ status: "pending", error: null, attempts: 0, nextTryAt: null }).where(and(eq(processVersions.id, last.id), eq(processVersions.status, "failed")));
      return { ...last, status: last.status === "failed" ? "pending" : last.status };
    }
    const engineKey = `organon-${modelId}`;
    const version = (last?.version ?? 0) + 1;
    const row = { id: crypto.randomUUID(), projectId, clientId: client.id, modelId, version, name, engineKey, stepsJson, xml: toExecutable(steps, engineKey), status: "pending", publishedBy: actor, createdAt: this.now() };
    try {
      await this.db.batch([this.db.insert(processVersions).values(row), this.audit(projectId, actor, "process.published", `${modelId} v${version}`)]);
    } catch (e) {
      // Two people at the same time: the unique index lets one in. The other one publishes nothing new.
      const other = await this.latest(projectId, modelId);
      if (other?.version === version) return other;
      throw e;
    }
    return (await this.latest(projectId, modelId))!;
  }

  /** The same key returns the same case. */
  async start(projectId: string, modelId: string, title: string, actor: string, key: string): Promise<{ instance: Instance; created: boolean }> {
    const same = and(eq(processInstances.projectId, projectId), eq(processInstances.idempotencyKey, key));
    const [known] = await this.db.select().from(processInstances).where(same);
    if (known) return { instance: known, created: false };
    const v = await this.latest(projectId, modelId);
    if (!v) throw new ProcessError("not_published", "Publique o processo antes de iniciar um caso.");
    if (v.status === "failed") throw new ProcessError("not_published", "O Flowable recusou a última versão. Publique de novo.");
    this.engine(v);
    const now = this.now();
    const id = crypto.randomUUID();
    const added = await this.db.insert(processInstances).values({ id, projectId, clientId: v.clientId, versionId: v.id, title, status: "starting", idempotencyKey: key, createdBy: actor, createdAt: now, updatedAt: now }).onConflictDoNothing().returning();
    if (added.length) await this.audit(projectId, actor, "process.started", `${modelId} v${v.version}: ${title}`);
    const [instance] = await this.db.select().from(processInstances).where(same);
    return { instance: instance!, created: added.length > 0 };
  }

  /** Records the decision once. The first person wins. */
  async decide(projectId: string, instanceId: string, taskId: string, input: z.output<typeof taskDecisionSchema>, actor: string) {
    const { instance, version } = await this.own(projectId, instanceId);
    const [task] = await this.db.select().from(processTasks).where(and(eq(processTasks.id, taskId), eq(processTasks.instanceId, instanceId)));
    if (!task) throw new ProcessError("not_found", "Esta tarefa não existe neste caso.");
    const step = stepsOf(version).find((s) => s.id === task.stepId);
    const decision = step?.kind === "decisao";
    if (decision !== (input.answer !== null)) throw new ProcessError("invalid_answer", decision ? "Responda sim ou não." : "Esta etapa não pede sim ou não.");
    if (instance.status !== "active") throw new ProcessError("invalid_state", "Este caso não aceita mais decisões.");
    const done = await this.db
      .update(processTasks)
      .set({ status: "completing", answer: input.answer, note: input.note || null, decidedBy: actor, decidedAt: this.now() })
      .where(and(eq(processTasks.id, taskId), eq(processTasks.status, "open"), exists(this.db.select({ x: sql`1` }).from(processInstances).where(and(eq(processInstances.id, instanceId), eq(processInstances.status, "active"))))))
      .returning();
    if (!done.length) throw new ProcessError("already_decided", "Outra pessoa já concluiu esta etapa.");
    await this.db.batch([
      this.db.update(processInstances).set({ attempts: 0, nextTryAt: null, updatedAt: this.now() }).where(eq(processInstances.id, instanceId)),
      this.audit(projectId, actor, "process.step", `${instance.title}: ${step?.name ?? task.stepId}${input.answer ? ` = ${input.answer === "sim" ? "sim" : "não"}` : ""}`),
    ]);
  }

  async cancel(projectId: string, instanceId: string, actor: string) {
    const { instance } = await this.own(projectId, instanceId);
    const done = await this.db.update(processInstances).set({ status: "cancelling", attempts: 0, nextTryAt: null, updatedAt: this.now() }).where(and(eq(processInstances.id, instanceId), inArray(processInstances.status, ["starting", "active"]))).returning();
    if (!done.length) throw new ProcessError("invalid_state", "Este caso já terminou.");
    await this.audit(projectId, actor, "process.cancelled", instance.title);
  }

  /** Puts a refused case back in the queue. */
  async retry(projectId: string, instanceId: string, actor: string) {
    const { instance, version } = await this.own(projectId, instanceId);
    if (instance.status !== "failed") throw new ProcessError("invalid_state", "Este caso não está parado por erro.");
    await this.db.batch([
      this.db.update(processVersions).set({ status: "pending", attempts: 0, nextTryAt: null, error: null }).where(and(eq(processVersions.id, version.id), eq(processVersions.status, "failed"))),
      this.db.update(processInstances).set({ status: instance.engineId ? "active" : "starting", error: null, attempts: 0, nextTryAt: this.now(), finishedAt: null, updatedAt: this.now() }).where(and(eq(processInstances.id, instanceId), eq(processInstances.status, "failed"))),
      this.audit(projectId, actor, "process.retried", instance.title),
    ]);
  }

  // ---------- What the screen reads ----------

  async latest(projectId: string, modelId: string): Promise<Version | null> {
    const [v] = await this.db.select().from(processVersions).where(and(eq(processVersions.projectId, projectId), eq(processVersions.modelId, modelId))).orderBy(desc(processVersions.version)).limit(1);
    return v ?? null;
  }

  async list(projectId: string, modelId: string) {
    const versions = await this.db.select().from(processVersions).where(and(eq(processVersions.projectId, projectId), eq(processVersions.modelId, modelId))).orderBy(desc(processVersions.version));
    const mine = this.db.select({ id: processVersions.id }).from(processVersions).where(and(eq(processVersions.projectId, projectId), eq(processVersions.modelId, modelId)));
    const rows = await this.db.select().from(processInstances).where(inArray(processInstances.versionId, mine)).orderBy(desc(processInstances.createdAt), desc(processInstances.id)).limit(50);
    const recent = this.db.select({ id: processInstances.id }).from(processInstances).where(inArray(processInstances.versionId, mine)).orderBy(desc(processInstances.createdAt), desc(processInstances.id)).limit(50);
    const tasks = rows.length ? await this.db.select().from(processTasks).where(inArray(processTasks.instanceId, recent)).orderBy(asc(processTasks.createdAt), asc(processTasks.id)) : [];
    const byId = new Map(versions.map((v) => [v.id, { ...v, steps: new Map(stepsOf(v).map((s) => [s.id, s])) }]));
    return {
      versions: versions.map((v) => ({ id: v.id, version: v.version, name: v.name, status: v.status, error: v.error, publishedBy: v.publishedBy, createdAt: v.createdAt, steps: stepsOf(v).length })),
      instances: rows.map((i) => {
        const v = byId.get(i.versionId)!;
        const own = tasks.filter((t) => t.instanceId === i.id);
        return {
          id: i.id, title: i.title, status: i.status, error: i.error, version: v.version, createdBy: i.createdBy, createdAt: i.createdAt, finishedAt: i.finishedAt,
          /** Something is written here and not in the engine yet. */
          waiting: i.status === "starting" || i.status === "cancelling" || own.some((t) => t.status === "completing"),
          tasks: own.map((t) => {
            const s = v.steps.get(t.stepId);
            return { id: t.id, step: t.stepId, name: s?.name ?? t.stepId, actor: s?.actor ?? "", decision: s?.kind === "decisao", auto: s?.auto ?? false, status: t.status, answer: t.answer, note: t.note, decidedBy: t.decidedBy, decidedAt: t.decidedAt };
          }),
        };
      }),
    };
  }

  private async own(projectId: string, instanceId: string) {
    const [r] = await this.db.select().from(processInstances).innerJoin(processVersions, eq(processVersions.id, processInstances.versionId)).where(and(eq(processInstances.id, instanceId), eq(processInstances.projectId, projectId)));
    if (!r) throw new ProcessError("not_found", "Este caso não existe neste projeto.");
    return { instance: r.process_instances, version: r.process_versions };
  }

  // ---------- ORGANON ↔ Flowable ----------

  /** Work written here that the engine does not have yet. */
  private pending(projectId?: string) {
    const now = this.now();
    const due = (c: typeof processInstances.nextTryAt | typeof processVersions.nextTryAt) => or(isNull(c), lte(c, now));
    const deciding = this.db.select({ x: sql`1` }).from(processTasks).where(and(eq(processTasks.instanceId, processInstances.id), eq(processTasks.status, "completing")));
    return {
      versions: and(eq(processVersions.status, "pending"), due(processVersions.nextTryAt), projectId ? eq(processVersions.projectId, projectId) : undefined),
      instances: and(
        // An active case with a date to try again was put back in the queue by a person or by a failure.
        or(inArray(processInstances.status, ["starting", "cancelling"]), and(eq(processInstances.status, "active"), or(exists(deciding), sql`${processInstances.nextTryAt} is not null`))),
        due(processInstances.nextTryAt),
        or(isNull(processInstances.leaseUntil), lt(processInstances.leaseUntil, now)),
        projectId ? eq(processInstances.projectId, projectId) : undefined,
      ),
    };
  }

  /**
   * Sends everything that waits. One call wakes the engine up first: if it does not answer, no other call is made.
   * Called after each request, by the open screen and by the clock of the Worker. Never throws because of the engine.
   */
  async sync({ projectId, wakeMs = 25_000, limit = 20 }: { projectId?: string; wakeMs?: number; limit?: number } = {}): Promise<{ engine: "off" | "idle" | "down" | "up"; done: number }> {
    if (!this.config) return { engine: "off", done: 0 };
    let done = 0;
    let awake = false;
    for (let round = 0; round < 3; round++) {
      const p = this.pending(projectId);
      const versions = await this.db.select().from(processVersions).where(p.versions).orderBy(asc(processVersions.createdAt)).limit(limit);
      const instances = await this.db.select().from(processInstances).where(p.instances).orderBy(asc(processInstances.updatedAt)).limit(limit);
      if (!versions.length && !instances.length) return { engine: awake ? "up" : "idle", done };
      if (!awake) {
        try {
          await this.engine(versions[0] ?? instances[0]!).wake(wakeMs);
          awake = true;
        } catch (e) {
          console.error("flowable", e instanceof Error ? e.message : e);
          return { engine: "down", done };
        }
      }
      for (const v of versions) if (await this.deploy(v)) done++;
      for (const i of instances) if (await this.syncInstance(i.id)) done++;
    }
    return { engine: "up", done };
  }

  private backoff = (attempts: number) => this.now(Math.min(5_000 * 2 ** attempts, 300_000));

  /** Definition id of the version in the engine; `null` if it is not there yet. */
  private async deploy(v: Version): Promise<string | null> {
    if (v.definitionId) return v.definitionId;
    const mine = eq(processVersions.id, v.id);
    try {
      const definitionId = await this.engine(v).deploy(`organon-${v.id}`, v.xml);
      await this.db.update(processVersions).set({ status: "published", definitionId, error: null, nextTryAt: null }).where(mine);
      return definitionId;
    } catch (e) {
      if (!(e instanceof EngineError)) throw e;
      await this.db.update(processVersions).set({ error: e.message, attempts: v.attempts + 1, ...(e.permanent ? { status: "failed" } : { nextTryAt: this.backoff(v.attempts) }) }).where(and(mine, isNull(processVersions.definitionId)));
      return null;
    }
  }

  /** One case. Only the holder of the lease works; an executor that dies frees it when the lease ends. */
  private async syncInstance(id: string): Promise<boolean> {
    const lease = crypto.randomUUID();
    const mine = eq(processInstances.id, id);
    const holding = and(mine, eq(processInstances.leaseToken, lease));
    const [row] = await this.db
      .update(processInstances)
      .set({ leaseToken: lease, leaseUntil: this.now(this.leaseMs) })
      .where(and(mine, inArray(processInstances.status, [...LIVE]), or(isNull(processInstances.leaseUntil), lt(processInstances.leaseUntil, this.now()))))
      .returning();
    if (!row) return false;
    const free = { leaseToken: null, leaseUntil: null, updatedAt: this.now() };
    try {
      await this.converge(row, holding!);
      await this.db.update(processInstances).set({ ...free, error: null, attempts: 0, nextTryAt: null }).where(holding);
      return true;
    } catch (e) {
      const known = e instanceof EngineError;
      const failed = known && e.permanent;
      await this.db.update(processInstances).set({ ...free, error: known ? e.message : "Falha ao falar com o Flowable.", attempts: row.attempts + 1, ...(failed ? { status: "failed", nextTryAt: null } : { nextTryAt: this.backoff(row.attempts) }) }).where(holding);
      if (!known) console.error("process", e instanceof Error ? e.message : e);
      return false;
    }
  }

  private async converge(row: Instance, holding: ReturnType<typeof and>) {
    const engine = this.engine(row);
    const tasksOf = eq(processTasks.instanceId, row.id);
    const finish = async (status: "done" | "cancelled") => {
      await this.db.batch([
        this.db.update(processTasks).set({ status: "cancelled" }).where(and(tasksOf, inArray(processTasks.status, ["open", "completing"]))),
        this.db.update(processInstances).set({ status, finishedAt: this.now() }).where(holding),
        this.audit(row.projectId, "flowable", `process.${status === "done" ? "finished" : "stopped"}`, row.title),
      ]);
    };
    let engineId = row.engineId;
    if (!engineId) {
      const [version] = await this.db.select().from(processVersions).where(eq(processVersions.id, row.versionId));
      const definition = await this.deploy(version!);
      if (!definition) {
        const [v] = await this.db.select().from(processVersions).where(eq(processVersions.id, row.versionId));
        throw new EngineError(v!.error ?? "O Flowable não respondeu.", v!.status === "failed" ? 422 : 0);
      }
      // Also when cancelling: an earlier try may have started it without us hearing the answer.
      engineId = await engine.start(definition, row.id);
      await this.db.update(processInstances).set({ engineId }).where(holding);
    }
    if (row.status === "cancelling") {
      await engine.cancel(engineId);
      return finish((await engine.result(engineId)) === "done" ? "done" : "cancelled");
    }
    for (const t of await this.db.select().from(processTasks).where(and(tasksOf, eq(processTasks.status, "completing"))).orderBy(asc(processTasks.decidedAt))) {
      await engine.complete(t.id, t.stepId, t.answer as "sim" | "nao" | null);
      await this.db.update(processTasks).set({ status: "done" }).where(and(eq(processTasks.id, t.id), eq(processTasks.status, "completing")));
    }
    const open = await engine.tasks(engineId);
    const result = await engine.result(engineId);
    if (result !== "running") return finish(result);
    const now = this.now();
    if (open.length) await this.db.insert(processTasks).values(open.map((t) => ({ id: t.id, instanceId: row.id, projectId: row.projectId, stepId: t.step, status: "open", createdAt: now }))).onConflictDoNothing();
    // A cancel that arrived meanwhile stays: the next round handles it.
    await this.db.update(processInstances).set({ status: "active" }).where(and(holding, inArray(processInstances.status, ["starting", "active"])));
  }
}

const stepsOf = (v: Pick<Version, "stepsJson">) => JSON.parse(v.stepsJson) as Step[];
