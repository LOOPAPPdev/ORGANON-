import type { PatternId, TemplateId } from './templates';

/**
 * Route → Page Template → Pattern. Components and stories are derived from the code by scripts/catalog.mjs.
 * `pnpm showroom:check` fails when a route of apps/web/app/routes.ts is missing here.
 */
export interface RouteNote {
  template: TemplateId | null;
  patterns: readonly PatternId[];
  /** Chave em src/screens (07 Page Storyboard). */
  screen?: string;
  /** Rota sem tela própria: por quê. */
  noScreen?: string;
}

export const ROUTES: Record<string, RouteNote> = {
  '/': { template: null, patterns: [], noScreen: 'Só redireciona (/hub ou /polis).' },
  '/organon': { template: 'landing', patterns: ['navegacao', 'formularios', 'feedback'], screen: 'organon' },
  '/shell-index': { template: null, patterns: ['busca'], noScreen: 'JSON da busca global.' },
  '/login': { template: 'auth', patterns: ['formularios', 'erros'], screen: 'login' },
  '/logout': { template: 'auth', patterns: ['formularios'], screen: 'logout' },
  '/hub': { template: 'home', patterns: ['navegacao', 'busca'], screen: 'hub' },
  '/sts5': { template: 'home', patterns: ['navegacao', 'erros'], screen: 'sts5' },
  '/sts5/:domain': { template: 'detail', patterns: ['formularios', 'tabelas', 'feedback'], screen: 'sts5-modelagem' },
  '/design-system': { template: 'docs', patterns: ['navegacao'], screen: 'design-system' },
  '/admin': { template: null, patterns: [], noScreen: 'Redireciona para /admin/settings.' },
  '/admin/settings': { template: 'settings', patterns: ['formularios', 'tabelas', 'feedback'], screen: 'settings' },
  '/projects': { template: 'list', patterns: ['tabelas', 'formularios', 'modais', 'vazio'], screen: 'projects' },
  '/projects/:projectId': { template: 'detail', patterns: ['navegacao', 'erros'], screen: 'project' },
  '/projects/:projectId/activities': { template: 'list', patterns: ['filtros', 'tabelas', 'notificacoes', 'vazio'], screen: 'activities' },
  '/projects/:projectId/activities/:activityId': { template: 'detail', patterns: ['formularios', 'agentes', 'feedback'], screen: 'activity' },
  '/projects/:projectId/evidence': { template: 'list', patterns: ['tabelas', 'agentes', 'vazio'], screen: 'evidence' },
  '/projects/:projectId/sheets': { template: 'detail', patterns: ['tabelas', 'feedback', 'erros'], screen: 'sheets' },
  '/projects/:projectId/docs': { template: 'form', patterns: ['formularios', 'feedback', 'vazio'], screen: 'docs' },
  '/projects/:projectId/models': { template: 'list', patterns: ['formularios', 'vazio'], screen: 'models' },
  '/projects/:projectId/models/:modelId': { template: 'detail', patterns: ['navegacao', 'formularios'], screen: 'model' },
  '/projects/:projectId/diagnostico': { template: 'list', patterns: ['navegacao', 'vazio'], screen: 'diagnosticos' },
  '/projects/:projectId/diagnostico/:modelId/:parte?': { template: 'detail', patterns: ['formularios', 'tabelas', 'feedback'], screen: 'diagnostico-as-is' },
  '/projects/:projectId/runs': { template: 'list', patterns: ['tabelas', 'formularios', 'vazio'], screen: 'runs' },
  '/projects/:projectId/runs/:runId': { template: 'detail', patterns: ['agentes', 'formularios', 'feedback', 'erros'], screen: 'run' },
  '/projects/:projectId/studio': { template: 'detail', patterns: ['formularios', 'agentes'], screen: 'studio' },
  '/projects/:projectId/*': { template: 'error', patterns: ['erros'], screen: 'project-not-found' },
  '/abap': { template: 'home', patterns: ['navegacao'], screen: 'abap-home' },
  '/abap/dashboard': { template: 'dashboard', patterns: ['navegacao', 'feedback'], screen: 'abap-dashboard' },
  '/abap/agent': { template: 'detail', patterns: ['agentes', 'feedback'], screen: 'abap-agent' },
  '/abap/agent.zip': { template: null, patterns: [], noScreen: 'Download do plugin.' },
  '/abap/studio': { template: 'list', patterns: ['navegacao', 'vazio'], screen: 'abap-studio' },
  '/abap/canvas': { template: 'canvas', patterns: ['navegacao', 'agentes'], screen: 'abap-canvas' },
  '/abap/showcase': { template: 'docs', patterns: ['navegacao'], screen: 'abap-showcase' },
  '/abap/*': { template: 'error', patterns: ['erros'], screen: 'abap-not-found' },
  '/polis': { template: 'landing', patterns: ['navegacao', 'formularios'], screen: 'polis' },
  '/polis/dashboard': { template: 'workspace', patterns: ['agentes', 'navegacao', 'feedback'], screen: 'polis-dashboard' },
  '/polis/app': { template: 'workspace', patterns: ['agentes', 'navegacao', 'feedback'], screen: 'polis-dashboard' },
  '/polis/design-system': { template: null, patterns: [], noScreen: 'Redireciona para /design-system.' },
};
