import { index, route, type RouteConfigEntry } from '@react-router/dev/routes';

/**
 * Área POLIS (SOT ADMIN_POLIS). Caminhos relativos a `app/`; o shell monta com `prefix('polis', polis)`.
 * /polis → Landing · /polis/dashboard (alias /polis/app) → Workspace · /polis/design-system → redireciona para /design-system (DS ORGANON).
 */
export default [
  index('routes/polis/index.tsx'),
  route('dashboard', 'routes/polis/dashboard.tsx'),
  route('app', 'routes/polis/dashboard.tsx', { id: 'routes/polis/app' }),
  route('design-system', 'routes/polis/design-system.tsx'),
] satisfies RouteConfigEntry[];
