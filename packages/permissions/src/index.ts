/**
 * Permissions of the ORGANON (BUILD-PLAN T2.5).
 *
 * No new roles: every role below is one the ABAP already distinguishes on `AppUser`
 * (`mode`, `role` of a personal token, `access` of the studio, ADR-009 and ADR-011 of the ABAP):
 *
 * | Role          | ABAP origin                                              | Projects            |
 * |---------------|----------------------------------------------------------|---------------------|
 * | `staff`       | session (password / public demo / dev bypass), access=staff | all                |
 * | `token:write` | personal API token with role "write" (MCP)               | all                 |
 * | `token:read`  | personal API token with role "read"                      | all                 |
 * | `machine`     | ABAP_API_TOKEN (read-only automation: docs/models/plugin pull) | all           |
 * | `guest`       | invited person, access=guest (studio only)               | only `access.projects` |
 * | `anonymous`   | no user, or access=none                                  | none                |
 *
 * Pure rules: no I/O, no framework types. The Worker gate (`@organon/auth`) still enforces the
 * path allow-lists; these functions enforce the same rules for loaders, actions and services.
 */
import type { Access, AppUser } from "@organon/types";

export type Role = "staff" | "token:write" | "token:read" | "machine" | "guest" | "anonymous";
export const ROLES: readonly Role[] = ["staff", "token:write", "token:read", "machine", "guest", "anonymous"];

export const ACTIONS = [
  "project.read",
  "project.create",
  "project.link",
  /** Human-only: in the app, with typed confirmation (never MCP, never a token). */
  "project.delete",
  "activity.read",
  "activity.write",
  /** Setting DONE / VERIFIED: the owner does it with evidence (never the MCP). */
  "activity.complete",
  "evidence.write",
  "model.read",
  "model.write",
  "agent.generate",
  "drive.read",
  /** Writes to the client's Drive: explicit approval (confirm) and audited. */
  "drive.write",
  "sheets.sync",
  "studio.read",
  "studio.publish",
  "studio.members",
  "client.read",
  /** Creates clients, links projects and manages members: human-only, in the app. */
  "client.manage",
  "run.read",
  /** Starts, resumes and cancels a run (ADR-0011). */
  "run.write",
  /** Human decision of an approval step: never a token, never the MCP. */
  "run.approve",
  /** Publishes a process in the Flowable and runs its cases (ADR-0014): human-only, in the app. */
  "process.run",
  "deliverable.read",
  "deliverable.write",
  "tokens.manage",
  "settings.manage",
] as const;
export type Action = (typeof ACTIONS)[number];

const READS: readonly Action[] = ["project.read", "activity.read", "model.read", "drive.read", "studio.read", "client.read", "run.read", "deliverable.read"];
/** What a write token can do through the MCP (the 13 write tools of the ABAP MCP). `run.write` and `deliverable.write`
 * have no MCP tool yet: the REST gate still refuses tokens there. */
const TOKEN_WRITES: readonly Action[] = [
  "project.create",
  "project.link",
  "activity.write",
  "evidence.write",
  "model.write",
  "agent.generate",
  "drive.write",
  "sheets.sync",
  "studio.publish",
  "run.write",
  "deliverable.write",
];

/** The role × action matrix. `true` = allowed (project isolation is checked separately). */
export const ROLE_MATRIX: Readonly<Record<Role, ReadonlySet<Action>>> = {
  staff: new Set(ACTIONS),
  "token:write": new Set([...READS, ...TOKEN_WRITES]),
  "token:read": new Set(READS),
  machine: new Set(READS),
  guest: new Set<Action>(["studio.read"]),
  anonymous: new Set<Action>(),
};

/** Role of a caller, from the fields the ABAP already sets on `AppUser`. */
export function roleOf(user: AppUser | null | undefined): Role {
  if (!user) return "anonymous";
  if (user.access?.kind === "guest") return "guest";
  if (user.access?.kind === "none") return "anonymous";
  if (user.mode === "machine") return "machine";
  if (user.mode === "token") return user.role === "write" ? "token:write" : "token:read";
  return "staff";
}

