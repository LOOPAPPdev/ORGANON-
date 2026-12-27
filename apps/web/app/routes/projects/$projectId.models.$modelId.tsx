import { FormDraft } from '../../lib/drafts';
import { useId, useMemo, useState } from 'react';
import { data, Form, Link, redirect, useActionData, useLoaderData, useSearchParams, type ActionFunctionArgs, type LoaderFunctionArgs } from 'react-router';
import { Button, Card, Field, Heading, Input, PageHeader, SegmentedControl, Table, TabPanel, Tabs, Textarea, type TableColumn } from '@organon/ui';
import { actorFrom, ModelError, modelsFrom, type StoredModel } from '@organon/abap-core/server';
import { project as projectView, VIEW_LABELS, type Graph, type ViewId } from '@organon/abap-core/diagram';
import {
  adaptivePlan,
  DIAGNOSTIC_TEMPLATE,
  fromDiagnostic,
  fromFlowModel,
  fromOrgModel,
  gapsOf,
  getTemplate,
  isAnswered,
  modelIdSchema,
  processOf,
  progressOf,
  toMermaid,
  type FlowModel,
  type TemplateField,
} from '@organon/abap-core/models';
import { DiagramCanvas, Inspector, typeLabel } from './components/DiagramCanvas';
import { Notice, ProjectRouteError } from './components/feedback';
import { mayDo, requireCan, requireProject } from './lib/access.server';
import { GAP_LABEL, isoMinute, MODEL_KIND_LABEL, projectPath } from './lib/labels';
import { usePending } from './lib/use-pending';

export function meta({ data: d }: { data?: { model?: { id: string } } }) {
  return [{ title: `${d?.model?.id ?? 'Modelo'} · Modelos · ORGANON` }];
}

export async function loader({ context, params }: LoaderFunctionArgs) {
  const project = await requireProject(context, params.projectId);
  requireCan(context, 'model.read', project.id);
  const id = modelIdSchema.safeParse(params.modelId);
  if (!id.success) throw data('Modelo não encontrado', { status: 404 });
  const model = await modelsFrom(context, project).get(id.data);
  if (!model) throw data('Modelo não encontrado neste projeto', { status: 404 });
  if (model.kind === 'system') throw redirect(`/sts5?projeto=${encodeURIComponent(project.id)}`);
  return { project: { id: project.id, code: project.code, name: project.name }, model, canWrite: mayDo(context, 'model.write', project.id) };
}

export async function action({ context, params, request }: ActionFunctionArgs) {
  const project = await requireProject(context, params.projectId);
  requireCan(context, 'model.write', project.id);
  const id = modelIdSchema.safeParse(params.modelId);
  if (!id.success) throw data('Modelo não encontrado', { status: 404 });
  const svc = modelsFrom(context, project);
  const form = Object.fromEntries(await request.formData()) as Record<string, string>;
  try {
    if (form.intent === 'stage') {
      await svc.saveStage(id.data, form.stage ?? '', form, actorFrom(context));
      return { ok: `Etapa ${form.stage} salva. Respostas alteradas ficam "a validar com o cliente".` };
    }
    if (form.intent === 'regenerate') {
      const m = await svc.regenerateProcess(id.data, actorFrom(context));
      return { ok: `Diagrama gerado a partir das respostas (${m.kind === 'diagnostic' ? (m.data.process?.nodes.length ?? 0) : 0} nós).` };
    }
  } catch (e) {
    if (e instanceof ModelError) return data({ error: e.message }, { status: 400 });
    throw e;
  }
  return data({ error: 'Ação desconhecida.' }, { status: 400 });
}

/** Visões espaciais do domínio (a "tutorial" é sequencial: coberta pela lista Estrutura). */
const SPATIAL: ViewId[] = ['bpmn', 'orgchart', 'infographic', 'complex'];

