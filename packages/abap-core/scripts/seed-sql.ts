/**
 * Writes the idempotent seed SQL (platform project "default" + the 14 governance activities) from the
 * versioned fixture. Same as the ABAP `scripts/seed-sql.ts`. Usage: tsx scripts/seed-sql.ts <out.sql>
 * The output holds no IDs or secrets (Drive/Sheets links are set later in the app, in D1 only).
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { fixtureSchema } from "../src/domain/governance/fixture";
import { buildSeedSql } from "../src/server/seed";

const out = process.argv[2];
if (!out) {
  console.error("usage: seed-sql <out.sql>");
  process.exit(2);
}
const fixturePath = fileURLToPath(new URL("../data/seed/activities.v1.json", import.meta.url));
const fixture = fixtureSchema.parse(JSON.parse(readFileSync(fixturePath, "utf8")));
const sql = buildSeedSql(fixture, new Date().toISOString());
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, sql.join("\n") + "\n");
console.log(`wrote ${out}: ${sql.length} statements`);
