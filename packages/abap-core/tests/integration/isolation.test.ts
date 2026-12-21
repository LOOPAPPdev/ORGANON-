import { readdirSync, readFileSync } from "node:fs";
import { Hono } from "hono";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { getPlatformProxy } from "wrangler";
import { guestMayAccess } from "@organon/permissions";
import { parseConfig, type AppUser, type AuthVariables } from "@organon/auth";
import { fixtureSchema } from "../../src/domain/governance";
import { buildSeedSql } from "../../src/server/seed";
import { createApi, projectFrom, ProjectService, type ServiceContext } from "../../src/server";

/** ORGANON T2.5: a user without access to project X receives 403 for X's data (API, gate and loaders). */
let proxy: Awaited<ReturnType<typeof getPlatformProxy<{ DB: D1Database }>>>;
const clock = () => new Date("2026-11-14T10:00:00Z");
const X = "prj-01-xis";
const Y = "prj-02-ypsilon";
const guestOfY: AppUser = { email: "cliente@example.com", mode: "password", access: { kind: "guest", projects: [Y] } };
const staff: AppUser = { email: "admin@abap.local", mode: "password", access: { kind: "staff" } };
const cfg = parseConfig({ ENVIRONMENT: "development" });

beforeAll(async () => {
  proxy = await getPlatformProxy<{ DB: D1Database }>({ persist: false, configPath: "wrangler.test.jsonc" });
  const db = proxy.env.DB;
  for (const file of readdirSync("../database/migrations").filter((f) => f.endsWith(".sql")).sort()) {
    const stmts = readFileSync(`../database/migrations/${file}`, "utf8").split("--> statement-breakpoint");
    await db.batch(stmts.map((s) => s.trim()).filter(Boolean).map((s) => db.prepare(s)));
  }
  const fixture = fixtureSchema.parse(JSON.parse(readFileSync("data/seed/activities.v1.json", "utf8")));
  await db.batch(buildSeedSql(fixture, clock().toISOString()).map((s) => db.prepare(s)));
  const projects = new ProjectService(db, clock);
  await projects.create({ code: "PRJ-01", name: "Xis", id: X }, "test");
  await projects.create({ code: "PRJ-02", name: "Ypsilon", id: Y }, "test");
});
afterAll(async () => proxy?.dispose());

/** API mounted behind a fixed user (as the Worker gate would set it). */
const apiAs = (user: AppUser) => {
  const app = new Hono<{ Bindings: { DB: D1Database }; Variables: AuthVariables }>();
  app.use("*", async (c, next) => {
    c.set("user", user);
    c.set("cfg", cfg);
    await next();
  });
  app.route("/", createApi(clock));
  return app;
};
const ctx = (user: AppUser | null): ServiceContext => ({ cloudflare: { env: { DB: proxy.env.DB } }, user, cfg });

describe("Feature: project isolation (403)", () => {
  it("GIVEN a guest of Y WHEN reading the activities of X through the API THEN 403 and no data", async () => {
    const res = await apiAs(guestOfY).request(`/api/v1/activities?project=${X}`, {}, { DB: proxy.env.DB });
    expect(res.status).toBe(403);
    const body = (await res.json()) as Record<string, unknown>;
    expect(body).toMatchObject({ ok: false, error: "forbidden_project" });
    expect(body.activities).toBeUndefined();
  });

  it("GIVEN staff WHEN reading the activities of X THEN 200 with the 14 activities", async () => {
    const res = await apiAs(staff).request(`/api/v1/activities?project=${X}`, {}, { DB: proxy.env.DB });
    expect(res.status).toBe(200);
    expect(((await res.json()) as { activities: unknown[] }).activities).toHaveLength(14);
  });

  it("GIVEN a guest of Y WHEN a loader calls projectFrom(context, X) THEN a 403 Response is thrown", async () => {
    const thrown = await projectFrom(ctx(guestOfY), X).catch((e: unknown) => e);
    expect(thrown).toBeInstanceOf(Response);
    expect((thrown as Response).status).toBe(403);
    expect((await projectFrom(ctx(guestOfY), Y)).id).toBe(Y);
    expect((await projectFrom(ctx(staff), X)).id).toBe(X);
  });

  it("anonymous callers get 403, and unknown or invalid projects 404 (only after the access check)", async () => {
    expect(((await projectFrom(ctx(null), X).catch((e: unknown) => e)) as Response).status).toBe(403);
    expect(((await projectFrom(ctx(staff), "prj-99-nada").catch((e: unknown) => e)) as Response).status).toBe(404);
    expect(((await projectFrom(ctx(staff), undefined).catch((e: unknown) => e)) as Response).status).toBe(404);
  });

  it("the Worker gate rule denies a guest the studio API of another project and allows their own", () => {
    expect(guestMayAccess("GET", `/api/v1/studio/${X}`, [Y])).toBe(false);
    expect(guestMayAccess("GET", `/api/v1/studio/${Y}`, [Y])).toBe(true);
    expect(guestMayAccess("GET", `/api/v1/activities`, [Y])).toBe(false);
  });
});
