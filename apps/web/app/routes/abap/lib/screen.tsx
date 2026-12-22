/**
 * Thin compositions shared by the /abap screens. Visual comes only from @organon/ui
 * (PageHeader, EmptyState, ErrorState, Chip, Skeleton) and @theme utilities.
 */
import type { ReactNode } from 'react';
import { isRouteErrorResponse, Link, useNavigation, useRevalidator, useRouteError } from 'react-router';
import { Card, Chip, EmptyState, ErrorState, PageHeader, Skeleton } from '@organon/ui';
import type { ProjectRef } from './abap.server';

export function Screen({ id, title, subtitle, eyebrow, actions, children }: { id: string; title: string; subtitle?: string; eyebrow?: string; actions?: ReactNode; children: ReactNode }) {
  const busy = useNavigation().state === 'loading';
  return (
    <div className="flex flex-col gap-6" data-component-id={id} aria-busy={busy || undefined}>
      {eyebrow && <p className="text-label font-[var(--weight-title)] text-muted">{eyebrow}</p>}
      <PageHeader title={title} subtitle={subtitle} actions={actions} />
      {busy ? <LoadingBlock /> : children}
    </div>
  );
}

/** Loading state while a loader runs (navigation / revalidation). */
export function LoadingBlock() {
  return (
    <div role="status" aria-label="Carregando" className="flex flex-col gap-3" data-testid="loading">
      <Skeleton shape="line" />
      <Skeleton shape="block" />
      <Skeleton shape="line" />
    </div>
  );
}

export function Empty({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <EmptyState title={title} description={description} action={action} />;
}

/** Route ErrorBoundary body: 403/404 from the services keep their meaning. */
export function RouteError() {
  const error = useRouteError();
  const { revalidate } = useRevalidator();
  const title = isRouteErrorResponse(error)
    ? error.status === 403
      ? 'Sem acesso a este projeto'
      : error.status === 404
        ? 'Não encontrado'
        : `Erro ${error.status}`
    : 'Algo deu errado';
  const description = isRouteErrorResponse(error)
    ? typeof error.data === 'string'
      ? error.data
      : error.statusText
    : error instanceof Error
      ? error.message
      : undefined;
  const retry = isRouteErrorResponse(error) && error.status < 500 ? undefined : () => void revalidate();
  return <ErrorState title={title} description={description} onRetry={retry} />;
}

/** Project selector: links only (the project lives in the URL, never in a cookie). */
export function ProjectSwitcher({ projects, current, path }: { projects: ProjectRef[]; current: string; path: string }) {
  if (projects.length <= 1) return null;
  return (
    <nav aria-label="Projeto" className="flex flex-wrap items-center gap-2">
      <span className="text-label text-muted">Projeto</span>
      {projects.map((p) => (
        <Link
          key={p.id}
          to={`${path}?project=${encodeURIComponent(p.id)}`}
          aria-current={p.id === current ? 'page' : undefined}
          className="inline-flex min-h-[var(--hit-min)] items-center rounded-pill focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
        >
          <Chip tone={p.id === current ? 'action' : 'neutral'}>{p.code ? `${p.code} · ${p.name}` : p.name}</Chip>
        </Link>
      ))}
    </nav>
  );
}

/** Link list item: title 500 + muted description + chevron, on a flat Card (DNA Muse). */
export function LinkCard({ to, title, desc }: { to: string; title: string; desc: string }) {
  return (
    <Link to={to} className="block rounded-panel focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action">
      <Card interactive className="flex min-h-[var(--hit-min)] items-center gap-4 p-5">
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="truncate text-body font-[var(--weight-title)] text-text">{title}</span>
          <span className="line-clamp-2 text-cta text-muted">{desc}</span>
        </span>
        <span aria-hidden className="text-body text-muted">→</span>
      </Card>
    </Link>
  );
}
