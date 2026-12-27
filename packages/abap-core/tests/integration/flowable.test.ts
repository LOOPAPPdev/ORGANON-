import { readdirSync, readFileSync } from "node:fs";
import { Hono } from "hono";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { getPlatformProxy } from "wrangler";
import type { AppUser } from "@organon/types";
import type { DesignCommand } from "../../src/domain/process";
import { createApi } from "../../src/server/api/app";
import { ClientService } from "../../src/server/clients";
import { engineConfig, tenantOf, type EngineFetch } from "../../src/server/flowable";
import { ModelService } from "../../src/server/models";
import { ProcessService } from "../../src/server/processes";
import { ProjectService } from "../../src/server/projects";
import { DESIGN } from "../fixtures/design";
import { fakeEngine } from "../fixtures/engine";

/** With FLOWABLE_BASE_URL, _API_USERNAME and _API_PASSWORD set, the same tests run on a real Flowable. */
const real = engineConfig(process.env);
const ENV = real ? process.env : { FLOWABLE_BASE_URL: "https://motor.example", FLOWABLE_API_USERNAME: "u", FLOWABLE_API_PASSWORD: "p" };
const config = engineConfig(ENV)!;
const engine: EngineFetch = real ? (u, i) => fetch(u, i) : fakeEngine();
let calls: { method: string; path: string; body: string }[] = [];
/** Where the network fails: before the engine hears the request, or after it did the work. */
let fault: { when: (method: string, path: string) => boolean; side: "before" | "after" } | null = null;
const wire: EngineFetch = async (url, init) => {
  const [method, path] = [init.method!, url.split("/service")[1]!];
  const file = init.body instanceof FormData ? await (init.body.get("file") as Blob).text() : String(init.body ?? "");
  calls.push({ method, path, body: file });
  const hit = fault?.when(method, path);
  if (hit && fault!.side === "before") throw new Error("down");
  const r = await engine(url, init);
  if (hit) throw new Error("lost answer");
  return r;
};

let proxy: Awaited<ReturnType<typeof getPlatformProxy<{ DB: D1Database }>>>;
const run = Date.now().toString(36);
const A = `prj-01-${run}a`;
const B = `prj-02-${run}b`;
let time = 0;
const clock = () => new Date(Date.now() + time);
const svc = (o: { off?: boolean } = {}) => new ProcessService(proxy.env.DB, clock, o.off ? null : config, { fetch: wire });
const models = (p: string) => new ModelService(proxy.env.DB, clock, p);
const staff: AppUser = { email: "admin@abap.local", mode: "password", access: { kind: "staff" } };
const id = "DIAG-01";
const only = async (p = A) => (await svc().list(p, id)).instances[0]!;
const open = async () => (await only()).tasks.filter((t) => t.status === "open");
const begin = async (key: string) => (await svc().start(A, id, `Caso ${key}`, "ana", `chave-${key}`)).instance.id;
const answer = async (a: "sim" | "nao" | null) => {
  const c = await only();
  await svc().decide(A, c.id, c.tasks.find((t) => t.status === "open")!.id, { answer: a, note: "" }, "ana");
};

beforeAll(async () => {
  proxy = await getPlatformProxy<{ DB: D1Database }>({ persist: false, configPath: "wrangler.test.jsonc" });
  const db = proxy.env.DB;
  for (const file of readdirSync("../database/migrations").filter((f) => f.endsWith(".sql")).sort())
    await db.batch(readFileSync(`../database/migrations/${file}`, "utf8").split("--> statement-breakpoint").map((s) => s.trim()).filter(Boolean).map((s) => db.prepare(s)));
  const now = clock().toISOString();
  const clients = new ClientService(db, clock);
  await clients.create({ id: "alfa", name: "Alfa" }, "t");
  await clients.create({ id: "beta", name: "Beta" }, "t");
  for (const [p, code, c] of [[A, "PRJ-01", "alfa"], [B, "PRJ-02", "beta"]] as const) {
    await db.prepare("insert into projects (id, code, name, created_at, updated_at) values (?, ?, ?, ?, ?)").bind(p, code, p, now, now).run();
    await clients.linkProject(p, c, "t");
    await models(p).createFromTemplate("diagnostico-processos", "Empresa", "t");
  }
});
beforeEach(() => ((calls = []), (fault = null), (time = 0)));
afterAll(async () => proxy?.dispose());

