import { route, type RouteConfigEntry } from '@react-router/dev/routes';

/**
 * Área `_auth` (abap-screens #1, A-R02). Caminhos relativos a `app/`.
 * Montada pelo shell SEM prefixo: `/login` e `/logout`.
 * As rotas HTTP (`POST /auth/password/login`, `POST /auth/logout`, `/auth/google/callback`,
 * `/auth/sheets/connect`) continuam no Worker (`@organon/auth` → `createAuthRoutes()`).
 */
export default [
  route('login', 'routes/_auth/login.tsx'),
  route('logout', 'routes/_auth/logout.tsx'),
] satisfies RouteConfigEntry[];
