import { data, Form, Link, redirect, useActionData, useLoaderData, type ActionFunctionArgs, type LoaderFunctionArgs } from 'react-router';
import { Button, Card, EmptyState, Field, Heading, Input, PageHeader, Select, Table, type TableColumn } from '@organon/ui';
import { actorFrom, artifactUrl, StudioError, StudioService, systemClock } from '@organon/abap-core/server';
import { artifactSlugSchema, emailSchema, inviteSchema } from '@organon/abap-core/studio';
import { Notice, ProjectRouteError } from './components/feedback';
import { mayDo, requireCan, requireProject } from './lib/access.server';
import { MEMBER_ROLE_LABEL, MEMBER_STATUS_LABEL, projectPath } from './lib/labels';
import { usePending } from './lib/use-pending';

export function meta({ data: d }: { data?: { project?: { name: string } } }) {
  return [{ title: `Studio${d?.project ? ` · ${d.project.name}` : ''} · ORGANON` }];
}

/** Studio: equipe vê tudo; convidado só o studio dos projetos que o convidaram (requireProject → 403). */
export async function loader({ context, params, request }: LoaderFunctionArgs) {
  const project = await requireProject(context, params.projectId);
  requireCan(context, 'studio.read', project.id);
  const staff = mayDo(context, 'studio.members', project.id);
  const svc = new StudioService(context.cloudflare.env.DB, systemClock, project.id);
  const artifacts = await svc.artifacts();
  const wanted = new URL(request.url).searchParams.get('artifact');
  const selected = artifacts.find((a) => a.slug === wanted) ?? artifacts[0] ?? null;
  return {
    project: { id: project.id, code: project.code, name: project.name },
    staff,
    canArchive: mayDo(context, 'studio.publish', project.id),
    artifacts: artifacts.map((a) => ({ slug: a.slug, title: a.title, description: a.description, notice: a.notice, revision: a.revision, publishedAt: a.publishedAt, publishedBy: staff ? a.publishedBy : null })),
    selected: selected ? { slug: selected.slug, title: selected.title, notice: selected.notice, url: await artifactUrl(context.cfg, selected, Date.now()) } : null,
    members: staff ? (await svc.members()).map((m) => ({ email: m.email, role: m.role, status: m.status, invitedAt: m.invitedAt, acceptedAt: m.acceptedAt })) : [],
  };
}

export async function action({ context, params, request }: ActionFunctionArgs) {
  const project = await requireProject(context, params.projectId);
  const svc = new StudioService(context.cloudflare.env.DB, systemClock, project.id);
  const form = await request.formData();
  const intent = String(form.get('intent'));
  const actor = actorFrom(context);
  if (intent === 'invite' || intent === 'revoke') requireCan(context, 'studio.members', project.id);
  else if (intent === 'archive') requireCan(context, 'studio.publish', project.id);
  else return data({ error: 'Ação desconhecida.' }, { status: 400 });
  try {
    if (intent === 'invite') {
      const body = inviteSchema.safeParse({ email: form.get('email'), role: form.get('role') || 'client' });
      if (!body.success) return data({ error: body.error.issues[0]?.message ?? 'Dados inválidos.' }, { status: 400 });
      const m = await svc.invite(body.data.email, body.data.role, actor, context.cfg.allowedEmails);
      return { ok: `Convite registrado para ${m.email}. A pessoa entra em ${new URL(request.url).origin}/login com a conta Google desse e-mail.` };
    }
    if (intent === 'revoke') {
      const email = emailSchema.safeParse(form.get('email'));
      if (!email.success) return data({ error: 'E-mail inválido.' }, { status: 400 });
      await svc.revoke(email.data, actor);
      return { ok: `Acesso de ${email.data} revogado.` };
    }
    const slug = artifactSlugSchema.safeParse(form.get('slug'));
    if (!slug.success) return data({ error: 'Artefato inválido.' }, { status: 400 });
    await svc.archive(slug.data, actor);
    return redirect(projectPath(project.id, 'studio'));
  } catch (e) {
    if (e instanceof StudioError) return data({ error: e.message }, { status: 400 });
    throw e;
  }
}

type MemberRow = Awaited<ReturnType<typeof loader>>['members'][number];

