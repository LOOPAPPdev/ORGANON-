import { useRef, useState } from 'react';
import { data, Form, Link, useActionData, useLoaderData, type ActionFunctionArgs, type AppLoadContext, type LoaderFunctionArgs } from 'react-router';
import { Button, Card, EmptyState, ErrorState, Field, FileDrop, Heading, Input, LockedAction, PageHeader, Table, Textarea, type TableColumn } from '@organon/ui';
import { FormDraft } from '../../lib/drafts';
import { actorFrom, DriveService, DriveUnavailableError, MIME, newDocumentSchema, projectsFrom, systemClock, type DriveFile, type Project } from '@organon/abap-core/server';
import { driveFolderUrl } from '@organon/abap-core/projects';
import { HistoryList, LoadingRows, Notice, ProjectRouteError } from './components/feedback';
import { mayDo, requireCan, requireProject } from './lib/access.server';
import { projectLabel, projectPath } from './lib/labels';
import { usePending } from './lib/use-pending';

export function meta() {
  return [{ title: 'Docs · ORGANON' }];
}

function typeOf(f: DriveFile) {
  const type: Record<string, string> = { [MIME.doc]: 'Google Doc', [MIME.sheet]: 'Planilha', [MIME.slides]: 'Apresentação', 'application/pdf': 'PDF' };
  return type[f.mimeType] ?? f.mimeType.split('/').pop() ?? 'arquivo';
}

const driveOf = (context: AppLoadContext, project: Project) => new DriveService(context.cloudflare.env.DB, context.cfg, project, systemClock);

export async function loader({ context, params, request }: LoaderFunctionArgs) {
  const project = await requireProject(context, params.projectId);
  requireCan(context, 'drive.read', project.id);
  const drive = driveOf(context, project);
  const fileId = new URL(request.url).searchParams.get('file');
  const events = (await projectsFrom(context).events(project.id, 50)).filter((e) => e.action.startsWith('drive.') || e.action === 'project.links').slice(0, 10);
  const base = {
    project: { id: project.id, code: project.code, name: project.name },
    folderUrl: project.driveFolderId ? driveFolderUrl(project.driveFolderId) : null,
    canWrite: mayDo(context, 'drive.write', project.id),
    canLink: mayDo(context, 'project.link', project.id),
    connectUrl: `/auth/sheets/connect?returnTo=${encodeURIComponent(projectPath(project.id, 'docs'))}`,
    events,
  };
  try {
    const files = await drive.list();
    const opened = fileId ? await drive.read(fileId) : null;
    return { ...base, files: files.map((f) => ({ ...f, type: typeOf(f), isDoc: f.mimeType === MIME.doc })), opened, error: null, reason: null };
  } catch (e) {
    if (e instanceof DriveUnavailableError) return { ...base, files: [], opened: null, error: e.message, reason: e.reason };
    return { ...base, files: [], opened: null, error: `Falha ao ler o Drive: ${e instanceof Error ? e.message : String(e)}`, reason: 'error' as const };
  }
}

export async function action({ context, params, request }: ActionFunctionArgs) {
  const project = await requireProject(context, params.projectId);
  const drive = driveOf(context, project);
  const form = Object.fromEntries(await request.formData()) as Record<string, string>;
  if (form.intent === 'publish') requireCan(context, 'drive.write', project.id);
  if (form.intent === 'detect') requireCan(context, 'project.link', project.id);
  try {
    if (form.intent === 'publish') {
      // Escrita no Drive só com "sim" explícito: o schema exige confirm === true.
      if (form.confirm !== 'on') return data({ error: 'Confirme a criação do documento antes de publicar no Drive.' }, { status: 400 });
      const parsed = newDocumentSchema.safeParse({ title: form.title, markdown: form.markdown, confirm: true });
      if (!parsed.success) return data({ error: parsed.error.issues.map((i) => i.message).join('; ') }, { status: 400 });
      const doc = await drive.createDocument(parsed.data, actorFrom(context));
      return { ok: `Documento “${doc.name}” criado na pasta do cliente.`, link: doc.webViewLink ?? null };
    }
    if (form.intent === 'detect') {
      const r = await drive.detectSpreadsheet(actorFrom(context));
      return r.linked
        ? { ok: `Planilha “${r.linked.name}” vinculada ao projeto.`, link: null }
        : data({ error: r.candidates.length === 0 ? 'Nenhuma planilha encontrada na pasta.' : `Há ${r.candidates.length} planilhas na pasta: vincule a certa em Projetos.` }, { status: 409 });
    }
  } catch (e) {
    return data({ error: e instanceof Error ? e.message : String(e) }, { status: e instanceof DriveUnavailableError ? 409 : 502 });
  }
  return data({ error: 'Ação desconhecida.' }, { status: 400 });
}

