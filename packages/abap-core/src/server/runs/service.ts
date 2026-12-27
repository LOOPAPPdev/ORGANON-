import { and, asc, desc, eq, gt, inArray, isNull, lt, or, sql } from "drizzle-orm";
import { ZodError } from "zod";
import { hashToken as sha256 } from "@organon/auth";
import { getDb, projectEvents, runApprovals, runCheckpoints, runEvents, runs } from "@organon/database";
import { isSettled, nextRunStatus, safePayload, type RunEvent, type RunEventType, type RunSignal, type RunStatus } from "@organon/workflows/run";
import { MAX_CONTENT_CHARS } from "../../domain/deliverables";
import { ClientService } from "../clients";
import { DeliverableService } from "../deliverables";
import { GovernanceService, type Clock } from "../governance-service";
import { perMonthOf, processName } from "../../domain/models";
import { newDesign } from "../../domain/process";
import { ModelService } from "../models";
import { StudyService } from "../studies";
import { REGISTRY, SkillRefusal, type Registry, type RunState, type StepDef, type ToolId, type Tools } from "./registry";

type RunRow = typeof runs.$inferSelect;
/** What leaves the server: no lease, no request hash. */
export type Run = Omit<RunRow, "leaseToken" | "leaseUntil" | "requestHash" | "inputJson" | "status"> & { status: RunStatus; resumable: boolean };

export type RunErrorCode = "not_found" | "client_required" | "unknown_workflow" | "invalid_input" | "idempotency_conflict" | "invalid_state" | "already_decided" | "busy";
export class RunError extends Error {
  constructor(
    readonly code: RunErrorCode,
    message: string,
  ) {
    super(message);
  }
}
/** Another writer recorded an event first, or this executor lost its lease. Nothing was written. */
class RunConflict extends Error {}
class StepFailure extends Error {
  constructor(readonly code: string) {
    super(code);
  }
}

interface NewEvent {
  type: RunEventType;
  stepId?: string;
  actorId?: string;
  payload?: Record<string, unknown>;
}
interface Commit {
  events: NewEvent[];
  signal?: RunSignal;
  patch?: Partial<RunRow>;
  checkpoint?: RunState;
  /** Set by the executor: the write is refused unless it still holds the lease. */
  lease?: string;
  approval?: { create: { id: string; stepId: string; summary: string } } | { decide: { id: string; status: "approved" | "rejected"; by: string; note?: string } } | "cancel";
}

export interface RunOptions {
  registry?: Registry;
  /** A lease older than this is free: another executor may take the run over. Must be longer than `stepTimeoutMs`. */
  leaseMs?: number;
  stepTimeoutMs?: number;
}

const DRIVABLE = ["QUEUED", "RUNNING"] as const;
const messages = (e: unknown): string => (e instanceof Error ? `${e.message} ${messages(e.cause)}` : "");

/**
 * Recorded executions (ADR-0011). Rules:
 * - each change is one D1 batch: events + run row + checkpoint. Either all of it is stored, or nothing.
 * - `sequence` is chosen by the writer and guarded by the primary key: a lost race writes nothing and is retried.
 * - the caller checks permission and project access; every read here is by run id or project id.
 */
export class RunService {
  private readonly db;
  private readonly registry: Registry;
  private readonly leaseMs: number;
  private readonly stepTimeoutMs: number;
  constructor(
    private readonly d1: D1Database,
    private readonly clock: Clock,
    o: RunOptions = {},
  ) {
    this.db = getDb(d1);
    this.registry = o.registry ?? REGISTRY;
    this.leaseMs = o.leaseMs ?? 60_000;
    this.stepTimeoutMs = o.stepTimeoutMs ?? 20_000;
  }
  private now = () => this.clock().toISOString();

  // ---------- reads ----------

  private async row(id: string): Promise<RunRow> {
    const [r] = await this.db.select().from(runs).where(eq(runs.id, id));
    if (!r) throw new RunError("not_found", "Execução não encontrada.");
    return r;
  }

  private dto(r: RunRow): Run {
    const { leaseToken: _t, leaseUntil, requestHash: _h, inputJson: _i, ...rest } = r;
    const idle = !leaseUntil || leaseUntil < this.now();
    return { ...rest, status: r.status as RunStatus, resumable: r.status === "FAILED" || ((DRIVABLE as readonly string[]).includes(r.status) && idle) };
  }

  async get(id: string): Promise<Run> {
    return this.dto(await this.row(id));
  }

