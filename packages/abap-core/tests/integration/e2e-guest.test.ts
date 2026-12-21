import { readdirSync, readFileSync } from "node:fs";
import { Hono } from "hono";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { getPlatformProxy } from "wrangler";
import { authGate, createAuthRoutes, parseConfig, type AuthVariables } from "@organon/auth";
import { fixtureSchema } from "../../src/domain/governance";
import { createApi } from "../../src/server";
import { buildE2eSeedSql, buildSeedSql, E2E_GUEST_EMAIL, E2E_OTHER_PROJECT, E2E_OWN_PROJECT } from "../../src/server/seed";

/** Local e2e seed + development-only guest login (feeds tests/e2e/specs/isolation.spec.ts). Fictitious values only. */
let proxy: Awaited<ReturnType<typeof getPlatformProxy<{ DB: D1Database }>>>;
const clock = () => new Date();
const GUEST_PASSWORD = "e2e-local-guest-password-0000";
const ENV = {
  ENVIRONMENT: "development",
  ABAP_ACCESS_PASSWORD: "e2e-local-admin-password-0000",
  SESSION_SECRET: "e2e-local-session-secret-not-a-real-secret-0000",
  E2E_GUEST_PASSWORD: GUEST_PASSWORD,
};
const ORIGIN = "http://127.0.0.1:4173";

beforeAll(async () => {
  proxy = await getPlatformProxy<{ DB: D1Database }>({ persist: false, configPath: "wrangler.test.jsonc" });
  const db = proxy.env.DB;
  for (const file of readdirSync("../database/migrations").filter((f) => f.endsWith(".sql")).sort()) {
    const stmts = readFileSync(`../database/migrations/${file}`, "utf8").split("--> statement-breakpoint");
    await db.batch(stmts.map((s) => s.trim()).filter(Boolean).map((s) => db.prepare(s)));
  }
  const fixture = fixtureSchema.parse(JSON.parse(readFileSync("data/seed/activities.v1.json", "utf8")));
  const now = clock().toISOString();
  await db.batch(buildSeedSql(fixture, now).map((s) => db.prepare(s)));
  // Applied twice: the e2e seed is idempotent.
  for (let i = 0; i < 2; i++) await db.batch(buildE2eSeedSql(fixture, now).map((s) => db.prepare(s)));
});
afterAll(async () => proxy?.dispose());

const app = new Hono<{ Bindings: { DB: D1Database }; Variables: AuthVariables }>();
app.use("*", authGate());
app.route("/", createAuthRoutes());
app.route("/", createApi());
app.get("*", (c) => c.text("page"));
const req = (path: string, init: RequestInit = {}, env: object = ENV) => app.request(`${ORIGIN}${path}`, init, { ...env, DB: proxy.env.DB });
const login = (email: string, password: string, env: object = ENV) =>
  req("/auth/password/login", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", origin: ORIGIN }, body: new URLSearchParams({ email, password, returnTo: "/projects" }).toString() }, env);
const sessionOf = (res: Response) => res.headers.getSetCookie().map((c) => c.split(";")[0] ?? "").find((c) => c.startsWith("gs_session="));

describe("Feature: local e2e seed", () => {
  it("creates two fictitious projects without Drive or Sheets IDs and one guest of the own project", async () => {
    const rows = await proxy.env.DB.prepare("SELECT id, drive_folder_id, spreadsheet_id FROM projects WHERE id IN (?, ?) ORDER BY id").bind(E2E_OWN_PROJECT, E2E_OTHER_PROJECT).all();
    expect(rows.results).toEqual([
      { id: E2E_OWN_PROJECT, drive_folder_id: null, spreadsheet_id: null },
      { id: E2E_OTHER_PROJECT, drive_folder_id: null, spreadsheet_id: null },
    ]);
    const members = await proxy.env.DB.prepare("SELECT project_id, email, status FROM studio_members").all();
    expect(members.results).toEqual([{ project_id: E2E_OWN_PROJECT, email: E2E_GUEST_EMAIL, status: "active" }]);
  });
});

describe("Feature: development-only guest login", () => {
  it("GIVEN the e2e guest WHEN signing in THEN own project 200, other project 403", async () => {
    const res = await login(E2E_GUEST_EMAIL, GUEST_PASSWORD);
    expect(res.status).toBe(303);
    const cookie = sessionOf(res)!;
    expect(cookie).toBeTruthy();
    expect((await req(`/api/v1/studio/${E2E_OWN_PROJECT}`, { headers: { cookie } })).status).toBe(200);
    expect((await req(`/api/v1/studio/${E2E_OTHER_PROJECT}`, { headers: { cookie } })).status).toBe(403);
    expect((await req(`/api/v1/activities?project=${E2E_OTHER_PROJECT}`, { headers: { cookie } })).status).toBe(403);
  });

  it("the gate keeps the guest in the studio of their own project (/projects/:id/studio)", async () => {
    const cookie = sessionOf(await login(E2E_GUEST_EMAIL, GUEST_PASSWORD))!;
    const home = `/projects/${E2E_OWN_PROJECT}/studio`;
    expect((await req(home, { headers: { cookie } })).status).toBe(200);
    expect((await req(`${home}.data`, { headers: { cookie } })).status).toBe(200);
    for (const path of ["/projects", `/projects/${E2E_OWN_PROJECT}`, `/projects/${E2E_OWN_PROJECT}/activities`, `/projects/${E2E_OTHER_PROJECT}/studio`, `/studio/${E2E_OWN_PROJECT}`]) {
      const res = await req(path, { headers: { cookie } });
      expect(res.status, path).toBe(302);
      expect(res.headers.get("location"), path).toBe(home);
    }
    // Signed artifact files stay public in the gate (the sandboxed iframe sends no cookie).
    expect((await req("/studio/raw/invalid-token/index.html")).status).not.toBe(302);
  });

  it("without a session the API answers 401", async () => {
    expect((await req(`/api/v1/studio/${E2E_OWN_PROJECT}`)).status).toBe(401);
  });

  it("rejects a wrong password, a non-member e-mail, and keeps the admin login as before", async () => {
    expect((await login(E2E_GUEST_EMAIL, "wrong-password-wrong-password")).headers.get("location")).toMatch(/error=invalid_credentials/);
    expect((await login("stranger@example.test", GUEST_PASSWORD)).headers.get("location")).toMatch(/error=invalid_credentials/);
    const admin = await login("admin@abap.local", ENV.ABAP_ACCESS_PASSWORD);
    expect(admin.headers.get("location")).toBe("/projects");
    expect((await req(`/api/v1/activities?project=${E2E_OTHER_PROJECT}`, { headers: { cookie: sessionOf(admin)! } })).status).toBe(200);
  });

  it("GIVEN production WHEN E2E_GUEST_PASSWORD is set THEN the guest login stays disabled (fails closed)", async () => {
    const prod = { ...ENV, ENVIRONMENT: "production" };
    expect(parseConfig(prod).e2eGuestPassword).toBeUndefined();
    expect((await login(E2E_GUEST_EMAIL, GUEST_PASSWORD, prod)).headers.get("location")).toMatch(/error=invalid_credentials/);
    // A session minted in development is not accepted in production either.
    const dev = sessionOf(await login(E2E_GUEST_EMAIL, GUEST_PASSWORD))!;
    expect((await req(`/api/v1/studio/${E2E_OWN_PROJECT}`, { headers: { cookie: dev } }, prod)).status).toBe(401);
  });
});