/** Canvas de leitura + Estrutura (alternativa por teclado/leitor de tela) + Inspector. */
export function ModelCanvas({ graph, initialView }: { graph: Graph; initialView: ViewId }) {
  const [view, setView] = useState<ViewId>(initialView);
  const views = useId();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const projection = useMemo(() => projectView(graph, view), [graph, view]);
  return (
    <div className="flex flex-col gap-4">
      <SegmentedControl idBase={views} label="Visão do diagrama" items={SPATIAL.map((v) => ({ id: v, label: VIEW_LABELS[v] }))} value={view} onChange={setView} />
      <TabPanel idBase={views} id={view} className="flex flex-col gap-4">
      {projection.warnings.length > 0 && <Notice tone="error">{projection.warnings.join(' ')}</Notice>}
      <div className="grid gap-[var(--grid-gutter)] xl:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
        <div className="max-h-[36rem] overflow-auto rounded-media border border-line bg-gradient-panel p-4">
          <DiagramCanvas graph={graph} projection={projection} selectedId={selectedId} onSelect={setSelectedId} />
        </div>
        <Card className="flex flex-col gap-4 p-5">
          <Heading level={3} size="h4">Inspector</Heading>
          <Inspector graph={graph} projection={projection} selectedId={selectedId} onSelect={setSelectedId} viewLabel={VIEW_LABELS[view]} />
        </Card>
      </div>
      </TabPanel>
      <details className="rounded-panel border border-line p-4">
        <summary className="min-h-[var(--hit-min)] cursor-pointer text-cta font-[var(--weight-title)]">Estrutura ({graph.nodes.length} elementos)</summary>
        <ul className="mt-2 flex flex-col divide-y divide-line" data-testid="model-structure">
          {graph.nodes.map((n) => (
            <li key={n.id}>
              <button type="button" onClick={() => setSelectedId(n.id)} aria-pressed={n.id === selectedId} className="flex min-h-[var(--hit-min)] w-full items-center gap-3 px-2 text-left text-body hover:bg-field aria-pressed:bg-action-soft">
                <span className="font-mono text-label text-muted">{n.id}</span>
                <span className="flex-1">{n.label}</span>
                <span className="text-label text-muted">{typeLabel(n.type)}</span>
              </button>
            </li>
          ))}
        </ul>
      </details>
      <p className="text-label text-muted">Borda tracejada = não validado. Mesmo grafo em todas as visões: trocar a visão não altera IDs nem relações.</p>
    </div>
  );
}

function QuestionField({ f, value }: { f: TemplateField; value: string | number | boolean | undefined }) {
  const label = `${f.label}${f.required ? ' *' : ''}`;
  if (f.type === 'boolean')
    return (
      <label className="flex min-h-[var(--hit-min)] items-start gap-3 text-body">
        <input type="checkbox" name={f.id} defaultChecked={value === true} className="mt-1 size-5" />
        <span>{label}</span>
      </label>
    );
  if (f.type === 'textarea')
    return (
      <Field label={label}>
        <Textarea name={f.id} rows={5} defaultValue={value === undefined ? '' : String(value)} required={f.required} />
      </Field>
    );
  return (
    <Input
      label={label}
      name={f.id}
      type={f.type === 'number' ? 'number' : f.type === 'url' ? 'url' : 'text'}
      min={f.type === 'number' ? 0 : undefined}
      step="any"
      defaultValue={value === undefined ? '' : String(value)}
      required={f.required}
    />
  );
}

type Diagnostic = Extract<StoredModel, { kind: 'diagnostic' }>;
type Org = Extract<StoredModel, { kind: 'org' }>;
type Flow = Extract<StoredModel, { kind: 'flow' }>;

