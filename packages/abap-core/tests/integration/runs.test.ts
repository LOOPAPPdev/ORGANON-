import { readdirSync, readFileSync } from "node:fs";
import { Hono } from "hono";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { getPlatformProxy } from "wrangler";
import { z } from "zod";
import type { AppUser } from "@organon/types";
import type { RunEvent } from "@organon/workflows/run";
import { fixtureSchema } from "../../src/domain/governance";
import { createApi } from "../../src/server/api/app";
import { ClientService } from "../../src/server/clients";
import { DeliverableService } from "../../src/server/deliverables";
import { ProjectService } from "../../src/server/projects";
import { defineRegistry, REGISTRY, type Registry, type SkillDef } from "../../src/server/runs/registry";
import { RunService, type RunOptions } from "../../src/server/runs/service";
import { buildSeedSql } from "../../src/server/seed";

let proxy: Awaited<ReturnType<typeof getPlatformProxy<{ DB: D1Database }>>>;
const clock = () => new Date();
const A = "prj-01-alfa";
const B = "prj-02-beta";
const staff: AppUser = { email: "admin@abap.local", mode: "password", access: { kind: "staff" } };
const guest: AppUser = { email: "g@example.test", mode: "password", access: { kind: "guest", projects: [A] } };
const tokenWrite: AppUser = { email: "token:x", mode: "token", role: "write" };

beforeAll(async () => {
  proxy = await getPlatformProxy<{ DB: D1Database }>({ persist: false, configPath: "wrangler.test.jsonc" });
  const db = proxy.env.DB;
  for (const file of readdirSync("../database/migrations").filter((f) => f.endsWith(".sql")).sort()) {
    const stmts = readFileSync(`../database/migrations/${file}`, "utf8").split("--> statement-breakpoint");
    await db.batch(stmts.map((s) => s.trim()).filter(Boolean).map((s) => db.prepare(s)));
  }
  const fixture = fixtureSchema.parse(JSON.parse(readFileSync("data/seed/activities.v1.json", "utf8")));
  for (const [id, code] of [["default", null], [A, "PRJ-01"], [B, "PRJ-02"], ["prj-03-solto", "PRJ-03"]] as const)
    await db.batch(buildSeedSql(fixture, clock().toISOString(), id, id, code).map((s) => db.prepare(s)));
  const clients = new ClientService(db, clock);
  for (const [c, p] of [["alfa", A], ["beta", B]] as const) {
    await clients.create({ id: c, name: `Cliente ${c}` }, "t");
    await clients.linkProject(p, c, "t");
  }
});
afterAll(async () => proxy?.dispose());

const svc = (o?: RunOptions) => new RunService(proxy.env.DB, clock, o);
const WF = "roadmap-from-governance";
const start = (s: RunService, projectId = A, key: string = crypto.randomUUID(), workflowId = WF) => s.start({ projectId, workflowId, input: {} }, "ana", key);

/** One-step registry around a skill body. */
const only = (run: SkillDef["run"], tools: SkillDef["tools"] = []): Registry =>
  defineRegistry({
    agents: [{ id: "a", name: "A", kind: "rules", skills: ["s"], tools }],
    skills: [{ id: "s", version: 1, title: "S", tools, input: z.object({}), output: z.object({ ok: z.literal(true) }), run }],
    workflows: [{ id: "w", version: 1, title: "W", description: "", input: z.object({}), steps: [{ id: "um", title: "Um", kind: "skill", agent: "a", skill: "s", input: () => ({}) }] }],
  });

/** API with a signed-in user; `settle` waits for the work the Worker would keep with waitUntil. */
function as(user: AppUser | null | undefined, deps: Parameters<typeof createApi>[1] = {}) {
  const jobs: Promise<unknown>[] = [];
  const app = new Hono<{ Bindings: { DB: D1Database }; Variables: { user: AppUser | null } }>();
  if (user !== undefined) app.use("*", async (c, next) => (c.set("user", user), next()));
  app.route("/", createApi(clock, deps) as never);
  const ctx = { waitUntil: (p: Promise<unknown>) => void jobs.push(p), passThroughOnException() {}, props: {} } as unknown as ExecutionContext;
  return {
    req: (method: string, path: string, body?: unknown, headers: Record<string, string> = {}) =>
      app.request(`/api/v1${path}`, { method, headers: { "content-type": "application/json", ...headers }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) }, { DB: proxy.env.DB }, ctx),
    settle: () => Promise.all(jobs),
  };
}

