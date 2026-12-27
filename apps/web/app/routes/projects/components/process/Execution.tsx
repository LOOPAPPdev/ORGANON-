import { useEffect } from 'react';
import { Form, Link, useFetcher } from 'react-router';
import { Banner, Button, Card, Heading, Input, StatusPill, type StatusState } from '@organon/ui';
import type { ProcessService } from '@organon/abap-core/server';
import { isoMinute } from '../../lib/labels';
import { usePending } from '../../lib/use-pending';
import { Small } from './Views';

export type ExecutionData = Awaited<ReturnType<ProcessService['list']>> & { configured: boolean; changed: boolean; canRun: boolean };
type Case = ExecutionData['instances'][number];

const VERSION: Record<string, { state: StatusState; label: string }> = { pending: { state: 'executando', label: 'Enviando' }, published: { state: 'concluida', label: 'Publicada' }, failed: { state: 'bloqueada', label: 'Recusada' } };
const CASE: Record<string, { state: StatusState; label: string }> = {
  starting: { state: 'executando', label: 'Iniciando' },
  active: { state: 'pronta', label: 'Em andamento' },
  cancelling: { state: 'executando', label: 'Cancelando' },
  done: { state: 'concluida', label: 'Concluído' },
  cancelled: { state: 'pendente', label: 'Cancelado' },
  failed: { state: 'bloqueada', label: 'Parado' },
};

/** O TO-BE rodando no Flowable. O que a pessoa faz é gravado aqui primeiro; o motor recebe em seguida. */
export function Execution({ run, missing, hasClient, runsHref, toBeHref, formKey }: { run: ExecutionData; missing: readonly string[]; hasClient: boolean; runsHref: string; toBeHref: string; formKey: string }) {
  const { busy } = usePending();
  const last = run.versions[0];
  const waiting = run.configured && (last?.status === 'pending' || run.instances.some((i) => i.waiting));
  const { submit, state, data } = useFetcher<{ engine?: string }>();
  const silent = data?.engine === 'down';
  // Enquanto algo espera o motor, a tela aberta tenta de novo e se atualiza.
  useEffect(() => {
    if (!waiting || !run.canRun || state !== 'idle') return;
    const t = setTimeout(() => void submit({ intent: 'sync' }, { method: 'post' }), silent ? 3_000 : 500);
    return () => clearTimeout(t);
  }, [waiting, run.canRun, state, submit, silent]);
  const down = run.instances.find((i) => i.waiting && i.error)?.error ?? (last?.status === 'pending' ? last.error : null) ?? (silent ? 'O Flowable ainda não respondeu.' : null);
  const open = missing.length === 0 && hasClient && run.configured && run.canRun;
  return (
    <>
      {!run.configured && <Banner tone="info">O Flowable não está ligado neste ambiente. O que já foi gravado continua aqui.</Banner>}
      <p role="status" className="text-body text-muted empty:hidden" data-testid="engine">{waiting && (down ? `${down} Nada se perdeu: o ORGANON tenta de novo sozinho. Um motor em repouso leva cerca de um minuto.` : 'Enviando ao Flowable.')}</p>
      <section aria-label="Versão publicada">
        <Card pad="density" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Heading level={2} size="h3">{last ? `Versão ${last.version}` : 'Publicar o TO-BE'}</Heading>
            {last && <span data-testid="version-status" data-status={last.status}><StatusPill {...VERSION[last.status]!} /></span>}
          </div>
          {last ? <p className="text-body text-muted">{last.steps} etapas. Publicada por {last.publishedBy} em {isoMinute(last.createdAt)}.{last.status === 'failed' && ` ${last.error}`}</p> : <p className="text-body text-muted">Publicar congela o TO-BE de hoje. Depois, cada caso percorre as etapas.</p>}
          {missing.length > 0 && <p className="text-body">{missing.join(' ')} <Link to={toBeHref} className="text-action underline">Abrir o TO-BE</Link></p>}
          {!hasClient && <p className="text-body">Para publicar, <Link to={runsHref} className="text-action underline">vincule um cliente ao projeto</Link>.</p>}
          {last && run.changed && missing.length === 0 && <p className="text-body">O TO-BE mudou depois desta versão. Os casos em andamento não mudam.</p>}
          {open && (!last || run.changed || last.status === 'failed') && (
            <Form method="post">
              <input type="hidden" name="intent" value="publish" />
              <Button type="submit" disabled={busy}>{last ? 'Publicar de novo' : 'Publicar no Flowable'}</Button>
            </Form>
          )}
        </Card>
      </section>
      {last && (
        <section aria-label="Casos" className="flex flex-col gap-4">
          <Heading level={2} size="h3">Casos</Heading>
          {run.configured && run.canRun && last.status !== 'failed' && (
            <Form method="post" key={run.instances[0]?.id ?? 'first'} className="flex flex-wrap items-end gap-3">
              <input type="hidden" name="intent" value="case-start" />
              <input type="hidden" name="key" value={formKey} />
              <div className="min-w-0 flex-1 basis-64"><Input label="Nome do caso" name="title" required minLength={2} maxLength={120} autoComplete="off" /></div>
              <Button type="submit" disabled={busy}>Iniciar caso</Button>
            </Form>
          )}
          {run.instances.length === 0 ? <p className="text-body text-muted">Nenhum caso ainda.</p> : (
            <ul className="flex flex-col gap-[var(--grid-gutter)]">{run.instances.map((i) => <li key={i.id}><CaseCard item={i} canRun={run.canRun && run.configured} busy={busy} /></li>)}</ul>
          )}
        </section>
      )}
      <p className="text-label text-muted">O Flowable recebe só os códigos das etapas. Nomes, pessoas e observações ficam no ORGANON.</p>
    </>
  );
}