export default function Studio() {
  const d = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const { busy } = usePending();
  const studioPath = projectPath(d.project.id, 'studio');
  const selectedMeta = d.selected ? d.artifacts.find((a) => a.slug === d.selected!.slug) : undefined;
  const memberColumns: TableColumn<MemberRow>[] = [
    { id: 'email', header: 'E-mail', rowHeader: true, cell: (m) => <span className="font-mono text-label">{m.email}</span> },
    { id: 'role', header: 'Papel', cell: (m) => MEMBER_ROLE_LABEL[m.role] ?? m.role },
    { id: 'status', header: 'Status', cell: (m) => MEMBER_STATUS_LABEL[m.status] ?? m.status },
    {
      id: 'action',
      header: <span className="sr-only">Ação</span>,
      align: 'end',
      cell: (m) =>
        m.status !== 'revoked' ? (
          <Form method="post">
            <input type="hidden" name="intent" value="revoke" />
            <input type="hidden" name="email" value={m.email} />
            <Button type="submit" variant="secondary" size="sm" disabled={busy} aria-label={`Revogar ${m.email}`}>Revogar</Button>
          </Form>
        ) : null,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={`${d.project.code ?? 'Plataforma'} · Studio`}
        title={`Studio · ${d.project.name}`}
        subtitle="Área compartilhada entre a consultoria e o cliente: protótipos e artefatos publicados do projeto."
      />
      {actionData && 'ok' in actionData && <Notice tone="ok">{actionData.ok}</Notice>}
      {actionData && 'error' in actionData && <Notice tone="error">{actionData.error}</Notice>}

      {d.artifacts.length === 0 ? (
        <EmptyState
          title="Nenhum artefato publicado"
          description={
            d.staff
              ? `Publique pelo repositório: npm run studio:publish -w @clients/${d.project.id} (ferramenta MCP abap_studio_publish).`
              : 'A equipe ainda não publicou nada neste studio.'
          }
        />
      ) : (
        <>
          <nav aria-label="Artefatos" data-testid="studio-artifacts">
            <ul className="flex flex-wrap gap-2">
              {d.artifacts.map((a) => (
                <li key={a.slug}>
                  <Link
                    to={`${studioPath}?artifact=${encodeURIComponent(a.slug)}`}
                    aria-current={d.selected?.slug === a.slug ? 'page' : undefined}
                    className="inline-flex min-h-[var(--hit-min)] items-center gap-2 rounded-pill border border-line px-4 text-cta hover:bg-field aria-[current=page]:border-action aria-[current=page]:bg-action-soft aria-[current=page]:text-action"
                  >
                    {a.title} <span className="font-mono text-label text-muted">r{a.revision}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {d.selected && (
            <Card pad="density" className="flex flex-col gap-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-2">
                  <Heading level={2} size="h3">{d.selected.title}</Heading>
                  <p className="rounded-field bg-field px-3 py-2 text-body" data-testid="studio-notice">⚑ {d.selected.notice}</p>
                </div>
                <div className="flex gap-2">
                  {d.selected.url && <Button href={d.selected.url} target="_blank" rel="noopener noreferrer" variant="secondary">Abrir em tela cheia</Button>}
                  {d.canArchive && (
                    <Form method="post">
                      <input type="hidden" name="intent" value="archive" />
                      <input type="hidden" name="slug" value={d.selected.slug} />
                      <Button type="submit" variant="ghost" disabled={busy}>Arquivar</Button>
                    </Form>
                  )}
                </div>
              </div>
              {d.selected.url ? (
                <iframe
                  title={d.selected.title}
                  src={d.selected.url}
                  sandbox="allow-scripts allow-forms allow-popups allow-modals"
                  referrerPolicy="no-referrer"
                  className="h-[80dvh] w-full rounded-panel border border-line bg-surface"
                  data-testid="studio-frame"
                />
              ) : (
                <p className="text-body" role="alert">! Configuração incompleta: sem segredo de sessão para assinar o link do artefato.</p>
              )}
              {selectedMeta?.description && <p className="text-body text-muted">{selectedMeta.description}</p>}
            </Card>
          )}
        </>
      )}

      {d.staff && (
        <Card pad="density" className="flex flex-col gap-4">
          <Heading level={2} size="h3">Membros convidados</Heading>
          <p className="text-body text-muted">
            Convidados entram com a conta Google do e-mail convidado e veem só este studio. A equipe (lista de acesso do app) não precisa de convite.
          </p>
          <Form method="post" className="flex flex-wrap items-end gap-4" data-testid="studio-invite">
            <input type="hidden" name="intent" value="invite" />
            <Input label="E-mail" name="email" type="email" required autoComplete="off" className="w-auto min-w-72" />
            <Field label="Papel" className="w-auto min-w-56">
              <Select name="role" defaultValue="client">
                <option value="client">Cliente</option>
                <option value="consultant">Consultor(a) externo(a)</option>
              </Select>
            </Field>
            <Button type="submit" loading={busy} disabled={busy}>Convidar</Button>
          </Form>
          {d.members.length > 0 && (
            <div data-testid="studio-members">
              <Table caption="Membros do studio" columns={memberColumns} rows={d.members} rowKey={(m) => m.email} density="compact" />
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

export { ProjectRouteError as ErrorBoundary };
