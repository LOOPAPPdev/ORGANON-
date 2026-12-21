// A-R13 · /abap/agent.zip — resource route (no UI). Same response as ABAP agent-zip.ts:
// latest generated plugin, files under `<plugin-name>/`, packed by `zipFiles` from
// @organon/abap-core. Same input → same bytes (the route adds nothing to the archive).
import type { LoaderFunctionArgs } from 'react-router';
import { zipFiles } from '@organon/abap-core/agents';
import { agentsFrom, projectFrom, projectIdFrom, refOf } from './lib/abap.server';

interface Agent {
  name: string;
  files: { path: string; content: string }[];
}

/** Entries exactly as ABAP builds them (order kept). */
export const zipEntries = (agent: Agent) => agent.files.map((f) => ({ path: `${agent.name}/${f.path}`, content: f.content }));

export async function loader({ context, request }: LoaderFunctionArgs) {
  const p = await projectFrom(context, projectIdFrom(request));
  const agent = await agentsFrom(context, refOf(p)).get();
  if (!agent) throw new Response('Agente ainda não gerado', { status: 404 });
  const zip = zipFiles(zipEntries(agent));
  // Copy into an ArrayBuffer-backed view (BodyInit typing); the bytes are the same.
  return new Response(new Uint8Array(zip), {
    headers: {
      'content-type': 'application/zip',
      'content-disposition': `attachment; filename="${agent.name}-${agent.version}.zip"`,
      'cache-control': 'no-store',
    },
  });
}
