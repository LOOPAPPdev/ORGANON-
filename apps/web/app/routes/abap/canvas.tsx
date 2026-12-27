// A-R16 · /abap/canvas — multiview canvas, rebuilt on @organon/ui.
// Behaviour kept from ABAP canvas.tsx: datasets = the project's governance activities + every
// model (diagnostic, org chart, flow); dataset, view and selection live in the URL; switching
// views never changes data or selection; library and inspector collapse; zoom 30–200% and fit.
// Not ported: drag-to-resize of the side panels (react-resizable-panels) and its saved layout.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLoaderData, useSearchParams, type LoaderFunctionArgs, type ShouldRevalidateFunction } from 'react-router';
import { cn, SegmentedControl, Select } from '@organon/ui';
import { DiagramView } from './components/canvas/diagram';
import { MetanoteButton } from './components/canvas/metanote';
import { clampZoom } from './components/canvas/meta';
import { ContextBar, Inspector, Library, type Highlight, type InspectorTab } from './components/canvas/panels';
import { TutorialView } from './components/canvas/tutorial';
import { modelsFrom, projectFrom, projectIdFrom, refOf, serviceFrom, visibleProjects } from './lib/abap.server';
import { fromDiagnostic, fromFlowModel, fromGovernance, fromOrgModel, project, VIEW_LABELS, VIEWS, type Graph, type ViewId } from './lib/diagram';
import { Empty, ProjectSwitcher, RouteError } from './lib/screen';

/** Full-bleed main, like ABAP `handle.fullBleed` (shell ShellHandle.bleed). */
export const handle = { bleed: true };

export function meta() {
  return [{ title: 'Canvas · ABAP · ORGANON' }];
}

export async function loader({ context, request }: LoaderFunctionArgs) {
  const current = await projectFrom(context, projectIdFrom(request));
  const [activities, models, projects] = await Promise.all([
    serviceFrom(context, current).listEvaluated(),
    modelsFrom(context, current).listFull(),
    visibleProjects(context, { includeDefault: true }),
  ]);
  const graphs: Graph[] = [
    fromGovernance(activities, current.code ? `${current.code} · ${current.name}` : current.name),
    // O estudo STS5 tem telas próprias em /sts5.
    ...models.flatMap((m) =>
      m.kind === 'system' ? [] : m.kind === 'flow' ? fromFlowModel(m.data, m.id) : m.kind === 'org' ? fromOrgModel(m.data, m.id) : fromDiagnostic(m.data, m.id, `${m.id} · ${m.title}`),
    ),
  ];
  return { graphs, project: refOf(current), projects };
}

/** Dataset, view and selection live in the URL; the data does not change, so skip reloading. */
export const shouldRevalidate: ShouldRevalidateFunction = ({ formMethod, defaultShouldRevalidate, currentUrl, nextUrl }) =>
  formMethod ? defaultShouldRevalidate : currentUrl.pathname !== nextUrl.pathname || currentUrl.searchParams.get('project') !== nextUrl.searchParams.get('project');

const isView = (v: string | null): v is ViewId => VIEWS.includes(v as ViewId);
const VIEW_ITEMS = VIEWS.map((v) => ({ id: v, label: VIEW_LABELS[v] }));

