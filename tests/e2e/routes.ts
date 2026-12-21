// Rotas e viewports cobertos pelo harness. Fonte: docs/contracts/routes.md.
// E2E_ROUTES="/a,/b" sobrescreve a lista (útil para checar o harness ou uma área isolada).

export type Viewport = { name: string; width: number; height: number; mobile: boolean };
export const VIEWPORTS: Viewport[] = [
  { name: 'desktop-1440', width: 1440, height: 900, mobile: false },
  { name: 'tablet-1024', width: 1024, height: 768, mobile: false },
  { name: 'mobile-390', width: 390, height: 844, mobile: true },
];

export type RouteCase = {
  path: string;
  /** público = abre sem sessão; protegido = sem sessão deve redirecionar para /login (nunca 5xx). */
  access: 'public' | 'protected';
  area: string;
};

const DEFAULT_ROUTES: RouteCase[] = [
  { path: '/', access: 'public', area: 'raiz' },
  { path: '/health', access: 'public', area: 'raiz' },
  { path: '/login', access: 'public', area: '_auth' },
  { path: '/polis', access: 'public', area: 'polis' },
  { path: '/polis/dashboard', access: 'public', area: 'polis' },
  { path: '/polis/app', access: 'public', area: 'polis' },
  { path: '/polis/design-system', access: 'public', area: 'polis' },
  { path: '/apresentacao', access: 'public', area: 'apresentacao' },
  { path: '/apresentacao/roteiro', access: 'public', area: 'apresentacao' },
  { path: '/apresentacao/app', access: 'public', area: 'apresentacao' },
  { path: '/projects', access: 'protected', area: 'projects' },
  { path: '/abap', access: 'protected', area: 'abap' },
  { path: '/admin/settings', access: 'protected', area: 'admin' },
];

export const ROUTES: RouteCase[] = process.env.E2E_ROUTES
  ? process.env.E2E_ROUTES.split(',').map((p) => ({ path: p.trim(), access: 'public' as const, area: 'env' }))
  : DEFAULT_ROUTES;

/** Rotas de página (sem endpoints JSON) para overflow e axe. */
export const PAGE_ROUTES = ROUTES.filter((r) => r.path !== '/health' && !r.path.startsWith('/api/'));
