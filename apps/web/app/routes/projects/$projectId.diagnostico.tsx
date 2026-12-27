// `/projects/:projectId/diagnostico` — diagnósticos de processo do projeto. Staff; o servidor confere o projeto.
import { data, Form, Link, redirect, useActionData, useLoaderData, type ActionFunctionArgs, type LoaderFunctionArgs } from 'react-router';
import { Button, EmptyState, PageHeader } from '@organon/ui';
import { actorFrom, ModelError, modelsFrom } from '@organon/abap-core/server';
import { DIAGNOSTIC_TEMPLATE, processName } from '@organon/abap-core/models';
import { ActionNotice, ProjectRouteError } from './components/feedback';
import { count } from './components/process/Views';
import { mayDo, requireCan, requireProject } from './lib/access.server';
import { projectPath } from './lib/labels';
import { usePending } from './lib/use-pending';

export const meta = () => [{ title: 'Diagnóstico · ORGANON' }];

export async function loader({ context, params }: LoaderFunctionArgs) {
  const project = await requireProject(context, params.projectId);
  requireCan(context, 'model.read', project.id);
  const models = await modelsFrom(context, project).listFull();
  return {
    project: { id: project.id, code: project.code, name: project.name },
    canWrite: mayDo(context, 'model.write', project.id),
    items: models.flatMap((m) => (m.kind === 'diagnostic' ? [{ id: m.id, name: processName(m.data), organization: m.data.organization.name, steps: m.data.design?.steps.length ?? 0, changes: m.data.design?.changes.length ?? 0, updatedAt: m.updatedAt, updatedBy: m.updatedBy }] : [])),
  };
}

export async function action({ context, params, request }: ActionFunctionArgs) {
  const project = await requireProject(context, params.projectId);
  requireCan(context, 'model.write', project.id);
  if ((await request.formData()).get('intent') !== 'new') return data({ error: 'Ação desconhecida.' }, { status: 400 });
  try {
    const m = await modelsFrom(context, project).createFromTemplate(DIAGNOSTIC_TEMPLATE, project.name, actorFrom(context));
    return redirect(projectPath(project.id, `diagnostico/${m.id}`));
  } catch (e) {
    if (e instanceof ModelError) return data({ error: e.message }, { status: 409 });
    throw e;
  }
}

export default function Diagnostics() {
  const d = useLoaderData<typeof loader>();
  const { busy } = usePending();
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={`Diagnóstico · ${d.project.name}`}
        subtitle="Do processo de hoje ao processo desejado. Um diagnóstico por processo."
        actions={d.canWrite && <Form method="post"><input type="hidden" name="intent" value="new" /><Button type="submit" loading={busy} disabled={busy}>Novo diagnóstico</Button></Form>}
      />
      <ActionNotice actionData={useActionData<typeof action>()} />
      {d.items.length === 0 ? <EmptyState title="Nenhum diagnóstico ainda" description={d.canWrite ? 'Use Novo diagnóstico para começar.' : 'A equipe ainda não começou.'} /> : (
        <ul className="grid gap-[var(--grid-gutter)] md:grid-cols-3" data-testid="diagnostics">
          {d.items.map((m) => (
            <li key={m.id}>
              <Link to={projectPath(d.project.id, `diagnostico/${m.id}`)} className="block h-full rounded-panel border border-line bg-surface p-5 hover:border-action hover:bg-action-soft">
                <span className="block text-label text-muted">{m.id} · {m.organization}</span>
                <span className="mt-1 block break-words text-body font-[var(--weight-title)]">{m.name}</span>
                <span className="mt-2 block text-label text-muted">{m.steps ? `${count(m.steps, 'etapa')} · ${count(m.changes, 'mudança')}` : 'AS-IS ainda vazio'} · {m.updatedAt.slice(0, 10)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export { ProjectRouteError as ErrorBoundary };