  async list(projectId: string, limit = 50): Promise<Run[]> {
    const rows = await this.db.select().from(runs).where(eq(runs.projectId, projectId)).orderBy(desc(runs.createdAt), desc(runs.id)).limit(limit);
    return rows.map((r) => this.dto(r));
  }

  /** Run + steps + approvals, and the content under decision. */
  async detail(id: string) {
    const row = await this.row(id);
    const [approvals, state] = await Promise.all([
      this.db.select().from(runApprovals).where(eq(runApprovals.runId, id)).orderBy(asc(runApprovals.requestedAt)),
      this.checkpoint(id),
    ]);
    const wf = this.workflow(row);
    const steps = (wf?.steps ?? []).map((s, i) => ({
      id: s.id,
      title: s.title,
      kind: s.kind,
      agent: s.kind === "skill" ? (this.registry.agents.find((a) => a.id === s.agent)?.name ?? s.agent) : null,
      state: i < state.next ? ("done" as const) : s.id === row.currentStep ? ("current" as const) : ("pending" as const),
    }));
    // Content of the approval in progress, or of the last one decided.
    const decision = wf?.steps.slice(0, state.next + 1).filter((x) => x.kind === "approval").at(-1);
    return { run: this.dto(row), title: wf?.title ?? row.workflowId, steps, approvals, preview: decision?.kind === "approval" ? (state.outputs[decision.preview] ?? null) : null };
  }

  /** Events after a sequence number, in order (stream and replay). */
  async events(id: string, after = 0, limit = 200): Promise<RunEvent[]> {
    const rows = await this.db.select().from(runEvents).where(and(eq(runEvents.runId, id), gt(runEvents.sequence, after))).orderBy(asc(runEvents.sequence)).limit(limit);
    return rows.map((e) => ({
      eventId: e.eventId,
      runId: e.runId,
      tenantId: e.clientId,
      projectId: e.projectId,
      sequence: e.sequence,
      type: e.type as RunEventType,
      occurredAt: e.occurredAt,
      ...(e.actorId ? { actorId: e.actorId } : {}),
      ...(e.stepId ? { stepId: e.stepId } : {}),
      payload: JSON.parse(e.payloadJson) as Record<string, unknown>,
    }));
  }

  private async checkpoint(id: string): Promise<RunState> {
    const [c] = await this.db.select({ s: runCheckpoints.stateJson }).from(runCheckpoints).where(eq(runCheckpoints.runId, id)).orderBy(desc(runCheckpoints.sequence)).limit(1);
    if (!c) throw new Error(`run ${id} without checkpoint`);
    return JSON.parse(c.s) as RunState;
  }

  /** The exact version the run started with. */
  private workflow(r: Pick<RunRow, "workflowId" | "workflowVersion">) {
    return this.registry.workflows.find((w) => w.id === r.workflowId && w.version === r.workflowVersion);
  }

  // ---------- commands ----------

  /** Creates the run. The same key and content return the same run; the same key with other content is refused. */
  async start(input: { projectId: string; workflowId: string; threadId?: string; input: Record<string, unknown> }, actor: string, key: string): Promise<{ run: Run; created: boolean }> {
    const wf = this.registry.workflows.filter((w) => w.id === input.workflowId).sort((a, b) => b.version - a.version)[0];
    if (!wf) throw new RunError("unknown_workflow", `Workflow ${input.workflowId} não existe.`);
    const parsed = wf.input.safeParse(input.input);
    if (!parsed.success) throw new RunError("invalid_input", parsed.error.issues.map((i) => `${i.path.join(".") || "entrada"}: ${i.message}`).join("; "));
    const client = await new ClientService(this.d1, this.clock).ofProject(input.projectId);
    if (!client) throw new RunError("client_required", "Vincule o projeto a um cliente antes de executar.");

    const id = crypto.randomUUID();
    const now = this.now();
    const requestHash = await sha256(JSON.stringify([wf.id, input.threadId ?? null, parsed.data]));
    const scope = { runId: id, projectId: input.projectId };
    try {
      await this.db.batch([
        this.db.insert(runs).values({
          id,
          projectId: input.projectId,
          clientId: client.id,
          threadId: input.threadId ?? id,
          workflowId: wf.id,
          workflowVersion: wf.version,
          status: "QUEUED",
          inputJson: JSON.stringify(parsed.data),
          lastSequence: 1,
          idempotencyKey: key,
          requestHash,
          createdBy: actor,
          createdAt: now,
          updatedAt: now,
        }),
        this.db.insert(runEvents).values({ ...scope, clientId: client.id, sequence: 1, eventId: crypto.randomUUID(), type: "run.started", actorId: actor, payloadJson: JSON.stringify({ workflow: wf.id, version: wf.version, title: wf.title }), occurredAt: now }),
        this.db.insert(runCheckpoints).values({ ...scope, sequence: 1, stateJson: JSON.stringify({ next: 0, outputs: {} } satisfies RunState), createdAt: now }),
      ]);
      return { run: await this.get(id), created: true };
    } catch (e) {
      if (!/UNIQUE constraint failed: runs\./.test(messages(e))) throw e;
      const [same] = await this.db.select().from(runs).where(and(eq(runs.projectId, input.projectId), eq(runs.idempotencyKey, key)));
      if (!same) throw e;
      if (same.requestHash !== requestHash) throw new RunError("idempotency_conflict", "Esta chave já foi usada com outro pedido.");
      return { run: this.dto(same), created: false };
    }
  }

