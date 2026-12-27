import { readdirSync, readFileSync } from "node:fs";
import { Hono } from "hono";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { getPlatformProxy } from "wrangler";
import type { AppUser } from "@organon/types";
import { createApi } from "../../src/server/api/app";
import { ClientService } from "../../src/server/clients";
import { DeliverableService } from "../../src/server/deliverables";
import { ModelService } from "../../src/server/models";
import { ProjectService } from "../../src/server/projects";
import { RunService } from "../../src/server/runs/service";
import type { DiagnosticSession } from "../../src/domain/models";
import { DESIGN } from "../fixtures/design";

let proxy: Awaited<ReturnType<typeof getPlatformProxy<{ DB: D1Database }>>>;
let A: string;
let B: string;
const clock = () => new Date();
const staff: AppUser = { email: "admin@abap.local", mode: "password", access: { kind: "staff" } };
const models = (p: string) => new ModelService(proxy.env.DB, clock, p);
const read = async (p: string, id = "DIAG-01") => (await models(p).get(id))!.data as DiagnosticSession;
const events = async (p: string) => (await proxy.env.DB.prepare("select action, detail from project_events where project_id = ? and action like 'model.%' order by id").bind(p).all<{ action: string; detail: string }>()).results;

beforeAll(async () => {
  proxy = await getPlatformProxy<{ DB: D1Database }>({ persist: false, configPath: "wrangler.test.jsonc" });
  const db = proxy.env.DB;
  for (const file of readdirSync("../database/migrations").filter((f) => f.endsWith(".sql")).sort())
    await db.batch(readFileSync(`../database/migrations/${file}`, "utf8").split("--> statement-breakpoint").map((s) => s.trim()).filter(Boolean).map((s) => db.prepare(s)));
  const add = async (id: string, code: string) => {
    const now = clock().toISOString();
    await db.prepare("insert into projects (id, code, name, created_at, updated_at) values (?, ?, ?, ?, ?)").bind(id, code, id, now, now).run();
    return id;
  };
  A = await add("prj-01-alfa", "PRJ-01");
  B = await add("prj-02-beta", "PRJ-02");
  const clients = new ClientService(db, clock);
  await clients.create({ id: "alfa", name: "Alfa" }, "t");
  await clients.linkProject(A, "alfa", "t");
});
afterAll(async () => proxy?.dispose());

