import { useEffect } from 'react';
import { data, Form, Link, useActionData, useLoaderData, useRevalidator, type ActionFunctionArgs, type LoaderFunctionArgs } from 'react-router';
import { Banner, Button, Card, Heading, Input, PageHeader, StatusPill } from '@organon/ui';
import type { RunEvent } from '@organon/workflows/run';
import { actorFrom, roadmapSchema, RunError, runsFrom } from '@organon/abap-core/server';
import { ActionNotice, ProjectRouteError } from './components/feedback';
import { packageSchema } from '@organon/abap-core/sts5';
import { processPackageSchema } from '@organon/abap-core/process';
import { PackagePreview } from './components/PackagePreview';
import { ProcessPreview } from './components/process/ProcessPreview';
import { RoadmapPreview } from './components/RoadmapPreview';
import { mayDo, requireCan, requireProject } from './lib/access.server';
import { isoMinute, projectPath, RUN_ERROR_LABEL, RUN_EVENT_LABEL, runStatus } from './lib/labels';
import { usePending } from './lib/use-pending';
import { useRunEvents, type LiveState } from './lib/use-run-events';

export function meta() {
  return [{ title: 'Execução · ORGANON' }];
}

/** Projeto conferido primeiro; uma execução de outro projeto responde 404, como se não existisse. */
async function ownRun({ context, params }: Pick<LoaderFunctionArgs, 'context' | 'params'>, projectId: string) {
  const svc = runsFrom(context);
  try {
    const detail = await svc.detail(params.runId ?? '');
    if (detail.run.projectId === projectId) return { svc, detail };
  } catch (e) {
    if (!(e instanceof RunError)) throw e;
  }
  throw data('Esta execução não existe neste projeto.', { status: 404 });
}

export async function loader(args: LoaderFunctionArgs) {
  const { context, params } = args;
  const project = await requireProject(context, params.projectId);
  requireCan(context, 'run.read', project.id);
  const { svc, detail } = await ownRun(args, project.id);
  const roadmap = roadmapSchema.safeParse(detail.preview);
  const pack = packageSchema.safeParse(detail.preview);
  const process = processPackageSchema.safeParse(detail.preview);
  const { run } = detail;
  return {
    projectId: project.id,
    run: { id: run.id, status: run.status, version: run.workflowVersion, errorCode: run.errorCode,
      // Sem executor há mais de 10 s: a tela oferece retomar.
      resumable: run.resumable && (run.status === 'FAILED' || Date.now() - Date.parse(run.updatedAt) > 10_000),
      createdBy: run.createdBy, createdAt: run.createdAt },
    title: detail.title,
    steps: detail.steps,
    approval: detail.approvals.find((a) => a.status === 'pending') ?? null,
    roadmap: roadmap.success ? roadmap.data : null,
    pack: pack.success ? pack.data : null,
    process: process.success ? process.data : null,
    events: await svc.events(run.id, 0, 500),
    canRun: mayDo(context, 'run.write', project.id),
    canApprove: mayDo(context, 'run.approve', project.id),
  };
}

export async function action(args: ActionFunctionArgs) {
  const { context, params, request } = args;
  const project = await requireProject(context, params.projectId);
  const form = await request.formData();
  const intent = form.get('intent');
  const decision = intent === 'approve' ? 'approved' : intent === 'reject' ? 'rejected' : null;
  requireCan(context, decision ? 'run.approve' : 'run.write', project.id);
  const { svc, detail } = await ownRun(args, project.id);
  const id = detail.run.id;
  const actor = actorFrom(context);
  try {
    if (decision) await svc.decide(id, String(form.get('approval') ?? ''), decision, actor, String(form.get('note') ?? '').trim().slice(0, 500) || undefined);
    else if (intent === 'cancel') await svc.cancel(id, actor);
    else if (intent === 'resume') await svc.resume(id, actor);
    else return data({ error: 'Ação desconhecida.' }, { status: 400 });
  } catch (e) {
    if (e instanceof RunError) return data({ error: e.message }, { status: e.code === 'not_found' ? 404 : 409 });
    throw e;
  }
  if (decision === 'approved' || intent === 'resume') context.cloudflare.ctx.waitUntil(svc.drive(id));
  return { ok: decision === 'approved' ? 'Aprovação registrada.' : decision ? 'Rejeição registrada. Nada foi gravado.' : intent === 'cancel' ? 'Execução cancelada.' : 'Execução retomada do último ponto gravado.' };
}

const LIVE: Record<LiveState, string> = { off: 'Registro completo até aqui', connecting: 'Conectando…', live: 'Ao vivo', reconnecting: 'Reconectando…' };
const STEP = { done: { state: 'concluida', label: 'Feita' }, current: { state: 'executando', label: 'Atual' }, pending: { state: 'pendente', label: 'Falta' } } as const;

const eventText = (e: RunEvent) => {
  const p = e.payload as Record<string, unknown>;
  const s = p.text ?? p.tool ?? p.summary ?? p.title ?? (p.decision === 'approved' ? 'aprovado' : p.decision === 'rejected' ? 'rejeitado' : undefined) ?? (typeof p.code === 'string' ? (RUN_ERROR_LABEL[p.code] ?? p.code) : undefined);
  return typeof s === 'string' ? s : null;
};

