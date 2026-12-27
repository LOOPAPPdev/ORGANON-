import type { Context, Hono } from "hono";
import type { BlankSchema } from "hono/types";
import { z } from "zod";
import type { AuthVariables } from "@organon/auth";
import { assertCan, type Action } from "@organon/permissions";
import { approvalDecisionSchema, idempotencyKeySchema, startRunSchema } from "@organon/workflows/run";
import { DELIVERABLE_CATALOG, newDeliverableSchema } from "../../domain/deliverables";
import { projectIdSchema } from "../../domain/projects";
import { modelIdSchema, perMonthOf, processName } from "../../domain/models";
import { DesignError, designCommandSchema, metricsOf, newDesign, SIDES, targetSteps } from "../../domain/process";
import { bpmnFile, DESIGN_STATUS, ModelError, ModelService, type Diagnostic } from "../models";
import { activitiesOf, findLoops, StudyError, studyCommandSchema, type Study } from "../../domain/sts5";
import { ClientError, clientMemberSchema, ClientService, newClientSchema } from "../clients";
import { engineConfig } from "../flowable";
import { PROCESS_STATUS, ProcessError, ProcessService, processTitleSchema, taskDecisionSchema, type ProcessOptions } from "../processes";
import { DeliverableError, DeliverableService } from "../deliverables";
import type { Clock } from "../governance-service";
import { ProjectService } from "../projects";
import { REGISTRY } from "../runs/registry";
import { RunError, RunService, type RunErrorCode, type RunOptions } from "../runs/service";
import { runEventStream, type StreamOptions } from "../runs/stream";
import { STATUS as STUDY_STATUS, StudyService } from "../studies";
import { actorOf } from "./actor";

type Env = { Bindings: { DB: D1Database }; Variables: Partial<AuthVariables> };
type C = Context<Env>;

const STATUS: Record<RunErrorCode | ClientError["code"] | DeliverableError["code"], 400 | 404 | 409> = {
  not_found: 404,
  unknown_workflow: 400,
  invalid_input: 400,
  client_required: 409,
  idempotency_conflict: 409,
  invalid_state: 409,
  already_decided: 409,
  busy: 409,
  client_exists: 409,
  client_locked: 409,
  type_mismatch: 409,
};

/** Answers with an error body from inside a helper. */
class Stop extends Error {
  constructor(
    readonly status: 400 | 404 | 409,
    readonly body: Record<string, unknown>,
  ) {
    super();
  }
}

/** Keeps the run going after the response. Outside a Worker (tests) the caller drives it. */
function background(c: C, work: Promise<void>) {
  const safe = work.catch((e: unknown) => console.error("run", e instanceof Error ? e.message : e));
  try {
    c.executionCtx.waitUntil(safe);
  } catch {
    /* no execution context */
  }
}

/**
 * Runs, deliverables, clients and the catalog of agents (ADR-0011). Every route checks role + project on the server;
 * these routes fail closed when mounted without the Worker gate.
 *  POST /runs (Idempotency-Key) · GET /runs/:runId · GET /runs/:runId/events (SSE, or JSON replay with ?after=)
 *  POST /runs/:runId/approvals/:approvalId · POST /runs/:runId/{cancel,resume}
 *  GET /projects/:id/runs · GET|POST /projects/:id/deliverables · GET /projects/:id/deliverables/:deliverableId
 *  GET|PUT /projects/:id/client · GET|POST /clients · GET /clients/:clientId/projects
 *  GET|POST /clients/:clientId/members · DELETE /clients/:clientId/members/:email
 *  GET /projects/:id/study · POST /projects/:id/study/commands (STS5, ADR-0012)
 *  GET /projects/:id/diagnostics/:modelId · POST …/commands · GET …/bpmn?side= (AS-IS/TO-BE, ADR-0013)
 *  GET /projects/:id/diagnostics/:modelId/flowable · POST …/versions · POST …/cases (Idempotency-Key)
 *  POST …/cases/:caseId/tasks/:taskId · POST …/cases/:caseId/{cancel,retry} (Flowable, ADR-0014)
 *  GET /agents · GET /skills · GET /workflows · GET /deliverable-types
 */