describe("Feature: a run is recorded, waits for a person and publishes a version", () => {
  it("reads real activities, stops for approval, then stores E5 v1 with sources", async () => {
    const s = svc();
    const { run } = await start(s);
    await s.drive(run.id);
    const d = await s.detail(run.id);
    expect(d.run).toMatchObject({ status: "WAITING_APPROVAL", clientId: "alfa", currentStep: "revisar" });
    expect((d.preview as { phases: { items: unknown[] }[] }).phases.flatMap((p) => p.items)).toHaveLength(14);
    expect(await new DeliverableService(proxy.env.DB, clock, A).list()).toEqual([]);

    await s.decide(run.id, d.approvals[0]!.id, "approved", "bia");
    await s.drive(run.id);
    expect((await s.get(run.id)).status).toBe("COMPLETED");
    const saved = await new DeliverableService(proxy.env.DB, clock, A).get("roadmap");
    expect(saved).toMatchObject({ type: "E5", version: 1, status: "approved", createdBy: "ana", reviewedBy: "bia", runId: run.id });
    expect(saved!.sources).toHaveLength(14);

    const ev = await s.events(run.id);
    expect(ev.map((e) => e.sequence)).toEqual(ev.map((_, i) => i + 1));
    expect(ev.filter((e) => e.type === "tool.requested").map((e) => e.payload.tool)).toEqual(["governance.read", "deliverable.publish"]);
    expect(ev.at(-1)!.type).toBe("run.completed");
    expect(ev.every((e) => e.tenantId === "alfa" && e.projectId === A)).toBe(true);
  });

  it("a rejection cancels the run and publishes nothing", async () => {
    const s = svc();
    const { run } = await start(s, B);
    await s.drive(run.id);
    const id = (await s.detail(run.id)).approvals[0]!.id;
    await s.decide(run.id, id, "rejected", "bia", "falta prazo");
    await s.drive(run.id);
    expect((await s.get(run.id)).status).toBe("CANCELLED");
    expect(await new DeliverableService(proxy.env.DB, clock, B).list()).toEqual([]);
    await expect(s.decide(run.id, id, "approved", "bia")).rejects.toMatchObject({ code: "already_decided" });
    expect((await s.decide(run.id, id, "rejected", "bia")).status).toBe("CANCELLED");
  });

  it("the publish tool is refused without a stored approval, even when a workflow forgets the step", async () => {
    const forgot = only(async (_i, { tools }) => (await tools["deliverable.publish"]({ id: "x", type: "E5", title: "xx", content: {}, sources: [{ kind: "person", ref: "x" }] }), { ok: true }), ["deliverable.publish"]);
    const s = svc({ registry: forgot });
    const { run } = await start(s, B, undefined, "w");
    await s.drive(run.id);
    expect(await s.get(run.id)).toMatchObject({ status: "FAILED", errorCode: "approval_missing" });
    expect(await new DeliverableService(proxy.env.DB, clock, B).get("x")).toBeNull();
  });
});

