// A-R12 · /abap/agent — client agent factory, rebuilt on @organon/ui.
// Behaviour kept from ABAP agent.tsx: loader reads the latest agent, the previous revision
// diff, the history and the project models; the POST action generates a new revision only
// when the content changed. Generation logic lives in @organon/abap-core (ClientAgentService).
import { Form, useActionData, useLoaderData, useNavigation, type ActionFunctionArgs, type LoaderFunctionArgs } from 'react-router';
import { Button, Card, Chip, Heading } from '@organon/ui';
import { actorFrom, agentsFrom, diffFiles, modelsFrom, projectFrom, projectIdFrom, refOf, visibleProjects } from './lib/abap.server';
import { stamp, withProject } from './lib/format';
import { Empty, ProjectSwitcher, RouteError, Screen } from './lib/screen';

export function meta() {
  return [{ title: 'Agente do cliente · ABAP · ORGANON' }];
}

export async function loader({ context, request }: LoaderFunctionArgs) {
  const project = refOf(await projectFrom(context, projectIdFrom(request)));
  const svc = agentsFrom(context, project);
  const agent = await svc.get();
  const previous = agent && agent.revision > 1 ? await svc.get(agent.revision - 1) : null;
  const [history, models, projects] = await Promise.all([
    svc.history(),
    modelsFrom(context, project).list(),
    visibleProjects(context, { includeDefault: true }),
  ]);
  return {
    project,
    agent,
    diff: agent ? diffFiles(previous?.files, agent.files) : null,
    history,
    models: models.map((m) => ({ id: m.id, kind: m.kind })),
    projects,
  };
}

export async function action({ context, request }: ActionFunctionArgs) {
  const project = refOf(await projectFrom(context, projectIdFrom(request)));
  const { agent, changed } = await agentsFrom(context, project).generate(actorFrom(context));
  return { ok: changed ? `Agente gerado: ${agent.name} v${agent.version}.` : `Nada mudou desde a v${agent.version}: nenhuma revisão nova foi criada.` };
}

export default function AbapAgent() {
  const d = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const busy = useNavigation().state === 'submitting';
  const a = d.agent;
  const pid = d.project.id;
  return (
    <Screen
      id="pattern-client-agent"
      eyebrow={`${d.project.code ?? 'Plataforma'} · Fábrica de agentes`}
      title={`Agente do cliente · ${d.project.name}`}
      subtitle="Gera o plugin do Claude deste cliente a partir dos modelos e das atividades do projeto: uma skill de contexto, dois subagentes (analista de entregáveis e especialista em processos) e um comando de status."
    >
      <ProjectSwitcher projects={d.projects} current={pid} path="/abap/agent" />
      {actionData?.ok && (
        <Card tone="soft" radius="md" className="p-4">
          <p role="status" className="text-body text-text" data-testid="agent-status">{actionData.ok}</p>
        </Card>
      )}

      <Card pad="density" className="flex flex-col gap-3">
        <Heading level={2} size="h3">{a ? `${a.name} · v${a.version}` : 'Ainda não gerado'}</Heading>
        <p className="text-cta text-muted" data-testid="agent-sources">
          Fontes: {d.models.length === 0 ? 'nenhum modelo (importe em Modelos para um contexto útil)' : d.models.map((m) => m.id).join(', ')} + 14 atividades.
          {a && ` Gerado em ${stamp(a.createdAt)} por ${a.createdBy}.`}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Form method="post">
            <Button type="submit" loading={busy} disabled={busy}>
              {a ? 'Atualizar agente' : 'Gerar agente'}
            </Button>
          </Form>
          {a && (
            <Button variant="secondary" href={withProject('/abap/agent.zip', pid)} download>
              Baixar .zip
            </Button>
          )}
        </div>
        {a && (
          <p className="text-label text-muted">
            No repositório: <code className="font-mono">npm run plugin:pull -w @clients/{pid}</code> grava em <code className="font-mono">clients/{pid}/plugin/</code> e registra no marketplace. Os arquivos não são editados à mão.
          </p>
        )}
      </Card>

      {!a && <Empty title="Nenhum agente gerado" description="Use “Gerar agente” para criar a primeira revisão do plugin deste projeto." />}

      {a && d.diff && (
        <Card pad="density" className="flex flex-col gap-3">
          <Heading level={2} size="h3">Arquivos ({a.files.length})</Heading>
          {a.revision > 1 && (
            <p className="text-cta text-text" data-testid="agent-diff">
              Desde a revisão anterior: {d.diff.changed.length} alterado(s), {d.diff.added.length} novo(s), {d.diff.removed.length} removido(s).
            </p>
          )}
          <ul className="flex flex-col gap-2" data-testid="agent-files">
            {a.files.map((f) => (
              <li key={f.path}>
                <details className="rounded-field border border-line">
                  <summary className="flex min-h-[var(--hit-min)] cursor-pointer items-center gap-2 px-4 font-mono text-label text-text">
                    {f.path}
                    {a.revision > 1 && d.diff!.changed.includes(f.path) && <Chip tone="field">alterado</Chip>}
                    {a.revision > 1 && d.diff!.added.includes(f.path) && <Chip tone="action">novo</Chip>}
                  </summary>
                  <pre className="max-h-96 overflow-auto border-t border-line bg-bg-subtle p-4 font-mono text-label whitespace-pre-wrap text-text">{f.content}</pre>
                </details>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {d.history.length > 0 && (
        <Card pad="density" className="flex flex-col gap-3">
          <Heading level={2} size="h3">Revisões</Heading>
          <ul className="flex flex-col gap-1 text-cta text-text" data-testid="agent-history">
            {d.history.map((h) => (
              <li key={h.revision}>
                <span className="font-mono text-label">v{h.version}</span> · {stamp(h.createdAt)} · {h.createdBy} · fábrica v{h.generator}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </Screen>
  );
}

export function ErrorBoundary() {
  return <RouteError />;
}