export function registerRunRoutes(api: Hono<Env, BlankSchema, "/api/v1">, clock: Clock, o: { runs?: RunOptions; stream?: StreamOptions; processes?: ProcessOptions } = {}) {
  const runsOf = (c: C) => new RunService(c.env.DB, clock, o.runs);
  const clientsOf = (c: C) => new ClientService(c.env.DB, clock);

  /** `undefined` user = mounted without the gate: treated as anonymous. */
  const allow = (c: C, action: Action, projectId?: string) => assertCan(c.get("user") ?? null, action, projectId === undefined ? {} : { projectId });
  const project = async (c: C, action: Action, raw = c.req.param("id")) => {
    const id = projectIdSchema.safeParse(raw);
    if (!id.success) throw new Stop(404, { error: "not_found" });
    allow(c, action, id.data);
    const p = await new ProjectService(c.env.DB, clock).get(id.data);
    if (!p) throw new Stop(404, { error: "not_found" });
    return p;
  };
  /** The project comes from the stored run, never from the request. */
  const run = async (c: C, action: Action) => {
    allow(c, action);
    const r = await runsOf(c).get(c.req.param("runId")!);
    allow(c, action, r.projectId);
    return r;
  };
  const body = async <S extends z.ZodType>(c: C, schema: S): Promise<z.output<S>> => {
    const b = schema.safeParse(await c.req.json().catch(() => null));
    if (!b.success) throw new Stop(400, { error: "invalid_body", issues: b.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) });
    return b.data;
  };
  const key = (c: C) => {
    const k = idempotencyKeySchema.safeParse(c.req.header("idempotency-key"));
    if (!k.success) throw new Stop(400, { error: "idempotency_key_required", message: "Envie o cabeçalho Idempotency-Key (8 a 120 caracteres)." });
    return k.data;
  };
  const h = (fn: (c: C) => Promise<Response>) => async (c: C) => {
    try {
      return await fn(c);
    } catch (e) {
      if (e instanceof Stop) return c.json({ ok: false, ...e.body }, e.status);
      if (e instanceof RunError || e instanceof ClientError || e instanceof DeliverableError) return c.json({ ok: false, error: e.code, message: e.message }, STATUS[e.code]);
      if (e instanceof DesignError) return c.json({ ok: false, error: e.code, message: e.message }, DESIGN_STATUS[e.code]);
      if (e instanceof ProcessError) return c.json({ ok: false, error: e.code, message: e.message }, PROCESS_STATUS[e.code]);
      if (e instanceof ModelError) return c.json({ ok: false, error: e.code, message: e.message }, e.code === "not_found" ? 404 : 409);
      if (e instanceof StudyError) return c.json({ ok: false, error: e.code, message: e.message }, STUDY_STATUS[e.code]);
      throw e;
    }
  };

  // STS5 study
  const studyView = (study: Study) => ({ ok: true, study, activities: activitiesOf(study), ...findLoops(study) });
  api.get("/projects/:id/study", h(async (c) => {
    const p = await project(c, "model.read");
    const found = await new StudyService(c.env.DB, clock, p.id).get();
    if (!found) throw new Stop(404, { error: "not_found" });
    return c.json(studyView(found.study));
  }));
  api.post("/projects/:id/study/commands", h(async (c) => {
    const p = await project(c, "model.write");
    const command = await body(c, studyCommandSchema);
    return c.json(studyView(await new StudyService(c.env.DB, clock, p.id).apply(p.name, command, actorOf(c))));
  }));

  // Process design of one diagnostic (AS-IS / TO-BE)
  const diagnostic = async (c: C, action: Action) => {
    const p = await project(c, action);
    const id = modelIdSchema.safeParse(c.req.param("modelId"));
    const svc = new ModelService(c.env.DB, clock, p.id);
    const m = id.success ? await svc.get(id.data) : null;
    if (m?.kind !== "diagnostic") throw new Stop(404, { error: "not_found" });
    return { svc, m };
  };
  const designView = (m: Diagnostic) => {
    const design = m.data.design ?? newDesign();
    const target = targetSteps(design);
    const perMonth = perMonthOf(m.data);
    return { ok: true, id: m.id, name: processName(m.data), design, target, before: metricsOf(design.steps, perMonth), after: metricsOf(target, perMonth) };
  };
  api.get("/projects/:id/diagnostics/:modelId", h(async (c) => c.json(designView((await diagnostic(c, "model.read")).m))));
  api.post("/projects/:id/diagnostics/:modelId/commands", h(async (c) => {
    const { svc, m } = await diagnostic(c, "model.write");
    const { model, lost } = await svc.design(m.id, await body(c, designCommandSchema), actorOf(c));
    return c.json({ ...designView(model), lost });
  }));
  api.get("/projects/:id/diagnostics/:modelId/bpmn", h(async (c) => {
    const side = z.enum(SIDES).safeParse(c.req.query("side") ?? "to-be");
    if (!side.success) throw new Stop(400, { error: "invalid_side" });
    const { m } = await diagnostic(c, "model.read");
    const file = bpmnFile(m, side.data);
    if (!file) throw new Stop(409, { error: "process_incomplete" });
    return new Response(file.xml, { headers: { "content-type": "application/xml; charset=utf-8", "content-disposition": `attachment; filename="${file.name}"`, "x-content-type-options": "nosniff", "cache-control": "no-store" } });
  }));

  // The TO-BE running in the Flowable
  const flow = async (c: C, action: Action) => {
    const p = await project(c, action);
    const { m } = await diagnostic(c, "model.read");
    const svc = new ProcessService(c.env.DB, clock, engineConfig(c.env), o.processes);
    /** Answers with what is recorded here; the engine follows in the background. */
    const answer = async (status: 200 | 201 = 200, extra: Record<string, unknown> = {}) => {
      if (action === "process.run") background(c, svc.sync({ projectId: p.id }).then(() => undefined));
      return c.json({ ok: true, configured: svc.configured, ...extra, ...(await svc.list(p.id, m.id)) }, status);
    };
    return { p, m, svc, answer };
  };
  const base = "/projects/:id/diagnostics/:modelId/flowable";
  api.get(base, h(async (c) => (await flow(c, "model.read")).answer()));
  api.post(`${base}/versions`, h(async (c) => {
    const { p, m, svc, answer } = await flow(c, "process.run");
    const { version } = await svc.publish(p.id, m.id, actorOf(c));
    return answer(200, { version });
  }));
  api.post(`${base}/cases`, h(async (c) => {
    const { p, m, svc, answer } = await flow(c, "process.run");
    const { title } = await body(c, z.object({ title: processTitleSchema }));
    const { instance, created } = await svc.start(p.id, m.id, title, actorOf(c), key(c));
    return answer(created ? 201 : 200, { id: instance.id });
  }));
  api.post(`${base}/cases/:caseId/tasks/:taskId`, h(async (c) => {
    const { p, svc, answer } = await flow(c, "process.run");
    await svc.decide(p.id, c.req.param("caseId")!, c.req.param("taskId")!, await body(c, taskDecisionSchema), actorOf(c));
    return answer();
  }));
  for (const op of ["cancel", "retry"] as const)
    api.post(`${base}/cases/:caseId/${op}`, h(async (c) => {
      const { p, svc, answer } = await flow(c, "process.run");
      await svc[op](p.id, c.req.param("caseId")!, actorOf(c));
      return answer();
    }));

  // Catalog
  api.get("/agents", h(async (c) => (allow(c, "run.read"), c.json({ ok: true, agents: REGISTRY.agents }))));
  api.get("/skills", h(async (c) => (allow(c, "run.read"), c.json({ ok: true, skills: REGISTRY.skills.map((s) => ({ id: s.id, version: s.version, title: s.title, tools: s.tools, input: z.toJSONSchema(s.input, { io: "input" }), output: z.toJSONSchema(s.output) })) }))));
  api.get("/workflows", h(async (c) => (allow(c, "run.read"), c.json({ ok: true, workflows: REGISTRY.workflows.map((w) => ({ id: w.id, version: w.version, title: w.title, description: w.description, steps: w.steps.map((s) => ({ id: s.id, title: s.title, kind: s.kind, ...(s.kind === "skill" ? { agent: s.agent, skill: s.skill } : {}) })) })) }))));
  api.get("/deliverable-types", h(async (c) => (allow(c, "deliverable.read"), c.json({ ok: true, ...DELIVERABLE_CATALOG }))));

  // Runs
  api.post("/runs", h(async (c) => {
    allow(c, "run.write");
    const b = await body(c, startRunSchema);
    const p = await project(c, "run.write", b.projectId);
    const svc = runsOf(c);
    const r = await svc.start({ ...b, projectId: p.id }, actorOf(c), key(c));
    if (r.created) background(c, svc.drive(r.run.id));
    return c.json({ ok: true, ...r }, r.created ? 201 : 200);
  }));
  api.get("/projects/:id/runs", h(async (c) => c.json({ ok: true, runs: await runsOf(c).list((await project(c, "run.read")).id) })));
  api.get("/runs/:runId", h(async (c) => {
    const r = await run(c, "run.read");
    return c.json({ ok: true, ...(await runsOf(c).detail(r.id)) });
  }));
  api.get("/runs/:runId/events", h(async (c) => {
    const r = await run(c, "run.read");
    const after = z.coerce.number().int().nonnegative().safeParse(c.req.header("last-event-id") ?? c.req.query("after") ?? 0);
    if (!after.success) throw new Stop(400, { error: "invalid_cursor" });
    if (!c.req.header("accept")?.includes("text/event-stream")) return c.json({ ok: true, status: r.status, events: await runsOf(c).events(r.id, after.data) });
    return runEventStream(runsOf(c), r.id, after.data, c.req.raw.signal, o.stream);
  }));
  api.post("/runs/:runId/approvals/:approvalId", h(async (c) => {
    const r = await run(c, "run.approve");
    const b = await body(c, approvalDecisionSchema);
    const svc = runsOf(c);
    const next = await svc.decide(r.id, c.req.param("approvalId")!, b.decision, actorOf(c), b.note);
    background(c, svc.drive(r.id));
    return c.json({ ok: true, run: next });
  }));
  api.post("/runs/:runId/cancel", h(async (c) => c.json({ ok: true, run: await runsOf(c).cancel((await run(c, "run.write")).id, actorOf(c)) })));
  api.post("/runs/:runId/resume", h(async (c) => {
    const r = await run(c, "run.write");
    const svc = runsOf(c);
    const next = await svc.resume(r.id, actorOf(c));
    background(c, svc.drive(r.id));
    return c.json({ ok: true, run: next }, 202);
  }));

  // Deliverables
  const deliverablesOf = async (c: C, action: Action) => new DeliverableService(c.env.DB, clock, (await project(c, action)).id);
  api.get("/projects/:id/deliverables", h(async (c) => c.json({ ok: true, deliverables: await (await deliverablesOf(c, "deliverable.read")).list() })));
  api.get("/projects/:id/deliverables/:deliverableId", h(async (c) => {
    const v = z.coerce.number().int().positive().optional().safeParse(c.req.query("version"));
    const d = v.success ? await (await deliverablesOf(c, "deliverable.read")).get(c.req.param("deliverableId")!, v.data) : null;
    return d ? c.json({ ok: true, deliverable: d }) : c.json({ ok: false, error: "not_found" }, 404);
  }));
  /** A direct write is always a draft: only a run approved by a person stores an approved version. */
  api.post("/projects/:id/deliverables", h(async (c) => {
    const svc = await deliverablesOf(c, "deliverable.write");
    const saved = await svc.addVersion(await body(c, newDeliverableSchema), { actor: actorOf(c), status: "draft", sourceKey: `api:${key(c)}` });
    return c.json({ ok: true, ...saved }, 201);
  }));

  // Clients
  api.get("/clients", h(async (c) => (allow(c, "client.read"), c.json({ ok: true, clients: await clientsOf(c).list() }))));
  api.post("/clients", h(async (c) => (allow(c, "client.manage"), c.json({ ok: true, client: await clientsOf(c).create(await body(c, newClientSchema), actorOf(c)) }, 201))));
  api.get("/clients/:clientId/projects", h(async (c) => {
    allow(c, "client.read");
    const client = await clientsOf(c).get(c.req.param("clientId")!);
    return c.json({ ok: true, projects: await clientsOf(c).projects(client.id) });
  }));
  api.get("/projects/:id/client", h(async (c) => c.json({ ok: true, client: await clientsOf(c).ofProject((await project(c, "client.read")).id) })));
  api.put("/projects/:id/client", h(async (c) => {
    const p = await project(c, "client.manage");
    const b = await body(c, z.object({ clientId: z.string().min(1).max(60) }));
    return c.json({ ok: true, client: await clientsOf(c).linkProject(p.id, b.clientId, actorOf(c)) });
  }));
  // Members carry e-mails: only people who manage clients see them.
  api.get("/clients/:clientId/members", h(async (c) => {
    allow(c, "client.manage");
    const client = await clientsOf(c).get(c.req.param("clientId")!);
    return c.json({ ok: true, members: await clientsOf(c).members(client.id) });
  }));
  api.post("/clients/:clientId/members", h(async (c) => (allow(c, "client.manage"), c.json({ ok: true, member: await clientsOf(c).setMember(c.req.param("clientId")!, await body(c, clientMemberSchema), actorOf(c)) }, 201))));
  api.delete("/clients/:clientId/members/:email", h(async (c) => (allow(c, "client.manage"), c.json({ ok: true, member: await clientsOf(c).revokeMember(c.req.param("clientId")!, decodeURIComponent(c.req.param("email")!).toLowerCase(), actorOf(c)) }))));
}
