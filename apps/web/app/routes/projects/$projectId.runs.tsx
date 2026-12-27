import { data, Form, Link, redirect, useActionData, useLoaderData, type ActionFunctionArgs, type LoaderFunctionArgs } from 'react-router';
import { Button, Card, EmptyState, Field, Heading, Input, PageHeader, Select, StatusPill, Table, type TableColumn } from '@organon/ui';
import { actorFrom, ClientError, clientsFrom, deliverablesFrom, newClientSchema, REGISTRY, RunError, runsFrom } from '@organon/abap-core/server';
import { ActionNotice, ProjectRouteError } from './components/feedback';
import { mayDo, requireCan, requireProject } from './lib/access.server';
import { DELIVERABLE_STATUS, isoMinute, projectPath, runStatus } from './lib/labels';
import { usePending } from './lib/use-pending';

export function meta() {
  return [{ title: 'Execuções · ORGANON' }];
}

/** Execuções gravadas e entregáveis só deste projeto. */
export async function loader({ context, params }: LoaderFunctionArgs) {
  const project = await requireProject(context, params.projectId);
  requireCan(context, 'run.read', project.id);
  const canLink = mayDo(context, 'client.manage', project.id);
  const clients = clientsFrom(context);
  const [client, runs, deliverables] = await Promise.all([clients.ofProject(project.id), runsFrom(context).list(project.id), deliverablesFrom(context, project).list()]);
  return {
    project: { id: project.id, code: project.code, name: project.name },
    client,
    clients: !client && canLink ? await clients.list() : [],
    canLink,
    canRun: mayDo(context, 'run.write', project.id),
    workflows: REGISTRY.workflows.map((w) => ({ id: w.id, version: w.version, title: w.title, description: w.description, startsIn: w.startsIn ?? null })),
    runs: runs.map((r) => ({ id: r.id, workflowId: r.workflowId, version: r.workflowVersion, status: r.status, createdBy: r.createdBy, createdAt: r.createdAt })),
    deliverables: deliverables.map((d) => ({ id: d.id, type: d.type, title: d.title, version: d.version, status: d.status, runId: d.runId, createdAt: d.createdAt, reviewedBy: d.reviewedBy })),
    /** Uma chave por tela aberta: clicar duas vezes não cria duas execuções. */
    key: crypto.randomUUID(),
  };
}

const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export async function action({ context, params, request }: ActionFunctionArgs) {
  const project = await requireProject(context, params.projectId);
  const form = await request.formData();
  const actor = actorFrom(context);
  const text = (k: string) => String(form.get(k) ?? '').trim();
  try {
    if (form.get('intent') === 'start') {
      requireCan(context, 'run.write', project.id);
      const svc = runsFrom(context);
      const { run, created } = await svc.start({ projectId: project.id, workflowId: text('workflow'), input: {} }, actor, text('key') || crypto.randomUUID());
      // O trabalho segue depois da resposta, com ou sem a aba aberta.
      if (created) context.cloudflare.ctx.waitUntil(svc.drive(run.id));
      return redirect(projectPath(project.id, `runs/${run.id}`));
    }
    if (form.get('intent') === 'client') {
      requireCan(context, 'client.manage', project.id);
      const svc = clientsFrom(context);
      let id = text('clientId');
      if (!id) {
        const parsed = newClientSchema.safeParse({ id: slug(text('name')).slice(0, 60), name: text('name') });
        if (!parsed.success) return data({ error: 'Escolha um cliente ou digite um nome com 2 letras ou mais.' }, { status: 400 });
        id = (await svc.create(parsed.data, actor)).id;
      }
      const client = await svc.linkProject(project.id, id, actor);
      return { ok: `Projeto vinculado ao cliente ${client.name}.` };
    }
  } catch (e) {
    if (e instanceof RunError || e instanceof ClientError) return data({ error: e.message }, { status: e.code === 'not_found' ? 404 : 409 });
    throw e;
  }
  return data({ error: 'Ação desconhecida.' }, { status: 400 });
}

type LoaderData = Awaited<ReturnType<typeof loader>>;

