/** FICTITIOUS data for the storyboard. Same shapes as the loaders of apps/web (and their tests). No client data. */
import { applyDesign, compileProcess, newDesign, type DesignCommand } from '@organon/abap-core/process';
import { applyCommand, compilePackage, newStudy, type StudyCommand } from '@organon/abap-core/sts5';
export const PROJECT = { id: 'prj-02-acme', code: 'PRJ-02', name: 'Acme' };
export const ACCOUNT = { label: 'pessoa@exemplo.test', canLogout: true };

const TITLES = ['Kick-off e escopo', 'Diagnóstico AS-IS', 'Arquitetura da solução', 'Inventário de dados', 'Mapa de processos', 'Design da interface', 'Plano de agentes', 'Protótipo navegável', 'Validação com usuários', 'Treinamento'];
const STATUS = ['DONE', 'IN REVIEW', 'IN PROGRESS', 'BLOCKED', 'NOT STARTED', 'IN PROGRESS', 'PREPARED', 'NOT STARTED', 'NOT STARTED', 'NOT STARTED'];
const AREAS = ['Product', 'Engineering', 'Design', 'Data'];
export const ACTIVITIES = TITLES.map((title, i) => ({
  id: `ACT-${String(i + 1).padStart(2, '0')}`,
  title,
  area: AREAS[i % AREAS.length] as string,
  dependencyId: i === 0 ? null : `ACT-${String(i).padStart(2, '0')}`,
  status: STATUS[i] as string,
  evidenceCount: i < 2 ? 2 - i : 0,
  flag: i === 3 ? 'BLOCKED' : i === 1 ? 'NO EVIDENCE' : null,
}));

const impact = { activities: 14, project_models: 1, client_plugins: 0, evidence: 3 };
export const PROJECTS = {
  staff: true, canDelete: true, canLink: true, justDeleted: null, justCreated: null,
  projects: [
    { id: 'default', code: null, name: 'Plataforma', status: 'active', driveUrl: null, sheetUrl: null, usesServerSheet: true, impact: null },
    { ...PROJECT, status: 'active', driveUrl: 'https://drive.example/acme', sheetUrl: null, usesServerSheet: false, impact },
  ],
  deletions: [], templates: [],
};

export const ACTIVITY_LIST = {
  projectId: PROJECT.id, total: 14, activities: ACTIVITIES, area: '', flag: '', areas: AREAS, flags: ['BLOCKED', 'NO EVIDENCE'],
  bulkStatuses: ['NOT STARTED', 'IN PROGRESS', 'BLOCKED'], canWrite: true,
};

export const activityDetail = (evidence: boolean) => ({
  projectId: PROJECT.id,
  activity: {
    id: 'ACT-03', title: 'Arquitetura da solução', phase: 'P1', area: 'Engineering', objective: 'Definir módulos, integrações e limites.', deliverable: 'Documento de arquitetura', tutorial: '', knowledge: '', tool: '',
    owner: 'Ana', priority: 'High', due: null, reference: 'https://exemplo.test', acceptance: 'Revisado por uma pessoa da equipe.', status: 'IN REVIEW', flag: null, effectivelyDone: false, dependencySatisfied: true, evidenceCount: evidence ? 1 : 0,
  },
  dependency: null, dependents: [],
  evidence: evidence ? [{ id: 1, kind: 'link', ref: 'https://exemplo.test/pr/1', note: null, createdBy: 'ana', createdAt: '2026-12-01' }] : [],
  events: [], statuses: ['NOT STARTED', 'IN PROGRESS', 'BLOCKED', 'PREPARED', 'IN REVIEW', 'APPROVED', 'VERIFIED', 'DONE'],
  evidenceKinds: ['link', 'commit', 'file', 'text'], canWrite: true, canComplete: true,
});

export const EVIDENCE = [
  { id: 1, activityId: 'ACT-01', kind: 'link', ref: 'https://exemplo.test/ata', note: 'Ata do kick-off', createdBy: 'ana', createdAt: '2026-12-01' },
  { id: 2, activityId: 'ACT-01', kind: 'commit', ref: 'abc123', note: null, createdBy: 'bia', createdAt: '2026-12-02' },
  { id: 3, activityId: 'ACT-02', kind: 'text', ref: 'Entrevista com a área de compras', note: null, createdBy: 'ana', createdAt: '2026-12-04' },
];

