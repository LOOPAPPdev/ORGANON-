import { FormDraft } from '../../lib/drafts';
import { useEffect, useRef, type ReactNode } from 'react';
import { data, Form, Link, useActionData, useLoaderData, useSubmit, type ActionFunctionArgs, type LoaderFunctionArgs } from 'react-router';
import { Button, Card, Field, Heading, HelpTip, Input, LockedAction, PageHeader, Select, StatusPill, useToast } from '@organon/ui';
import { HistoryList, Notice, ProjectRouteError } from './components/feedback';
import { FlagChip } from './$projectId.activities';
import type { AppLoadContext } from 'react-router';
import { activityIdSchema, actorFrom, evidenceInputSchema, NotFoundError, serviceFrom, statusChangeSchema } from '@organon/abap-core/server';
import { EVIDENCE_KINDS, EvidenceRequiredError, STATUSES } from '@organon/abap-core/governance';
import { mayDo, requireCan, requireProject } from './lib/access.server';
import { projectPath, requiresEvidence, statusState } from './lib/labels';
import { usePending } from './lib/use-pending';

async function load(context: AppLoadContext, projectId: string | undefined, rawId: string | undefined) {
  const project = await requireProject(context, projectId);
  const id = activityIdSchema.safeParse(rawId);
  if (!id.success) throw data('Atividade não encontrada', { status: 404 });
  requireCan(context, 'activity.read', project.id);
  const service = serviceFrom(context, project);
  try {
    const detail = await service.getActivity(id.data);
    return { project, service, detail };
  } catch (e) {
    if (e instanceof NotFoundError) throw data('Atividade não encontrada neste projeto', { status: 404 });
    throw e;
  }
}

export async function loader({ context, params }: LoaderFunctionArgs) {
  const { project, detail } = await load(context, params.projectId, params.activityId);
  return {
    projectId: project.id,
    ...detail,
    statuses: [...STATUSES] as string[],
    evidenceKinds: [...EVIDENCE_KINDS] as string[],
    canWrite: mayDo(context, 'activity.write', project.id),
    canComplete: mayDo(context, 'activity.complete', project.id),
  };
}

type ActionResult = { intent: string; errors: string[]; warnings: string[]; from?: string; to?: string; undo?: boolean };

export async function action({ context, params, request }: ActionFunctionArgs) {
  const { project, service, detail } = await load(context, params.projectId, params.activityId);
  const form = Object.fromEntries(await request.formData());
  const actor = actorFrom(context);
  if (form.intent === 'status') {
    requireCan(context, 'activity.write', project.id);
    const parsed = statusChangeSchema.safeParse(form);
    if (!parsed.success) return data<ActionResult>({ intent: 'status', errors: parsed.error.issues.map((i) => i.message), warnings: [] }, { status: 400 });
    // Regra de governança: DONE/VERIFIED só com evidência registrada (nunca oferecido nem aceito sem ela).
    if (requiresEvidence(parsed.data.status)) requireCan(context, 'activity.complete', project.id);
    if (requiresEvidence(parsed.data.status) && detail.activity.evidenceCount === 0)
      return data<ActionResult>({ intent: 'status', errors: [`${parsed.data.status} exige pelo menos uma evidência registrada. Adicione a evidência antes.`], warnings: [] }, { status: 400 });
    try {
      const result = await service.changeStatus(detail.activity.id, parsed.data.status, actor);
      return { intent: 'status', warnings: result.warnings, errors: [], from: detail.activity.status, to: parsed.data.status, undo: form.undo === '1' } satisfies ActionResult;
    } catch (e) {
      // ADR-0002: the service refuses DONE/VERIFIED without evidence (e.g. evidence removed meanwhile). 400, never 500.
      if (e instanceof EvidenceRequiredError) return data<ActionResult>({ intent: 'status', errors: [e.message], warnings: [] }, { status: 400 });
      throw e;
    }
  }
  if (form.intent === 'evidence') {
    requireCan(context, 'evidence.write', project.id);
    const parsed = evidenceInputSchema.safeParse({ ...form, note: form.note || undefined });
    if (!parsed.success) return data<ActionResult>({ intent: 'evidence', errors: parsed.error.issues.map((i) => i.message), warnings: [] }, { status: 400 });
    await service.addEvidence(detail.activity.id, parsed.data, actor);
    return { intent: 'evidence', warnings: [], errors: [] } satisfies ActionResult;
  }
  return data<ActionResult>({ intent: 'unknown', errors: ['Ação desconhecida.'], warnings: [] }, { status: 400 });
}

