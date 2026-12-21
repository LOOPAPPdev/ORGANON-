import type { AppConfig, AppUser } from '@organon/auth';

/**
 * Regras puras da tela `/admin/settings` (A-R18), portadas de
 * ABAP `app/routes/settings.tsx` (repositório legado) e `src/server/tokens.ts`. Sem I/O: testáveis isoladas.
 */

export const AUTH_LABEL: Record<AppConfig['auth'], string> = {
  public: 'Acesso público sem login (qualquer visitante pode alterar dados)',
  password: 'Login com senha própria (sem Google)',
  'dev-bypass': 'Modo local sem login (desenvolvimento)',
  misconfigured: 'Login não configurado: acesso bloqueado',
};

export type TokenRole = 'read' | 'write';

export const ROLE_LABEL: Record<TokenRole, string> = {
  write: 'Leitura e escrita',
  read: 'Só leitura',
};

/** Mesmo padrão do `newTokenSchema` (`@organon/auth`), para validação nativa no navegador. */
export const TOKEN_NAME_PATTERN = '[a-z0-9][a-z0-9-]{1,39}';

export const MSG = {
  forbidden: 'Apenas usuários com login gerenciam tokens.',
  revoked: 'Token revogado. Ele deixa de funcionar imediatamente.',
  notFound: 'Token não encontrado ou já revogado.',
  unknown: 'Ação desconhecida.',
} as const;

/** Só usuários interativos (sessão por senha, acesso público ou dev) gerenciam tokens. Tokens e máquina, nunca. */
export function canManageTokens(user: AppUser | null | undefined): user is AppUser {
  return !!user && (user.mode === 'public' || user.mode === 'password' || user.mode === 'dev');
}

/** Escopos concedidos pelo Google (o usuário pode desmarcar o Drive na tela de consentimento). */
export function grantedScopes(scope: string | null | undefined) {
  const s = scope ?? '';
  return {
    sheets: s.includes('spreadsheets') || s.includes('/auth/drive'),
    drive: s.split(/\s+/).includes('https://www.googleapis.com/auth/drive'),
  };
}

/** `2026-12-21T10:30:00.000Z` → `2026-12-21 10:30` (igual ao ABAP). */
export const formatLastUsed = (iso: string | null) => (iso ? iso.slice(0, 16).replace('T', ' ') : 'nunca');

export const spreadsheetUrl = (id: string | null) => (id ? `https://docs.google.com/spreadsheets/d/${id}/edit` : null);

/** No ORGANON a página Planilha (A-R08) fica sob o projeto. */
export const sheetsPath = (projectId: string) => `/projects/${encodeURIComponent(projectId)}/sheets`;

export const sheetsConnectHref = (projectId: string) =>
  `/auth/sheets/connect?returnTo=${encodeURIComponent(sheetsPath(projectId))}`;
