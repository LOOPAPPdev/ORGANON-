// Area /abap (T3.3 · abap-screens #3). Paths are relative to `app/`; the shell mounts this
// array with `...prefix('abap', abap)` (docs/contracts/routes.md).
import { type RouteConfigEntry, index, route } from '@react-router/dev/routes';

export default [
  index('routes/abap/home.tsx'), //                       A-R01  /abap
  route('dashboard', 'routes/abap/dashboard.tsx'), //     A-R03  /abap/dashboard
  route('agent', 'routes/abap/agent.tsx'), //             A-R12  /abap/agent
  route('agent.zip', 'routes/abap/agent-zip.ts'), //      A-R13  /abap/agent.zip (resource route)
  route('studio', 'routes/abap/studio-index.tsx'), //     A-R14  /abap/studio
  route('canvas', 'routes/abap/canvas.tsx'), //           A-R16  /abap/canvas
  route('showcase', 'routes/abap/showcase.tsx'), //       A-R17  /abap/showcase
  route('*', 'routes/abap/splat.tsx'), //                  404 inside /abap
] satisfies RouteConfigEntry[];
