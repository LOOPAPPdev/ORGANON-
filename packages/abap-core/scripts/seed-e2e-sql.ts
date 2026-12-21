/**
 * Writes the local e2e seed SQL (two fictitious projects + one guest of the first). Usage: tsx scripts/seed-e2e-sql.ts <out.sql>
 * Prints the E2E_* variables the Playwright spec expects. No IDs or secrets: the guest password lives only in .dev.vars.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { fixtureSchema } from "../src/domain/governance/fixture";
import { buildE2eSeedSql, E2E_GUEST_EMAIL, E2E_OTHER_PROJECT, E2E_OWN_PROJECT } from "../src/server/seed";

const out = process.argv[2];
if (!out) {
  console.error("usage: seed-e2e-sql <out.sql>");
  process.exit(2);
}
const fixturePath = fileURLToPath(new URL("../data/seed/activities.v1.json", import.meta.url));
const fixture = fixtureSchema.parse(JSON.parse(readFileSync(fixturePath, "utf8")));
const sql = buildE2eSeedSql(fixture, new Date().toISOString());
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, sql.join("\n") + "\n");
console.log(`wrote ${out}: ${sql.length} statements`);
console.log(`E2E_USER_EMAIL=${E2E_GUEST_EMAIL}`);
console.log("E2E_USER_PASSWORD=<the E2E_GUEST_PASSWORD of your local .dev.vars>");
console.log(`E2E_OWN_PROJECT=${E2E_OWN_PROJECT}`);
console.log(`E2E_OTHER_PROJECT=${E2E_OTHER_PROJECT}`);
