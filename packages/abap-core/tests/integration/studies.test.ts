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
import { StudyService } from "../../src/server/studies";
import { SAMPLE } from "../fixtures/study";

let proxy: Awaited<ReturnType<typeof getPlatformProxy<{ DB: D1Database }>>>;
let A: string;
let B: string;
const clock = () => new Date();
const staff: AppUser = { email: "admin@abap.local", mode: "password", access: { kind: "staff" } };
const studies = (p: string) => new StudyService(proxy.env.DB, clock, p);
const fill = async (p: string) => {
  for (const c of SAMPLE) await studies(p).apply("Alfa", c, "ana");
};
const events = async (p: string) => (await proxy.env.DB.prepare("select action, detail from project_events where project_id = ? and action like 'study.%' order by id").bind(p).all<{ action: string; detail: string }>()).results;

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

describe("STS5 study", () => {
  it("is stored by command, audited, and belongs to one project", async () => {
    await fill(A);
    const { study } = (await studies(A).get())!;
    expect(study.revision).toBe(SAMPLE.length);
    const log = await events(A);
    expect(log).toHaveLength(SAMPLE.length);
    expect(log[0]).toEqual({ action: "study.created", detail: "SYS-01 r1: problem" });
    expect(log[2]!.detail).toBe("SYS-01 r3: actors + A1");
    expect(await studies(B).get()).toBeNull();
    expect((await new ModelService(proxy.env.DB, clock, A).list()).map((m) => [m.id, m.kind])).toEqual([["SYS-01", "system"]]);
  });

  it("twelve people writing at once: nothing is lost, no id repeats, one audit line each", async () => {
    const before = (await studies(A).get())!.study;
    const logged = (await events(A)).length;
    const settled = await Promise.allSettled(Array.from({ length: 12 }, (_, i) => studies(A).apply("Alfa", { op: "add", list: "statements", item: { text: `Afirmação ${i}`, basis: "hipotese" } }, `p${i}`)));
    const ok = settled.filter((r) => r.status === "fulfilled").length;
    const after = (await studies(A).get())!.study;
    expect(ok).toBeGreaterThan(0);
    expect(after.statements).toHaveLength(before.statements.length + ok);
    expect(new Set(after.statements.map((s) => s.id)).size).toBe(after.statements.length);
    expect(after.revision).toBe(before.revision + ok);
    expect((await events(A)).length).toBe(logged + ok);
    for (const r of settled) if (r.status === "rejected") expect(r.reason).toMatchObject({ code: "busy" });
  });

  it("API: only staff with access; a blocked activity answers 409 and writes nothing", async () => {
    const guest: AppUser = { email: "g@example.test", mode: "password", access: { kind: "guest", projects: [A] } };
    for (const u of [undefined, null, guest]) {
      expect((await as(u)("GET", `/projects/${A}/study`)).status).toBe(403);
      expect((await as(u)("POST", `/projects/${A}/study/commands`, SAMPLE[0])).status).toBe(403);
    }
    const req = as(staff);
    expect((await req("GET", `/projects/${B}/study`)).status).toBe(404);
    const blocked = await req("POST", `/projects/${B}/study/commands`, { op: "add", list: "actors", item: { name: "Ana" } });
    expect(blocked.status).toBe(409);
    expect(await blocked.json()).toMatchObject({ error: "blocked", message: "Conclua antes: Fronteira." });
    expect(await studies(B).get()).toBeNull();
    expect((await req("POST", `/projects/${B}/study/commands`, { op: "set", section: "senha", value: 1, revision: 0 })).status).toBe(400);
    expect(await (await req("GET", `/projects/${A}/study`)).json()).toMatchObject({ ok: true, loops: [{ id: "B1" }, { id: "R1" }] });
  });

  it("import replaces the study only on request and raises the revision", async () => {
    const models = new ModelService(proxy.env.DB, clock, A);
    const { study } = (await studies(A).get())!;
    await expect(models.importModel({ ...study, revision: 0 }, "t", "ana")).rejects.toMatchObject({ code: "model_exists" });
    await models.importModel({ ...study, revision: 0 }, "t", "ana", true);
    const next = (await studies(A).get())!.study;
    expect(next.revision).toBe(study.revision + 1);
    await expect(studies(A).apply("Alfa", { op: "set", section: "problem", value: { statement: "x", affected: "y" }, revision: study.revision }, "bia")).rejects.toMatchObject({ code: "stale" });
  });

  it("E8 is published only after a person approves, tied to the exact revision", async () => {
    const runs = new RunService(proxy.env.DB, clock);
    const list = () => new DeliverableService(proxy.env.DB, clock, A).list();
    const { run } = await runs.start({ projectId: A, workflowId: "sts5-package", input: {} }, "ana", crypto.randomUUID());
    await runs.drive(run.id);
    const d = await runs.detail(run.id);
    expect(d.run.status).toBe("WAITING_APPROVAL");
    expect(d.approvals[0]!.summary).toContain("Atores: 2. Laços: 2. Intervenções: 1.");
    expect(await list()).toEqual([]);
    const { revision } = (await studies(A).get())!.study;
    // The study changes while the person decides: the approved version is the one that was shown.
    await studies(A).apply("Alfa", { op: "add", list: "actors", item: { name: "Chegou depois" } }, "bia");
    await runs.decide(run.id, d.approvals[0]!.id, "approved", "ana");
    await runs.drive(run.id);
    expect((await runs.get(run.id)).status).toBe("COMPLETED");
    const [e8] = await list();
    expect(e8).toMatchObject({ id: "sts5-package", type: "E8", version: 1, status: "approved", reviewedBy: "ana" });
    const row = await proxy.env.DB.prepare("select content_json, sources_json from deliverable_versions where project_id = ?").bind(A).first<{ content_json: string; sources_json: string }>();
    expect(JSON.parse(row!.content_json)).toMatchObject({ study: { revision } });
    expect(row!.content_json).not.toContain("Chegou depois");
    expect(row!.sources_json).toContain(`SYS-01@${revision}`);
  });

  it("an incomplete study fails with a clear code and deletes with its project", async () => {
    const clients = new ClientService(proxy.env.DB, clock);
    await clients.linkProject(B, "alfa", "t");
    const runs = new RunService(proxy.env.DB, clock);
    for (const setup of [null, SAMPLE[0]!]) {
      if (setup) await studies(B).apply("Beta", setup, "ana");
      const { run } = await runs.start({ projectId: B, workflowId: "sts5-package", input: {} }, "ana", crypto.randomUUID());
      await runs.drive(run.id);
      expect(await runs.get(run.id)).toMatchObject({ status: "FAILED", errorCode: "study_incomplete" });
    }
    await new ProjectService(proxy.env.DB, clock).delete(B, B, "ana");
    expect(await studies(B).get()).toBeNull();
    expect(await studies(A).get()).not.toBeNull();
  });
});
