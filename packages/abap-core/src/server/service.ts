/**
 * Service factories for React Router loaders and actions (same names as the ABAP `app/lib/service.server.ts`).
 * Change from the ABAP: the current project comes from the route parameter `:projectId` (not the cookie),
 * and `projectFrom` validates the caller's access (403) before returning it.
 */
import type { AppConfig } from "@organon/auth";
import { engineConfig } from "./flowable";
import { ProcessService } from "./processes";
import { getDb } from "@organon/database";
import { assertProjectAccess, ForbiddenError } from "@organon/permissions";
import type { AppUser } from "@organon/types";
import { projectIdSchema } from "../domain/projects";
import { GovernanceService, systemClock } from "./governance-service";
import { ModelService } from "./models";
import { StudyService } from "./studies";
import { ProjectService, type Project } from "./projects";
import { ClientService } from "./clients";
import { DeliverableService } from "./deliverables";
import { RunService } from "./runs/service";
import { syncServiceFor } from "./sheets/factory";

/**
 * What the services need from the React Router `AppLoadContext` (declared in `apps/web/workers/app.ts`).
 * Structural, so this package does not depend on react-router.
 */
export interface ServiceContext {
  cloudflare: { env: { DB: D1Database } };
  /** Signed-in user (null on public pages such as /login). */
  user: AppUser | null;
  cfg: AppConfig;
}

/** Actor recorded in the audit trail: the signed-in e-mail, or "local-dev" in the development bypass. */
export function actorFrom(context: Pick<ServiceContext, "user">): string {
  return context.user?.email ?? "local-dev";
}

export function projectsFrom(context: Pick<ServiceContext, "cloudflare">) {
  return new ProjectService(context.cloudflare.env.DB, systemClock);
}

const errorResponse = (status: 403 | 404, error: string, message: string) =>
  new Response(JSON.stringify({ ok: false, error, message }), { status, headers: { "content-type": "application/json; charset=utf-8" } });

/**
 * Project of the route (`params.projectId`), after checking access.
 * Throws a `Response` (React Router renders it in the error boundary):
 * 403 when the user has no access to the project (checked before any read, so existence does not leak),
 * 404 when the id is invalid or the project does not exist.
 */
export async function projectFrom(context: ServiceContext, projectId: string | undefined): Promise<Project> {
  const id = projectIdSchema.safeParse(projectId ?? "");
  if (!id.success) throw errorResponse(404, "not_found", "Projeto inexistente.");
  try {
    assertProjectAccess(context.user, id.data);
  } catch (e) {
    if (e instanceof ForbiddenError) throw errorResponse(403, e.code, e.message);
    throw e;
  }
  const project = await projectsFrom(context).get(id.data);
  if (!project) throw errorResponse(404, "not_found", `Projeto ${id.data} não existe.`);
  return project;
}

export function serviceFrom(context: Pick<ServiceContext, "cloudflare">, project: Pick<Project, "id">) {
  return new GovernanceService(getDb(context.cloudflare.env.DB), systemClock, project.id);
}

export function syncFrom(context: Pick<ServiceContext, "cloudflare" | "cfg">, project: Pick<Project, "id" | "spreadsheetId">) {
  return syncServiceFor(context.cfg, context.cloudflare.env.DB, systemClock, project);
}

export function modelsFrom(context: Pick<ServiceContext, "cloudflare">, project: Pick<Project, "id">) {
  return new ModelService(context.cloudflare.env.DB, systemClock, project.id);
}

export const studiesFrom = (context: Pick<ServiceContext, "cloudflare">, project: Pick<Project, "id">) => new StudyService(context.cloudflare.env.DB, systemClock, project.id);

export const clientsFrom = (context: Pick<ServiceContext, "cloudflare">) => new ClientService(context.cloudflare.env.DB, systemClock);
export const runsFrom = (context: Pick<ServiceContext, "cloudflare">) => new RunService(context.cloudflare.env.DB, systemClock);
export const deliverablesFrom = (context: Pick<ServiceContext, "cloudflare">, project: Pick<Project, "id">) => new DeliverableService(context.cloudflare.env.DB, systemClock, project.id);
export const processesFrom = (context: Pick<ServiceContext, "cloudflare">) => new ProcessService(context.cloudflare.env.DB, systemClock, engineConfig(context.cloudflare.env));
