import type { ComponentType } from 'react';
import { createRoutesStub, useActionData, useLoaderData } from 'react-router';
import * as f from '../fixtures/app';

interface RouteModule { default: ComponentType<Record<string, unknown>>; ErrorBoundary?: ComponentType; handle?: unknown }

/** The real route modules of apps/web. Lazy: each story loads only its own screen. */
const MODULES = import.meta.glob<RouteModule>(['../../../web/app/routes/**/*.tsx', '../../../web/app/layouts/app-layout.tsx', '!**/__tests__/**', '!**/_tests/**']);
const load = (file: string) => {
  const m = MODULES[`../../../web/app/${file}`];
  if (!m) throw new Error(`Tela inexistente em apps/web/app: ${file}`);
  return m();
};

interface Node { file: string; path?: string; data?: unknown; fail?: { status: number; message: string } }
export interface Screen { url: string; shell: boolean; chain: readonly Node[] }

const page = (url: string, file: string, data: unknown = null, path = url): Screen => ({ url, shell: true, chain: [{ file: `routes/${file}`, path, data }] });
const PID = f.PROJECT.id;
const project = (rest: string, file: string, data: unknown, path = rest): Screen => ({
  url: `/projects/${PID}${rest && `/${rest}`}`,
  shell: true,
  chain: [
    { file: 'routes/projects/$projectId.tsx', path: '/projects/:projectId', data: { project: f.PROJECT, staff: true } },
    { file: `routes/projects/${file}`, path: path || undefined, data },
  ],
});
const deny: Node['fail'] = { status: 403, message: 'Sem acesso ao projeto prj-09.' };