/** Projects a caller may see: "all", or the explicit list (guests), or none. */
export function projectScope(user: AppUser | null | undefined): "all" | readonly string[] {
  const role = roleOf(user);
  if (role === "anonymous") return [];
  if (role === "guest") return (user!.access as Extract<Access, { kind: "guest" }>).projects;
  return "all";
}

export function hasProjectAccess(user: AppUser | null | undefined, projectId: string): boolean {
  const scope = projectScope(user);
  return scope === "all" || scope.includes(projectId);
}

export interface Resource {
  /** Project the action touches; omit for platform-level actions (tokens, settings). */
  projectId?: string;
}

/** Whether `user` may perform `action` on `resource` (role matrix + project isolation). */
export function can(user: AppUser | null | undefined, action: Action, resource: Resource = {}): boolean {
  if (!ROLE_MATRIX[roleOf(user)].has(action)) return false;
  return resource.projectId === undefined || hasProjectAccess(user, resource.projectId);
}

/** Thrown when a caller lacks access. Maps to HTTP 403. */
export class ForbiddenError extends Error {
  readonly status = 403 as const;
  constructor(
    readonly code: "forbidden_project" | "forbidden_action" = "forbidden_action",
    message = "Acesso negado.",
  ) {
    super(message);
    this.name = "ForbiddenError";
  }
}

/** Throws `ForbiddenError` (403) unless the caller may see `projectId`. */
export function assertProjectAccess(user: AppUser | null | undefined, projectId: string): void {
  if (!hasProjectAccess(user, projectId)) throw new ForbiddenError("forbidden_project", `Sem acesso ao projeto ${projectId}.`);
}

/** Throws `ForbiddenError` (403) unless `can(user, action, resource)`. */
export function assertCan(user: AppUser | null | undefined, action: Action, resource: Resource = {}): void {
  if (!can(user, action, resource))
    throw new ForbiddenError(resource.projectId !== undefined && ROLE_MATRIX[roleOf(user)].has(action) ? "forbidden_project" : "forbidden_action");
}

// ---------- Studio guest rules (from ABAP src/domain/studio, adapted to the ORGANON routes) ----------

/** Studio page of a project in the ORGANON (routes.md: `/projects/:projectId/studio`; the ABAP used `/studio/:id`). */
export const studioPath = (projectId: string) => `/projects/${projectId}/studio`;

const GUEST_PUBLIC = [/^\/auth\/logout\/?$/, /^\/login(?:\.data|\/)?$/, /^\/logout(?:\.data|\/)?$/];
/** Studio page (with React Router's single-fetch `.data` request) and studio REST API of one project. */
const GUEST_STUDIO = [/^\/projects\/([a-z0-9-]+)\/studio(?:\.data|\/)?$/, /^\/api\/v1\/studio\/([a-z0-9-]+)(?:\/|$)/];

/**
 * Paths a guest may open: the studio page and studio API of their own projects, login/logout.
 * Everything else (governance, models, Drive, settings, tokens, other projects, the project list) is denied.
 * `/studio/raw/*` (signed artifact files) is public in the gate and does not reach this rule.
 */
export function guestMayAccess(method: string, path: string, projects: readonly string[]): boolean {
  if (GUEST_PUBLIC.some((r) => r.test(path))) return true;
  if (path === "/") return method === "GET";
  const id = GUEST_STUDIO.map((r) => path.match(r)?.[1]).find(Boolean);
  if (!id || !projects.includes(id)) return false;
  // Guests read only; member management and publishing are staff-only.
  return method === "GET" || method === "HEAD";
}

/**
 * Home of staff in the ORGANON (decision of the coordinator: `routes.md` has no `/dashboard`; the ABAP used "/dashboard").
 */
export const STAFF_HOME = "/hub";

/**
 * First page for a signed-in person: staff → STAFF_HOME; guest → the studio of their first project (sorted).
 * The ABAP sent guests of several projects to a `/studio` list; the ORGANON has no such page, so the guest
 * starts in the first project and opens the others by URL.
 */
export function homeFor(access: Access): string {
  if (access.kind === "guest") return access.projects[0] ? studioPath(access.projects[0]) : "/login";
  return STAFF_HOME;
}
