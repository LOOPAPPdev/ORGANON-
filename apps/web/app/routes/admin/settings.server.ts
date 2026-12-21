import type { AppLoadContext } from 'react-router';
import { newTokenSchema, TokenService } from '@organon/auth';
import { getDb } from '@organon/database';
import { actorFrom, projectFrom, sheetsConnection, spreadsheetIdFor, syncFrom } from '@organon/abap-core/server';
import { spreadsheetUrl, type TokenRole } from './settings.logic';

/** Projeto padrão do ABAP (protegido). A tela de configurações não fica sob `/projects/:projectId`. */
export const DEFAULT_PROJECT_ID = 'default';

const clock = () => new Date();
const tokens = (context: AppLoadContext) => new TokenService(context.cloudflare.env.DB, clock);
const asRole = (r: string): TokenRole => (r === 'write' ? 'write' : 'read');

export interface TokenRow {
  id: string;
  name: string;
  owner: string;
  role: TokenRole;
  prefix: string;
  createdAt: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
}

export interface SettingsData {
  user: { mode: string; email: string } | null;
  environment: 'development' | 'production';
  auth: 'public' | 'password' | 'dev-bypass' | 'misconfigured';
  googleConfigured: boolean;
  allowedCount: number;
  spreadsheetUrl: string | null;
  project: { id: string; code: string | null; name: string };
  range: string;
  connection: { email: string; scope: string; updatedAt: string } | null;
  mode: 'auto' | 'preview';
  tokens: TokenRow[];
  mcpUrl: string;
}

/**
 * Mesmo loader do ABAP. O projeto vem de `?project=` (o ABAP lia também o cookie `gs_project`;
 * o contrato do ORGANON não usa cookie), senão o projeto `default`. `projectFrom` valida o acesso
 * e lança Response 403/404 (renderizada no ErrorBoundary).
 * O valor de um token NUNCA é lido aqui: só a lista (prefixo, dono, situação).
 */
export async function loadSettings(context: AppLoadContext, request: Request): Promise<SettingsData> {
  const url = new URL(request.url);
  const current = await projectFrom(context, url.searchParams.get('project') ?? DEFAULT_PROJECT_ID);
  const cfg = context.cfg;
  const [connection, mode, list] = await Promise.all([
    sheetsConnection(getDb(context.cloudflare.env.DB)),
    syncFrom(context, current).getMode(),
    tokens(context).list(),
  ]);
  return {
    user: context.user ? { mode: context.user.mode, email: context.user.email } : null,
    environment: cfg.environment,
    auth: cfg.auth,
    googleConfigured: !!cfg.google && !!cfg.tokenKey,
    allowedCount: cfg.allowedEmails.length,
    spreadsheetUrl: spreadsheetUrl(spreadsheetIdFor(cfg, current)),
    project: { id: current.id, code: current.code ?? null, name: current.name },
    range: cfg.sheetRange,
    connection: connection ?? null,
    mode: mode === 'auto' ? 'auto' : 'preview',
    tokens: list.map((t) => ({
      id: t.id,
      name: t.name,
      owner: t.owner,
      role: asRole(t.role),
      prefix: t.prefix,
      createdAt: t.createdAt,
      lastUsedAt: t.lastUsedAt,
      revokedAt: t.revokedAt,
    })),
    mcpUrl: `${url.origin}/mcp`,
  };
}

export type NewTokenInput = { name: string; role: TokenRole };

/** Mesmo `newTokenSchema` do ABAP (agora em `@organon/auth`); as mensagens de erro são as dele. */
export function parseNewToken(form: FormData): { ok: true; value: NewTokenInput } | { ok: false; error: string } {
  const input = newTokenSchema.safeParse({ name: form.get('name'), role: form.get('role') });
  return input.success
    ? { ok: true, value: { name: input.data.name, role: asRole(input.data.role) } }
    : { ok: false, error: input.error.issues.map((i) => i.message).join('; ') };
}

/** O texto do token volta só nesta resposta. Nunca é guardado nem registrado em log. */
export async function createToken(context: AppLoadContext, input: NewTokenInput) {
  const { token, info } = await tokens(context).create(input, actorFrom(context));
  return { token, name: info.name, role: asRole(info.role) };
}

export async function revokeToken(context: AppLoadContext, id: string): Promise<boolean> {
  return tokens(context).revoke(id, actorFrom(context));
}
