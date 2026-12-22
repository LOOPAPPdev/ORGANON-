import { useEffect, useState } from 'react';
import { data, Form, Link, redirect, useActionData, useLoaderData, useLocation, type ActionFunctionArgs, type LoaderFunctionArgs } from 'react-router';
import { Button, Card, Dialog, EmptyState, Heading, Input, PageHeader, Table, useStoredState, type TableColumn } from '@organon/ui';
import { ActionNotice, LoadingRows, Notice, ProjectRouteError } from './components/feedback';
import { actorFrom, modelsFrom, ProjectDeleteError, ProjectExistsError, projectsFrom } from '@organon/abap-core/server';
import { getTemplate, TEMPLATES } from '@organon/abap-core/models';
import { DEFAULT_PROJECT, driveFolderUrl, newProjectSchema, parseDriveFolderId, projectCodeSchema, parseSpreadsheetId, projectIdSchema, spreadsheetUrl } from '@organon/abap-core/projects';
import { mayDo, maySee, requireCan, requireProject } from './lib/access.server';
import { LAST_SECTION_KEY } from './lib/last-section';
import { isoMinute, projectLabel, projectPath } from './lib/labels';
import { usePending } from './lib/use-pending';

/** Projeto protegido: o app precisa dele como projeto de reserva. Nunca é oferecido para exclusão. */
export const PROTECTED_PROJECT = DEFAULT_PROJECT;

export function meta() {
  return [{ title: 'Projetos · ORGANON' }];
}

export async function loader({ context, request }: LoaderFunctionArgs) {
  const svc = projectsFrom(context);
  const url = new URL(request.url);
  const deletedParam = url.searchParams.get('deleted');
  const createdParam = url.searchParams.get('created');
  const staff = mayDo(context, 'project.create');
  const canDelete = mayDo(context, 'project.delete');
  const list = (await svc.list()).filter((p) => maySee(context, p.id));
  const projects = await Promise.all(
    list.map(async (p) => ({
      id: p.id,
      code: p.code,
      name: p.name,
      status: p.status,
      driveUrl: p.driveFolderId ? driveFolderUrl(p.driveFolderId) : null,
      sheetUrl: p.spreadsheetId ? spreadsheetUrl(p.spreadsheetId) : null,
      usesServerSheet: p.id === PROTECTED_PROJECT && !p.spreadsheetId && Boolean(context.cfg.spreadsheetId),
      impact: canDelete && p.id !== PROTECTED_PROJECT ? await svc.impact(p.id) : null,
    })),
  );
  return {
    staff,
    canDelete,
    canLink: mayDo(context, 'project.link'),
    justDeleted: deletedParam && projectIdSchema.safeParse(deletedParam).success ? deletedParam : null,
    justCreated: createdParam && projectIdSchema.safeParse(createdParam).success ? createdParam : null,
    projects,
    deletions: canDelete ? await svc.deletions(5) : [],
    templates: TEMPLATES.map((t) => ({
      id: t.id,
      name: t.name,
      version: t.templateVersion,
      stages: t.questionnaire.stages.length,
      fields: t.questionnaire.field_count,
    })),
  };
}

