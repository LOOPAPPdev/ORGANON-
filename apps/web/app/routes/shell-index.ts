// `/shell-index` — data for the global search and the alert center. Protected by authGate (not a public path).
// Only what the signed-in person may see: same access check as every project screen.
import type { LoaderFunctionArgs } from 'react-router';
import { projectsFrom, serviceFrom } from '@organon/abap-core/server';
import { mayDo, maySee } from './projects/lib/access.server';

export interface ShellIndex {
  projects: { id: string; label: string }[];
  activities: { projectId: string; project: string; id: string; title: string; flag: string | null }[];
}

const MAX_PROJECTS = 50;

export async function loader({ context }: LoaderFunctionArgs) {
  const headers = { 'Cache-Control': 'private, no-store' };
  if (!context.user) return Response.json({ projects: [], activities: [] } satisfies ShellIndex, { status: 401, headers });
  const visible = (await projectsFrom(context).list()).filter((p) => maySee(context, p.id)).slice(0, MAX_PROJECTS);
  const label = (p: (typeof visible)[number]) => (p.code ? `${p.code} · ${p.name}` : p.name);
  const activities = await Promise.all(
    visible
      .filter((p) => mayDo(context, 'activity.read', p.id))
      .map(async (p) => (await serviceFrom(context, p).listEvaluated()).map((a) => ({ projectId: p.id, project: label(p), id: a.id, title: a.title, flag: a.flag ?? null }))),
  );
  return Response.json({ projects: visible.map((p) => ({ id: p.id, label: label(p) })), activities: activities.flat() } satisfies ShellIndex, { headers });
}
