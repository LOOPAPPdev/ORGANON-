import { configure, render, type RenderResult } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import type { AppLoadContext } from 'react-router';
import type { ComponentType } from 'react';
import { ToastProvider } from '@organon/ui';

// Margem para máquinas carregadas (CI com builds em paralelo).
configure({ asyncUtilTimeout: 5000 });

/** Contexto mínimo de loader/ação. `staff` = papel staff; `guest` = convidado só de `projects`. */
export function ctx(role: 'staff' | 'guest' = 'staff', projects: string[] = []): AppLoadContext {
  return {
    cloudflare: { env: { DB: {} }, ctx: {} },
    user: role === 'staff' ? { email: 'pessoa@exemplo.test', mode: 'password', access: { kind: 'staff' } } : { email: 'cliente@exemplo.test', mode: 'password', access: { kind: 'guest', projects } },
    cfg: { auth: 'password', allowedEmails: [], spreadsheetId: null },
  } as unknown as AppLoadContext;
}

export function formRequest(url: string, fields: Record<string, string>) {
  const body = new FormData();
  for (const [k, v] of Object.entries(fields)) body.set(k, v);
  return new Request(`http://localhost${url}`, { method: 'POST', body });
}

interface Mod {
  default: ComponentType;
  ErrorBoundary?: ComponentType;
}

/** Monta uma tela com `createRoutesStub` e loader mockado (dados ou erro lançado). */
export function renderRoute(path: string, url: string, mod: Mod, loader: () => unknown, action?: () => unknown): RenderResult {
  const Stub = createRoutesStub([
    { path, Component: mod.default, ErrorBoundary: mod.ErrorBoundary, loader, action },
    { path: '*', Component: () => null },
  ]);
  return render(<ToastProvider><Stub initialEntries={[url]} /></ToastProvider>);
}

export const forbidden = () => {
  throw new Response(JSON.stringify({ ok: false, error: 'forbidden_project', message: 'Sem acesso ao projeto prj-02.' }), { status: 403 });
};

/** Status de uma resposta `data()`/`Response` devolvida ou lançada por uma ação. */
export function statusOf(r: unknown): number {
  if (r instanceof Response) return r.status;
  const init = (r as { init?: { status?: number } | null }).init;
  return init?.status ?? 200;
}
export const bodyOf = (r: unknown) => (r as { data?: unknown }).data ?? r;