export async function action({ context, request }: ActionFunctionArgs) {
  const form = Object.fromEntries(await request.formData()) as Record<string, string>;
  const svc = projectsFrom(context);
  const actor = actorFrom(context);

  if (form.intent === 'create') {
    requireCan(context, 'project.create');
    const parsed = newProjectSchema.safeParse({ code: form.code, name: form.name, id: form.id });
    if (!parsed.success) return data({ error: parsed.error.issues.map((i) => i.message).join('; ') }, { status: 400 });
    const template = form.template ? getTemplate(form.template) : null;
    if (form.template && !template) return data({ error: 'Modelo de interface desconhecido.' }, { status: 400 });
    try {
      await svc.create(parsed.data, actor);
    } catch (e) {
      if (e instanceof ProjectExistsError) return data({ error: e.message }, { status: 409 });
      throw e;
    }
    if (template) {
      const m = await modelsFrom(context, { id: parsed.data.id }).createFromTemplate(template.id, parsed.data.name, actor);
      throw redirect(projectPath(parsed.data.id, `models/${encodeURIComponent(m.id)}`));
    }
    throw redirect(`/projects?created=${encodeURIComponent(parsed.data.id)}`);
  }

  if (form.intent === 'links') {
    const id = projectIdSchema.safeParse(form.project);
    if (!id.success) return data({ error: 'Projeto inválido.' }, { status: 400 });
    const project = await requireProject(context, id.data);
    requireCan(context, 'project.link', project.id);
    const driveFolderId = form.driveFolder ? parseDriveFolderId(form.driveFolder) : null;
    const spreadsheetId = form.spreadsheet ? parseSpreadsheetId(form.spreadsheet) : null;
    if (form.driveFolder && !driveFolderId) return data({ error: 'Link da pasta do Drive inválido.' }, { status: 400 });
    if (form.spreadsheet && !spreadsheetId) return data({ error: 'Link da planilha inválido.' }, { status: 400 });
    await svc.setLinks(project.id, { driveFolderId, spreadsheetId }, actor);
    return { ok: `Vínculos de ${projectLabel(project)} salvos.` };
  }

  if (form.intent === 'delete') {
    const id = projectIdSchema.safeParse(form.project);
    if (!id.success) return data({ error: 'Projeto inválido.' }, { status: 400 });
    if (id.data === PROTECTED_PROJECT)
      return data({ error: 'O projeto da plataforma (default) é protegido e não pode ser excluído.' }, { status: 403 });
    // Regra humana: a confirmação digitada tem de ser o identificador exato (o serviço confere de novo).
    if ((form.confirm ?? '') !== id.data)
      return data({ error: `Para excluir, digite exatamente o identificador ${id.data}.` }, { status: 400 });
    await requireProject(context, id.data);
    requireCan(context, 'project.delete', id.data);
    try {
      const { counts } = await svc.delete(id.data, form.confirm ?? '', actor);
      throw redirect(`/projects?deleted=${encodeURIComponent(id.data)}&activities=${counts.activities}`);
    } catch (e) {
      if (e instanceof ProjectDeleteError)
        return data({ error: e.message }, { status: e.code === 'not_found' ? 404 : e.code === 'protected' ? 403 : 400 });
      throw e;
    }
  }
  return data({ error: 'Ação desconhecida.' }, { status: 400 });
}

type LoaderData = Awaited<ReturnType<typeof loader>>;
type ProjectRow = LoaderData['projects'][number];

function LinkCell({ url, fallback }: { url: string | null; fallback: string }) {
  return url ? (
    <a className="inline-flex min-h-[var(--hit-min)] items-center text-action underline" href={url} target="_blank" rel="noreferrer">vinculada</a>
  ) : (
    <span className="text-muted">{fallback}</span>
  );
}

function LinksDialog({ project, onClose, busy }: { project: ProjectRow; onClose: () => void; busy: boolean }) {
  return (
    <Dialog open onClose={onClose} title={`Vínculos · ${projectLabel(project)}`} closeLabel="Fechar">
      <Form method="post" className="flex flex-col gap-4">
        <input type="hidden" name="intent" value="links" />
        <input type="hidden" name="project" value={project.id} />
        <Input label="Link da pasta do Google Drive" name="driveFolder" placeholder="https://drive.google.com/drive/folders/…" defaultValue={project.driveUrl ?? ''} />
        <Input label="Link da planilha do projeto (modelo de governança)" name="spreadsheet" placeholder="https://docs.google.com/spreadsheets/d/…" defaultValue={project.sheetUrl ?? ''} />
        <p className="text-label text-muted">
          Os IDs ficam só no banco do ORGANON, nunca no Git. Deixe em branco para desvincular. A conta Google conectada precisa ter acesso à pasta.
        </p>
        <Button type="submit" loading={busy} disabled={busy}>Salvar vínculos</Button>
      </Form>
    </Dialog>
  );
}