describe("Feature: repetition, concurrency and recovery", () => {
  it("the same key returns the same run, also in parallel; other content is refused", async () => {
    const s = svc();
    const all = await Promise.all(Array.from({ length: 6 }, () => start(s, A, "chave-repetida")));
    expect(new Set(all.map((r) => r.run.id)).size).toBe(1);
    expect(all.filter((r) => r.created)).toHaveLength(1);
    await expect(s.start({ projectId: A, workflowId: WF, input: { title: "Outro" } }, "ana", "chave-repetida")).rejects.toMatchObject({ code: "idempotency_conflict" });
    expect((await start(s, B, "chave-repetida")).created).toBe(true);
  });

  it("ten executors at once: each step runs once and sequence has no gap or repetition", async () => {
    let calls = 0;
    const s = svc({ registry: only(async (_i, { say }) => { calls++; await Promise.all(Array.from({ length: 20 }, (_, i) => say(`m${i}`))); return { ok: true }; }) });
    const { run } = await start(s, A, undefined, "w");
    await Promise.all(Array.from({ length: 10 }, () => s.drive(run.id)));
    expect(calls).toBe(1);
    const ev = await s.events(run.id);
    expect(ev.map((e) => e.sequence)).toEqual(Array.from({ length: 24 }, (_, i) => i + 1));
    expect((await s.get(run.id)).status).toBe("COMPLETED");
  });

  it("opposite decisions at the same time: exactly one wins", async () => {
    const s = svc();
    const { run } = await start(s, B);
    await s.drive(run.id);
    const id = (await s.detail(run.id)).approvals[0]!.id;
    const r = await Promise.allSettled([s.decide(run.id, id, "approved", "x"), s.decide(run.id, id, "rejected", "y")]);
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
    expect((await s.events(run.id)).filter((e) => e.type === "approval.resolved")).toHaveLength(1);
    await s.cancel(run.id, "x").catch(() => undefined);
  });

  it("cancel during a step stops the executor: nothing is written after run.cancelled", async () => {
    let go!: () => void;
    const gate = new Promise<void>((r) => (go = r));
    let began!: () => void;
    const started = new Promise<void>((r) => (began = r));
    const s = svc({ registry: only(async () => { began(); await gate; return { ok: true }; }) });
    const { run } = await start(s, A, undefined, "w");
    const driving = s.drive(run.id);
    await started;
    await s.cancel(run.id, "ana");
    go();
    await driving;
    expect((await s.events(run.id)).at(-1)!.type).toBe("run.cancelled");
    expect((await s.get(run.id)).status).toBe("CANCELLED");
  });

  it("an executor that died: refused while the lease is valid, then resumes from the checkpoint without repeating the finished step", async () => {
    const done: string[] = [];
    let die = true;
    const step = (id: string) => ({ id, title: id, kind: "skill" as const, agent: "a", skill: id, input: () => ({}) });
    const skill = (id: string, run: SkillDef["run"]): SkillDef => ({ id, version: 1, title: id, tools: [], input: z.object({}), output: z.object({}), run });
    const registry = defineRegistry({
      agents: [{ id: "a", name: "A", kind: "rules", skills: ["um", "dois"], tools: [] }],
      skills: [skill("um", async () => (done.push("um"), {})), skill("dois", async () => { if (die) await new Promise(() => undefined); done.push("dois"); return {}; })],
      workflows: [{ id: "w", version: 1, title: "W", description: "", input: z.object({}), steps: [step("um"), step("dois")] }],
    });
    let now = Date.now();
    const s = new RunService(proxy.env.DB, () => new Date(now), { registry, leaseMs: 1_000, stepTimeoutMs: 60_000 });
    const { run } = await start(s, A, undefined, "w");
    void s.drive(run.id); // never returns: the Worker was killed in the middle of step two
    await expect.poll(async () => (await s.get(run.id)).currentStep).toBe("dois");
    await expect(s.resume(run.id, "ana")).rejects.toMatchObject({ code: "busy" });
    now += 2_000;
    die = false;
    expect((await s.get(run.id)).resumable).toBe(true);
    await s.resume(run.id, "ana");
    await s.drive(run.id);
    expect(done).toEqual(["um", "dois"]);
    expect((await s.get(run.id)).status).toBe("COMPLETED");
  });

  it("an executor that lost the lease cannot write", async () => {
    let now = Date.now();
    let release!: () => void;
    let n = 0;
    const registry = only(async () => { if (n++ === 0) await new Promise<void>((r) => (release = r)); return { ok: true }; });
    const s = new RunService(proxy.env.DB, () => new Date(now), { registry, leaseMs: 1_000, stepTimeoutMs: 60_000 });
    const { run } = await start(s, A, undefined, "w");
    const old = s.drive(run.id);
    await expect.poll(() => n).toBe(1);
    now += 2_000;
    await s.drive(run.id);
    const before = await s.events(run.id);
    release();
    await old;
    expect(await s.events(run.id)).toEqual(before);
    expect(before.filter((e) => e.type === "step.completed")).toHaveLength(1);
  });

  it("a lease taken by another executor blocks the write even before the new one records anything", async () => {
    let release!: () => void;
    let began = false;
    const s = svc({ registry: only(async () => { began = true; await new Promise<void>((r) => (release = r)); return { ok: true }; }) });
    const { run } = await start(s, A, undefined, "w");
    const old = s.drive(run.id);
    await expect.poll(() => began).toBe(true);
    const before = await s.events(run.id);
    await proxy.env.DB.prepare("UPDATE runs SET lease_token = 'outro' WHERE id = ?").bind(run.id).run();
    release();
    await old;
    expect(await s.events(run.id)).toEqual(before);
    expect(await proxy.env.DB.prepare("SELECT lease_token AS t FROM runs WHERE id = ?").bind(run.id).first("t")).toBe("outro");
  });

  it("a failure, a wrong output and a slow step are recorded without the internal message; a failure can be resumed", async () => {
    let broken = true;
    const s = svc({ registry: only(async () => { if (broken) throw new Error("senha=123 no host interno"); return { ok: true }; }) });
    const { run } = await start(s, A, undefined, "w");
    await s.drive(run.id);
    expect(await s.get(run.id)).toMatchObject({ status: "FAILED", errorCode: "step_failed", resumable: true });
    expect(JSON.stringify(await s.events(run.id))).not.toContain("senha");
    broken = false;
    await s.resume(run.id, "ana");
    await s.drive(run.id);
    expect(await s.get(run.id)).toMatchObject({ status: "COMPLETED", errorCode: null });
    await expect(s.resume(run.id, "ana")).rejects.toMatchObject({ code: "invalid_state" });

    const wrong = svc({ registry: only(async () => ({ ok: "talvez" })) });
    const w = await start(wrong, A, undefined, "w");
    await wrong.drive(w.run.id);
    expect((await wrong.get(w.run.id)).errorCode).toBe("skill_output_invalid");

    const slow = svc({ stepTimeoutMs: 30, registry: only(() => new Promise(() => undefined)) });
    const l = await start(slow, A, undefined, "w");
    await slow.drive(l.run.id);
    expect((await slow.get(l.run.id)).errorCode).toBe("step_timeout");
  });

  it("a repeated write of a deliverable returns the same version", async () => {
    const d = new DeliverableService(proxy.env.DB, clock, B);
    const input = { id: "mapa", type: "E1", title: "Mapa", content: {}, sources: [{ kind: "person" as const, ref: "ana" }] };
    const o = { actor: "ana", status: "draft" as const };
    expect(await Promise.all([d.addVersion(input, { ...o, sourceKey: "k1" }), d.addVersion(input, { ...o, sourceKey: "k1" })])).toEqual([{ id: "mapa", version: 1 }, { id: "mapa", version: 1 }]);
    expect((await Promise.all(["k2", "k3", "k4"].map((k) => d.addVersion(input, { ...o, sourceKey: k })))).map((v) => v.version).sort()).toEqual([2, 3, 4]);
    expect((await d.list()).map((x) => x.version)).toEqual([4]);
    await expect(d.addVersion({ ...input, type: "E2" }, { ...o, sourceKey: "k5" })).rejects.toMatchObject({ code: "type_mismatch" });
  });
});