function as(user: AppUser | null | undefined) {
  const app = new Hono<{ Bindings: { DB: D1Database }; Variables: { user: AppUser | null } }>();
  if (user !== undefined) app.use("*", async (c, next) => (c.set("user", user), next()));
  app.route("/", createApi(clock) as never);
  return (method: string, path: string, body?: unknown) => app.request(`/api/v1${path}`, { method, headers: { "content-type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}) }, { DB: proxy.env.DB });
}

describe("process design of a diagnostic", () => {
  it("starts from the answers, is audited, and becomes the diagram of the diagnostic", async () => {
    await models(A).createFromTemplate("diagnostico-processos", "Alfa", "ana");
    await expect(models(A).design("DIAG-01", { op: "bring" }, "ana")).rejects.toMatchObject({ code: "not_found" });
    await models(A).saveStage("DIAG-01", "E", { activities: "Receber - Vendas\nEntregar - Operação" }, "ana");
    const { model, lost } = await models(A).design("DIAG-01", { op: "bring" }, "ana");
    expect(lost).toBe(0);
    expect(model.data.design!.steps.map((s) => [s.id, s.name, s.actor])).toEqual([["P1", "Receber", "Vendas"], ["P2", "Entregar", "Operação"]]);
    expect((await events(A)).at(-1)).toEqual({ action: "model.design", detail: "DIAG-01 r1: 2 etapas trazidas das respostas" });
    // The old button would throw the edition away: it is refused.
    await expect(models(A).regenerateProcess("DIAG-01", "ana")).rejects.toMatchObject({ code: "in_design" });
  });

  it("answers and steps written at the same time by several people: nothing is lost", async () => {
    const before = await read(A);
    const logged = (await events(A)).length;
    const jobs = [
      ...Array.from({ length: 8 }, (_, i) => models(A).design("DIAG-01", { op: "add", list: "problems", item: { text: `Problema ${i}`, basis: "hipotese" } }, `p${i}`)),
      models(A).saveStage("DIAG-01", "C", { trigger: "Pedido chega", deliverable: "Pedido entregue" }, "bia"),
    ];
    const settled = await Promise.allSettled(jobs);
    const ok = settled.filter((r) => r.status === "fulfilled").length;
    for (const r of settled) if (r.status === "rejected") expect(r.reason).toMatchObject({ code: "busy" });
    const after = await read(A);
    const designs = settled.slice(0, 8).filter((r) => r.status === "fulfilled").length;
    expect(after.design!.problems).toHaveLength(designs);
    expect(after.design!.revision).toBe(before.design!.revision + designs);
    expect(new Set(after.design!.problems.map((x) => x.id)).size).toBe(designs);
    if (settled[8]!.status === "fulfilled") expect(after.questionnaire.answers.trigger?.value).toBe("Pedido chega");
    expect((await events(A)).length).toBe(logged + ok);
  });

  it("import keeps the version growing, so an old screen cannot overwrite it", async () => {
    const old = await read(A);
    await models(A).importModel({ ...old, model_id: "DIAG-01", design: { ...old.design!, revision: 0 } }, "t", "ana", true);
    const now = await read(A);
    expect(now.design!.revision).toBe(old.design!.revision + 1);
    const p1 = old.design!.steps[0]!;
    await expect(models(A).design("DIAG-01", { op: "edit", list: "steps", id: "P1", rev: p1.rev, item: p1 }, "bia")).rejects.toMatchObject({ code: "stale" });
    await expect(models(A).importModel({ ...old, design: { ...old.design!, steps: [{ ...p1, next: "P99" }] } }, "t", "ana")).rejects.toMatchObject({ code: "invalid_model" });
  });

  it("API: only staff with access; reads, commands and the BPMN file", async () => {
    const guest: AppUser = { email: "g@example.test", mode: "password", access: { kind: "guest", projects: [A] } };
    const base = `/projects/${A}/diagnostics/DIAG-01`;
    for (const u of [undefined, null, guest]) {
      expect((await as(u)("GET", base)).status).toBe(403);
      expect((await as(u)("GET", `${base}/bpmn`)).status).toBe(403);
      expect((await as(u)("POST", `${base}/commands`, { op: "bring" })).status).toBe(403);
    }
    const req = as(staff);
    expect((await req("GET", `/projects/${B}/diagnostics/DIAG-01`)).status).toBe(404);
    expect((await req("GET", `/projects/${A}/diagnostics/SYS-01`)).status).toBe(404);
    expect((await req("POST", `${base}/commands`, { op: "bring" })).status).toBe(409);
    expect((await req("POST", `${base}/commands`, { op: "apagar" })).status).toBe(400);
    expect(await (await req("GET", base)).json()).toMatchObject({ ok: true, before: { steps: 2, peopleMinutes: null } });
    expect((await req("GET", `${base}/bpmn`)).status).toBe(409);
    const file = await req("GET", `${base}/bpmn?side=as-is`);
    expect(file.headers.get("content-disposition")).toContain("diag-01-as-is.bpmn");
    expect(await file.text()).toContain("<userTask id=\"P1\"");
    expect((await req("GET", `${base}/bpmn?side=x`)).status).toBe(400);
  });

  it("E3 and E4 are published only after a person approves, one line per process", async () => {
    await models(A).createFromTemplate("diagnostico-processos", "Alfa", "ana");
    for (const c of DESIGN) await models(A).design("DIAG-02", c, "ana");
    const { revision } = (await read(A, "DIAG-02")).design!;
    const runs = new RunService(proxy.env.DB, clock);
    const list = () => new DeliverableService(proxy.env.DB, clock, A).list();
    for (const [workflowId, text] of [["as-is-package", "Etapas: 5. Sistemas: 1. Problemas: 2."], ["to-be-package", "Etapas: 5 hoje, 5 depois. Mudanças: 3."]] as const) {
      const already = (await list()).length;
      const { run } = await runs.start({ projectId: A, workflowId, input: { modelId: "DIAG-02" } }, "ana", crypto.randomUUID());
      await runs.drive(run.id);
      const d = await runs.detail(run.id);
      expect(d.run.status).toBe("WAITING_APPROVAL");
      expect(d.approvals[0]!.summary).toContain(text);
      expect(await list()).toHaveLength(already);
      await runs.decide(run.id, d.approvals[0]!.id, "approved", "ana");
      await runs.drive(run.id);
      expect((await runs.get(run.id)).status).toBe("COMPLETED");
    }
    expect((await list()).map((d) => [d.id, d.type, d.version, d.reviewedBy]).sort()).toEqual([["as-is-diag-02", "E3", 1, "ana"], ["to-be-diag-02", "E4", 1, "ana"]]);
    const row = await proxy.env.DB.prepare("select sources_json from deliverable_versions where project_id = ? and deliverable_id = 'to-be-diag-02'").bind(A).first<{ sources_json: string }>();
    expect(row!.sources_json).toContain(`DIAG-02@${revision}`);
  });

  it("an incomplete process, or one of another project, fails with a clear code", async () => {
    await new ClientService(proxy.env.DB, clock).linkProject(B, "alfa", "t");
    const runs = new RunService(proxy.env.DB, clock);
    const attempt = async (projectId: string, workflowId: string, modelId: string) => {
      const { run } = await runs.start({ projectId, workflowId, input: { modelId } }, "ana", crypto.randomUUID());
      await runs.drive(run.id);
      return runs.get(run.id);
    };
    expect(await attempt(A, "to-be-package", "DIAG-01")).toMatchObject({ status: "FAILED", errorCode: "process_incomplete" });
    expect(await attempt(B, "as-is-package", "DIAG-02")).toMatchObject({ status: "FAILED", errorCode: "process_incomplete" });
    await expect(runs.start({ projectId: A, workflowId: "as-is-package", input: {} }, "ana", crypto.randomUUID())).rejects.toBeTruthy();
  });
});