/** Exclusão = decisão humana: o botão só habilita quando o identificador é digitado exatamente. */
export function DeleteDialog({ project, onClose, busy }: { project: ProjectRow; onClose: () => void; busy: boolean }) {
  const [typed, setTyped] = useState('');
  const matches = typed === project.id;
  const i = project.impact;
  return (
    <Dialog open onClose={onClose} title={`Excluir · ${projectLabel(project)}`} closeLabel="Cancelar exclusão">
      <Form method="post" className="flex flex-col gap-4" data-testid="delete-form">
        <input type="hidden" name="intent" value="delete" />
        <input type="hidden" name="project" value={project.id} />
        <p className="text-body text-text">
          Exclui <strong className="font-[var(--weight-title)]">para sempre</strong>, sem como desfazer
          {i ? `: ${i.activities} atividades, ${i.project_models} modelos, ${i.client_plugins} revisões do agente, ${i.evidence} evidências` : ''} e todo o histórico e as
          sincronizações deste projeto.
        </p>
        <p className="text-label text-muted">
          Não apaga nada no Google: a pasta do Drive e a planilha continuam como estão. Fica um registro de quem excluiu e quando.
        </p>
        <Input
          label={`Para confirmar, digite o identificador: ${project.id}`}
          name="confirm"
          autoComplete="off"
          required
          value={typed}
          onChange={(e) => setTyped(e.currentTarget.value)}
          placeholder={project.id}
          hint={matches ? 'Identificador confere.' : 'O botão habilita quando o texto for idêntico.'}
        />
        <Button type="submit" variant="outline" className="border-danger text-danger" disabled={!matches || busy} loading={busy}>
          Excluir projeto para sempre
        </Button>
      </Form>
    </Dialog>
  );
}

