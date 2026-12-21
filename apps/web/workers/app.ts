// PROVISIONAL Worker entry written by the shell (T1.5). The services-engineer replaces this file
// with the full pipeline from docs/contracts/services.md (authGate → assets → auth → /api/v1 →
// /studio/raw → /mcp → 404 /api/* → React Router) and MUST keep `GET /health`.
import { Hono } from 'hono';
import { createRequestHandler } from 'react-router';

/** Placeholder until `@organon/auth` exports `AppUser`/`AppConfig`; only `user` truthiness is read by the shell. */
export interface ShellUser {
  id: string;
  email?: string;
}

declare module 'react-router' {
  export interface AppLoadContext {
    cloudflare: { env: Env; ctx: ExecutionContext };
    /** Signed-in user (null on public pages). Always null in this provisional Worker. */
    user: ShellUser | null;
    cfg: Record<string, unknown>;
  }
}

const requestHandler = createRequestHandler(() => import('virtual:react-router/server-build'), import.meta.env.MODE);

const app = new Hono<{ Bindings: Env }>();

app.get('/health', (c) => c.json({ ok: true, service: 'organon' }));
app.all('/api/*', (c) => c.json({ ok: false, error: 'not_found' }, 404));
app.all('*', (c) =>
  requestHandler(c.req.raw, {
    cloudflare: { env: c.env, ctx: c.executionCtx as ExecutionContext },
    user: null,
    cfg: {},
  }),
);

export default app;
