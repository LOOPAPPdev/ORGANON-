/** Ordered list of the D1 migration files (0000–0007 come from the ABAP with the same names and order; wrangler applies them in this order). */
export const MIGRATIONS = [
  "0000_init.sql",
  "0001_sheets_auth.sql",
  "0002_multi_project.sql",
  "0003_project_models.sql",
  "0004_api_tokens.sql",
  "0005_client_plugins.sql",
  "0006_deleted_projects.sql",
  "0007_studio.sql",
  "0008_runs.sql",
  "0009_processes.sql",
] as const;

/** Drizzle-kit separator between statements inside one migration file. */
export const STATEMENT_BREAKPOINT = "--> statement-breakpoint";

/** Splits a migration file into statements (the same way the ABAP integration tests apply them). */
export function splitStatements(sql: string): string[] {
  return sql
    .split(STATEMENT_BREAKPOINT)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Applies migration SQL texts, in order, to a D1 database (tests and local tooling). */
export async function applyMigrations(db: D1Database, files: readonly string[]): Promise<void> {
  for (const sql of files) {
    const stmts = splitStatements(sql);
    if (stmts.length) await db.batch(stmts.map((s) => db.prepare(s)));
  }
}
