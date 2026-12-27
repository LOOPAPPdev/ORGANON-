import { index, type RouteConfigEntry } from '@react-router/dev/routes';

/**
 * Área STS5. Caminhos relativos a `app/`; o shell monta com `prefix('sts5', sts5)`.
 * As rotas por domínio (/sts5/system-thinking, /sts5/mapping…) entram na Fase 3, com o workspace real.
 */
export default [index('routes/sts5/index.tsx')] satisfies RouteConfigEntry[];
