// Root route map (shell). Each area owns `routes/<area>/routes.ts` and exports
// RouteConfigEntry[] with files relative to `app/`; the shell only mounts them here.
// `/health` is served by the Worker (Hono) before React Router.
// `/apresentacao/*` is the cloned clema prototype, served as static assets (ADR-0003).
import { type RouteConfig, index, layout, prefix, route } from '@react-router/dev/routes';
import auth from './routes/_auth/routes';
import admin from './routes/admin/routes';
import projects from './routes/projects/routes';
import abap from './routes/abap/routes';
import polis from './routes/polis/routes';
import sts5 from './routes/sts5/routes';

export default [
  index('routes/_index.tsx'),
  // Landing page with its own header, footer and theme (ADR-0006): outside the app layout.
  route('organon', 'routes/organon/index.tsx'),
  route('shell-index', 'routes/shell-index.ts'),
  layout('layouts/app-layout.tsx', [
    ...auth,
    route('hub', 'routes/hub/index.tsx'),
    route('design-system', 'routes/design-system.tsx'),
    ...prefix('admin', admin),
    ...prefix('projects', projects),
    ...prefix('abap', abap),
    ...prefix('polis', polis),
    ...prefix('sts5', sts5),
  ]),
] satisfies RouteConfig;