export default function Runs() {
  const d = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const { busy } = usePending();
  const runColumns: TableColumn<LoaderData['runs'][number]>[] = [
    { id: 'workflow', header: 'Execução', rowHeader: true, cell: (r) => <Link className="inline-flex min-h-[var(--hit-min)] items-center whitespace-nowrap text-action underline" to={projectPath(d.project.id, `runs/${r.id}`)}>{d.workflows.find((w) => w.id === r.workflowId)?.title ?? r.workflowId}</Link> },
    { id: 'status', header: 'Estado', sortValue: (r) => r.status, cell: (r) => <StatusPill {...runStatus(r.status)} /> },
    { id: 'when', header: 'Início', sortValue: (r) => r.createdAt, cell: (r) => <span className="whitespace-nowrap">{isoMinute(r.createdAt)}</span> },
    { id: 'by', header: 'Por', cell: (r) => <span className="break-all">{r.createdBy}</span> },
  ];
  const deliverableColumns: TableColumn<LoaderData['deliverables'][number]>[] = [
    { id: 'title', header: 'Entregável', rowHeader: true, cell: (x) => (x.runId ? <Link className="inline-flex min-h-[var(--hit-min)] items-center text-action underline" to={projectPath(d.project.id, `runs/${x.runId}`)}>{x.type} · {x.title}</Link> : `${x.type} · ${x.title}`) },
    { id: 'version', header: 'Versão', cell: (x) => `v${x.version}` },
    { id: 'status', header: 'Estado', cell: (x) => <StatusPill {...(DELIVERABLE_STATUS[x.status] ?? { state: 'pendente', label: x.status })} /> },
    { id: 'reviewer', header: 'Aprovado por', cell: (x) => <span className="break-all">{x.reviewedBy ?? '—'}</span> },
  ];
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow={d.client ? `Cliente · ${d.client.name}` : 'Sem cliente vinculado'}
        title={`Execuções · ${d.project.name}`}
        subtitle="Cada execução fica gravada, passo a passo. Ela continua mesmo se você fechar a página."
      />
      <ActionNotice actionData={actionData} />

      {!d.client ? (
        <Card pad="density" className="flex flex-col gap-4" data-testid="client-form">
          <Heading level={2} size="h3">Vincule o projeto a um cliente</Heading>
          <p className="text-body text-muted">O cliente separa os dados. Depois da primeira execução, o vínculo não muda.</p>
          {d.canLink ? (
            <Form method="post" className="flex flex-col gap-4 md:max-w-[var(--measure)]">
              <input type="hidden" name="intent" value="client" />
              {d.clients.length > 0 && (
                <Field label="Cliente existente">
                  <Select name="clientId" defaultValue="">
                    <option value="">Criar um cliente novo</option>
                    {d.clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </Select>
                </Field>
              )}
              <Input label={d.clients.length > 0 ? 'Nome, se for novo' : 'Nome do cliente'} name="name" maxLength={120} autoComplete="off" />
              <div><Button type="submit" loading={busy} disabled={busy}>Vincular cliente</Button></div>
            </Form>
          ) : (
            <p className="text-body">Peça à equipe responsável para vincular o cliente.</p>
          )}
        </Card>
      ) : (
        d.canRun && d.workflows.map((w) => (
          <Card key={w.id} pad="density" className="flex flex-col gap-3">
            <Heading level={2} size="h3">{w.title}</Heading>
            <p className="text-body text-muted">{w.description}</p>
            {w.startsIn ? <div><Button href={projectPath(d.project.id, w.startsIn)} variant="secondary" aria-label={`Escolher o diagnóstico para ${w.title}`}>Escolher o diagnóstico</Button></div> : <Form method="post">
              <input type="hidden" name="intent" value="start" />
              <input type="hidden" name="workflow" value={w.id} />
              <input type="hidden" name="key" value={d.key} />
              <Button type="submit" loading={busy} disabled={busy} aria-label={`Executar ${w.title}`}>Executar</Button>
            </Form>}
          </Card>
        ))
      )}

      <section aria-labelledby="runs-title" className="flex flex-col gap-3">
        <Heading id="runs-title" level={2} size="h3">Histórico</Heading>
        {d.runs.length === 0
          ? <EmptyState title="Nenhuma execução ainda" description={d.client ? 'Use Executar para criar a primeira.' : 'Vincule um cliente para começar.'} />
          : <Table caption="Execuções do projeto" hideCaption columns={runColumns} rows={d.runs} rowKey={(r) => r.id} />}
      </section>
      <section aria-labelledby="deliverables-title" className="flex flex-col gap-3">
        <Heading id="deliverables-title" level={2} size="h3">Entregáveis</Heading>
        {d.deliverables.length === 0
          ? <EmptyState title="Nenhum entregável gravado" description="O entregável aparece aqui depois da sua aprovação." />
          : <Table caption="Entregáveis do projeto" hideCaption columns={deliverableColumns} rows={d.deliverables} rowKey={(x) => x.id} />}
      </section>
    </div>
  );
}

export { ProjectRouteError as ErrorBoundary };
