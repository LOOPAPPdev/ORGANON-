// Root route map (shell). Each area owns `routes/<area>/routes.ts` and exports
// RouteConfigEntry[] with files relative to `app/`; the shell only mounts them here.
// `/health` is served by the Worker (Hono) before React Router.
import { type RouteConfig, index, layout, prefix, route } from '@react-router/dev/routes';
import auth from './routes/_auth/routes';
import admin from './routes/admin/routes';
import projects from './routes/projects/routes';
import abap from './routes/abap/routes';
import polis from './routes/polis/routes';
import apresentacao from './routes/apresentacao/routes';

export default [
  index('routes/_index.tsx'),
  layout('layouts/app-layout.tsx', [
    ...auth,
    route('hub', 'routes/hub/index.tsx'),
    ...prefix('admin', admin),
    ...prefix('projects', projects),
    ...prefix('abap', abap),
    ...prefix('polis', polis),
    ...prefix('apresentacao', apresentacao),
  ]),
] satisfies RouteConfig;
