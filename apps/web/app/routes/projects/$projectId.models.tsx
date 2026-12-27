import { data, Form, Link, redirect, useActionData, useLoaderData, type ActionFunctionArgs, type LoaderFunctionArgs } from 'react-router';
import { Button, Card, EmptyState, Field, Heading, PageHeader, Textarea } from '@organon/ui';
import { actorFrom, ModelError, modelsFrom } from '@organon/abap-core/server';
import { TEMPLATES } from '@organon/abap-core/models';
import { Notice, ProjectRouteError } from './components/feedback';
import { mayDo, requireCan, requireProject } from './lib/access.server';
import { MODEL_KIND_LABEL, projectPath } from './lib/labels';
import { usePending } from './lib/use-pending';

export function meta() {
  return [{ title: 'Modelos · ORGANON' }];
}

/** Limite de importação (bytes): 512 KiB, igual ao ABAP. */
const MAX_IMPORT = 512 * 1024;

export async function loader({ context, params }: LoaderFunctionArgs) {
  const project = await requireProject(context, params.projectId);
  requireCan(context, 'model.read', project.id);
  return {
    project: { id: project.id, code: project.code, name: project.name },
    canWrite: mayDo(context, 'model.write', project.id),
    models: (await modelsFrom(context, project).list()).map((m) => ({ id: m.id, kind: m.kind, title: m.title, status: m.status, updatedAt: m.updatedAt, updatedBy: m.updatedBy })),
    templates: TEMPLATES.map((t) => ({ id: t.id, name: t.name, version: t.templateVersion, outputs: t.outputs, stages: t.questionnaire.stages.map((s) => `${s.id} · ${s.title}`) })),
  };
}

export async function action({ context, params, request }: ActionFunctionArgs) {
  const project = await requireProject(context, params.projectId);
  requireCan(context, 'model.write', project.id);
  const svc = modelsFrom(context, project);
  const form = await request.formData();
  const actor = actorFrom(context);
  try {
    if (form.get('intent') === 'template') {
      const m = await svc.createFromTemplate(String(form.get('template') ?? ''), project.name, actor);
      return redirect(projectPath(project.id, `models/${encodeURIComponent(m.id)}`));
    }
    if (form.get('intent') === 'import') {
      const file = form.get('file');
      let text = String(form.get('json') ?? '').trim();
      let source = 'colado no app';
      if (file instanceof File && file.size > 0) {
        if (file.size > MAX_IMPORT) return data({ error: 'Arquivo acima de 512 KB.' }, { status: 400 });
        text = await file.text();
        source = `import:${file.name.replace(/[^\w.@-]/g, '_').slice(0, 80)}`;
      }
      if (!text) return data({ error: 'Escolha um arquivo JSON ou cole o conteúdo.' }, { status: 400 });
      if (text.length > MAX_IMPORT) return data({ error: 'Conteúdo acima de 512 KB.' }, { status: 400 });
      let raw: unknown;
      try {
        raw = JSON.parse(text);
      } catch {
        return data({ error: 'JSON inválido.' }, { status: 400 });
      }
      const m = await svc.importModel(raw, source, actor, form.get('replace') === 'on');
      return redirect(projectPath(project.id, `models/${encodeURIComponent(m.id)}`));
    }
  } catch (e) {
    if (e instanceof ModelError) return data({ error: e.message }, { status: e.code === 'model_exists' ? 409 : 400 });
    throw e;
  }
  return data({ error: 'Ação desconhecida.' }, { status: 400 });
}

export default function Models() {
  const d = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const { busy } = usePending();
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow={`${d.project.code ?? 'Plataforma'} · Modelos do projeto`}
        title={`Modelos · ${d.project.name}`}
        subtitle="Diagnósticos (DIAG), organogramas (ORG), fluxos (FLW) e o estudo STS5 (SYS) deste projeto. Cores de material importado são descartadas: tudo segue o design system."
      />
      {actionData && 'error' in actionData && <Notice tone="error">{actionData.error}</Notice>}

      <section aria-labelledby="models-title" className="flex flex-col gap-3">
        <Heading id="models-title" level={2} size="h3">Modelos ({d.models.length})</Heading>
        {d.models.length === 0 ? (
          <EmptyState title="Nenhum modelo ainda" description="Comece pelo modelo de interface abaixo ou importe um JSON." />
        ) : (
          <ul className="grid gap-[var(--grid-gutter)] md:grid-cols-3" data-testid="model-list">
            {d.models.map((m) => (
              <li key={m.id}>
                <Link to={projectPath(d.project.id, `models/${encodeURIComponent(m.id)}`)} className="block h-full rounded-panel border border-line bg-surface p-5 hover:border-action hover:bg-action-soft">
                  <span className="block text-label text-muted">{m.id} · {MODEL_KIND_LABEL[m.kind] ?? m.kind}</span>
                  <span className="mt-1 block text-body font-[var(--weight-title)]">{m.title}</span>
                  <span className="mt-2 block text-label text-muted">{m.status} · atualizado {m.updatedAt.slice(0, 10)} por {m.updatedBy}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {d.canWrite && (
        <div className="grid gap-[var(--grid-gutter)] md:grid-cols-2">
          <Card pad="density" className="flex flex-col gap-4">
            <Heading level={2} size="h3">Modelos de interface disponíveis</Heading>
            {d.templates.map((t) => (
              <Form method="post" key={t.id} className="flex flex-col gap-2">
                <input type="hidden" name="intent" value="template" />
                <input type="hidden" name="template" value={t.id} />
                <p className="text-body font-[var(--weight-title)]">{t.name} <span className="text-label text-muted">v{t.version}</span></p>
                <p className="text-label text-muted">Etapas: {t.stages.join(' · ')}</p>
                <p className="text-label text-muted">Saídas: {t.outputs.join(', ')}</p>
                <div>
                  <Button type="submit" loading={busy} disabled={busy}>Novo diagnóstico</Button>
                </div>
              </Form>
            ))}
          </Card>
          <Card pad="density" className="flex flex-col gap-4">
            <Heading level={2} size="h3">Importar modelo (JSON)</Heading>
            <Form method="post" encType="multipart/form-data" className="flex flex-col gap-4">
              <input type="hidden" name="intent" value="import" />
              <Field label="Arquivo">
                <input name="file" type="file" accept="application/json,.json" className="block w-full text-body file:mr-3 file:rounded-pill file:border-0 file:bg-field file:px-4 file:py-2 file:text-cta" />
              </Field>
              <Field label="ou cole o JSON">
                <Textarea name="json" rows={4} placeholder='{"id": "FLW-01", ...}' className="font-mono text-label" />
              </Field>
              <label className="flex min-h-[var(--hit-min)] items-center gap-3 text-body">
                <input type="checkbox" name="replace" className="size-5" /> Substituir se já existir (fica registrado no histórico)
              </label>
              <p className="text-label text-muted">Aceita: sessão do Diagnóstico de processos, organograma ORG-NN, fluxo FLW-NN, estudo SYS-01. Máx. 512 KB.</p>
              <div>
                <Button type="submit" variant="secondary" loading={busy} disabled={busy}>Importar</Button>
              </div>
            </Form>
          </Card>
        </div>
      )}
    </div>
  );
}

export { ProjectRouteError as ErrorBoundary };
