import type { ReactNode } from 'react';
import { isRouteErrorResponse, Link, useRevalidator, useRouteError } from 'react-router';
import { Card, ErrorState, Skeleton } from '@organon/ui';

/** Resultado de uma ação: `role=status` (ok) ou `role=alert` (erro). Estado por texto + forma, não só cor. */
export function Notice({ tone, children, testId }: { tone: 'ok' | 'error'; children: ReactNode; testId?: string }) {
  return (
    <Card
      tone={tone === 'ok' ? 'soft' : 'outline'}
      radius="md"
      role={tone === 'ok' ? 'status' : 'alert'}
      data-testid={testId}
      className={tone === 'error' ? 'border-ink p-4 text-body text-text' : 'p-4 text-body text-text'}
    >
      <span className="font-[var(--weight-title)]">{tone === 'ok' ? '✓ ' : '! '}</span>
      {children}
    </Card>
  );
}

/** Mensagens de `actionData` no formato `{ ok }` / `{ error }` (igual ao ABAP). */
export function ActionNotice({ actionData }: { actionData: unknown }) {
  if (!actionData || typeof actionData !== 'object') return null;
  const a = actionData as { ok?: unknown; error?: unknown };
  if (typeof a.error === 'string') return <Notice tone="error">{a.error}</Notice>;
  if (typeof a.ok === 'string') return <Notice tone="ok">{a.ok}</Notice>;
  return null;
}

/** Estado de carregamento das telas (navegação em curso). */
export function LoadingRows({ rows = 4, label = 'Carregando…' }: { rows?: number; label?: string }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-3">
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} shape="line" />
      ))}
    </div>
  );
}

/** Mensagem legível de um erro de rota (corpo JSON `{ message }` do `projectFrom`, texto do `data()` ou `Error`). */
function messageOf(error: unknown): string | null {
  if (isRouteErrorResponse(error)) {
    const d: unknown = error.data;
    if (typeof d === 'string') {
      try {
        const j = JSON.parse(d) as { message?: unknown };
        return typeof j.message === 'string' ? j.message : d;
      } catch {
        return d;
      }
    }
    if (d && typeof d === 'object' && typeof (d as { message?: unknown }).message === 'string') return (d as { message: string }).message;
    return null;
  }
  return error instanceof Error ? error.message : null;
}

/** ErrorBoundary compartilhado: 403 → "Sem acesso a este projeto"; 404 → não encontrado; resto → falha. */
export function ProjectRouteError() {
  const error = useRouteError();
  const { revalidate } = useRevalidator();
  const status = isRouteErrorResponse(error) ? error.status : null;
  const back = <Link className="text-cta text-action underline" to="/projects">Voltar a Projetos</Link>;
  if (status === 403)
    return (
      <div className="flex flex-col items-center gap-4" data-testid="route-error" data-status="403">
        <ErrorState title="Sem acesso a este projeto" description="Sua conta não tem permissão para esta tela ou ação. Peça acesso à equipe responsável." />
        {back}
      </div>
    );
  if (status === 404)
    return (
      <div className="flex flex-col items-center gap-4" data-testid="route-error" data-status="404">
        <ErrorState title="Não encontrado" description={messageOf(error) ?? 'O item pedido não existe neste projeto.'} />
        {back}
      </div>
    );
  return (
    <div className="flex flex-col items-center gap-4" data-testid="route-error">
      <ErrorState title="Algo falhou ao carregar esta tela" description="Tente de novo em instantes." onRetry={() => void revalidate()} detail={messageOf(error) ?? undefined} />
      {back}
    </div>
  );
}

/** Histórico de auditoria (quem, quando, o quê). */
export function HistoryList({ events, empty = 'Sem registros.' }: {
  events: readonly { id: string | number; at: string; actor: string; action: string; detail?: string | null; fromValue?: string | null; toValue?: string | null }[];
  empty?: string;
}) {
  if (events.length === 0) return <p className="text-body text-muted">{empty}</p>;
  return (
    <ul className="flex flex-col divide-y divide-line">
      {events.map((e) => (
        <li key={e.id} className="py-2 text-body">
          <span className="text-label text-muted">{e.at}</span> · {e.actor} · {e.action}
          {e.fromValue ? ` ${e.fromValue} →` : ''}
          {e.toValue ? ` ${e.toValue}` : ''}
          {e.detail ? ` · ${e.detail}` : ''}
        </li>
      ))}
    </ul>
  );
}