export default function ProjectsIndex() {
  const d = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const { busy, reloading } = usePending();
  const [section] = useStoredState(LAST_SECTION_KEY, 'activities');
  const location = useLocation();
  const [dialog, setDialog] = useState<{ kind: 'links' | 'delete'; id: string } | null>(null);
  const open = dialog ? d.projects.find((p) => p.id === dialog.id) ?? null : null;

  useEffect(() => {
    if (actionData && 'ok' in actionData) setDialog(null);
  }, [actionData]);
  useEffect(() => setDialog(null), [location.search]);

  const columns: TableColumn<ProjectRow>[] = [
    { id: 'code', header: 'Código', sortValue: (p) => p.code ?? '', cell: (p) => <span className="font-mono">{p.code ?? '—'}</span> },
    { id: 'name', header: 'Projeto', sortValue: (p) => p.name, cell: (p) => <Link className="inline-flex min-h-[var(--hit-min)] items-center text-action underline" to={projectPath(p.id, section)}>{p.name}</Link> },
    { id: 'id', header: 'Identificador', cell: (p) => <span className="font-mono text-label">{p.id}</span> },
    { id: 'sheet', header: 'Planilha', cell: (p) => <LinkCell url={p.sheetUrl} fallback={p.usesServerSheet ? 'padrão do servidor' : 'não vinculada'} /> },
    { id: 'drive', header: 'Pasta do Drive', cell: (p) => <LinkCell url={p.driveUrl} fallback="não vinculada" /> },
    {
      id: 'actions',
      header: <span className="sr-only">Ações</span>,
      cell: (p) =>
        d.canLink || d.canDelete ? (
          <div className="flex flex-wrap justify-end gap-2">
            {d.canLink && (
              <Button size="sm" variant="secondary" onClick={() => setDialog({ kind: 'links', id: p.id })} aria-label={`Vínculos de ${p.name}`}>
                Vínculos
              </Button>
            )}
            {!d.canDelete ? null : p.id === PROTECTED_PROJECT ? (
              <span className="self-center text-label text-muted" title="O app precisa dele como projeto de reserva.">🔒 protegido</span>
            ) : (
              <Button size="sm" variant="ghost" onClick={() => setDialog({ kind: 'delete', id: p.id })} aria-label={`Excluir ${p.name}`}>
                Excluir
              </Button>
            )}
          </div>
        ) : null,
    },
  ];

  return (
    <div className="flex flex-col gap-8" aria-busy={busy || undefined}>
      <PageHeader title="Projetos" subtitle="Um projeto por cliente. O identificador é o mesmo da pasta clients/<id> no repositório." />

      <ActionNotice actionData={actionData} />
      {d.justDeleted && (
        <Notice tone="ok" testId="deleted-notice">Projeto {d.justDeleted} excluído. O registro da exclusão ficou no histórico.</Notice>
      )}
      {d.justCreated && <Notice tone="ok">Projeto {d.justCreated} criado com as 14 atividades do modelo de governança.</Notice>}

      {reloading ? (
        <LoadingRows />
      ) : d.projects.length === 0 ? (
        <EmptyState title="Nenhum projeto visível" description={d.staff ? 'Crie o primeiro projeto de cliente abaixo.' : 'Nenhum projeto convidou esta conta ainda.'} />
      ) : (
        <Table caption="Projetos" columns={columns} rows={d.projects} rowKey={(p) => p.id} storageKey="projects" pageSize={25} />
      )}

      {d.staff && (
        <Card pad="density" className="flex flex-col gap-4">
          <Heading level={2} size="h3">Novo projeto (cliente)</Heading>
          <Form method="post" className="flex flex-col gap-4">
            <input type="hidden" name="intent" value="create" />
            <div className="grid gap-[var(--grid-gutter)] md:grid-cols-3">
              <Input label="Código" name="code" placeholder="PRJ-02" required pattern="PRJ-\d{2,3}" validate={(v) => (projectCodeSchema.safeParse(v).success ? undefined : 'Use PRJ, hífen e 2 ou 3 números. Ex.: PRJ-02.')} />
              <Input label="Nome do cliente" name="name" placeholder="Nome" required validate={(v) => (v.trim().length >= 2 ? undefined : 'Escreva pelo menos 2 letras.')} className="md:col-span-2" />
            </div>
            <Input label="Identificador (igual a clients/<id>)" name="id" placeholder="prj-02-nome" required validate={(v) => (projectIdSchema.safeParse(v).success ? undefined : 'Use minúsculas, números e hífens. Ex.: prj-02-nome.')} />
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 text-cta font-[var(--weight-title)]">Modelo de interface</legend>
              <label className="flex items-start gap-3 rounded-panel border border-line p-4 has-[:checked]:border-action has-[:checked]:bg-action-soft cursor-pointer min-h-[var(--hit-min)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-action">
                <input type="radio" name="template" value="" defaultChecked className="mt-0.5 size-5 shrink-0" />
                <span className="text-body">
                  Só governança
                  <span className="block text-label text-muted">As 14 atividades, sem diagnóstico.</span>
                </span>
              </label>
              {d.templates.map((t) => (
                <label key={t.id} className="flex items-start gap-3 rounded-panel border border-line p-4 has-[:checked]:border-action has-[:checked]:bg-action-soft cursor-pointer min-h-[var(--hit-min)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-action">
                  <input type="radio" name="template" value={t.id} className="mt-0.5 size-5 shrink-0" />
                  <span className="text-body">
                    {t.name} <span className="text-label text-muted">v{t.version}</span>
                    <span className="block text-label text-muted">Abre o questionário ({t.stages} etapas, {t.fields} campos) como DIAG-01 do projeto.</span>
                  </span>
                </label>
              ))}
            </fieldset>
            <p className="text-label text-muted">Cria as 14 atividades do modelo de governança. No repositório: npm run client:new -- PRJ-02 "Nome".</p>
            <div>
              <Button type="submit" loading={busy} disabled={busy}>Criar projeto</Button>
            </div>
          </Form>
        </Card>
      )}

      {d.deletions.length > 0 && (
        <section aria-labelledby="deletions-title" className="flex flex-col gap-2">
          <Heading id="deletions-title" level={2} size="h3">Exclusões recentes</Heading>
          <ul className="flex flex-col divide-y divide-line" data-testid="deletions">
            {d.deletions.map((x) => (
              <li key={x.id} className="py-2 text-body">
                <span className="text-label text-muted">{isoMinute(x.deletedAt)}</span> · {x.code ?? ''} {x.name} ({x.projectId}) · por {x.deletedBy}
              </li>
            ))}
          </ul>
        </section>
      )}

      {open && dialog?.kind === 'links' && <LinksDialog project={open} onClose={() => setDialog(null)} busy={busy} />}
      {open && dialog?.kind === 'delete' && open.id !== PROTECTED_PROJECT && (
        <DeleteDialog project={open} onClose={() => setDialog(null)} busy={busy} />
      )}
    </div>
  );
}

export { ProjectRouteError as ErrorBoundary };