  /** Records a person's decision. Repeating the same decision changes nothing; the opposite one is refused. */
  decide(runId: string, approvalId: string, decision: "approved" | "rejected", actor: string, note?: string): Promise<Run> {
    return this.retrying(async () => {
      const row = await this.row(runId);
      const [a] = await this.db.select().from(runApprovals).where(and(eq(runApprovals.id, approvalId), eq(runApprovals.runId, runId)));
      if (!a) throw new RunError("not_found", "Aprovação não encontrada nesta execução.");
      if (a.status === decision) return this.dto(row);
      if (a.status !== "pending") throw new RunError("already_decided", "Esta aprovação já foi decidida.");
      const state = await this.checkpoint(runId);
      await this.commit(row, {
        signal: decision === "approved" ? "APPROVE" : "REJECT",
        events: [
          { type: "approval.resolved", stepId: a.stepId, actorId: actor, payload: { approvalId, decision, ...(note ? { note } : {}) } },
          ...(decision === "rejected" ? [{ type: "run.cancelled" as const, actorId: actor, payload: { reason: "rejected" } }] : []),
        ],
        approval: { decide: { id: approvalId, status: decision, by: actor, note } },
        checkpoint: decision === "approved" ? { next: state.next + 1, outputs: { ...state.outputs, [a.stepId]: { decision, by: actor } } } : undefined,
      });
      return this.get(runId);
    });
  }

  /** Stops the run. A step in progress loses its right to write. */
  cancel(runId: string, actor: string): Promise<Run> {
    return this.retrying(async () => {
      const row = await this.row(runId);
      if (row.status === "CANCELLED") return this.dto(row);
      await this.commit(row, { signal: "CANCEL", approval: "cancel", events: [{ type: "run.cancelled", actorId: actor, payload: { reason: "person" } }] });
      return this.get(runId);
    });
  }

  /** Makes a failed or interrupted run ready to continue from its last checkpoint. The caller then calls `drive`. */
  async resume(runId: string, actor: string): Promise<Run> {
    const row = await this.row(runId);
    if (!this.dto(row).resumable)
      throw (DRIVABLE as readonly string[]).includes(row.status) ? new RunError("busy", "A execução já está em andamento.") : new RunError("invalid_state", "Só uma execução parada ou com falha pode ser retomada.");
    await this.db.batch([
      this.db.update(runs).set({ status: "RUNNING", errorCode: null, finishedAt: null, updatedAt: this.now() }).where(and(eq(runs.id, runId), eq(runs.status, "FAILED"))),
      this.db.insert(projectEvents).values({ projectId: row.projectId, actor, action: "run.resumed", detail: runId, at: this.now() }),
    ]);
    return this.get(runId);
  }

  // ---------- executor ----------

  /**
   * Runs steps until the run waits for a person or ends. Safe to call many times: only the holder of the lease works,
   * and a finished step is never repeated. Does not depend on the browser connection.
   */
  async drive(runId: string): Promise<void> {
    const lease = crypto.randomUUID();
    const now = this.now();
    const got = await this.db
      .update(runs)
      .set({ leaseToken: lease, leaseUntil: this.leaseEnd() })
      .where(and(eq(runs.id, runId), inArray(runs.status, [...DRIVABLE]), or(isNull(runs.leaseUntil), lt(runs.leaseUntil, now))))
      .returning({ id: runs.id });
    if (!got.length) return;
    try {
      while (await this.step(runId, lease));
    } catch (e) {
      if (!(e instanceof RunConflict)) throw e;
    } finally {
      await this.db.update(runs).set({ leaseToken: null, leaseUntil: null }).where(and(eq(runs.id, runId), eq(runs.leaseToken, lease)));
    }
  }