describe(`processes in the Flowable (${real ? "real" : "simulated"})`, () => {
  it("publishes only a complete TO-BE, once per content, and sends no text to the engine", async () => {
    await expect(svc().publish(A, id, "ana")).rejects.toMatchObject({ code: "process_incomplete" });
    await expect(svc().start(A, id, "Caso", "ana", "chave-cedo")).rejects.toMatchObject({ code: "not_published" });
    const commands: DesignCommand[] = [...DESIGN, { op: "edit", list: "steps", id: "P1", rev: 1, item: { name: "Receber ${runtimeService.x()} <b>", actor: "Vendas", basis: "hipotese" } }];
    for (const c of commands) await models(A).design(id, c, "ana");
    const v = await svc().publish(A, id, "ana");
    expect(v).toMatchObject({ version: 1, status: "pending" });
    expect((await svc().publish(A, id, "bia")).id).toBe(v.id);
    expect(await svc().sync()).toEqual({ engine: "up", done: 1 });
    expect((await svc().latest(A, id))!.status).toBe("published");
    const sent = calls.map((c) => c.path + c.body).join("\n");
    expect(sent).toContain("P1");
    for (const text of ["Receber", "runtimeService", "Vendas", "Alfa"]) expect(sent).not.toContain(text);
  });

  it("runs a case to the end: the 'no' goes back, the removed step never appears", async () => {
    await begin("um");
    await svc().sync();
    const seen: string[] = [];
    for (const a of [null, null, "nao", null, "sim", null, null] as const) {
      const [t, ...rest] = await open();
      expect(rest).toEqual([]);
      seen.push(t!.step);
      await answer(a);
      await svc().sync();
    }
    expect(seen).toEqual(["P1", "P2", "P3", "P2", "P3", "P5", "M11"]);
    expect(await only()).toMatchObject({ status: "done", waiting: false, error: null });
    expect((await only()).tasks[0]).toMatchObject({ decidedBy: "ana", status: "done" });
  });

  it("refuses the wrong kind of answer and a second decision", async () => {
    const c = await begin("dois");
    await svc().sync();
    const [t] = await open();
    await expect(svc().decide(A, c, t!.id, { answer: "sim", note: "" }, "ana")).rejects.toMatchObject({ code: "invalid_answer" });
    const both = await Promise.allSettled([1, 2, 3].map(() => svc().decide(A, c, t!.id, { answer: null, note: "" }, "ana")));
    expect(both.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    await Promise.all([svc().sync(), svc().sync(), svc().sync()]);
    await svc().sync();
    expect((await open()).map((x) => x.step)).toEqual(["P2"]);
    await svc().cancel(A, c, "ana");
    await svc().sync();
  });

  it("keeps every request with the engine down, makes one call, and continues later", async () => {
    const c = await begin("tres");
    fault = { when: () => true, side: "before" };
    expect(await svc().sync()).toEqual({ engine: "down", done: 0 });
    expect(calls).toHaveLength(1);
    expect(await only()).toMatchObject({ status: "starting", waiting: true });
    fault = null;
    await svc().sync();
    expect((await open()).map((t) => t.step)).toEqual(["P1"]);
    // Down again after the person decided.
    await answer(null);
    fault = { when: (_m, p) => p.startsWith("/runtime"), side: "before" };
    await svc().sync();
    expect(await only()).toMatchObject({ status: "active", waiting: true, error: "O Flowable não respondeu." });
    fault = null;
    calls = [];
    expect((await svc().sync()).engine).toBe("idle"); // waits its time before a new try
    time = 10_000;
    await svc().sync();
    expect((await open()).map((t) => t.step)).toEqual(["P2"]);
    await svc().cancel(A, c, "ana");
    await svc().sync();
  });

  it("does not duplicate when the engine worked and the answer was lost", async () => {
    const c = await begin("quatro");
    fault = { when: (m, p) => m === "POST" && p === "/runtime/process-instances", side: "after" };
    await svc().sync();
    fault = null;
    time = 10_000;
    await svc().sync();
    const list = (await (await engine(`${config.url}/service/history/historic-process-instances?businessKey=${c}`, { method: "GET", headers: { authorization: `Basic ${btoa(`${config.username}:${config.password}`)}` } })).json()) as { data: unknown[] };
    expect(list.data).toHaveLength(1);
    await answer(null);
    fault = { when: (m, p) => m === "POST" && p.startsWith("/runtime/tasks/"), side: "after" };
    await svc().sync();
    fault = null;
    time = 30_000;
    await svc().sync();
    expect((await only()).tasks.map((t) => [t.step, t.status])).toEqual([["P1", "done"], ["P2", "open"]]);
    await svc().cancel(A, c, "ana");
    fault = { when: (m) => m === "DELETE", side: "after" };
    await svc().sync();
    fault = null;
    time = 60_000;
    await svc().sync();
    expect(await only()).toMatchObject({ status: "cancelled" });
    expect((await only()).tasks.at(-1)!.status).toBe("cancelled");
    await expect(svc().cancel(A, c, "ana")).rejects.toMatchObject({ code: "invalid_state" });
  });

  it("a new version does not change a case that already started", async () => {
    const c = await begin("cinco");
    await svc().sync();
    await models(A).design(id, { op: "remove", list: "changes", id: "M11" }, "ana");
    expect((await svc().publish(A, id, "ana")).version).toBe(2);
    await svc().sync();
    const next = await begin("seis");
    await svc().sync();
    const { instances } = await svc().list(A, id);
    expect(instances.slice(0, 2).map((i) => i.version)).toEqual([2, 1]);
    for (const x of [c, next]) await svc().cancel(A, x, "ana");
    await svc().sync();
  });

  it("the same key returns the same case, also at the same time", async () => {
    const r = await Promise.all([1, 2, 3].map(() => svc().start(A, id, "Um só", "ana", "chave-igual")));
    expect(new Set(r.map((x) => x.instance.id)).size).toBe(1);
    expect(r.filter((x) => x.created)).toHaveLength(1);
    await svc().cancel(A, r[0]!.instance.id, "ana");
    await svc().sync();
  });

  it("isolates projects here and in the engine", async () => {
    const c = await begin("sete");
    await svc().sync();
    const [t] = await open();
    await expect(svc().decide(B, c, t!.id, { answer: null, note: "" }, "ana")).rejects.toMatchObject({ code: "not_found" });
    await expect(svc().cancel(B, c, "ana")).rejects.toMatchObject({ code: "not_found" });
    expect((await svc().list(B, id)).instances).toEqual([]);
    expect(tenantOf("alfa", A)).not.toBe(tenantOf("beta", B));
    // A forged link to another project's case is refused by the tenant check.
    const { flowable } = await import("../../src/server/flowable");
    const foreign = flowable(config, tenantOf("beta", B), engine);
    await expect(foreign.complete(t!.id, "P1", null)).rejects.toThrow("outro projeto");
    expect((await open())[0]!.id).toBe(t!.id);
    await svc().cancel(A, c, "ana");
    await svc().sync();
  });

  it("a refused case stops with the reason and can be tried again", async () => {
    const c = await begin("oito");
    await proxy.env.DB.prepare("update process_instances set engine_id = 'nao-existe' where id = ?").bind(c).run();
    await svc().sync();
    expect(await only()).toMatchObject({ status: "failed", error: "O Flowable respondeu HTTP 404." });
    await proxy.env.DB.prepare("update process_instances set engine_id = null where id = ?").bind(c).run();
    await svc().retry(A, c, "ana");
    await svc().sync();
    expect((await open()).map((t) => t.step)).toEqual(["P1"]);
  });

  it("API: people only; without configuration nothing is accepted; deleting the project removes the records", async () => {
    const as = (user: AppUser | null | undefined, env: object = ENV) => {
      const app = new Hono<{ Bindings: { DB: D1Database }; Variables: { user: AppUser | null } }>();
      if (user !== undefined) app.use("*", async (c, next) => (c.set("user", user), next()));
      app.route("/", createApi(clock, { processes: { fetch: wire } }) as never);
      return (method: string, path: string, body?: unknown, key?: string) => app.request(`/api/v1/projects/${path}`, { method, headers: { "content-type": "application/json", ...(key ? { "idempotency-key": key } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) }, { ...env, DB: proxy.env.DB });
    };
    const at = `${A}/diagnostics/${id}/flowable`;
    for (const user of [undefined, null, { ...staff, access: { kind: "guest", projects: [A] } }, { ...staff, mode: "token", role: "write" }, { ...staff, mode: "machine" }] as (AppUser | null | undefined)[])
      for (const [path, body] of [["versions", undefined], ["cases", { title: "Caso" }], ["cases/x/tasks/y", {}], ["cases/x/cancel", undefined]] as const) expect((await as(user)("POST", `${at}/${path}`, body, "chave-api-1")).status).toBe(403);
    expect((await as(null)("GET", at)).status).toBe(403);
    const api = as(staff);
    expect((await api("POST", `${at}/cases`, { title: "Caso" })).status).toBe(400);
    expect((await api("POST", `${at}/cases`, { title: "Caso" }, "chave-api-1")).status).toBe(201);
    expect((await api("POST", `${at}/cases`, { title: "Caso" }, "chave-api-1")).status).toBe(200);
    expect(await (await as(staff, {})("GET", at)).json()).toMatchObject({ ok: true, configured: false });
    expect(await (await as(staff, {})("POST", `${at}/cases`, { title: "Caso" }, "chave-api-2")).json()).toMatchObject({ error: "engine_off" });
    expect(engineConfig({ ...ENV, FLOWABLE_BASE_URL: "http://motor.example" })).toBeNull();
    await expect(new ClientService(proxy.env.DB, clock).linkProject(A, "beta", "t")).rejects.toMatchObject({ code: "client_locked" });
    await svc().sync();
    for (const i of (await svc().list(A, id)).instances.filter((x) => x.status === "active")) await svc().cancel(A, i.id, "ana");
    await svc().sync();
    const { counts } = await new ProjectService(proxy.env.DB, clock).delete(A, A, "ana");
    expect(counts.process_instances).toBeGreaterThan(5);
    expect((await proxy.env.DB.prepare("select count(*) as n from process_tasks where project_id = ?").bind(A).first<{ n: number }>())!.n).toBe(0);
  });
});