function DiagnosticView({ model, busy, canWrite }: { model: Diagnostic; busy: boolean; canWrite: boolean }) {
  const template = getTemplate(model.templateId ?? DIAGNOSTIC_TEMPLATE)!;
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = useState<'diagram' | 'mermaid' | 'plan' | 'gaps'>('diagram');
  const stages = template.questionnaire.stages;
  const stage = stages.find((s) => s.id === params.get('stage')) ?? stages.find((s) => s.id === model.data.questionnaire.current_stage) ?? stages[0]!;
  const idx = stages.indexOf(stage);
  const answers = model.data.questionnaire.answers;
  const progress = progressOf(template, model.data);
  const process = processOf(model.data);
  const graph = useMemo(() => fromDiagnostic(model.data, model.id, model.title), [model]);
  const gaps = gapsOf(template, model.data);
  const plan = adaptivePlan(template, model.data);
  const extras = Object.entries(answers).filter(([k]) => !stages.some((s) => s.fields.some((f) => f.id === k)));
  const goStage = (id: string) => setParams({ stage: id }, { replace: true, preventScrollReset: true });

  return (
    <div className="grid gap-[var(--grid-gutter)] lg:grid-cols-[14rem_minmax(0,1fr)] xl:grid-cols-[14rem_minmax(0,1fr)_minmax(0,1.2fr)]">
      <nav aria-label="Etapas do questionário" className="flex flex-col gap-2">
        <p className="text-label text-muted">{progress.answered} de {progress.total} campos</p>
        <progress
          value={progress.answered}
          max={progress.total || 1}
          aria-label="Progresso do questionário"
          className="h-2 w-full overflow-hidden rounded-pill [&::-webkit-progress-bar]:bg-field [&::-webkit-progress-value]:bg-action [&::-moz-progress-bar]:bg-action"
        />
        <ol className="flex flex-col gap-1">
          {stages.map((s) => {
            const done = s.fields.filter((f) => isAnswered(answers[f.id])).length;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => goStage(s.id)}
                  aria-current={s.id === stage.id ? 'step' : undefined}
                  className="flex min-h-[var(--hit-min)] w-full items-center gap-2 rounded-pill px-3 text-left text-body hover:bg-field aria-[current=step]:bg-action-soft aria-[current=step]:text-action"
                >
                  <span className="font-mono text-label">{s.id}</span>
                  <span className="flex-1 truncate">{s.title}</span>
                  <span className="font-mono text-label text-muted">{done}/{s.fields.length}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <Card pad="density" className="flex flex-col gap-4">
        <p className="text-label text-muted">Etapa {stage.id} · {idx + 1} de {stages.length}</p>
        <Heading level={2} size="h3">{stage.title}</Heading>
        <p className="text-body text-muted">{stage.description}</p>
        <Form method="post" className="flex flex-col gap-4" key={`${model.id}-${stage.id}-${model.updatedAt}`}>
          <input type="hidden" name="intent" value="stage" />
          <input type="hidden" name="stage" value={stage.id} />
          <fieldset disabled={!canWrite} className="flex flex-col gap-4">
            {stage.fields.map((f) => (
              <div key={f.id} className="flex flex-col gap-1">
                <QuestionField f={f} value={answers[f.id]?.value} />
                {answers[f.id] && (
                  <p className="text-label text-muted">
                    {answers[f.id]!.verification === 'confirmed' ? '✓ Confirmado' : '⚑ A validar com o cliente'} · origem {answers[f.id]!.origin.replace(/_/g, ' ')}
                  </p>
                )}
              </div>
            ))}
          </fieldset>
          <div className="flex flex-wrap gap-2">
            {canWrite && <Button type="submit" loading={busy} disabled={busy}>Salvar etapa</Button>}
            {idx < stages.length - 1 && <Button type="button" variant="secondary" onClick={() => goStage(stages[idx + 1]!.id)}>Próxima etapa</Button>}
          </div>
          {canWrite && <FormDraft id={`model-${model.projectId}-${model.id}-${stage.id}`} version={model.updatedAt} />}
        </Form>
        {extras.length > 0 && (
          <details className="text-body">
            <summary className="min-h-[var(--hit-min)] cursor-pointer font-[var(--weight-title)]">Outras respostas registradas ({extras.length})</summary>
            <dl className="mt-2 flex flex-col gap-2">
              {extras.map(([k, a]) => (
                <div key={k}><dt className="text-label text-muted">{k.replace(/_/g, ' ')}</dt><dd className="whitespace-pre-line">{String(a.value)}</dd></div>
              ))}
            </dl>
          </details>
        )}
      </Card>

      <Card pad="density" className="flex flex-col gap-4 lg:col-span-2 xl:col-span-1">
        <Tabs
          label="Saídas do diagnóstico"
          value={tab}
          onChange={setTab}
          items={[
            {
              id: 'diagram',
              label: 'Diagrama',
              content: (
                <div className="flex flex-col gap-3">
                  {process.nodes.length === 0 ? (
                    <p className="text-body text-muted">Preencha as atividades (etapa E · Sequência) para gerar o diagrama AS-IS.</p>
                  ) : (
                    <ModelCanvas graph={graph} initialView={graph.lanes.length > 0 ? 'bpmn' : 'complex'} />
                  )}
                  {canWrite && (
                    <Form method="post">
                      <input type="hidden" name="intent" value="regenerate" />
                      <Button type="submit" variant="secondary" size="sm" loading={busy} disabled={busy}>Gerar diagrama a partir das respostas</Button>
                    </Form>
                  )}
                  <p className="text-label text-muted">
                    Substitui o diagrama guardado ({model.data.process ? `${model.data.process.nodes.length} nós, ${model.source}` : 'nenhum'}) pelo derivado das respostas.
                  </p>
                </div>
              ),
            },
            {
              id: 'mermaid',
              label: 'Mermaid',
              content: (
                <pre className="max-h-[32rem] overflow-auto rounded-field bg-field p-4 font-mono text-label" data-testid="mermaid">{toMermaid(process)}</pre>
              ),
            },
            {
              id: 'plan',
              label: 'Plano adaptativo',
              content: (
                <ol className="flex flex-col gap-2 text-body" data-testid="adaptive-plan">
                  {plan.length === 0 && <li className="text-muted">Todas as perguntas respondidas.</li>}
                  {plan.map((p, i) => (
                    <li key={i} className="rounded-panel border border-line p-3">
                      <span className="text-label text-muted">{p.stage} · {p.stageTitle}{p.required ? ' · obrigatório' : ''}</span>
                      <span className="block">{p.question}</span>
                    </li>
                  ))}
                </ol>
              ),
            },
            {
              id: 'gaps',
              label: `Lacunas (${gaps.length})`,
              content: (
                <ul className="flex flex-col gap-2 text-body" data-testid="gaps">
                  {gaps.map((g, i) => (
                    <li key={i} className={g.kind === 'required' ? 'rounded-panel border border-dashed border-ink p-3' : 'rounded-panel border border-line p-3'}>
                      <span className="text-label text-muted">{g.kind === 'required' ? '⚑ ' : ''}{GAP_LABEL[g.kind] ?? g.kind}{g.stage ? ` · ${g.stage}` : ''}</span>
                      <span className="block">{g.text}</span>
                    </li>
                  ))}
                </ul>
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
}

function OrgView({ model }: { model: Org }) {
  const m = model.data;
  const graph = useMemo(() => fromOrgModel(m), [m]);
  const name = (id: string | null | undefined) => (id ? (m.governance.find((g) => g.id === id)?.name ?? id) : 'por confirmar');
  return (
    <div className="flex flex-col gap-4">
      <ModelCanvas graph={graph} initialView="orgchart" />
      <div className="grid gap-[var(--grid-gutter)] md:grid-cols-3">
        {m.departments.map((d) => (
          <Card key={d.id} className={d.leader ? 'flex flex-col gap-2 p-5' : 'flex flex-col gap-2 border-dashed p-5'}>
            <p className="text-label text-muted">{d.id}</p>
            <Heading level={3} size="h4">{d.name}</Heading>
            <p className="text-body">Líder: {name(d.leader)} <span className="text-label text-muted">({d.leader_status ?? '—'})</span></p>
            <ul className="text-body">{d.members.map((p) => <li key={p.id}>{p.name} · <span className="text-muted">{p.role}</span></li>)}</ul>
            <p className="text-label text-muted">{d.activities.join(' · ')}</p>
          </Card>
        ))}
      </div>
      {m.notes.length > 0 && (
        <Card className="flex flex-col gap-2 p-5">
          <Heading level={3} size="h4">Notas</Heading>
          <ul className="list-disc pl-5 text-body">{m.notes.map((n, i) => <li key={i}>{n}</li>)}</ul>
        </Card>
      )}
    </div>
  );
}

type Step = FlowModel['steps'][number];

function FlowView({ model }: { model: Flow }) {
  const m = model.data;
  const graph = useMemo(() => fromFlowModel(m), [m]);
  const columns: TableColumn<Step>[] = [
    { id: 'id', header: '#', cell: (s) => <span className="font-mono text-label">{s.id}</span> },
    { id: 'title', header: 'Etapa', rowHeader: true, cell: (s) => (
      <>
        {s.title}
        {m.decision?.after === s.id && <span className="block text-label text-muted">⑂ Decisão {m.decision.id}: {m.decision.question} ({m.decision.status})</span>}
      </>
    ) },
    { id: 'owner', header: 'Responsável', cell: (s) => s.owner },
    { id: 'output', header: 'Saída', cell: (s) => s.output },
    { id: 'area', header: 'Área', cell: (s) => s.area },
    { id: 'source', header: 'Fonte', cell: (s) => <span className="font-mono text-label">{s.source}</span> },
  ];
  return (
    <div className="flex flex-col gap-4">
      <ModelCanvas graph={graph} initialView="bpmn" />
      <Table caption={`Etapas do fluxo ${m.id}`} columns={columns} rows={m.steps} rowKey={(s) => s.id} density="compact" />
      <div className="grid gap-[var(--grid-gutter)] md:grid-cols-3">
        <Card className="flex flex-col gap-2 p-5">
          <Heading level={3} size="h4">Documentos</Heading>
          <ul className="text-body">{m.documents.map((d) => <li key={d.id}><span className="font-mono text-label">{d.id}</span> {d.name} · {d.handling}</li>)}</ul>
        </Card>
        <Card className="flex flex-col gap-2 p-5">
          <Heading level={3} size="h4">Pressupostos</Heading>
          <ul className="list-disc pl-5 text-body">{m.assumptions.map((a, i) => <li key={i}>{a}</li>)}</ul>
        </Card>
        <Card className="flex flex-col gap-2 p-5">
          <Heading level={3} size="h4">Pendências</Heading>
          <ul className="list-disc pl-5 text-body">{m.outstanding.map((a, i) => <li key={i}>{a}</li>)}</ul>
        </Card>
      </div>
    </div>
  );
}

export default function ModelPage() {
  const d = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const { busy } = usePending();
  const m = d.model as unknown as StoredModel;
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        breadcrumb={
          <span className="text-label text-muted">
            <Link to={projectPath(d.project.id, 'models')} className="underline">Modelos</Link> · {m.id} · {MODEL_KIND_LABEL[m.kind]}
          </span>
        }
        title={m.title}
        subtitle={`${m.status} · origem ${m.source} · atualizado ${isoMinute(m.updatedAt)} por ${m.updatedBy}`}
        actions={<Button href={`/api/v1/projects/${encodeURIComponent(d.project.id)}/models/${encodeURIComponent(m.id)}`} variant="ghost" size="sm">JSON (API)</Button>}
      />
      {actionData && 'error' in actionData && <Notice tone="error">{actionData.error}</Notice>}
      {actionData && 'ok' in actionData && <Notice tone="ok">{actionData.ok}</Notice>}
      {m.kind === 'diagnostic' && <DiagnosticView model={m} busy={busy} canWrite={d.canWrite} />}
      {m.kind === 'org' && <OrgView model={m} />}
      {m.kind === 'flow' && <FlowView model={m} />}
    </div>
  );
}

export { ProjectRouteError as ErrorBoundary };