/** One entry per screen of the storyboard. Keys are referenced by src/registry/routes.ts. */
export const SCREENS = {
  hub: page('/hub', 'hub/index.tsx', { role: 'staff' }),
  sts5: page('/sts5', 'sts5/index.tsx', { open: null, projects: [{ id: PID, label: `${f.PROJECT.code} · ${f.PROJECT.name}` }] }),
  'sts5-estudo': page(`/sts5?projeto=${PID}`, 'sts5/index.tsx', { projects: [], open: { ...f.STUDY_VIEW, canRun: true, client: 'Cliente fictício', key: 'k' } }, '/sts5'),
  'sts5-vazio': page(`/sts5/dynamics?projeto=${PID}`, 'sts5/$domain.tsx', { ...f.STUDY_EMPTY, slug: 'dynamics' }, '/sts5/:domain'),
  'sts5-pensamento': page(`/sts5/system-thinking?projeto=${PID}`, 'sts5/$domain.tsx', { ...f.STUDY_VIEW, slug: 'system-thinking' }, '/sts5/:domain'),
  'sts5-modelagem': page(`/sts5/modeling?projeto=${PID}`, 'sts5/$domain.tsx', { ...f.STUDY_VIEW, slug: 'modeling' }, '/sts5/:domain'),
  'sts5-dinamica': page(`/sts5/dynamics?projeto=${PID}`, 'sts5/$domain.tsx', { ...f.STUDY_VIEW, slug: 'dynamics' }, '/sts5/:domain'),
  'sts5-pratica': page(`/sts5/practice?projeto=${PID}`, 'sts5/$domain.tsx', { ...f.STUDY_VIEW, slug: 'practice' }, '/sts5/:domain'),
  'sts5-sem-acesso': { url: '/sts5', shell: true, chain: [{ file: 'routes/sts5/index.tsx', path: '/sts5', fail: { status: 403, message: 'Sem permissão para esta ação.' } }] },
  login: page('/login', '_auth/login.tsx', f.LOGIN),
  'login-erro': page('/login', '_auth/login.tsx', { ...f.LOGIN, error: 'Usuário ou senha incorretos. Verifique e tente novamente.' }),
  logout: page('/logout', '_auth/logout.tsx', { email: 'pessoa@exemplo.test' }),
  'design-system': page('/design-system', 'design-system.tsx'),
  settings: page('/admin/settings', 'admin/settings.tsx', f.SETTINGS),
  organon: { ...page('/organon', 'organon/index.tsx'), shell: false },
  polis: page('/polis', 'polis/index.tsx'),
  'polis-dashboard': page('/polis/dashboard', 'polis/dashboard.tsx'),
  'polis-dashboard-falha': page('/polis/dashboard?speed=4&falha=p01.iceberg', 'polis/dashboard.tsx', null, '/polis/dashboard'),
  projects: page('/projects', 'projects/_index.tsx', f.PROJECTS),
  'projects-vazio': page('/projects', 'projects/_index.tsx', { ...f.PROJECTS, projects: [], staff: false, canDelete: false, canLink: false }),
  project: project('', '$projectId._index.tsx', { project: f.PROJECT, driveUrl: 'https://drive.example/acme', sheetUrl: null, events: [] }),
  'project-sem-acesso': { url: '/projects/prj-09', shell: true, chain: [{ file: 'routes/projects/$projectId.tsx', path: '/projects/:projectId', fail: deny }] },
  'project-not-found': { ...project('xyz', '$projectId.$.tsx', null, '*'), chain: [
    { file: 'routes/projects/$projectId.tsx', path: '/projects/:projectId', data: { project: f.PROJECT, staff: true } },
    { file: 'routes/projects/$projectId.$.tsx', path: '*', fail: { status: 404, message: 'Esta seção não existe neste projeto.' } },
  ] },
  activities: project('activities', '$projectId.activities.tsx', f.ACTIVITY_LIST),
  'activities-vazio': project('activities', '$projectId.activities.tsx', { ...f.ACTIVITY_LIST, activities: [], area: 'Design' }),
  activity: project('activities/ACT-03', '$projectId.activities.$activityId.tsx', f.activityDetail(true), 'activities/:activityId'),
  'activity-sem-evidencia': project('activities/ACT-03', '$projectId.activities.$activityId.tsx', f.activityDetail(false), 'activities/:activityId'),
  evidence: project('evidence', '$projectId.evidence.tsx', { projectId: PID, evidence: f.EVIDENCE }),
  sheets: project('sheets', '$projectId.sheets.tsx', f.SHEETS),
  'sheets-desconectada': project('sheets', '$projectId.sheets.tsx', { ...f.SHEETS, view: null, error: 'Google não conectado.', notConnected: true }),
  docs: project('docs', '$projectId.docs.tsx', f.DOCS),
  models: project('models', '$projectId.models.tsx', f.MODELS),
  model: project('models/FLW-01', '$projectId.models.$modelId.tsx', { project: f.PROJECT, model: f.FLOW, canWrite: true }, 'models/:modelId'),
  diagnosticos: project('diagnostico', '$projectId.diagnostico.tsx', f.DIAGNOSTICS),
  diagnostico: project('diagnostico/DIAG-01', '$projectId.diagnostico.$modelId.tsx', f.DIAGNOSTIC, 'diagnostico/:modelId/:parte?'),
  'diagnostico-vazio': project('diagnostico/DIAG-01/as-is', '$projectId.diagnostico.$modelId.tsx', { ...f.DIAGNOSTIC_EMPTY, part: 'as-is' }, 'diagnostico/:modelId/:parte?'),
  'diagnostico-as-is': project('diagnostico/DIAG-01/as-is', '$projectId.diagnostico.$modelId.tsx', { ...f.DIAGNOSTIC, part: 'as-is' }, 'diagnostico/:modelId/:parte?'),
  'diagnostico-to-be': project('diagnostico/DIAG-01/to-be', '$projectId.diagnostico.$modelId.tsx', { ...f.DIAGNOSTIC, part: 'to-be' }, 'diagnostico/:modelId/:parte?'),
  'diagnostico-execucao': project('diagnostico/DIAG-01/execucao', '$projectId.diagnostico.$modelId.tsx', f.DIAGNOSTIC_RUNNING, 'diagnostico/:modelId/:parte?'),
  'diagnostico-espera': project('diagnostico/DIAG-01/execucao', '$projectId.diagnostico.$modelId.tsx', f.DIAGNOSTIC_WAITING, 'diagnostico/:modelId/:parte?'),
  'diagnostico-resultado': project('diagnostico/DIAG-01/resultado', '$projectId.diagnostico.$modelId.tsx', { ...f.DIAGNOSTIC, part: 'resultado' }, 'diagnostico/:modelId/:parte?'),
  'run-processo': project(`runs/${f.RUN_DETAIL.run.id}`, '$projectId.runs.$runId.tsx', f.RUN_PROCESS, 'runs/:runId'),
  runs: project('runs', '$projectId.runs.tsx', f.RUNS),
  'runs-sem-cliente': project('runs', '$projectId.runs.tsx', f.RUNS_SEM_CLIENTE),
  run: project(`runs/${f.RUN_DETAIL.run.id}`, '$projectId.runs.$runId.tsx', f.RUN_DETAIL, 'runs/:runId'),
  'run-pacote': project(`runs/${f.RUN_DETAIL.run.id}`, '$projectId.runs.$runId.tsx', f.RUN_PACKAGE, 'runs/:runId'),
  'run-falhou': project(`runs/${f.RUN_DETAIL.run.id}`, '$projectId.runs.$runId.tsx', f.RUN_FAILED, 'runs/:runId'),
  studio: project('studio', '$projectId.studio.tsx', f.STUDIO),
  'abap-home': page('/abap', 'abap/home.tsx', { staff: true }),
  'abap-dashboard': page('/abap/dashboard', 'abap/dashboard.tsx', f.DASHBOARD),
  'abap-agent': page('/abap/agent', 'abap/agent.tsx', f.AGENT_PAGE),
  'abap-studio': page('/abap/studio', 'abap/studio-index.tsx', { projects: [f.PROJECT] }),
  'abap-canvas': page('/abap/canvas', 'abap/canvas.tsx', f.CANVAS),
  'abap-showcase': page('/abap/showcase', 'abap/showcase.tsx'),
  'abap-not-found': page('/abap/xyz', 'abap/splat.tsx', { notFound: true }, '/abap/*'),
} as const satisfies Record<string, Screen>;
export type ScreenId = keyof typeof SCREENS;

