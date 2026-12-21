// Área `apresentacao` (T3.5 · mobile-presenter). O shell monta com `prefix('apresentacao', …)`.
// Arquivos relativos a `app/`. CLEMA = complemento só para apresentação mobile (ADR-0001).
import { type RouteConfigEntry, index, layout, route } from '@react-router/dev/routes';

export default [
  layout('routes/apresentacao/layout.tsx', [
    index('routes/apresentacao/guiada.tsx'),
    route('roteiro', 'routes/apresentacao/roteiro.tsx'),
    route('app', 'routes/apresentacao/app.tsx'),
  ]),
] satisfies RouteConfigEntry[];
