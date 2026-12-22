// Library (left), Inspector (right) and context bar of the canvas workspace.
// Logic ported from ABAP components/canvas/{library,inspector,context-bar}.tsx.
import { useId } from 'react';
import { Link } from 'react-router';
import { Button, SegmentedControl, Select } from '@organon/ui';
import { neighbours, NODE_TYPES, VIEW_LABELS, type EdgeKind, type Graph, type Projection } from '../../lib/diagram';
import { Metanote, MetanoteButton } from './metanote';
import { clampZoom, EDGE_LABEL, humanize, TYPE_META } from './meta';

const H3 = 'text-label font-[var(--weight-title)] text-muted';

const EDGE_LEGEND: { label: string; kinds: EdgeKind[]; arrow: boolean; dash?: string }[] = [
  { label: 'Sequência / dependência (seta = direção)', kinds: ['flow', 'dependency'], arrow: true },
  { label: 'Hierarquia (sem seta)', kinds: ['hierarchy'], arrow: false },
  { label: 'Associação inferida (tracejada)', kinds: ['association'], arrow: false, dash: '4 4' },
];

export interface Highlight {
  lane?: string;
  group?: string;
}

export function Library({ graph, projection, selectedId, highlight, onHighlight, onSelect, onMetanote }: { graph: Graph; projection: Projection; selectedId: string | null; highlight: Highlight; onHighlight: (h: Highlight) => void; onSelect: (id: string) => void; onMetanote: (id: string) => void }) {
  const ids = useId();
  const present = NODE_TYPES.filter((t) => graph.nodes.some((n) => n.type === t));
  const hidden = new Set(projection.hiddenIds);
  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto p-4" data-component-id="sidebar-library">
      <div className="flex items-center justify-between">
        <h2 className="text-body font-[var(--weight-title)] text-text">Biblioteca</h2>
        <MetanoteButton componentId="sidebar-library" onOpen={onMetanote} />
      </div>

      <section aria-labelledby={`${ids}-legend`} className="flex flex-col gap-2">
        <h3 id={`${ids}-legend`} className={H3}>Tipos de nó</h3>
        <ul className="flex flex-col gap-1 text-cta text-text">
          {present.map((t) => {
            const { label, Icon } = TYPE_META[t];
            return (
              <li key={t} className="flex items-center gap-2">
                <span className="inline-flex size-6 items-center justify-center rounded-hair border border-line bg-surface">
                  <Icon aria-hidden className="size-3.5" />
                </span>
                {label} <span className="text-muted">({graph.nodes.filter((n) => n.type === t).length})</span>
              </li>
            );
          })}
          <li className="text-label text-muted">Borda tracejada = lacuna ou não validado</li>
        </ul>
      </section>

      <section aria-labelledby={`${ids}-edges`} className="flex flex-col gap-2">
        <h3 id={`${ids}-edges`} className={H3}>Conectores</h3>
        <ul className="flex flex-col gap-1 text-label text-text" data-testid="edge-legend">
          {EDGE_LEGEND.filter((l) => graph.edges.some((e) => l.kinds.includes(e.kind))).map((l) => (
            <li key={l.label} className="flex items-center gap-2">
              <svg viewBox="0 0 36 10" className="h-2.5 w-9 shrink-0" aria-hidden>
                <line x1="2" y1="5" x2={l.arrow ? 28 : 34} y2="5" stroke="var(--color-text-muted)" strokeWidth="1.5" strokeDasharray={l.dash} />
                {l.arrow && <path d="M28,1 L35,5 L28,9 z" fill="var(--color-text-muted)" />}
              </svg>
              {l.label}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby={`${ids}-filter`} className="flex flex-col gap-3">
        <h3 id={`${ids}-filter`} className={H3}>Destacar</h3>
        {graph.lanes.length > 0 && (
          <div className="flex flex-col gap-1">
            <label htmlFor={`${ids}-lane`} className="text-label text-muted">Raia / área</label>
            <Select id={`${ids}-lane`} value={highlight.lane ?? ''} onChange={(e) => onHighlight({ ...highlight, lane: e.target.value || undefined })}>
              <option value="">Todas</option>
              {graph.lanes.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </Select>
          </div>
        )}
        <div className="flex flex-col gap-1">
          <label htmlFor={`${ids}-group`} className="text-label text-muted">Fase</label>
          <Select id={`${ids}-group`} value={highlight.group ?? ''} onChange={(e) => onHighlight({ ...highlight, group: e.target.value || undefined })}>
            <option value="">Todas</option>
            {graph.groups.map((g) => (
              <option key={g.id} value={g.id}>{g.label}</option>
            ))}
          </Select>
        </div>
      </section>

      <section aria-labelledby={`${ids}-outline`} className="flex min-h-0 flex-col gap-2">
        <h3 id={`${ids}-outline`} className={H3}>Estrutura ({graph.nodes.length})</h3>
        <ul className="flex flex-col" data-testid="outline">
          {graph.nodes.map((n) => {
            const current = n.id === selectedId;
            return (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => onSelect(n.id)}
                  aria-current={current ? 'true' : undefined}
                  title={hidden.has(n.id) ? 'Não representado nesta visão' : n.label}
                  className={
                    'w-full truncate rounded-field px-2 py-1 text-left text-cta transition-colors duration-[var(--dur-fast)] focus-visible:outline-2 focus-visible:outline-action ' +
                    (current ? 'bg-action-soft font-[var(--weight-title)] text-action ' : 'hover:bg-field ') +
                    (hidden.has(n.id) ? 'text-muted' : 'text-text')
                  }
                >
                  <span className="font-mono text-label">{n.subtitle ?? n.id}</span> {n.label}
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

export type InspectorTab = 'data' | 'metanote';
const TABS = [
  { id: 'data', label: 'Dados' },
  { id: 'metanote', label: 'Metanota' },
] as const;

export function Inspector({ graph, projection, selectedId, tab, metanoteId, onTab, onSelect, onMetanote }: { graph: Graph; projection: Projection; selectedId: string | null; tab: InspectorTab; metanoteId: string; onTab: (t: InspectorTab) => void; onSelect: (id: string) => void; onMetanote: (id: string) => void }) {
  const base = useId();
  const node = graph.nodes.find((n) => n.id === selectedId);
  const label = (id: string) => graph.nodes.find((n) => n.id === id)?.subtitle ?? id;
  const rel = node ? neighbours(graph, node.id) : null;
  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto p-4" data-component-id="inspector">
      <div className="flex items-center justify-between">
        <h2 className="text-body font-[var(--weight-title)] text-text">Inspector</h2>
        <MetanoteButton componentId="inspector" onOpen={onMetanote} />
      </div>
      <SegmentedControl items={TABS} value={tab} onChange={onTab} label="Inspector" idBase={base} className="w-full" />
      <div role="tabpanel" id={`${base}-panel-${tab}`} aria-labelledby={`${base}-tab-${tab}`} className="flex flex-col gap-3">
        {tab === 'metanote' ? (
          <Metanote componentId={metanoteId} />
        ) : !node ? (
          <p className="text-cta text-muted" data-testid="inspector-data">Selecione um elemento no canvas ou na lista Estrutura.</p>
        ) : (
          <div className="flex flex-col gap-3" data-testid="inspector-data">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-label font-[var(--weight-title)] text-muted">
                  {TYPE_META[node.type].label} · <span className="font-mono">{node.id}</span>
                </p>
                <h3 className="text-body font-[var(--weight-title)] text-text">{node.label}</h3>
              </div>
              <MetanoteButton componentId="diagram-node" onOpen={onMetanote} />
            </div>
            {projection.hiddenIds.includes(node.id) && (
              <p role="status" className="rounded-field bg-field p-3 text-label text-text">
                Não representado na visão {VIEW_LABELS[projection.view]}. O elemento continua no modelo.
              </p>
            )}
            {node.unvalidated && <p className="text-label text-danger">⚑ Lacuna ou dado não validado.</p>}
            <dl className="flex flex-col gap-2">
              {Object.entries(node.data).map(([k, v]) => (
                <div key={k}>
                  <dt className="text-label font-[var(--weight-title)] text-muted">{humanize(k)}</dt>
                  <dd className="break-words text-cta text-text">{v === null || v === '' ? '—' : String(v)}</dd>
                </div>
              ))}
            </dl>
            {rel && (rel.incoming.length > 0 || rel.outgoing.length > 0) && (
              <div className="flex flex-col gap-1">
                <h4 className={H3}>Relações</h4>
                <ul className="flex flex-col gap-1 text-cta text-text">
                  {rel.incoming.map((e) => (
                    <li key={e.id}>
                      ← <button type="button" className="inline-flex min-h-[var(--hit-min)] items-center text-action underline" onClick={() => onSelect(e.from)}>{label(e.from)}</button>{' '}
                      <span className="text-muted">({EDGE_LABEL[e.kind]}{e.inferred ? ', inferida' : ''})</span>
                    </li>
                  ))}
                  {rel.outgoing.map((e) => (
                    <li key={e.id}>
                      → <button type="button" className="inline-flex min-h-[var(--hit-min)] items-center text-action underline" onClick={() => onSelect(e.to)}>{label(e.to)}</button>{' '}
                      <span className="text-muted">({EDGE_LABEL[e.kind]}{e.inferred ? ', inferida' : ''})</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {node.href && (
              <Link to={node.href} className="inline-flex min-h-[var(--hit-min)] items-center text-cta text-action underline">
                Abrir {node.id} para editar status e evidências
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function ContextBar({ zoom, onZoom, onFit, leftCollapsed, rightCollapsed, onToggleLeft, onToggleRight, onMetanote, disabled }: { zoom: number; onZoom: (z: number) => void; onFit: () => void; leftCollapsed: boolean; rightCollapsed: boolean; onToggleLeft: () => void; onToggleRight: () => void; onMetanote: (id: string) => void; disabled: boolean }) {
  return (
    <div role="toolbar" aria-label="Controles do canvas" data-component-id="context-bar" className="flex flex-wrap items-center gap-1 border-t border-line bg-surface px-2 py-1">
      <Button variant="ghost" size="sm" onClick={onToggleLeft} aria-pressed={!leftCollapsed} aria-label={leftCollapsed ? 'Expandir biblioteca' : 'Recolher biblioteca'}>
        Biblioteca
      </Button>
      <span className="mx-1 h-5 w-px bg-line" aria-hidden />
      <Button variant="ghost" size="sm" onClick={() => onZoom(clampZoom(zoom - 0.1))} disabled={disabled} aria-label="Diminuir zoom">
        −
      </Button>
      <span className="w-12 text-center text-label tabular-nums text-text" aria-live="polite" data-testid="zoom-level">
        {Math.round(zoom * 100)}%
      </span>
      <Button variant="ghost" size="sm" onClick={() => onZoom(clampZoom(zoom + 0.1))} disabled={disabled} aria-label="Aumentar zoom">
        +
      </Button>
      <Button variant="ghost" size="sm" onClick={onFit} disabled={disabled}>
        Ajustar
      </Button>
      <MetanoteButton componentId="context-bar" onOpen={onMetanote} />
      <span className="flex-1" />
      <Button variant="ghost" size="sm" onClick={onToggleRight} aria-pressed={!rightCollapsed} aria-label={rightCollapsed ? 'Expandir inspector' : 'Recolher inspector'}>
        Inspector
      </Button>
    </div>
  );
}
