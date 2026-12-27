import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { getPlatformProxy } from "wrangler";
import { sql } from "drizzle-orm";
import { applyMigrations, getDb, MIGRATIONS, schema } from "../src";

const dir = fileURLToPath(new URL("../migrations/", import.meta.url));
const configPath = fileURLToPath(new URL("../wrangler.test.jsonc", import.meta.url));

/** Local D1 via Miniflare (in-memory, no remote resources) — same mechanism as the ABAP tests. */
let proxy: Awaited<ReturnType<typeof getPlatformProxy<{ DB: D1Database }>>>;

beforeAll(async () => {
  proxy = await getPlatformProxy<{ DB: D1Database }>({ persist: false, configPath });
});
afterAll(async () => {
  await proxy?.dispose();
});

describe("Feature: D1 migrations", () => {
  it("ships the 8 migration files of the ABAP plus 0008_runs and 0009_processes, in order, with the drizzle journal", () => {
    const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
    expect(files).toEqual([...MIGRATIONS]);
    const journal = JSON.parse(readFileSync(`${dir}meta/_journal.json`, "utf8")) as { entries: { tag: string }[] };
    expect(journal.entries.map((e) => `${e.tag}.sql`)).toEqual([...MIGRATIONS]);
  });

  it("GIVEN an empty local D1 WHEN all migrations are applied THEN the 28 tables of the schema exist", async () => {
    await applyMigrations(proxy.env.DB, MIGRATIONS.map((f) => readFileSync(`${dir}${f}`, "utf8")));
    const rows = await proxy.env.DB.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' AND name <> 'd1_migrations'").all<{ name: string }>();
    const tables = rows.results.map((r) => r.name).sort();
    const declared = Object.values(schema)
      .map((t) => (t as unknown as Record<symbol, string>)[Symbol.for("drizzle:Name")])
      .filter((n): n is string => typeof n === "string")
      .sort();
    expect(declared).toHaveLength(28);
    expect(tables).toEqual(declared);
  });

  it("the Drizzle client queries the migrated database", async () => {
    const db = getDb(proxy.env.DB);
    await db.run(sql`SELECT 1`);
    expect(await db.select().from(schema.projects)).toEqual([]);
  });
});