type FileRow = Awaited<ReturnType<typeof loader>>['files'][number];

const MAX_TEXT_BYTES = 1024 * 1024;

/** Formulário de publicação: o botão só habilita com a confirmação marcada (aprovação explícita). */
export function PublishForm({ busy, draftId = 'publish', version = '0' }: { busy: boolean; draftId?: string; version?: string }) {
  const [confirmed, setConfirmed] = useState(false);
  const text = useRef<HTMLTextAreaElement>(null);
  const load = async (file: File | undefined) => {
    if (!file || !text.current) return;
    text.current.value = await file.text();
    text.current.dispatchEvent(new Event('input', { bubbles: true }));
  };
  return (
    <Form method="post" className="flex flex-col gap-4" data-testid="publish-form">
      <input type="hidden" name="intent" value="publish" />
      <Input label="Título" name="title" required minLength={3} maxLength={120} placeholder="01 — Project Charter v0.1" />
      <Field label="Conteúdo (Markdown)" required>
        <Textarea ref={text} name="markdown" rows={8} className="font-mono" />
      </Field>
      <FileDrop label="Usar um arquivo de texto" accept={['.md', '.txt']} maxBytes={MAX_TEXT_BYTES} multiple={false} onFiles={(f) => void load(f[0])} />
      <label className="flex min-h-[var(--hit-min)] items-start gap-3 text-body">
        <input type="checkbox" name="confirm" required className="mt-1 size-5" checked={confirmed} onChange={(e) => setConfirmed(e.currentTarget.checked)} />
        <span>Confirmo a criação de um <strong className="font-[var(--weight-title)]">novo</strong> Google Doc na pasta do cliente. Nada existente é alterado.</span>
      </label>
      <div>
        <Button type="submit" loading={busy} disabled={busy || !confirmed}>Publicar no Drive</Button>
      </div>
      <FormDraft id={draftId} version={version} />
    </Form>
  );
}