export default function AbapCanvas() {
  const d = useLoaderData<typeof loader>();
  const [params, setParams] = useSearchParams();
  const graph = d.graphs.find((g) => g.id === params.get('dataset')) ?? d.graphs[0];
  const viewParam = params.get('view');
  const view: ViewId = isView(viewParam) ? viewParam : 'complex';
  const selectedId = graph?.nodes.some((n) => n.id === params.get('node')) ? params.get('node') : null;
  const projection = useMemo(() => (graph ? project(graph, view) : null), [graph, view]);

  const [highlight, setHighlight] = useState<Highlight>({});
  const [zoom, setZoom] = useState(1);
  const [tab, setTab] = useState<InspectorTab>('data');
  const [metanoteId, setMetanoteId] = useState('pattern-multiview');
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);
  const area = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);

  // Marker for tests and assistive tooling: controls work only after hydration.
  useEffect(() => {
    root.current?.setAttribute('data-hydrated', 'true');
  }, []);

  // Keep the selection visible when it changes from the outline, the inspector or the URL.
  useEffect(() => {
    if (!selectedId) return;
    const el = area.current?.querySelector(`[data-node-id="${CSS.escape(selectedId)}"]`);
    if (el && 'scrollIntoView' in el) el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [selectedId, view, graph?.id]);

  if (!graph || !projection) {
    return <Empty title="Nenhum dado para o canvas" description="Este projeto ainda não tem atividades nem modelos." />;
  }

  const update = (patch: Record<string, string | null>) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [k, v] of Object.entries(patch)) {
          if (v === null) next.delete(k);
          else next.set(k, v);
        }
        return next;
      },
      { replace: true, preventScrollReset: true },
    );
  const select = (id: string) => {
    update({ node: id });
    setTab('data');
  };
  const openMetanote = (id: string) => {
    setMetanoteId(id);
    setTab('metanote');
    setRightCollapsed(false);
  };
  const fit = () => {
    const el = area.current;
    if (el && projection.width > 0) setZoom(clampZoom(Math.floor(((el.clientWidth - 16) / projection.width) * 10) / 10));
  };

  return (
    <div className="flex min-h-[calc(100dvh-var(--nav-h))] flex-col overflow-hidden bg-surface" data-component-id="canvas-workspace" ref={root}>
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-2">
        <div className="flex items-center gap-2">
          <label htmlFor="abap-dataset" className="text-label text-muted">Dados</label>
          <Select id="abap-dataset" className="w-auto" value={graph.id} onChange={(e) => update({ dataset: e.target.value, node: null })}>
            {d.graphs.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title} ({g.status})
              </option>
            ))}
          </Select>
        </div>
        <div data-component-id="view-toggle" className="overflow-x-auto">
          <SegmentedControl items={VIEW_ITEMS} value={view} onChange={(v) => update({ view: v })} label="Visualização" idBase="abap-view" />
        </div>
        <MetanoteButton componentId="view-toggle" onOpen={openMetanote} />
        <div className="ml-auto">
          <ProjectSwitcher projects={d.projects} current={d.project.id} path="/abap/canvas" />
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        <aside aria-label="Biblioteca e estrutura" hidden={leftCollapsed} className="w-72 shrink-0 border-r border-line bg-surface max-md:hidden">
          <Library graph={graph} projection={projection} selectedId={selectedId} highlight={highlight} onHighlight={setHighlight} onSelect={select} onMetanote={openMetanote} />
        </aside>

        <section aria-label="Canvas" className="flex min-w-0 flex-1 flex-col" role="tabpanel" id={`abap-view-panel-${view}`} aria-labelledby={`abap-view-tab-${view}`}>
          <header className="border-b border-line px-4 py-2">
            <h1 className="text-title font-[var(--weight-title)] text-text">
              {graph.title} — {VIEW_LABELS[view]}
            </h1>
            <p className="text-label text-muted" data-testid="canvas-summary">
              {projection.view === 'tutorial'
                ? `${projection.sequence.length} etapas em sequência`
                : `${Object.keys(projection.placements).length} de ${graph.nodes.length} elementos representados · ${projection.edgeIds.length} conectores`}
              {' · '}fonte: {graph.status}
            </p>
          </header>
          {(graph.notes.length > 0 || projection.warnings.length > 0) && (
            <div className="flex flex-col gap-1 border-b border-line bg-bg-subtle px-4 py-2 text-label" data-testid="canvas-notes">
              {graph.status !== 'operacional' && (
                <p className="font-[var(--weight-title)] text-danger">
                  ⚑ Dados {graph.status}: {graph.notes[0]}
                </p>
              )}
              {projection.warnings.map((w) => (
                <p key={w} role="status" className="text-text">
                  ⚠ {w}
                </p>
              ))}
            </div>
          )}
          <div ref={area} className={cn('min-h-0 flex-1 overflow-auto bg-bg')} data-testid="canvas-area">
            {view === 'tutorial' ? (
              <TutorialView graph={graph} projection={projection} selectedId={selectedId} onSelect={select} />
            ) : (
              <DiagramView graph={graph} projection={projection} selectedId={selectedId} highlight={highlight} zoom={zoom} onSelect={select} />
            )}
          </div>
          <ContextBar
            zoom={zoom}
            onZoom={setZoom}
            onFit={fit}
            disabled={view === 'tutorial'}
            leftCollapsed={leftCollapsed}
            rightCollapsed={rightCollapsed}
            onToggleLeft={() => setLeftCollapsed((c) => !c)}
            onToggleRight={() => setRightCollapsed((c) => !c)}
            onMetanote={openMetanote}
          />
        </section>

        <aside aria-label="Inspector" hidden={rightCollapsed} className="w-80 shrink-0 border-l border-line bg-surface max-lg:hidden">
          <Inspector graph={graph} projection={projection} selectedId={selectedId} tab={tab} metanoteId={metanoteId} onTab={setTab} onSelect={select} onMetanote={openMetanote} />
        </aside>
      </div>
    </div>
  );
}

export function ErrorBoundary() {
  return <RouteError />;
}