export function meta({ data: d }: { data?: { activity?: { id: string } } }) {
  return [{ title: `${d?.activity?.id ?? 'Atividade'} · ORGANON` }];
}

function Item({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-label text-muted">{label}</dt>
      <dd className="text-body break-words">{children || '—'}</dd>
    </div>
  );
}

export default function ActivityDetail() {
  const d = useLoaderData<typeof loader>();
  const actionData = useActionData<ActionResult>();
  const { busy } = usePending();
  const a = d.activity;
  const hasEvidence = a.evidenceCount > 0;
  const submit = useSubmit();
  const toast = useToast();
  const told = useRef<unknown>(null);
  useEffect(() => {
    if (!actionData || told.current === actionData || actionData.errors.length > 0 || actionData.intent !== 'status') return;
    told.current = actionData;
    const { from, to, undo } = actionData;
    if (!from || !to || from === to) { toast.show('Status salvo.', { tone: 'success' }); return; }
    if (undo) { toast.show(`Desfeito. Status: ${to}.`, { tone: 'success' }); return; }
    toast.show(`Status salvo: ${to}.`, { tone: 'success', action: { label: 'Desfazer', onClick: () => void submit({ intent: 'status', status: from, undo: '1' }, { method: 'post' }) } });
  }, [actionData, submit, toast]);
  const path = (id: string) => projectPath(d.projectId, `activities/${id}`);

  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Trilha" className="text-label text-muted">
        <Link to={projectPath(d.projectId, 'activities')} className="underline">Atividades</Link> / <span className="font-mono">{a.id}</span>
      </nav>
      <PageHeader
        title={`${a.id} · ${a.title}`}
        subtitle={`${a.effectivelyDone ? 'Concluída de fato (DONE com evidência).' : 'Ainda não concluída de fato.'} Dependência ${a.dependencySatisfied ? 'atendida' : 'pendente'}.`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <StatusPill state={statusState(a.status)} label={a.status} />
            <span data-testid="activity-flag"><FlagChip flag={a.flag} /></span>
          </div>
        }
      />

      {actionData?.errors.map((e) => <Notice key={e} tone="error">{e}</Notice>)}
      {actionData?.warnings.map((w) => (
        <Notice key={w} tone="error">Status salvo, mas a atividade ficou com o alerta {w}.</Notice>
      ))}
      {actionData && actionData.errors.length === 0 && actionData.warnings.length === 0 && actionData.intent === 'evidence' && (
        <Notice tone="ok">Evidência registrada.</Notice>
      )}

      <div className="grid gap-[var(--grid-gutter)] lg:grid-cols-3">
        <Card pad="density" className="flex flex-col gap-4 lg:col-span-2">
          <dl className="grid gap-[var(--grid-gutter)] sm:grid-cols-2">
            <Item label="Fase">{a.phase}</Item>
            <Item label="Área">{a.area}</Item>
            <Item label="Objetivo">{a.objective}</Item>
            <Item label="Entregável"><span className="font-mono">{a.deliverable}</span></Item>
            <Item label="Tutorial">{a.tutorial}</Item>
            <Item label="Conhecimento">{a.knowledge}</Item>
            <Item label="Ferramenta">{a.tool}</Item>
            <Item label="Responsável · Prioridade · Prazo">{`${a.owner} · ${a.priority} · ${a.due ?? 'sem prazo'}`}</Item>
            <Item label="Referência">
              {a.reference.startsWith('http') ? <a className="inline-flex min-h-[var(--hit-min)] items-center text-action underline" href={a.reference} target="_blank" rel="noreferrer">{a.reference}</a> : a.reference}
            </Item>
          </dl>
          <Card tone="muted" radius="md" className="p-4">
            <Heading level={2} size="h4">Critério de aceite</Heading>
            <p className="text-body">{a.acceptance}</p>
          </Card>
        </Card>
        <Card pad="density" className="flex flex-col gap-3">
          <Heading level={2} size="h3">Dependências</Heading>
          <p className="text-body">
            Depende de:{' '}
            {d.dependency ? (
              <>
                <Link className="inline-flex min-h-[var(--hit-min)] min-w-[var(--hit-min)] items-center whitespace-nowrap font-mono text-action underline" to={path(d.dependency.id)}>{d.dependency.id}</Link>{' '}
                <StatusPill state={statusState(d.dependency.status)} label={d.dependency.status} />
              </>
            ) : 'nenhuma'}
          </p>
          <p className="text-body">
            Exigida por:{' '}
            {d.dependents.length === 0 ? 'nenhuma' : d.dependents.map((x) => (
              <Link key={x.id} className="mr-2 font-mono text-action underline" to={path(x.id)}>{x.id}</Link>
            ))}
          </p>
        </Card>
      </div>

      {!d.canWrite && <LockedAction label="Mudar status" reason="Sua conta só lê este projeto. Peça a mudança à equipe responsável." />}
      {d.canWrite && (
      <div className="grid items-start gap-4 md:grid-cols-2">
        <Card pad="density" className="flex flex-col gap-4">
          <Heading level={2} size="h3">Mudar status</Heading>
          <Form method="post" className="flex flex-col gap-4">
            <input type="hidden" name="intent" value="status" />
            <Field
              label="Status"
              hint={
                !d.canComplete
                  ? 'DONE e VERIFIED só podem ser definidos pelo responsável da atividade.'
                  : hasEvidence
                    ? undefined
                    : 'DONE e VERIFIED ficam indisponíveis até haver uma evidência registrada.'
              }
            >
            <Select name="status" defaultValue={a.status} key={a.status}>
              {d.statuses.map((s) => {
                const locked = requiresEvidence(s) && (!hasEvidence || !d.canComplete);
                return (
                  <option key={s} value={s} disabled={locked}>
                    {locked ? `${s} (exige evidência)` : s}
                  </option>
                );
              })}
            </Select>
            </Field>
            <div>
              <Button type="submit" loading={busy} disabled={busy}>Salvar status</Button>
            </div>
          </Form>
        </Card>
        <Card pad="density" className="flex flex-col gap-4">
          <div className="flex items-center"><Heading level={2} size="h3">Adicionar evidência</Heading><HelpTip term="evidência">A prova do trabalho: um link, um commit, um arquivo ou um texto. DONE e VERIFIED exigem pelo menos uma.</HelpTip></div>
          <Form method="post" className="flex flex-col gap-4" key={d.evidence.length}>
            <input type="hidden" name="intent" value="evidence" />
            <Field label="Tipo">
              <Select name="kind" defaultValue="link">
                {d.evidenceKinds.map((k) => <option key={k} value={k}>{k}</option>)}
              </Select>
            </Field>
            <Input label="Referência (URL, SHA de commit, caminho no repositório ou texto)" name="ref" required />
            <Input label="Nota (opcional)" name="note" />
            <div>
              <Button type="submit" variant="secondary" loading={busy} disabled={busy}>Adicionar evidência</Button>
            </div>
            <FormDraft id={`evidence-${d.projectId}-${a.id}`} version={String(d.evidence.length)} />
          </Form>
        </Card>
      </div>
      )}

      <div className="grid gap-[var(--grid-gutter)] md:grid-cols-2">
        <Card pad="density" className="flex flex-col gap-3">
          <Heading level={2} size="h3">Evidências ({d.evidence.length})</Heading>
          {d.evidence.length === 0 ? (
            <p className="text-body text-muted">Nenhuma evidência ainda.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-line" data-testid="evidence-list">
              {d.evidence.map((e) => (
                <li key={e.id} className="py-2 text-body">
                  <span className="font-[var(--weight-title)]">{e.kind}</span> · <span className="break-all">{e.ref}</span>
                  {e.note && <span className="text-muted"> — {e.note}</span>}
                  <span className="block text-label text-muted">{e.createdBy} · {e.createdAt}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card pad="density" className="flex flex-col gap-3">
          <Heading level={2} size="h3">Histórico</Heading>
          <HistoryList events={d.events} empty="Nenhuma mudança registrada." />
        </Card>
      </div>
    </div>
  );
}

export { ProjectRouteError as ErrorBoundary };
