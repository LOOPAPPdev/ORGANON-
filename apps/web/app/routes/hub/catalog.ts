import { ROLE_MATRIX, type Action, type Role } from '@organon/permissions';

/**
 * Central route catalog for `/hub` (owner decision 2026-12-21: "um dashboard central com todas as rotas").
 * One entry per screen. `tests` checks that every entry matches a real route of app/routes.ts
 * and that every static route of app/routes.ts is listed here.
 */
export type HubAccess = 'publica' | 'login';

export interface HubLink {
  href: string;
  title: string;
  desc: string;
  access: HubAccess;
  /** Action the role needs. Default for `login` links: `project.read`. */
  requires?: Action;
  /** Resource route (file download or JSON): opens as a normal document, not a client navigation. */
  document?: boolean;
}

export interface HubGroup {
  id: string;
  title: string;
  desc: string;
  links: readonly HubLink[];
}

/** Project used for the project-scoped links (protected platform project, always present). */
export const HUB_PROJECT = 'default';
const p = (rest = '') => `/projects/${HUB_PROJECT}${rest}`;

export const HUB_GROUPS: readonly HubGroup[] = [
  {
    id: 'organon',
    title: 'ORGANON',
    desc: 'Marca central e design system único. POLIS, ABAP e EOP são subprodutos.',
    links: [
      { href: '/organon', title: 'ORGANON Landing Page', desc: 'Conversão: solicitação de diagnóstico gratuito.', access: 'publica' },
      { href: '/design-system', title: 'Design System ORGANON', desc: 'Marca, tokens, primitives, estados e docs.', access: 'login' },
      { href: '/polis/design-system', title: 'Endereço antigo do DS', desc: 'Redireciona para /design-system.', access: 'login' },
    ],
  },
  {
    id: 'sts5',
    title: 'STS5',
    desc: 'Pensamento sistêmico em seis domínios.',
    links: [
      { href: '/sts5', title: 'Área STS5', desc: 'Domínios do método e acesso ao workspace.', access: 'login', requires: 'model.read' },
    ],
  },
  {
    id: 'polis',
    title: 'POLIS',
    desc: 'Subproduto ORGANON: landing e workspace da pauta legislativa (SOT).',
    links: [
      { href: '/polis', title: 'Landing POLIS', desc: 'Página institucional do produto.', access: 'publica' },
      { href: '/polis/dashboard', title: 'Workspace POLIS', desc: 'As 6 fases da pauta PL 123/2025.', access: 'login' },
      { href: '/polis/app', title: 'Workspace (alias /app)', desc: 'Mesmo workspace, caminho legado.', access: 'login' },
    ],
  },
  {
    id: 'apresentacao',
    title: 'Apresentação CleanSea',
    desc: 'Clone do protótipo clema, com o design system próprio (ADR-0003).',
    links: [
      { href: '/apresentacao/', title: 'Painel da apresentação', desc: 'Escolha entre guiada, roteiro e protótipo.', access: 'publica', document: true },
      { href: '/apresentacao/guiada', title: 'Apresentação guiada', desc: '12 etapas automáticas, voz opcional.', access: 'publica', document: true },
      { href: '/apresentacao/roteiro', title: 'Roteiro do apresentador', desc: 'Tempos, perguntas e respostas prontas.', access: 'publica', document: true },
      { href: '/apresentacao/app', title: 'Protótipo livre', desc: 'App navegável com os 5 papéis.', access: 'publica', document: true },
    ],
  },
  {
    id: 'projetos',
    title: 'Projetos',
    desc: `Governança por cliente. Links do projeto usam "${HUB_PROJECT}".`,
    links: [
      { href: '/projects', title: 'Lista de projetos', desc: 'Todos os projetos de clientes.', access: 'login' },
      { href: p(), title: 'Visão do projeto', desc: 'Resumo, progresso e próximo passo.', access: 'login' },
      { href: p('/activities'), title: 'Atividades', desc: 'ACT-01 a ACT-14 e seus estados.', access: 'login' },
      { href: p('/evidence'), title: 'Evidências', desc: 'Provas que sustentam cada atividade.', access: 'login' },
      { href: p('/sheets'), title: 'Planilha', desc: 'Sincronização com o Google Sheets.', access: 'login' },
      { href: p('/docs'), title: 'Documentos', desc: 'Documentos do Drive do projeto.', access: 'login' },
      { href: p('/models'), title: 'Modelos', desc: 'Diagnóstico, organogramas e fluxos.', access: 'login' },
      { href: p('/runs'), title: 'Execuções', desc: 'Execuções gravadas, aprovações e entregáveis.', access: 'login', requires: 'run.read' },
      { href: p('/studio'), title: 'Studio do projeto', desc: 'Área compartilhada com convidados.', access: 'login' },
    ],
  },
  {
    id: 'abap',
    title: 'ABAP',
    desc: 'Plataforma de serviços da consultoria.',
    links: [
      { href: '/abap', title: 'Início ABAP', desc: 'Atalhos da plataforma.', access: 'login' },
      { href: '/abap/dashboard', title: 'Dashboard ABAP', desc: 'Progresso, sinalizações e próximo gate.', access: 'login' },
      { href: '/abap/agent', title: 'Agente do cliente', desc: 'Gerar o plugin do Claude do cliente.', access: 'login', requires: 'agent.generate' },
      { href: '/abap/agent.zip', title: 'Baixar agente (.zip)', desc: 'Arquivo do plugin gerado.', access: 'login', requires: 'agent.generate', document: true },
      { href: '/abap/studio', title: 'Studios', desc: 'Studios de todos os projetos.', access: 'login' },
      { href: '/abap/canvas', title: 'Canvas', desc: 'Infográfico, BPMN, organograma e diagrama.', access: 'login' },
      { href: '/abap/showcase', title: 'Catálogo de componentes', desc: 'Componentes do @organon/ui em uso.', access: 'login' },
    ],
  },
  {
    id: 'sistema',
    title: 'Sistema',
    desc: 'Administração, sessão e saúde do serviço.',
    links: [
      { href: '/admin/settings', title: 'Configurações', desc: 'Integrações, tokens e conexões.', access: 'login', requires: 'settings.manage' },
      { href: '/login', title: 'Entrar', desc: 'Tela de login.', access: 'publica' },
      { href: '/logout', title: 'Sair', desc: 'Encerrar a sessão.', access: 'login' },
      { href: '/health', title: 'Saúde do serviço', desc: 'Resposta JSON do Worker.', access: 'publica', document: true },
    ],
  },
];

export const HUB_LINKS: readonly HubLink[] = HUB_GROUPS.flatMap((g) => g.links);

/** Groups with only the links the role may open; an empty group disappears. */
export function hubGroupsFor(role: Role): HubGroup[] {
  const allowed = ROLE_MATRIX[role];
  return HUB_GROUPS.map((g) => ({ ...g, links: g.links.filter((l) => l.access === 'publica' || allowed.has(l.requires ?? 'project.read')) })).filter((g) => g.links.length > 0);
}
