import type { Fixture } from "../domain/governance";

export const DEFAULT_PROJECT_ID = "default";

export const q = (v: string | null) => (v === null ? "NULL" : `'${v.replaceAll("'", "''")}'`);

/**
 * Builds idempotent seed SQL from the validated fixture. Pure function, shared by
 * scripts/seed-sql.ts and the integration tests.
 */
export function buildSeedSql(
  fixture: Fixture,
  now: string,
  projectName = "Full Stack Governance System",
  projectId: string = DEFAULT_PROJECT_ID,
  code: string | null = null,
): string[] {
  const p = projectId;
  const stmts = [
    `INSERT OR IGNORE INTO projects (id, name, created_at, code, updated_at) VALUES (${q(p)}, ${q(projectName)}, ${q(now)}, ${q(code)}, ${q(now)});`,
  ];
  for (const a of fixture.activities) {
    stmts.push(
      `INSERT OR IGNORE INTO activities (project_id, id, phase, area, title, objective, tutorial, knowledge, tool, deliverable, dependency_id, acceptance, reference, status, priority, owner, due, notes, updated_at, updated_by) VALUES (${[
        p, a.ID, a.Phase, a.Area, a.Activity, a.Objective, a.Tutorial, a.Knowledge, a.Tool, a.Deliverable,
      ].map(q).join(", ")}, ${q(a.Dependency || null)}, ${[a.Acceptance, a.Reference, a.Status, a.Priority, a.Owner].map(q).join(", ")}, ${q(a.Due || null)}, ${q(a.Notes)}, ${q(now)}, 'import');`,
    );
    if (a.Evidence) {
      stmts.push(
        `INSERT OR IGNORE INTO evidence (id, project_id, activity_id, kind, ref, note, created_by, created_at) VALUES (${q(`import-${a.ID}`)}, ${q(p)}, ${q(a.ID)}, 'text', ${q(a.Evidence)}, 'Imported from workbook', 'import', ${q(now)});`,
      );
    }
  }
  return stmts;
}

// ---------- Local e2e seed (ORGANON) ----------
// Fictitious data for tests/e2e/specs/isolation.spec.ts: two projects and one invited guest with access to
// only one of them. No real IDs: projects have no Drive folder or spreadsheet. The guest's password is not here:
// it is E2E_GUEST_PASSWORD in the local .dev.vars (development only).
export const E2E_OWN_PROJECT = "prj-91-e2e-alfa";
export const E2E_OTHER_PROJECT = "prj-92-e2e-beta";
export const E2E_GUEST_EMAIL = "e2e-guest@example.test";

/** Idempotent SQL: the two e2e projects (with the 14 activities each) and the guest membership of the own project. */
export function buildE2eSeedSql(fixture: Fixture, now: string): string[] {
  return [
    ...buildSeedSql(fixture, now, "E2E Alfa (fictício)", E2E_OWN_PROJECT, "PRJ-91"),
    ...buildSeedSql(fixture, now, "E2E Beta (fictício)", E2E_OTHER_PROJECT, "PRJ-92"),
    `INSERT OR IGNORE INTO studio_members (project_id, email, role, status, invited_by, invited_at, accepted_at) VALUES (${q(E2E_OWN_PROJECT)}, ${q(E2E_GUEST_EMAIL)}, 'client', 'active', 'e2e-seed', ${q(now)}, ${q(now)});`,
  ];
}