describe("Feature: registry", () => {
  it("refuses at boot a skill that needs a tool the agent was not granted", () => {
    expect(() => defineRegistry({ ...REGISTRY, agents: REGISTRY.agents.map((a) => ({ ...a, tools: ["governance.read" as const] })) })).toThrow(/sem permissão para deliverable.publish/);
  });
});

describe("Feature: API", () => {
  it("only people with permission reach it; without the gate it is closed", async () => {
    const { run } = await start(svc());
    for (const user of [undefined, null, guest]) {
      const { req } = as(user);
      for (const [m, p, b] of [["GET", `/runs/${run.id}`], ["GET", `/runs/${run.id}/events`], ["GET", `/projects/${A}/runs`], ["GET", `/projects/${A}/deliverables`], ["GET", "/clients"], ["GET", "/clients/alfa/members"], ["GET", "/agents"], ["POST", "/runs", { projectId: A, workflowId: WF }], ["POST", `/runs/${run.id}/cancel`, {}], ["PUT", `/projects/${A}/client`, { clientId: "beta" }]] as const)
        expect((await req(m, p, b)).status, `${m} ${p}`).toBe(403);
    }
    // Same answer for a run that exists or not: a caller without permission learns nothing.
    expect((await as(guest).req("GET", "/runs/nao-existe")).status).toBe(403);
    expect((await as(staff).req("GET", "/runs/nao-existe")).status).toBe(404);
  });

  it("a token never approves and never sees members", async () => {
    const s = svc();
    const { run } = await start(s);
    await s.drive(run.id);
    const id = (await s.detail(run.id)).approvals[0]!.id;
    const t = as(tokenWrite);
    expect((await t.req("POST", `/runs/${run.id}/approvals/${id}`, { decision: "approved" })).status).toBe(403);
    expect((await t.req("GET", "/clients/alfa/members")).status).toBe(403);
    expect((await s.get(run.id)).status).toBe("WAITING_APPROVAL");
    // An approval of another run is not found.
    const other = await start(s, B);
    expect((await as(staff).req("POST", `/runs/${other.run.id}/approvals/${id}`, { decision: "approved" })).status).toBe(404);
  });

  it("start, approve and read through HTTP; the work continues after the response", async () => {
    const a = as(staff);
    expect((await a.req("POST", "/runs", { projectId: B, workflowId: WF })).status).toBe(400); // no key
    const h = { "idempotency-key": crypto.randomUUID() };
    const r = await a.req("POST", "/runs", { projectId: B, workflowId: WF }, h);
    expect(r.status).toBe(201);
    const { run } = (await r.json()) as { run: { id: string } };
    expect(JSON.stringify(run)).not.toMatch(/lease|requestHash/);
    await a.settle();
    expect((await a.req("POST", "/runs", { projectId: B, workflowId: WF }, h)).status).toBe(200);
    const d = (await (await a.req("GET", `/runs/${run.id}`)).json()) as { approvals: { id: string }[] };
    expect((await a.req("POST", `/runs/${run.id}/approvals/${d.approvals[0]!.id}`, { decision: "approved" })).status).toBe(200);
    await a.settle();
    expect(await (await a.req("GET", `/runs/${run.id}`)).json()).toMatchObject({ run: { status: "COMPLETED" } });
    expect(await (await a.req("GET", `/projects/${B}/deliverables/roadmap`)).json()).toMatchObject({ deliverable: { status: "approved", projectId: B } });
    expect((await a.req("GET", `/projects/${B}/deliverables/roadmap?version=9`)).status).toBe(404);
  });

  it("normalizes refusals: no client, unknown workflow, extra input, type outside the catalog, no source", async () => {
    const { req } = as(staff);
    const post = (b: unknown) => req("POST", "/runs", b, { "idempotency-key": crypto.randomUUID() });
    expect(await (await post({ projectId: "prj-03-solto", workflowId: WF })).json()).toMatchObject({ error: "client_required" });
    expect(await (await post({ projectId: A, workflowId: "nada" })).json()).toMatchObject({ error: "unknown_workflow" });
    expect(await (await post({ projectId: A, workflowId: WF, input: { tenantId: "beta" } })).json()).toMatchObject({ error: "invalid_input" });
    const d = { id: "x-1", type: "E99", title: "Xis", content: {}, sources: [] };
    const body = (await (await req("POST", `/projects/${A}/deliverables`, d, { "idempotency-key": "abcdefgh" })).json()) as { issues: { path: string }[] };
    expect(body.issues.map((i) => i.path).sort()).toEqual(["sources", "type"]);
  });

  it("catalog: agents, skills with contracts, 16 deliverable types", async () => {
    const { req } = as(staff);
    expect(((await (await req("GET", "/agents")).json()) as { agents: { kind: string }[] }).agents.every((a) => a.kind === "rules")).toBe(true);
    const { skills } = (await (await req("GET", "/skills")).json()) as { skills: { input: object; output: object }[] };
    expect(skills.every((s) => "type" in s.input && "type" in s.output)).toBe(true);
    expect(((await (await req("GET", "/deliverable-types")).json()) as { types: unknown[] }).types).toHaveLength(16);
  });
});

