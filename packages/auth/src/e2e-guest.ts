/**
 * Local guest login for e2e tests (ORGANON, coordinator request for tests/e2e/specs/isolation.spec.ts).
 *
 * The ABAP has guests (studio_members, ADR-011) but no way for them to sign in without Google. This adds one,
 * restricted to local development: active only when ENVIRONMENT=development, the password login is configured
 * and E2E_GUEST_PASSWORD (≥ 24 chars, a fictitious local value in .dev.vars, never in Git) is set.
 * Production never enables it (parseConfig drops the value), so the gate keeps failing closed.
 * The guest's projects come from studio_members (not revoked), exactly like `accessFor` in the ABAP domain.
 */
import { getDb, studioMembers } from "@organon/database";
import { and, eq, ne } from "drizzle-orm";
import type { AppConfig } from "./config";
import { sha256b64url } from "./crypto";

export const ADMIN_EMAIL = "admin@abap.local";

/** Credential version bound to the session secret and the e2e password: rotating either revokes the sessions. */
export const e2eGuestCredentialVersion = (cfg: Pick<AppConfig, "sessionSecret" | "e2eGuestPassword">) =>
  sha256b64url(`${cfg.sessionSecret}:e2e-guest:${cfg.e2eGuestPassword}`);

/** Projects of an invited person (memberships not revoked), sorted. */
export async function guestProjects(d1: D1Database, email: string): Promise<string[]> {
  const rows = await getDb(d1)
    .select({ projectId: studioMembers.projectId })
    .from(studioMembers)
    .where(and(eq(studioMembers.email, email.trim().toLowerCase()), ne(studioMembers.status, "revoked")));
  return [...new Set(rows.map((r) => r.projectId))].sort();
}
