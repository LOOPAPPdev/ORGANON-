import { render } from '@testing-library/react';
import { createRoutesStub, type ActionFunction, type LoaderFunction } from 'react-router';
import type { ComponentType } from 'react';
import { ToastProvider } from '@organon/ui';

/** Fake AppLoadContext: the services are mocked, so only `user` matters. */
export function ctx(access: { kind: 'staff' } | { kind: 'guest'; projects: string[] } | { kind: 'none' } = { kind: 'staff' }) {
  return { user: { email: 'staff@abap.local', mode: 'password', access }, cloudflare: { env: { DB: {} } }, cfg: {} } as never;
}

export function renderRoute({
  path,
  url,
  Component,
  loader,
  action,
  ErrorBoundary,
  context = ctx(),
}: {
  path: string;
  url: string;
  Component: ComponentType;
  loader?: (args: never) => unknown;
  action?: (args: never) => unknown;
  ErrorBoundary?: ComponentType;
  context?: unknown;
}): void {
  const Stub = createRoutesStub(
    [
      {
        path,
        Component,
        ErrorBoundary,
        HydrateFallback: () => null,
        loader: loader as LoaderFunction | undefined,
        action: action as ActionFunction | undefined,
      },
      { path: '*', Component: () => <p>outra rota</p> },
    ],
    context as never,
  );
  render(
    <ToastProvider>
      <Stub initialEntries={[url]} />
    </ToastProvider>,
  );
}
