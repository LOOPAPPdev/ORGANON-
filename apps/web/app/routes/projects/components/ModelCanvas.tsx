import { useId, useMemo, useState } from 'react';
import { Card, Heading, SegmentedControl, TabPanel } from '@organon/ui';
import { project as projectView, VIEW_LABELS, type Graph, type ViewId } from '@organon/abap-core/diagram';
import { DiagramCanvas, Inspector, typeLabel } from './DiagramCanvas';
import { Notice } from './feedback';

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