/** Loads the real modules and mounts them with the same nesting as apps/web/app/routes.ts. */
export async function loadScreen(id: ScreenId): Promise<ComponentType> {
  const s: Screen = SCREENS[id];
  const mods = await Promise.all(s.chain.map((n) => load(n.file)));
  type Stub = Parameters<typeof createRoutesStub>[0][number];
  const wrap = (C: RouteModule['default']) => function RouteScreen() { return <C loaderData={useLoaderData()} actionData={useActionData()} />; };
  const node = (n: Node, m: RouteModule, children?: Stub[]): Stub => ({
    path: n.path,
    index: n.path === undefined,
    Component: wrap(m.default),
    ErrorBoundary: m.ErrorBoundary,
    HydrateFallback: () => null,
    handle: m.handle,
    loader: () => {
      if (n.fail) throw new Response(JSON.stringify({ message: n.fail.message }), { status: n.fail.status });
      return n.data ?? null;
    },
    action: () => null,
    children,
  }) as Stub;
  let tree: Stub | undefined;
  for (let i = s.chain.length - 1; i >= 0; i--) tree = node(s.chain[i] as Node, mods[i] as RouteModule, tree && [tree]);
  const away: Stub = { path: '*', Component: () => <p className="p-[var(--space-6)] text-body text-muted">Outra rota do app (fora desta história).</p> };
  if (!s.shell) return withUrl(createRoutesStub([tree as Stub, away]), s.url);
  const layout = await load('layouts/app-layout.tsx');
  const shell = { id: 'shell', Component: wrap(layout.default), HydrateFallback: () => null, loader: () => ({ account: id.startsWith('login') ? null : f.ACCOUNT }), children: [tree, away] } as Stub;
  return withUrl(createRoutesStub([shell]), s.url);
}

function withUrl(Stub: ReturnType<typeof createRoutesStub>, url: string): ComponentType {
  return function ScreenAt() { return <Stub initialEntries={[url]} />; };
}