export const SHEETS = {
  projectId: PROJECT.id, mode: 'preview', modes: ['auto', 'preview'], canSync: true, sourceKind: 'google', connectUrl: '/auth/sheets/connect?returnTo=x', spreadsheetUrl: null, connection: null, connected: false,
  view: {
    source: { kind: 'google', label: 'Google Sheets' }, readAt: '2026-12-21T10:00:00Z', invalidEvidence: [], rowCount: 14,
    plan: {
      changes: [{ activityId: 'ACT-01', field: 'status', from: 'NOT STARTED', to: 'IN PROGRESS' }],
      conflicts: [{ activityId: 'ACT-02', field: 'owner', from: 'Ana', to: 'Bia', base: 'Caio' }],
      evidence: [], issues: [], unknownIds: [], missingIds: [],
    },
  },
  error: null, notConnected: false,
};

export const DOCS = { project: PROJECT, folderUrl: null, canWrite: true, canLink: true, connectUrl: '/auth/sheets/connect', events: [], opened: null, files: [], error: null, reason: null };

export const FLOW = {
  id: 'FLW-01', kind: 'flow', title: 'Fluxo de compras', status: 'rascunho', source: 'import:flw.json', updatedAt: '2026-12-02T10:00:00Z', updatedBy: 'ana', templateId: null,
  data: {
    id: 'FLW-01', title: 'Fluxo de compras', version: '1.0', type: 'AS-IS', status: 'rascunho', context: {}, phases: [],
    steps: [
      { id: 'S1', number: 1, title: 'Pedir', detail: '', owner: 'Ana', output: 'Pedido', source: 'doc', area: 'Compras' },
      { id: 'S2', number: 2, title: 'Aprovar', detail: '', owner: 'Bia', output: 'Aprovação', source: 'doc', area: 'Financeiro' },
      { id: 'S3', number: 3, title: 'Comprar', detail: '', owner: 'Caio', output: 'Nota fiscal', source: 'doc', area: 'Compras' },
    ],
    documents: [], assumptions: ['Volume estável'], outstanding: [],
  },
};

export const MODELS = {
  project: PROJECT, canWrite: true, templates: [{ id: 'diag', name: 'Diagnóstico de processos', version: '1', outputs: ['AS-IS'], stages: ['A · Contexto'] }],
  models: [
    { id: 'DIAG-01', kind: 'diagnostic', title: 'Diagnóstico', status: 'rascunho', updatedAt: '2026-12-01T10:00', updatedBy: 'ana' },
    { id: 'FLW-01', kind: 'flow', title: 'Fluxo de compras', status: 'rascunho', updatedAt: '2026-12-02T10:00', updatedBy: 'ana' },
  ],
};

export const STUDIO = {
  project: PROJECT, staff: true, canArchive: false, artifacts: [], selected: null,
  members: [{ email: 'cliente@exemplo.test', role: 'client', status: 'active', invitedAt: '2026-12-01', acceptedAt: null }],
};

const ABAP_PROJECTS = [{ id: 'default', code: null, name: 'Plataforma' }, PROJECT];
export const DASHBOARD = {
  project: PROJECT, projects: ABAP_PROJECTS, banner: null,
  dashboard: {
    overall: { done: 3, total: 14, ratio: 3 / 14 },
    byArea: [
      { area: 'Governança', done: 2, total: 4, ratio: 0.5, inProgress: 1, blocked: 0, gatePassed: false },
      { area: 'Dados', done: 3, total: 3, ratio: 1, inProgress: 0, blocked: 0, gatePassed: true },
      { area: 'Engenharia', done: 1, total: 5, ratio: 0.2, inProgress: 2, blocked: 1, gatePassed: false },
    ],
    byStatus: {}, flags: [{ id: 'ACT-04', flag: 'BLOCKED' }, { id: 'ACT-02', flag: 'NO EVIDENCE' }], phaseGates: [],
    nextGate: { phase: 'F1', activityIds: ['ACT-01', 'ACT-02'], openIds: ['ACT-02'], passed: false },
  },
};

