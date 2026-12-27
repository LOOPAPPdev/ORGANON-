// ORGANON Worker (single entry). Order is the contract of docs/contracts/services.md, same as the ABAP:
// authGate → /assets/* (KV, optional) → auth routes → /api/v1/* → /studio/raw/* → /mcp → 404 /api/* → React Router.
import { authGate, createAuthRoutes, type AppConfig, type AppUser, type AuthVariables } from '@organon/auth';
import { createApi, createMcpRoute, createStudioRawRoute, processesFrom, serveFromKv, systemClock } from '@organon/abap-core/server';
import { Hono } from 'hono';
import { createRequestHandler } from 'react-router';

declare module 'react-router' {
  export interface AppLoadContext {
    cloudflare: { env: Env; ctx: ExecutionContext };
    /** Signed-in user (null on public pages such as /login). */
    user: AppUser | null;
    cfg: AppConfig;
  }
}

const requestHandler = createRequestHandler(() => import('virtual:react-router/server-build'), import.meta.env.MODE);

const app = new Hono<{ Bindings: Env; Variables: AuthVariables }>();

// 1. Authentication gate (fails closed in production). `/health` is a public path of the gate.
app.use('*', authGate());
// Public liveness probe (no DB): 200 even when auth is misconfigured.
app.get('/health', (c) => c.json({ ok: true, service: 'organon' }));
// 2. Static files from KV only when deployed without the Static Assets binding.
app.get('/assets/*', async (c, next) => {
  const kv = (c.env as unknown as { STATIC?: KVNamespace }).STATIC;
  if (!kv) return next();
  return (await serveFromKv(kv, c.req.path)) ?? c.text('Not found', 404);
});
// 3. Auth routes, 4. REST API, 5. studio raw files, 6. MCP.
app.route('/', createAuthRoutes());
app.route('/', createApi());
app.route('/', createStudioRawRoute(systemClock));
app.route('/', createMcpRoute());
// 7. Unknown API paths never fall through to pages.
app.all('/api/*', (c) => c.json({ ok: false, error: 'not_found' }, 404));
// 8. Pages.
app.all('*', (c) =>
  requestHandler(c.req.raw, {
    cloudflare: { env: c.env, ctx: c.executionCtx as ExecutionContext },
    user: c.get('user'),
    cfg: c.get('cfg'),
  }),
);

export default {
  fetch: app.fetch,
  /** Clock (wrangler.jsonc): sends to the Flowable what waited, e.g. during an outage. With nothing waiting, it calls nothing. */
  async scheduled(_event, env) {
    await processesFrom({ cloudflare: { env } }).sync({ wakeMs: 120_000, limit: 100 });
  },
} satisfies ExportedHandler<Env>;