  private leaseEnd = () => new Date(this.clock().getTime() + this.leaseMs).toISOString();

  /** One step. Returns whether there is more to do now. */
  private async step(runId: string, lease: string): Promise<boolean> {
    let row = await this.row(runId);
    const state = await this.checkpoint(runId);
    const write = async (c: Omit<Commit, "lease">) => {
      row = await this.commit(row, { ...c, lease });
    };
    const wf = this.workflow(row);
    if (!wf) {
      await write({ signal: row.status === "QUEUED" ? "START" : undefined, events: [] });
      await write({ signal: "FAIL", patch: { errorCode: "workflow_version_missing" }, events: [{ type: "run.failed", payload: { code: "workflow_version_missing" } }] });
      return false;
    }
    const step = wf.steps[state.next];
    if (!step) {
      await write({ signal: "COMPLETE", events: [{ type: "run.completed", payload: { steps: wf.steps.length } }] });
      return false;
    }
    await write({
      signal: row.status === "QUEUED" ? "START" : undefined,
      patch: { currentStep: step.id },
      events: [{ type: "step.started", stepId: step.id, payload: { title: step.title, ...(step.kind === "skill" ? { agent: step.agent, skill: step.skill } : {}) } }],
    });
    if (step.kind === "approval") {
      const id = crypto.randomUUID();
      const summary = step.summary(state);
      await write({ signal: "WAIT", approval: { create: { id, stepId: step.id, summary } }, events: [{ type: "approval.required", stepId: step.id, payload: { approvalId: id, summary } }] });
      return false;
    }
    try {
      const output = await this.execute(row, step, state, write);
      const next: RunState = { next: state.next + 1, outputs: { ...state.outputs, [step.id]: output } };
      if (JSON.stringify(next).length > 2 * MAX_CONTENT_CHARS) throw new StepFailure("checkpoint_too_large");
      await write({ checkpoint: next, events: [{ type: "step.completed", stepId: step.id, payload: { title: step.title } }] });
      return true;
    } catch (e) {
      if (e instanceof RunConflict) throw e;
      const code = e instanceof StepFailure ? e.code : "step_failed";
      if (code === "step_failed") console.error("run step failed", runId, step.id, e);
      await write({ signal: "FAIL", patch: { errorCode: code }, events: [{ type: "run.failed", stepId: step.id, payload: { code } }] });
      return false;
    }
  }

