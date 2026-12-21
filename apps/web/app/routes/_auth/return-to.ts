/**
 * Mesma regra do ABAP (`src/server/auth/session.ts › safeReturnTo`): só caminhos internos
 * (começam com uma barra, sem `//`, sem espaços nem barra invertida). Evita open redirect.
 * Destino padrão: `/projects` (decisão do coordenador: a home de staff é `/projects`, não o `/dashboard` do ABAP).
 */
export const DEFAULT_RETURN_TO = '/projects';

export function safeReturnTo(value: string | null | undefined): string {
  return value && /^\/(?!\/)[^\s\\]*$/.test(value) ? value : DEFAULT_RETURN_TO;
}
