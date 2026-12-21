import { index, route, type RouteConfigEntry } from '@react-router/dev/routes';

/**
 * Área `admin` (abap-screens #1, A-R18). Caminhos relativos a `app/`.
 * O shell monta com `...prefix('admin', admin)` → `/admin` (redireciona) e `/admin/settings`.
 */
export default [
  index('routes/admin/index.tsx'),
  route('settings', 'routes/admin/settings.tsx'),
] satisfies RouteConfigEntry[];