export default function Docs() {
  const d = useLoaderData<typeof loader>();
  // Muda a cada publicação: limpa o formulário e descarta o rascunho já enviado (a lista tem teto de 10).
  const lastEvent = d.events[0]?.at ?? 'nenhum';
  const actionData = useActionData<typeof action>();
  const { busy, reloading } = usePending();
  const docsPath = projectPath(d.project.id, 'docs');
  const columns: TableColumn<FileRow>[] = [
    { id: 'name', header: 'Arquivo', rowHeader: true, cell: (f) => <>{f.path && <span className="text-muted">{f.path} / </span>}{f.name}</> },
    { id: 'type', header: 'Tipo', cell: (f) => f.type },
    { id: 'mod', header: 'Modificado', cell: (f) => <span className="text-label">{f.modifiedTime.slice(0, 16).replace('T', ' ')}</span> },
    {
      id: 'actions',
      header: <span className="sr-only">Ações</span>,
      align: 'end',
      cell: (f) => (
        <span className="flex justify-end gap-3 whitespace-nowrap">
          {f.isDoc && <Link className="inline-flex min-h-[var(--hit-min)] items-center text-action underline" to={`${docsPath}?file=${encodeURIComponent(f.id)}`}>Ver</Link>}
          {f.webViewLink && <a className="inline-flex min-h-[var(--hit-min)] items-center text-action underline" href={f.webViewLink} target="_blank" rel="noreferrer">Abrir no Drive</a>}
        </span>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`Docs · ${projectLabel(d.project)}`}
        subtitle={`Documentos da pasta do cliente no Google Drive. No repositório: npm run docs:pull -w @clients/${d.project.id}.`}
        actions={d.folderUrl ? <Button href={d.folderUrl} target="_blank" rel="noreferrer" variant="secondary">Abrir pasta no Drive</Button> : undefined}
      />
      {actionData && 'error' in actionData && <Notice tone="error">{actionData.error}</Notice>}
      {actionData && 'ok' in actionData && (
        <Notice tone="ok">
          {actionData.ok} {actionData.link && <a className="inline-flex min-h-[var(--hit-min)] items-center text-action underline" href={actionData.link} target="_blank" rel="noreferrer">Abrir</a>}
        </Notice>
      )}

      {d.error ? (
        <div className="flex flex-col items-center gap-4" data-testid="drive-error">
          <ErrorState title="Drive indisponível para este projeto" description={d.error} />
          {d.reason === 'not_linked' && <Link className="inline-flex min-h-[var(--hit-min)] items-center text-cta text-action underline" to="/projects">Vincular a pasta em Projetos</Link>}
          {(d.reason === 'not_connected' || d.reason === 'scope_missing') && <Button href={d.connectUrl}>Conectar Google (Sheets + Drive)</Button>}
        </div>
      ) : reloading ? (
        <LoadingRows label="Lendo o Drive…" />
      ) : (
        <>
          {d.files.length === 0 ? (
            <EmptyState title="A pasta está vazia" description="Publique o primeiro documento abaixo ou adicione arquivos no Drive." />
          ) : (
            <Table caption="Arquivos da pasta do cliente" columns={columns} rows={d.files} rowKey={(f) => f.id} />
          )}

          {d.opened && (
            <Card pad="density" className="flex flex-col gap-3">
              <Heading level={2} size="h3">{d.opened.file.name}</Heading>
              <pre className="max-h-[60vh] overflow-auto whitespace-pre-wrap rounded-field bg-field p-4 font-mono text-label" data-testid="doc-markdown">
                {d.opened.markdown ?? 'Só Google Docs podem ser exibidos aqui.'}
              </pre>
            </Card>
          )}

          <div className="grid gap-[var(--grid-gutter)] md:grid-cols-2">
            {d.canWrite && (
              <Card pad="density" className="flex flex-col gap-4">
                <Heading level={2} size="h3">Publicar documento na pasta do cliente</Heading>
                <PublishForm key={lastEvent} busy={busy} draftId={`publish-${d.project.id}`} version={lastEvent} />
              </Card>
            )}
            {!d.canWrite && <LockedAction label="Publicar documento" reason="Sua conta só lê esta pasta. Peça acesso à equipe responsável." />}
            {d.canLink && (
              <Card pad="density" className="flex flex-col gap-4">
                <Heading level={2} size="h3">Planilha do projeto</Heading>
                <p className="text-body text-muted">Procura a planilha de governança dentro da pasta e vincula ao projeto quando houver exatamente uma.</p>
                <Form method="post">
                  <input type="hidden" name="intent" value="detect" />
                  <Button type="submit" variant="secondary" loading={busy} disabled={busy}>Detectar planilha na pasta</Button>
                </Form>
              </Card>
            )}
          </div>
        </>
      )}

      <Card pad="density" className="flex flex-col gap-3">
        <Heading level={2} size="h3">Histórico do Drive neste projeto</Heading>
        <HistoryList events={d.events} />
      </Card>
    </div>
  );
}

export { ProjectRouteError as ErrorBoundary };
