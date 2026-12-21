/** Same rounding as ABAP `pct` (src/lib/utils.ts): numbers must match the legacy dashboard. */
export const pct = (ratio: number) => `${Math.round(ratio * 100)}%`;

/** ISO timestamp → "YYYY-MM-DD HH:MM" (ABAP agent screen format). */
export const stamp = (iso: string) => iso.slice(0, 16).replace('T', ' ');

/** Appends `?project=` to an /abap path (the project lives in the URL in ORGANON). */
export function withProject(path: string, projectId: string, extra?: Record<string, string>) {
  const q = new URLSearchParams({ project: projectId, ...extra });
  return `${path}?${q.toString()}`;
}

/** Project screens owned by the projects area (A-R05…A-R11, A-R15). */
export const projectPath = (projectId: string, rest = '') => `/projects/${encodeURIComponent(projectId)}${rest}`;