  /** Runs one skill behind its contract: validated input and output, only the declared tools, bounded time. */
  private async execute(row: RunRow, step: Extract<StepDef, { kind: "skill" }>, state: RunState, write: (c: Omit<Commit, "lease">) => Promise<void>): Promise<unknown> {
    const skill = this.registry.skills.find((s) => s.id === step.skill)!;
    const input = skill.input.safeParse(step.input(state, JSON.parse(row.inputJson) as Record<string, unknown>));
    if (!input.success) throw new StepFailure("skill_input_invalid");

    const abort = new AbortController();
    // Events of a skill are written one at a time, even if the skill calls tools in parallel.
    let queue: Promise<unknown> = Promise.resolve();
    const record = (e: NewEvent) => {
      const p = queue.then(() => {
        if (abort.signal.aborted) throw new StepFailure("step_timeout");
        return write({ events: [{ stepId: step.id, ...e }] });
      });
      queue = p.catch(() => undefined);
      return p;
    };
    const all = this.tools(row, step.id);
    const tools = Object.fromEntries(
      skill.tools.map((id: ToolId) => [
        id,
        async (arg: never) => {
          await record({ type: "tool.requested", payload: { tool: id } });
          return (all[id] as (a: never) => Promise<unknown>)(arg);
        },
      ]),
    ) as unknown as Tools;

    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        abort.abort();
        reject(new StepFailure("step_timeout"));
      }, this.stepTimeoutMs);
    });
    try {
      const raw = await Promise.race([skill.run(input.data as never, { tools, say: (text) => record({ type: "message.delta", payload: { text } }), signal: abort.signal }), timeout]);
      return skill.output.parse(raw);
    } catch (e) {
      if (e instanceof ZodError) throw new StepFailure("skill_output_invalid");
      if (e instanceof SkillRefusal) throw new StepFailure(e.code);
      throw e;
    } finally {
      clearTimeout(timer);
      abort.abort();
      await queue;
    }
  }

  private tools(row: RunRow, stepId: string): Tools {
    return {
      "governance.read": () => new GovernanceService(this.db, this.clock, row.projectId).listEvaluated(),
      "study.read": async () => (await new StudyService(this.d1, this.clock, row.projectId).get())?.study ?? null,
      "diagnostic.read": async (id) => {
        const m = await new ModelService(this.d1, this.clock, row.projectId).get(id);
        if (m?.kind !== "diagnostic") return null;
        return { id: m.id, name: processName(m.data), organization: m.data.organization.name, perMonth: perMonthOf(m.data), design: m.data.design ?? newDesign() };
      },
      "deliverable.publish": async (input) => {
        const [ok] = await this.db.select().from(runApprovals).where(and(eq(runApprovals.runId, row.id), eq(runApprovals.status, "approved"))).orderBy(desc(runApprovals.decidedAt)).limit(1);
        if (!ok?.decidedBy) throw new StepFailure("approval_missing");
        return new DeliverableService(this.d1, this.clock, row.projectId).addVersion(input, { actor: row.createdBy, status: "approved", sourceKey: `run:${row.id}:${stepId}`, runId: row.id, reviewedBy: ok.decidedBy });
      },
    };
  }

  // ---------- writes ----------

  private async retrying<T>(fn: () => Promise<T>): Promise<T> {
    for (let i = 0; ; i++) {
      try {
        return await fn();
      } catch (e) {
        if (!(e instanceof RunConflict)) throw e;
        if (i >= 7) throw new RunError("busy", "A execução está mudando agora. Tente de novo.");
      }
    }
  }

  private async commit(row: RunRow, c: Commit): Promise<RunRow> {
    const status = c.signal ? nextRunStatus(row.status as RunStatus, c.signal) : (row.status as RunStatus);
    if (!status) throw new RunError("invalid_state", `A execução está em ${row.status} e não aceita esta ação.`);
    const now = this.now();
    // Without the lease the sub-select is NULL, the NOT NULL column refuses it and the whole batch is undone.
    const projectId = c.lease ? sql<string>`(select project_id from runs where id = ${row.id} and lease_token = ${c.lease})` : row.projectId;
    const patch: Partial<RunRow> = {
      ...c.patch,
      status,
      updatedAt: now,
      lastSequence: row.lastSequence + c.events.length,
      ...(c.lease ? { leaseUntil: this.leaseEnd() } : {}),
      ...(isSettled(status) ? { finishedAt: now } : {}),
    };
    const stmts = [
      ...c.events.map((e, i) =>
        this.db.insert(runEvents).values({
          runId: row.id,
          sequence: row.lastSequence + 1 + i,
          eventId: crypto.randomUUID(),
          projectId,
          clientId: row.clientId,
          type: e.type,
          stepId: e.stepId ?? null,
          actorId: e.actorId ?? null,
          payloadJson: JSON.stringify(safePayload(e.payload ?? {})),
          occurredAt: now,
        }),
      ),
      ...(c.checkpoint ? [this.db.insert(runCheckpoints).values({ runId: row.id, sequence: row.lastSequence + c.events.length, projectId: row.projectId, stateJson: JSON.stringify(c.checkpoint), createdAt: now })] : []),
      ...(c.approval === undefined
        ? []
        : c.approval === "cancel"
          ? [this.db.update(runApprovals).set({ status: "cancelled" }).where(and(eq(runApprovals.runId, row.id), eq(runApprovals.status, "pending")))]
          : "create" in c.approval
            ? [this.db.insert(runApprovals).values({ ...c.approval.create, runId: row.id, projectId: row.projectId, status: "pending", requestedAt: now })]
            : [this.db.update(runApprovals).set({ status: c.approval.decide.status, decidedBy: c.approval.decide.by, decidedAt: now, note: c.approval.decide.note ?? null }).where(eq(runApprovals.id, c.approval.decide.id))]),
      this.db.update(runs).set(patch).where(eq(runs.id, row.id)),
    ];
    try {
      await this.db.batch(stmts as unknown as Parameters<typeof this.db.batch>[0]);
    } catch (e) {
      if (/constraint failed: run_events\./.test(messages(e))) throw new RunConflict();
      throw e;
    }
    return { ...row, ...patch };
  }
}