const AGENT = {
  revision: 2, name: 'prj-02-acme-agent', version: '1.0.1', generator: '1', createdAt: '2026-12-20T10:15:00.000Z', createdBy: 'pessoa@exemplo.test', hash: 'h2', projectId: PROJECT.id,
  files: [{ path: 'skills/contexto/SKILL.md', content: '# Contexto do cliente (fictício)' }, { path: 'agents/analista.md', content: '# Analista de entregáveis' }],
};
export const AGENT_PAGE = {
  project: PROJECT, projects: ABAP_PROJECTS, models: [{ id: 'DIAG-01', kind: 'diagnostic' }], agent: AGENT,
  diff: { changed: ['agents/analista.md'], added: ['skills/contexto/SKILL.md'], removed: [] },
  history: [AGENT, { ...AGENT, revision: 1, version: '1.0.0', hash: 'h1' }],
};

export const CANVAS = {
  project: PROJECT, projects: ABAP_PROJECTS,
  graphs: [{
    id: 'gov', title: 'PRJ-02 · Acme', status: 'operacional', lanes: ['Governança', 'Engenharia'], groups: [{ id: 'F1', label: 'Fase 1' }], notes: [],
    nodes: [
      { id: 'ACT-01', type: 'process', label: 'Kick-off', subtitle: 'ACT-01', lane: 'Governança', group: 'F1', order: 1, status: 'DONE', data: { owner: 'Ana' }, href: '/projects/prj-02-acme/activities/ACT-01' },
      { id: 'ACT-02', type: 'process', label: 'Diagnóstico', subtitle: 'ACT-02', lane: 'Governança', group: 'F1', order: 2, status: 'IN PROGRESS', unvalidated: true, data: { owner: 'Bia' } },
      { id: 'ACT-03', type: 'process', label: 'Arquitetura', subtitle: 'ACT-03', lane: 'Engenharia', group: 'F1', order: 3, status: 'NOT STARTED', data: { owner: 'Ana' } },
    ],
    edges: [{ id: 'e1', from: 'ACT-01', to: 'ACT-02', kind: 'dependency' }, { id: 'e2', from: 'ACT-02', to: 'ACT-03', kind: 'dependency' }],
  }],
};

export const SETTINGS = {
  user: { mode: 'password', email: 'pessoa@exemplo.test' }, environment: 'development', auth: 'password', googleConfigured: true, allowedCount: 2, spreadsheetUrl: null,
  project: { id: 'default', code: null, name: 'Plataforma' }, range: 'DATA_Activities!A1:R200', connection: null, mode: 'preview', tokens: [], mcpUrl: 'https://organon.example/mcp',
};
export const LOGIN = { auth: 'password', missing: [], error: null, loggedOut: false, returnTo: '/hub', askUser: true };

// ---------- Execuções gravadas (dados fictícios) ----------
const RUN_ID = '00000000-0000-4000-8000-000000000001';
const WORKFLOW = { id: 'roadmap-from-governance', version: 1, title: 'E5 · Roadmap', description: 'Lê as atividades do projeto, monta o roadmap por fase, espera a sua aprovação e grava a versão.' };
const runRow = (n: number, status: string) => ({ id: `${RUN_ID.slice(0, -1)}${n}`, workflowId: WORKFLOW.id, version: 1, status, createdBy: 'pessoa@exemplo.test', createdAt: `2026-12-0${n}T10:00:00Z` });
export const RUNS = {
  project: PROJECT, client: { id: 'acme', name: 'Acme' }, clients: [], canLink: true, canRun: true, workflows: [WORKFLOW], key: 'exemplo-0001',
  runs: [runRow(4, 'WAITING_APPROVAL'), runRow(3, 'COMPLETED'), runRow(2, 'FAILED'), runRow(1, 'CANCELLED')],
  deliverables: [{ id: 'roadmap', type: 'E5', title: 'Roadmap do projeto', version: 2, status: 'approved', runId: runRow(3, '').id, createdAt: '2026-12-03T10:02:00Z', reviewedBy: 'pessoa@exemplo.test' }],
};
export const RUNS_SEM_CLIENTE = { ...RUNS, client: null, clients: [{ id: 'exemplo', name: 'Cliente de exemplo' }], runs: [], deliverables: [] };