describe("Feature: streaming with replay", () => {
  /** Reads SSE until `stop`, then drops the connection. */
  async function read(res: Response, stop: (e: RunEvent[], ended: boolean) => boolean) {
    const reader = res.body!.pipeThrough(new TextDecoderStream() as never).getReader() as ReadableStreamDefaultReader<string>;
    const events: RunEvent[] = [];
    let ended = false;
    let buf = "";
    while (!stop(events, ended)) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += value;
      for (let i = buf.indexOf("\n\n"); i >= 0; i = buf.indexOf("\n\n")) {
        const block = buf.slice(0, i);
        buf = buf.slice(i + 2);
        if (block.includes("event: end")) ended = true;
        if (!block.includes("event: run")) continue;
        const e = JSON.parse(block.match(/^data: (.*)$/m)![1]!) as RunEvent;
        expect(block).toContain(`id: ${e.sequence}\n`);
        events.push(e);
      }
    }
    await reader.cancel();
    return { events, ended };
  }
  const sse = (id: string, last?: number, deps: Parameters<typeof createApi>[1] = { stream: { pollMs: 10 } }) =>
    as(staff, deps).req("GET", `/runs/${id}/events`, undefined, { accept: "text/event-stream", ...(last === undefined ? {} : { "last-event-id": String(last) }) });

  it("the connection drops mid-run; the run goes on; Last-Event-ID brings only what is missing", async () => {
    const s = svc();
    const { run } = await start(s);
    const first = await sse(run.id);
    expect(first.headers.get("content-type")).toContain("text/event-stream");
    const reading = read(first, (e) => e.length >= 3);
    await s.drive(run.id);
    const seen = (await reading).events;
    await s.decide(run.id, (await s.detail(run.id)).approvals[0]!.id, "approved", "bia");
    await s.drive(run.id);
    const rest = await read(await sse(run.id, seen.at(-1)!.sequence), (_e, ended) => ended);
    expect(rest.ended).toBe(true);
    expect([...seen, ...rest.events]).toEqual(await s.events(run.id));
  });

  it("follows live events and closes a long stream so the browser reconnects", async () => {
    const s = svc();
    const { run } = await start(s);
    const live = read(await sse(run.id), (e) => e.at(-1)?.type === "approval.required");
    await s.drive(run.id);
    expect((await live).events.at(-1)!.type).toBe("approval.required");
    const short = await read(await sse(run.id, 0, { stream: { pollMs: 10, maxMs: 50 } }), () => false);
    expect(short).toMatchObject({ ended: false });
    expect((await as(staff).req("GET", `/runs/${run.id}/events?after=abc`)).status).toBe(400);
    expect(((await (await as(staff).req("GET", `/runs/${run.id}/events?after=2`)).json()) as { events: RunEvent[] }).events[0]!.sequence).toBe(3);
  });
});

