// Rotas e viewports cobertos pelo harness. Fonte: docs/contracts/routes.md + apps/web/app/routes/*.
// E2E_ROUTES="/a,/b" sobrescreve a lista (útil para checar o harness ou uma área isolada).

export type Viewport = { name: string; width: number; height: number; mobile: boolean };
export const VIEWPORTS: Viewport[] = [
  { name: 'desktop-1440', width: 1440, height: 900, mobile: false },
  { name: 'tablet-1024', width: 1024, height: 768, mobile: false },
  { name: 'mobile-390', width: 390, height: 844, mobile: true },
];

export type RouteCase = {
  path: string;
  /**
   * public    = abre sem sessão (lista PUBLIC do authGate: /, /login, /health, /polis e /apresentacao/*).
   * protected = com login configurado, sem sessão redireciona para /login; o harness visita
   *             logado como admin (E2E_ADMIN_PASSWORD) para testar a tela real.
   */
  access: 'public' | 'protected';
  area: string;
};

const DEFAULT_ROUTES: RouteCase[] = [
  { path: '/health', access: 'public', area: 'raiz' },
  { path: '/login', access: 'public', area: '_auth' },
  { path: '/', access: 'public', area: 'raiz' },
  { path: '/hub', access: 'protected', area: 'hub' },
  { path: '/sts5', access: 'protected', area: 'sts5' },
  { path: '/sts5?projeto=default', access: 'protected', area: 'sts5' },
  { path: '/sts5/system-thinking?projeto=default', access: 'protected', area: 'sts5' },
  { path: '/sts5/mapping?projeto=default', access: 'protected', area: 'sts5' },
  { path: '/sts5/modeling?projeto=default', access: 'protected', area: 'sts5' },
  { path: '/sts5/dynamics?projeto=default', access: 'protected', area: 'sts5' },
  { path: '/sts5/practice?projeto=default', access: 'protected', area: 'sts5' },
  { path: '/sts5/quali-quant?projeto=default', access: 'protected', area: 'sts5' },
  { path: '/organon', access: 'public', area: 'organon' },
  { path: '/polis', access: 'public', area: 'polis' },
  { path: '/polis/dashboard', access: 'protected', area: 'polis' },
  { path: '/polis/app', access: 'protected', area: 'polis' },
  { path: '/design-system', access: 'protected', area: 'design-system' },
  { path: '/apresentacao/', access: 'public', area: 'apresentacao' },
  { path: '/apresentacao/guiada', access: 'public', area: 'apresentacao' },
  { path: '/apresentacao/roteiro', access: 'public', area: 'apresentacao' },
  { path: '/apresentacao/app', access: 'public', area: 'apresentacao' },
  { path: '/projects', access: 'protected', area: 'projects' },
  { path: '/projects/default', access: 'protected', area: 'projects' },
  { path: '/projects/default/activities', access: 'protected', area: 'projects' },
  { path: '/projects/default/diagnostico', access: 'protected', area: 'projects' },
  { path: '/projects/default/runs', access: 'protected', area: 'projects' },
  { path: '/abap', access: 'protected', area: 'abap' },
  { path: '/abap/dashboard', access: 'protected', area: 'abap' },
  { path: '/abap/agent', access: 'protected', area: 'abap' },
  { path: '/abap/studio', access: 'protected', area: 'abap' },
  { path: '/abap/canvas', access: 'protected', area: 'abap' },
  { path: '/abap/showcase', access: 'protected', area: 'abap' },
  { path: '/admin/settings', access: 'protected', area: 'admin' },
];

export const ROUTES: RouteCase[] = process.env.E2E_ROUTES
  ? process.env.E2E_ROUTES.split(',').map((p) => ({ path: p.trim(), access: 'public' as const, area: 'env' }))
  : DEFAULT_ROUTES;

/** Rotas de página (sem endpoints JSON) para overflow e axe. */
export const PAGE_ROUTES = ROUTES.filter((r) => r.path !== '/health' && !r.path.startsWith('/api/'));
