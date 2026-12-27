// `/sts5` — area page of the STS5 method. `?projeto=` opens the study of one project. Staff only (`model.read`).
import { data, Form, Link, redirect, useActionData, useLoaderData, type ActionFunctionArgs, type LoaderFunctionArgs } from 'react-router';
import { Button, Card, Col, EmptyState, Field, Grid, Heading, PageHeader, Select, SemanticIcon } from '@organon/ui';
import { actorFrom, clientsFrom, RunError, runsFrom } from '@organon/abap-core/server';
import { activitiesOf, missingForPackage, type Study } from '@organon/abap-core/sts5';
import { ActionNotice } from '../projects/components/feedback';
import { mayDo, requireCan } from '../projects/lib/access.server';
import { projectPath } from '../projects/lib/labels';
import { usePending } from '../projects/lib/use-pending';
import { ActivityPill } from './components/Editor';
import { Sts5Error } from './components/error';
import { studyHref, StudyShell } from './components/Shell';
import { STS5_DOMAINS } from './domains';
import { projectParam, studyProject, studyView, visibleProjects } from './lib/project.server';

export function meta() {
  return [{ title: 'STS5 · ORGANON' }];
}

export async function loader({ context, request }: LoaderFunctionArgs) {
  requireCan(context, 'model.read');
  if (!projectParam(request)) return { open: null, projects: await visibleProjects(context) };
  const project = await studyProject(context, request);
  return {
    projects: [],
    open: {
      ...(await studyView(context, project)),
      canRun: mayDo(context, 'run.write', project.id),
      client: (await clientsFrom(context).ofProject(project.id))?.name ?? null,
      /** Uma chave por tela aberta: clicar duas vezes não cria duas execuções. */
      key: crypto.randomUUID(),
    },
  };
}

/** Gera o pacote E8 pela execução gravada: a aprovação acontece na tela da execução. */
export async function action({ context, request }: ActionFunctionArgs) {
  const project = await studyProject(context, request);
  requireCan(context, 'run.write', project.id);
  const form = await request.formData();
  if (form.get('intent') !== 'package') return data({ error: 'Ação desconhecida.' }, { status: 400 });
  const svc = runsFrom(context);
  try {
    const { run, created } = await svc.start({ projectId: project.id, workflowId: 'sts5-package', input: {} }, actorFrom(context), String(form.get('key') || crypto.randomUUID()));
    if (created) context.cloudflare.ctx.waitUntil(svc.drive(run.id));
    return redirect(projectPath(project.id, `runs/${run.id}`));
  } catch (e) {
    if (e instanceof RunError) return data({ error: e.message }, { status: 409 });
    throw e;
  }
}

function Choose({ projects }: { projects: readonly { id: string; label: string }[] }) {
  return (
    <div className="flex flex-col gap-8" data-component-id="sts5">
      <PageHeader eyebrow="ORGANON" title="STS5" subtitle="Pensamento sistêmico aplicado: do problema à evidência, em seis domínios." actions={<Button href="/polis/dashboard" variant="secondary">Ver demonstração</Button>} />
      {projects.length === 0 ? <EmptyState title="Nenhum projeto disponível" description="Crie um projeto para começar um estudo." /> : (
        <Card pad="density">
          <Form method="get" className="flex flex-col gap-4 md:max-w-[var(--measure)]">
            <Field label="Projeto do estudo" hint="Cada projeto tem um estudo próprio. Nada passa de um para outro.">
              <Select name="projeto" defaultValue={projects[0]!.id}>{projects.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</Select>
            </Field>
            <div><Button type="submit">Abrir estudo</Button></div>
          </Form>
        </Card>
      )}
      <section aria-labelledby="sts5-domains" className="flex flex-col gap-4">
        <Heading id="sts5-domains" level={2} size="h3">Domínios</Heading>
        <Grid role="list">
          {STS5_DOMAINS.map((d) => (
            <Col key={d.id} span={4} role="listitem">
              <Card pad="density" className="flex h-full flex-col gap-2">
                <span className="flex min-w-0 items-center gap-2">
                  <SemanticIcon name={d.icon} decorative className="size-5 shrink-0 text-muted" />
                  <span className="truncate text-body font-[var(--weight-heading)] text-text">{d.title}</span>
                </span>
                <span className="text-cta text-muted">{d.desc}</span>
              </Card>
            </Col>
          ))}
        </Grid>
      </section>
    </div>
  );
}

type Open = NonNullable<Awaited<ReturnType<typeof loader>>['open']>;

function Overview({ d }: { d: Open }) {
  const actionData = useActionData<typeof action>();
  const { busy } = usePending();
  const study = d.study as Study;
  const activities = activitiesOf(study);
  const done = activities.filter((a) => a.state === 'concluida').length;
  const next = activities.find((a) => a.state === 'pronta' && !a.auto) ?? activities.find((a) => a.state === 'pronta');
  const missing = missingForPackage(study);
  const slugOf = (id: string) => activities.find((a) => a.id === id)!.domain;
  return (
    <StudyShell
      project={d.project}
      saved={d.saved}
      title={study.title}
      subtitle={`${done} de ${activities.length} atividades concluídas.`}
      actions={next && <Button href={`${studyHref(d.project.id, slugOf(next.id))}#${next.id}`}>{done === 0 ? 'Começar' : 'Continuar'}: {next.title}</Button>}
    >
      <ActionNotice actionData={actionData} />
      <Grid role="list" aria-label="Domínios">
        {STS5_DOMAINS.map((dom) => (
          <Col key={dom.id} span={4} role="listitem">
            <Card pad="density" className="flex h-full flex-col gap-3">
              <span className="flex min-w-0 items-center gap-2">
                <SemanticIcon name={dom.icon} decorative className="size-5 shrink-0 text-muted" />
                <Heading level={2} size="h4">{dom.title}</Heading>
              </span>
              <ul className="flex flex-col divide-y divide-line">
                {activities.filter((a) => a.domain === dom.slug).map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-3 py-1">
                    <Link to={`${studyHref(d.project.id, dom.slug)}#${a.id}`} className="inline-flex min-h-[var(--hit-min)] min-w-0 items-center text-body underline">{a.title}</Link>
                    <ActivityPill state={a.state} />
                  </li>
                ))}
              </ul>
            </Card>
          </Col>
        ))}
      </Grid>
      <Card pad="density" className="flex flex-col gap-3" data-testid="package">
        <Heading level={2} size="h3">E8 · Pacote STS5</Heading>
        <p className="text-body text-muted">Junta o mapa, o diagrama causal e os 12 pontos de alavancagem. Você aprova antes de gravar.</p>
        {missing.length > 0 ? <p className="text-body">Falta concluir: {missing.join(', ')}.</p>
          : !d.client ? <p className="text-body">Falta vincular um cliente. <Link className="inline-flex min-h-[var(--hit-min)] items-center text-action underline" to={projectPath(d.project.id, 'runs')}>Vincular em Execuções</Link></p>
          : d.canRun && (
            <Form method="post">
              <input type="hidden" name="intent" value="package" />
              <input type="hidden" name="key" value={d.key} />
              <Button type="submit" loading={busy} disabled={busy}>Gerar pacote</Button>
            </Form>
          )}
      </Card>
    </StudyShell>
  );
}

export default function Sts5() {
  const d = useLoaderData<typeof loader>();
  return d.open ? <Overview d={d.open as Open} /> : <Choose projects={d.projects} />;
}

export { Sts5Error as ErrorBoundary };