describe("Feature: clients and members", () => {
  it("links once; locked after a run; members are recorded and revoked, never deleted", async () => {
    const { req } = as(staff);
    expect((await req("POST", "/clients", { id: "alfa", name: "Outro" })).status).toBe(409);
    expect(await (await req("PUT", `/projects/${A}/client`, { clientId: "beta" })).json()).toMatchObject({ error: "client_locked" });
    expect((await req("PUT", `/projects/${A}/client`, { clientId: "alfa" })).status).toBe(200);
    expect((await req("PUT", "/projects/prj-03-solto/client", { clientId: "nao-existe" })).status).toBe(404);
    expect((await req("PUT", "/projects/prj-03-solto/client", { clientId: "beta" })).status).toBe(200);
    expect((await req("PUT", "/projects/prj-03-solto/client", { clientId: "alfa" })).status).toBe(200); // still unused
    expect(((await (await req("GET", "/clients/beta/projects")).json()) as { projects: { id: string }[] }).projects.map((p) => p.id)).toEqual([B]);

    expect((await req("POST", "/clients/alfa/members", { email: " Ana@Example.test ", role: "owner" })).status).toBe(201);
    expect((await req("DELETE", "/clients/alfa/members/ana%40example.test")).status).toBe(200);
    expect(await (await req("GET", "/clients/alfa/members")).json()).toMatchObject({ members: [{ email: "ana@example.test", status: "revoked" }] });
    expect(await (await req("GET", "/clients/beta/members")).json()).toMatchObject({ members: [] });
  });

  it("deleting a project removes its runs and deliverables and leaves the other client untouched", async () => {
    const before = await svc().list(B);
    await new ProjectService(proxy.env.DB, clock).delete(A, A, "ana");
    for (const t of ["runs", "run_events", "run_checkpoints", "run_approvals", "deliverables", "deliverable_versions", "client_projects"])
      expect((await proxy.env.DB.prepare(`SELECT count(*) AS n FROM ${t} WHERE project_id = ?`).bind(A).first<{ n: number }>())!.n, t).toBe(0);
    expect(await svc().list(B)).toEqual(before);
    expect(before.length).toBeGreaterThan(0);
  });
});
