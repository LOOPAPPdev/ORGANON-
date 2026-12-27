import type { Role } from '@organon/permissions';
import { navAreasFor, type AvailableArea } from './areas';

/** Global navigation: derived from the area registry (`areas.ts`). */
export type NavItem = AvailableArea;

export const NAV: readonly NavItem[] = navAreasFor('anonymous');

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
  /** Papel da sessão: filtra a navegação (a permissão real é conferida em cada loader). */
  role: Role;
}
