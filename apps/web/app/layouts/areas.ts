import { ROLE_MATRIX, type Action, type Role } from '@organon/permissions';
import type { SemanticIconName } from '@organon/ui';

/**
 * Typed registry of the ORGANON areas: the only list of areas. The global navigation (`nav.ts`),
 * the ⌘K search and the area dashboard of `/hub` derive from it. Adding an area = one entry here.
 */
interface AreaBase {
  id: string;
  label: string;
  desc: string;
  icon: SemanticIconName;
  /** Action the role needs (matrix of @organon/permissions). `null` = opens without a session. */
  requires: Action | null;
}

/** `tab` = sidebar and mobile tab bar (max. 4) · `sidebar` = sidebar, "Mais" on mobile · `more` = secondary group. */
export type AreaPlacement = 'tab' | 'sidebar' | 'more';

export interface AvailableArea extends AreaBase {
  state: 'disponivel';
  to: string;
  placement: AreaPlacement;
  /** Static page outside React Router (e.g. the clema clone): full page load. */
  document?: boolean;
}

/** Decided but not built: it has no address yet, so nothing can link to it. */
export interface PlannedArea extends AreaBase {
  state: 'planejada';
}

export type Area = AvailableArea | PlannedArea;

export const AREAS: readonly Area[] = [
  { id: 'hub', state: 'disponivel', to: '/hub', placement: 'tab', label: 'Hub', icon: 'navegacao.hub', requires: 'project.read', desc: 'Todas as áreas e rotas do ORGANON.' },
  { id: 'sts5', state: 'disponivel', to: '/sts5', placement: 'sidebar', label: 'STS5', icon: 'simbolos.rede', requires: 'model.read', desc: 'Pensamento sistêmico: seis domínios, do problema à evidência.' },
  { id: 'polis', state: 'disponivel', to: '/polis', placement: 'tab', label: 'POLIS', icon: 'navegacao.polis', requires: null, desc: 'Landing e workspace da pauta legislativa.' },
  { id: 'projects', state: 'disponivel', to: '/projects', placement: 'tab', label: 'Projetos', icon: 'navegacao.projetos', requires: 'project.read', desc: 'Governança por cliente, com dados isolados.' },
  { id: 'abap', state: 'disponivel', to: '/abap', placement: 'tab', label: 'ABAP', icon: 'navegacao.abap', requires: 'project.read', desc: 'Plataforma de serviços da consultoria.' },
  { id: 'apresentacao', state: 'disponivel', to: '/apresentacao/', placement: 'more', document: true, label: 'Apresentação', icon: 'navegacao.apresentacao', requires: null, desc: 'Protótipo CleanSea, guiado ou livre.' },
  { id: 'admin', state: 'disponivel', to: '/admin', placement: 'more', label: 'Administração', icon: 'navegacao.administracao', requires: 'settings.manage', desc: 'Integrações, tokens e conexões.' },
  { id: 'design-system', state: 'disponivel', to: '/design-system', placement: 'more', label: 'Design System', icon: 'navegacao.design-system', requires: 'project.read', desc: 'Marca, tokens, primitives e estados.' },
  { id: 'bpm', state: 'planejada', label: 'BPM', icon: 'simbolos.rota', requires: 'model.read', desc: 'Organograma, processos, AS-IS, TO-BE e roadmap.' },
  { id: 'loop', state: 'planejada', label: 'LOOP', icon: 'simbolos.infinito', requires: 'model.read', desc: 'Simulação e modelagem dinâmica.' },
  { id: 'desk-os', state: 'planejada', label: 'Desk-OS', icon: 'tecnologia.monitor', requires: 'project.read', desc: 'Agentes, skills, comandos e rotinas.' },
  { id: 'maestro', state: 'planejada', label: 'Maestro', icon: 'simbolos.ajustes', requires: 'settings.manage', desc: 'Orquestração, execução e supervisão.' },
  { id: 'infographics', state: 'planejada', label: 'Infographics', icon: 'dados.grafico-pizza', requires: 'model.read', desc: 'Artefatos e templates visuais.' },
  { id: 'client-studio', state: 'planejada', label: 'Client Studio', icon: 'objetos.maleta', requires: 'studio.publish', desc: 'Gestão e apresentação do cliente.' },
  { id: 'classroom', state: 'planejada', label: 'Classroom', icon: 'lugares.escola', requires: 'studio.publish', desc: 'Formação, sessões, tarefas e materiais.' },
  { id: 'second-brain', state: 'planejada', label: 'Client Second Brain', icon: 'pessoas.mente', requires: 'drive.read', desc: 'Documentos e fontes de cada cliente.' },
];

const allows = (role: Role, area: Area) => area.requires === null || ROLE_MATRIX[role].has(area.requires);

/** Areas the role may see. Display only: every loader still checks the access on the server. */
export const areasFor = (role: Role): readonly Area[] => AREAS.filter((a) => allows(role, a));

const isAvailable = (a: Area): a is AvailableArea => a.state === 'disponivel';

/** Areas of the global navigation. Without a session every link shows: a protected one leads to the login. */
export const navAreasFor = (role: Role): readonly AvailableArea[] => (role === 'anonymous' ? AREAS : areasFor(role)).filter(isAvailable);
