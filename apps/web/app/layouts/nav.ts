import type { SemanticIconName } from '@organon/ui';

/** Global navigation by area (docs/contracts/routes.md). T3.6 adds role-based filtering. */
export interface NavItem {
  to: string;
  label: string;
  icon: SemanticIconName;
  /** Static page outside React Router (e.g. the clema clone): full page load. */
  document?: boolean;
  /** Abaixo de `lg` vai para "Mais" (a tab bar tem no máximo 5 itens, Apple HIG). */
  more?: boolean;
}

export const NAV: readonly NavItem[] = [
  { to: '/hub', label: 'Hub', icon: 'navegacao.hub' },
  { to: '/polis', label: 'POLIS', icon: 'navegacao.polis' },
  { to: '/projects', label: 'Projetos', icon: 'navegacao.projetos' },
  { to: '/abap', label: 'ABAP', icon: 'navegacao.abap' },
  { to: '/apresentacao/', label: 'Apresentação', icon: 'navegacao.apresentacao', document: true, more: true },
  { to: '/admin', label: 'Administração', icon: 'navegacao.administracao', more: true },
  { to: '/design-system', label: 'Design System', icon: 'navegacao.design-system', more: true },
];

/** Route `handle` understood by the shell. `chrome: 'none'` renders the page without the global header (e.g. full-screen workspace). */
export interface ShellHandle {
  chrome?: 'default' | 'none';
  /** Full-bleed main (no padding), e.g. /polis/dashboard. */
  bleed?: boolean;
}

/** Sessão mostrada no cabeçalho (nunca dados de cliente). */
export interface ShellAccount {
  label: string;
  /** Sessão interativa: pode sair por /logout. */
  canLogout: boolean;
}
