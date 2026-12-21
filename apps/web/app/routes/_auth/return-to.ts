/**
 * Mesma regra do ABAP (`src/server/auth/session.ts › safeReturnTo`): só caminhos internos
 * (começam com uma barra, sem `//`, sem espaços nem barra invertida). Evita open redirect.
 * Destino padrão: `/hub` (decisão do dono, 2026-12-21: hub central com todas as rotas).
 */
export const DEFAULT_RETURN_TO = '/hub';

export function safeReturnTo(value: string | null | undefined): string {
  return value && /^\/(?!\/)[^\s\\]*$/.test(value) ? value : DEFAULT_RETURN_TO;
}