const roadmapItem = (a: (typeof ACTIVITIES)[number], i: number) => ({ id: a.id, phase: i < 5 ? 'Fase 1' : 'Fase 2', title: a.title, owner: 'Ana', status: a.status, due: i % 3 === 0 ? '2027-01-15' : null, dependsOn: i > 0 ? `ACT-${String(i).padStart(2, '0')}` : null, deliverable: 'Documento', evidence: 0 });
const ROADMAP_ITEMS = ACTIVITIES.map(roadmapItem);
const EVENTS: readonly [string, Record<string, unknown>, string?][] = [
  ['run.started', { title: WORKFLOW.title }, 'pessoa@exemplo.test'],
  ['step.started', { title: 'Ler as atividades' }],
  ['tool.requested', { tool: 'governance.read' }],
  ['message.delta', { text: '10 atividades lidas' }],
  ['step.completed', { title: 'Ler as atividades' }],
  ['step.started', { title: 'Montar o roadmap' }],
  ['step.completed', { title: 'Montar o roadmap' }],
  ['step.started', { title: 'Aprovar o roadmap' }],
  ['approval.required', { summary: 'Gravar o roadmap com 2 fases e 10 atividades (6 sem prazo).' }],
];
export const RUN_DETAIL = {
  projectId: PROJECT.id, title: WORKFLOW.title, canRun: true, canApprove: true,
  run: { id: RUN_ID, status: 'WAITING_APPROVAL', version: 1, errorCode: null, resumable: false, createdBy: 'pessoa@exemplo.test', createdAt: '2026-12-04T10:00:00Z' },
  steps: [
    { id: 'ler', title: 'Ler as atividades', kind: 'skill', agent: 'Montador de roadmap', state: 'done' },
    { id: 'montar', title: 'Montar o roadmap', kind: 'skill', agent: 'Montador de roadmap', state: 'done' },
    { id: 'revisar', title: 'Aprovar o roadmap', kind: 'approval', agent: null, state: 'current' },
    { id: 'gravar', title: 'Gravar a versão', kind: 'skill', agent: 'Montador de roadmap', state: 'pending' },
  ],
  approval: { id: 'apr-1', summary: 'Gravar o roadmap com 2 fases e 10 atividades (6 sem prazo).' },
  roadmap: {
    title: 'Roadmap do projeto',
    phases: ['Fase 1', 'Fase 2'].map((name) => ({ name, items: ROADMAP_ITEMS.filter((i) => i.phase === name) })),
    gaps: { withoutDue: ROADMAP_ITEMS.filter((i) => !i.due).map((i) => i.id), withoutOwner: [] },
  },
  events: EVENTS.map(([type, payload, actorId], i) => ({ eventId: `e${i + 1}`, runId: RUN_ID, tenantId: 'acme', projectId: PROJECT.id, sequence: i + 1, type, occurredAt: '2026-12-04T10:00:00Z', payload, ...(actorId ? { actorId } : {}) })),
};
export const RUN_FAILED = {
  ...RUN_DETAIL, approval: null, roadmap: null,
  run: { ...RUN_DETAIL.run, status: 'FAILED', errorCode: 'step_timeout', resumable: true },
  steps: RUN_DETAIL.steps.map((s, i) => ({ ...s, state: i === 0 ? 'done' : i === 1 ? 'current' : 'pending' })),
  events: [...RUN_DETAIL.events.slice(0, 6), { ...RUN_DETAIL.events[6]!, type: 'run.failed', payload: { code: 'step_timeout' } }],
};

