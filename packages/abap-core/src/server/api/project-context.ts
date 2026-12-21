import type { Context } from "hono";
import { readCookie } from "@organon/auth";
import type { Clock } from "../governance-service";
import { assertProjectAccess } from "@organon/permissions";
import { ProjectService } from "../projects";

export const PROJECT_COOKIE = "gs_project";

/** Requested project: `?project=` wins, then the current-project cookie, then "default". */
export function requestedProject(url: string, cookieHeader: string | null | undefined): string | null {
  return new URL(url).searchParams.get("project") ?? readCookie(cookieHeader, PROJECT_COOKIE) ?? null;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function projectOf(c: Context<any>, clock: Clock) {
  const project = await new ProjectService(c.env.DB, clock).resolve(requestedProject(c.req.url, c.req.header("cookie")));
  // Project isolation (ORGANON T2.5): the Worker gate always sets `user` (null when anonymous); a caller
  // without access to the project gets ForbiddenError → 403. Mounted without the gate (unit tests), `user` is unset.
  const user = c.get("user");
  if (user !== undefined) assertProjectAccess(user, project.id);
  return project;
}
