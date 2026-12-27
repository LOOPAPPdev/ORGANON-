import { index, route, type RouteConfigEntry } from '@react-router/dev/routes';

/**
 * Área STS5. Caminhos relativos a `app/`; o shell monta com `prefix('sts5', sts5)`.
 * `:domain` aceita só os seis domínios (`domains.ts`); outro valor responde 404. O projeto vem em `?projeto=`.
 */
export default [index('routes/sts5/index.tsx'), route(':domain', 'routes/sts5/$domain.tsx')] satisfies RouteConfigEntry[];