// Estudo STS5: empresa fictícia, montada pelos mesmos comandos do produto.
const h = { basis: 'hipotese' };
const STUDY_STEPS: StudyCommand[] = [
  { op: 'set', section: 'problem', value: { statement: 'O prazo de entrega cresce todo mês.', affected: 'Clientes e equipe de operação.' }, revision: 0 },
  { op: 'set', section: 'boundary', value: { inside: ['Vendas', 'Operação', 'Compras'], outside: ['Transporte de terceiros'] }, revision: 0 },
  { op: 'set', section: 'iceberg', value: { events: ['Pedido entregue com atraso'], patterns: ['Atraso cresce no fim do mês'], structures: ['Meta de venda sem limite de capacidade'], mental: ['Todo pedido é urgente'] }, revision: 0 },
  ...['Operação', 'Vendas', 'Cliente'].map((name): StudyCommand => ({ op: 'add', list: 'actors', item: { name } })),
  { op: 'add', list: 'ties', item: { from: 'A3', to: 'A2', label: 'cobra prazo', ...h } },
  { op: 'add', list: 'ties', item: { from: 'A2', to: 'A1', label: 'pede urgência', basis: 'fato', source: 'Entrevista fictícia' } },
  ...['Pedidos em atraso', 'Horas extras', 'Cansaço', 'Erros', 'Retrabalho'].map((name): StudyCommand => ({ op: 'add', list: 'factors', item: { name, ...h } })),
  { op: 'add', list: 'links', item: { from: 'V6', to: 'V7', polarity: '+', ...h } },
  { op: 'add', list: 'links', item: { from: 'V7', to: 'V6', polarity: '-', ...h } },
  { op: 'add', list: 'links', item: { from: 'V7', to: 'V8', polarity: '+', delay: true, ...h } },
  { op: 'add', list: 'links', item: { from: 'V8', to: 'V9', polarity: '+', ...h } },
  { op: 'add', list: 'links', item: { from: 'V9', to: 'V10', polarity: '+', ...h } },
  { op: 'add', list: 'links', item: { from: 'V10', to: 'V6', polarity: '+', ...h } },
  { op: 'set', section: 'hypothesis', value: { statement: 'A hora extra alivia hoje, cansa a equipe e devolve o atraso depois.' }, revision: 0 },
  { op: 'add', list: 'stocks', item: { name: 'Pedidos na fila', unit: 'pedidos', initial: 120, ...h } },
  { op: 'add', list: 'flows', item: { name: 'Pedidos novos', from: null, to: 'S17', rate: 'constante', value: 40, ...h } },
  { op: 'add', list: 'flows', item: { name: 'Entregas', from: 'S17', to: null, rate: 'proporcional', of: 'S17', value: 0.25, ...h } },
  { op: 'add', list: 'scenarios', item: { name: 'Entregar mais', flow: 'F19', percent: 40, assumption: 'Uma pessoa a mais na operação' } },
  { op: 'add', list: 'scenarios', item: { name: 'Vender menos', flow: 'F18', percent: -20, assumption: 'Limite de pedidos por semana' } },
  { op: 'add', list: 'interventions', item: { problem: 'Atraso no fim do mês', mechanism: 'L13', point: 9, action: 'Limitar horas extras', effect: 'Menos cansaço em 60 dias', assumption: 'A demanda não sobe', criterion: 'Erros por semana', source: 'Entrevista fictícia' } },
];
const STUDY = STUDY_STEPS.reduce(applyCommand, newStudy(PROJECT.name));
export const STUDY_VIEW = { project: PROJECT, study: STUDY, saved: { at: '2026-12-04T10:00:00Z', by: 'pessoa@exemplo.test' }, canWrite: true };
export const STUDY_EMPTY = { project: PROJECT, study: newStudy(PROJECT.name), saved: null, canWrite: true };
export const RUN_PACKAGE = {
  ...RUN_DETAIL, title: 'E8 · Pacote STS5', roadmap: null, pack: compilePackage(STUDY),
  approval: { ...RUN_DETAIL.approval, summary: 'Gravar o pacote STS5. Atores: 3. Laços: 2. Intervenções: 1. Lacunas: 2.' },
};

