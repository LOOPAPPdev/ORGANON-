/**
 * Single seam between the /abap screens and `@organon/abap-core/server` (docs/contracts/services.md).
 * Same factory names as ABAP `app/lib/service.server.ts`.
 */
import type { AppLoadContext } from 'react-router';
import { ClientAgentService, diffFiles, modelsFrom, projectFrom, projectsFrom, serviceFrom, syncFrom, actorFrom, systemClock } from '@organon/abap-core/server';
import type { Access } from '@organon/types';

export { actorFrom, diffFiles, modelsFrom, projectFrom, projectsFrom, serviceFrom, syncFrom };
export type { Access };

/** Platform project ABAP used when no project was chosen (cookie fallback). Protected. */
export const DEFAULT_PROJECT = 'default';

export function accessOf(context: AppLoadContext): Access | null {
  return context.user?.access ?? null;
}

/**
 * ORGANON keeps the project in the URL, never in a cookie (contracts/routes.md). The /abap screens
 * are not under `/projects/:projectId`, so they read `?project=`; without it they use the ABAP
 * fallback `default`. `projectFrom` checks access first and throws a 403/404 `Response`.
 */
export function projectIdFrom(request: Request): string {
  return new URL(request.url).searchParams.get('project')?.trim() || DEFAULT_PROJECT;
}

export interface ProjectRef {
  id: string;
  code: string | null;
  name: string;
}

export const refOf = (p: { id: string; code?: string | null; name: string }): ProjectRef => ({ id: p.id, code: p.code ?? null, name: p.name });

/** Projects the person may open, with the ABAP `studio-index.tsx` filter (staff: all; guest: invited). */
export async function visibleProjects(context: AppLoadContext, opts: { includeDefault: boolean }): Promise<ProjectRef[]> {
  const access = accessOf(context);
  const all = await projectsFrom(context).list();
  const list =
    access?.kind === 'staff'
      ? all.filter((p) => opts.includeDefault || p.id !== DEFAULT_PROJECT)
      : access?.kind === 'guest'
        ? all.filter((p) => access.projects.includes(p.id))
        : [];
  return list.map(refOf);
}

/** Agent factory of one project (ABAP: `new ClientAgentService(env.DB, systemClock, project)`). */
export function agentsFrom(context: AppLoadContext, project: ProjectRef) {
  return new ClientAgentService(context.cloudflare.env.DB, systemClock, project);
}