export default function RunDetail() {
  const d = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const { busy } = usePending();
  const settled = ['COMPLETED', 'FAILED', 'CANCELLED'].includes(d.run.status);
  const { events, live } = useRunEvents(d.run.id, d.events, !settled);
  // Um executor que caiu não manda evento: enquanto roda, confere o estado de tempos em tempos.
  const { revalidate } = useRevalidator();
  const running = d.run.status === 'RUNNING' || d.run.status === 'QUEUED';
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => void revalidate(), 15_000);
    return () => clearInterval(t);
  }, [running, revalidate]);
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        breadcrumb={<Link className="inline-flex min-h-[var(--hit-min)] items-center underline" to={projectPath(d.projectId, 'runs')}>Execuções</Link>}
        title={d.title}
        subtitle={`Versão ${d.run.version} · criada por ${d.run.createdBy} em ${isoMinute(d.run.createdAt)}`}
        actions={
          <>
            <span data-testid="run-status" data-status={d.run.status}><StatusPill {...runStatus(d.run.status)} /></span>
            {d.canRun && !settled && (
              <Form method="post">
                <input type="hidden" name="intent" value="cancel" />
                <Button type="submit" variant="secondary" disabled={busy}>Cancelar execução</Button>
              </Form>
            )}
          </>
        }
      />
      <ActionNotice actionData={actionData} />

      {d.canRun && d.run.resumable && (
        <Banner
          tone={d.run.status === 'FAILED' ? 'danger' : 'info'}
          action={
            <Form method="post">
              <input type="hidden" name="intent" value="resume" />
              <Button type="submit" variant="secondary" disabled={busy}>Retomar</Button>
            </Form>
          }
        >
          {d.run.status === 'FAILED' ? (RUN_ERROR_LABEL[d.run.errorCode ?? ''] ?? 'A etapa falhou.') : 'A execução está parada.'} Retomar continua do último ponto gravado.
        </Banner>
      )}

      {d.approval && (
        <Card pad="density" className="flex flex-col gap-4" data-testid="approval">
          <Heading level={2} size="h3">Sua aprovação</Heading>
          <p className="text-body">{d.approval.summary}</p>
          {d.canApprove ? (
            <Form method="post" className="flex flex-col gap-4 md:max-w-[var(--measure)]">
              <input type="hidden" name="approval" value={d.approval.id} />
              <Input label="Observação (opcional)" name="note" maxLength={500} autoComplete="off" />
              <div className="flex flex-wrap gap-3">
                <Button type="submit" name="intent" value="approve" disabled={busy}>Aprovar e gravar</Button>
                <Button type="submit" name="intent" value="reject" variant="secondary" disabled={busy}>Rejeitar</Button>
              </div>
            </Form>
          ) : (
            <p className="text-body text-muted">Só a equipe aprova, pelo aplicativo.</p>
          )}
        </Card>
      )}

      <div className="grid gap-[var(--grid-gutter)] lg:grid-cols-2">
        <section aria-labelledby="steps-title" className="flex flex-col gap-3">
          <Heading id="steps-title" level={2} size="h3">Etapas</Heading>
          <ol className="flex flex-col divide-y divide-line">
            {d.steps.map((s, i) => (
              <li key={s.id} className="flex items-center justify-between gap-4 py-3">
                <span className="min-w-0 text-body">{i + 1}. {s.title}<span className="block text-label text-muted">{s.kind === 'approval' ? 'Decisão de uma pessoa' : s.agent}</span></span>
                <StatusPill {...(s.state === 'current' && settled ? { state: runStatus(d.run.status).state, label: 'Parou aqui' } as const : s.state === 'current' && s.kind === 'approval' ? { state: 'pronta', label: 'Aguarda você' } as const : STEP[s.state])} className="shrink-0" />
              </li>
            ))}
          </ol>
        </section>
        <section aria-labelledby="events-title" className="flex min-w-0 flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Heading id="events-title" level={2} size="h3">Registro</Heading>
            <span role="status" className="text-label text-muted" data-testid="live">{LIVE[live]}</span>
          </div>
          <ol className="flex flex-col divide-y divide-line" data-testid="events">
            {events.map((e) => (
              <li key={e.sequence} className="flex gap-3 py-2 text-body" data-sequence={e.sequence}>
                <span className="w-6 shrink-0 text-right font-mono text-label text-muted">{e.sequence}</span>
                <span className="min-w-0 break-words">{RUN_EVENT_LABEL[e.type] ?? e.type}{eventText(e) && <span className="text-muted"> · {eventText(e)}</span>}{e.actorId && <span className="block text-label text-muted">{e.actorId}</span>}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {d.roadmap && <RoadmapPreview roadmap={d.roadmap} />}
      {d.pack && <PackagePreview pack={d.pack} />}
      {d.process && <ProcessPreview pack={d.process} />}
    </div>
  );
}

export { ProjectRouteError as ErrorBoundary };