// Diagnóstico AS-IS / TO-BE: empresa fictícia, montada pelos mesmos comandos do produto.
const DESIGN_STEPS: DesignCommand[] = [
  { op: 'add', list: 'steps', item: { name: 'Receber pedido por e-mail', actor: 'Vendas', minutes: 10, basis: 'fato', source: 'Entrevista fictícia' } },
  { op: 'add', list: 'steps', item: { name: 'Digitar pedido na planilha', actor: 'Vendas', minutes: 20, ...h } },
  { op: 'add', list: 'steps', item: { name: 'Pedido está completo?', kind: 'decisao', actor: 'Operação', minutes: 5, no: 'P1', ...h } },
  { op: 'add', list: 'steps', item: { name: 'Conferir de novo', actor: 'Financeiro', minutes: 15, ...h } },
  { op: 'add', list: 'steps', item: { name: 'Separar e entregar', actor: 'Operação', minutes: 30, ...h } },
  { op: 'add', list: 'systems', item: { name: 'Planilha de pedidos', use: 'Registro dos pedidos', link: 'manual', ...h } },
  { op: 'add', list: 'problems', item: { text: 'O mesmo pedido é digitado duas vezes', step: 'P2', ...h } },
  { op: 'add', list: 'problems', item: { text: 'A conferência se repete', step: 'P4', ...h } },
  { op: 'add', list: 'changes', item: { kind: 'automatizar', step: 'P2', system: 'T6', minutes: 1, solves: 'G7', effect: 'Menos digitação', assumption: 'O pedido chega em formulário', criterion: 'Minutos por pedido' } },
  { op: 'add', list: 'changes', item: { kind: 'remover', step: 'P4', solves: 'G8', effect: 'Uma conferência só', assumption: 'A primeira conferência basta', criterion: 'Erros por mês' } },
  { op: 'add', list: 'changes', item: { kind: 'incluir', step: 'P5', name: 'Avisar o cliente', actor: 'Vendas', minutes: 2, effect: 'Cliente informado', assumption: 'O contato está atualizado', criterion: 'Reclamações por mês' } },
];
const DESIGN = DESIGN_STEPS.reduce((d, c) => applyDesign(d, c, newDesign), newDesign());
export const DIAGNOSTIC = {
  project: PROJECT, id: 'DIAG-01', part: '', name: 'Pedidos', organization: 'Empresa fictícia', perMonth: 120, design: DESIGN, known: 0, progress: { answered: 14, total: 18 },
  levers: [], saved: { at: '2026-12-04T10:00:00Z', by: 'pessoa@exemplo.test' }, hasClient: true, canWrite: true, canRun: true, key: 'k',
};
const TASK = { decision: false, auto: false, answer: null, note: null, decidedBy: 'pessoa@exemplo.test', decidedAt: '2026-12-04T10:20:00Z', status: 'done' };
const CASE = { version: 1, error: null, createdBy: 'pessoa@exemplo.test', createdAt: '2026-12-04T10:10:00Z', finishedAt: null, waiting: false };
export const DIAGNOSTIC_RUNNING = {
  ...DIAGNOSTIC, part: 'execucao',
  execution: {
    configured: true, changed: false, canRun: true,
    versions: [{ id: 'v1', version: 1, name: 'Pedidos', status: 'published', error: null, publishedBy: 'pessoa@exemplo.test', createdAt: '2026-12-04T10:00:00Z', steps: 5 }],
    instances: [
      { ...CASE, id: 'c2', title: 'Pedido 42', status: 'active', tasks: [
        { ...TASK, id: 't1', step: 'P1', name: 'Receber pedido por e-mail', actor: 'Vendas' },
        { ...TASK, id: 't2', step: 'P2', name: 'Digitar pedido na planilha', actor: 'Vendas', auto: true },
        { ...TASK, id: 't3', step: 'P3', name: 'Pedido está completo?', actor: 'Operação', decision: true, status: 'open', decidedBy: null, decidedAt: null },
      ] },
      { ...CASE, id: 'c1', title: 'Pedido 41', status: 'cancelled', finishedAt: '2026-12-04T10:30:00Z', tasks: [{ ...TASK, id: 't0', step: 'P1', name: 'Receber pedido por e-mail', actor: 'Vendas', status: 'cancelled', decidedBy: null }] },
    ],
  },
};
export const DIAGNOSTIC_WAITING = { ...DIAGNOSTIC_RUNNING, execution: { ...DIAGNOSTIC_RUNNING.execution, canRun: false, instances: [{ ...CASE, id: 'c3', title: 'Pedido 43', status: 'starting', waiting: true, error: 'O Flowable não respondeu.', tasks: [] }] } };
export const DIAGNOSTIC_EMPTY = { ...DIAGNOSTIC, design: newDesign(), known: 4 };
export const DIAGNOSTICS = { project: PROJECT, canWrite: true, items: [{ id: 'DIAG-01', name: 'Pedidos', organization: 'Empresa fictícia', steps: 5, changes: 3, updatedAt: '2026-12-04T10:00:00Z', updatedBy: 'pessoa@exemplo.test' }] };
export const RUN_PROCESS = {
  ...RUN_DETAIL, title: 'E4 · TO-BE', roadmap: null, process: compileProcess(DESIGN, 'to-be', { id: 'DIAG-01', name: 'Pedidos', organization: 'Empresa fictícia', perMonth: 120 }),
  approval: { ...RUN_DETAIL.approval, summary: 'Gravar o TO-BE. Etapas: 5 hoje, 5 depois. Mudanças: 3. Lacunas: 0.' },
};
