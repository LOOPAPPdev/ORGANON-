/** Global navigation by area (docs/contracts/routes.md). T3.6 adds role-based filtering. */
export interface NavItem {
  to: string;
  label: string;
  /** Static page outside React Router (e.g. the clema clone): full page load. */
  document?: boolean;
}

export const NAV: readonly NavItem[] = [
  { to: '/hub', label: 'Hub' },
  { to: '/polis', label: 'POLIS' },
  { to: '/projects', label: 'Projetos' },
  { to: '/abap', label: 'ABAP' },
  { to: '/apresentacao/', label: 'Apresentação', document: true },
  { to: '/admin', label: 'Administração' },
];

/** Route `handle` understood by the shell. `chrome: 'none'` renders the page without the global header (e.g. full-screen workspace). */
export interface ShellHandle {
  chrome?: 'default' | 'none';
  /** Full-bleed main (no padding), e.g. /polis/dashboard. */
  bleed?: boolean;
}