function CaseCard({ item: c, canRun, busy }: { item: Case; canRun: boolean; busy: boolean }) {
  const hidden = (intent: string, task?: string) => <><input type="hidden" name="intent" value={intent} /><input type="hidden" name="case" value={c.id} />{task && <input type="hidden" name="task" value={task} />}</>;
  const live = c.status === 'starting' || c.status === 'active';
  return (
    <Card pad="density" className="flex flex-col gap-4" data-testid="case" data-status={c.status}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Heading level={3} size="h4" className="min-w-0 break-words">{c.title}</Heading>
        <StatusPill {...CASE[c.status]!} />
      </div>
      {c.tasks.length > 0 && (
        <ol className="flex flex-wrap gap-2" aria-label="Caminho percorrido">
          {c.tasks.map((t) => (
            <li key={t.id} data-status={t.status} className={`max-w-full rounded-panel border px-3 py-2 text-body break-words ${t.status === 'open' ? 'border-action bg-action-soft' : 'border-line'} ${t.status === 'cancelled' ? 'border-dashed text-muted' : ''}`}>
              {t.step} · {t.name}{t.answer && ` = ${t.answer === 'sim' ? 'Sim' : 'Não'}`}
              <Small>{t.status === 'open' ? `Agora · ${t.actor}` : t.status === 'completing' ? 'Enviando' : t.status === 'cancelled' ? 'Não concluída' : `Feita${t.decidedBy ? ` por ${t.decidedBy}` : ''}`}{t.note && `. ${t.note}`}</Small>
            </li>
          ))}
        </ol>
      )}
      {c.status === 'failed' && <p className="text-body">{c.error}</p>}
      {canRun && c.status === 'active' && c.tasks.filter((t) => t.status === 'open').map((t) => (
        <Form method="post" key={t.id} className="flex flex-col items-start gap-3 md:max-w-[var(--measure)]">
          {hidden('case-decide', t.id)}
          <p className="text-body font-[var(--weight-title)]">{t.name}</p>
          {t.auto && <p className="text-body text-muted">Etapa automática no desenho. A automação ainda não está ligada: confirme quando o resultado existir.</p>}
          <Input label="Observação (opcional)" name="note" maxLength={500} autoComplete="off" />
          <div className="flex flex-wrap gap-2">
            {t.decision ? <><Button type="submit" name="answer" value="sim" disabled={busy}>Sim</Button><Button type="submit" name="answer" value="nao" variant="secondary" disabled={busy}>Não</Button></> : <Button type="submit" disabled={busy}>Concluir etapa</Button>}
          </div>
        </Form>
      ))}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-label text-muted">Versão {c.version} · iniciado por {c.createdBy} em {isoMinute(c.createdAt)}{c.finishedAt && ` · terminou em ${isoMinute(c.finishedAt)}`}</p>
        {canRun && live && <Form method="post">{hidden('case-cancel')}<Button type="submit" variant="secondary" disabled={busy} aria-label={`Cancelar caso ${c.title}`}>Cancelar caso</Button></Form>}
        {canRun && c.status === 'failed' && <Form method="post">{hidden('case-retry')}<Button type="submit" variant="secondary" disabled={busy} aria-label={`Tentar de novo: ${c.title}`}>Tentar de novo</Button></Form>}
      </div>
    </Card>
  );
}
