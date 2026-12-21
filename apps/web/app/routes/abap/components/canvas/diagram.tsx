// SVG renderer for every spatial view (infographic, BPMN, org chart, complex).
// Logic ported from ABAP components/canvas/{diagram-view,node,edge}.tsx; visual = ORGANON tokens.
// Numbers here are SVG user units of the domain layout (Projection), not CSS lengths.
import type { KeyboardEvent } from 'react';
import type { Box, DiagramNode, EdgeKind, Graph, Projection } from '../../lib/diagram';
import { STRIPE, TYPE_META, truncate } from './meta';

/** Orthogonal-ish cubic path between two boxes (same geometry as ABAP edge.tsx). */
export function edgePath(a: Box, b: Box): string {
  const ac = { x: a.x + a.w / 2, y: a.y + a.h / 2 };
  const bc = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
  const horizontal = Math.abs(bc.x - ac.x) >= Math.abs(bc.y - ac.y);
  if (horizontal) {
    const dir = bc.x >= ac.x ? 1 : -1;
    const sx = dir > 0 ? a.x + a.w : a.x;
    const tx = dir > 0 ? b.x : b.x + b.w;
    const mx = (sx + tx) / 2;
    return `M${sx},${ac.y} C${mx},${ac.y} ${mx},${bc.y} ${tx},${bc.y}`;
  }
  const dir = bc.y >= ac.y ? 1 : -1;
  const sy = dir > 0 ? a.y + a.h : a.y;
  const ty = dir > 0 ? b.y : b.y + b.h;
  // Compact org-chart children sit below the parent, indented by 24 units: elbow from the parent's left edge.
  if (dir > 0 && Math.abs(b.x - (a.x + 24)) < 1) return `M${a.x + 12},${sy} L${a.x + 12},${bc.y} L${b.x},${bc.y}`;
  const my = (sy + ty) / 2;
  return `M${ac.x},${sy} C${ac.x},${my} ${bc.x},${my} ${bc.x},${ty}`;
}

const EDGE_STYLE: Record<EdgeKind, { dash?: string; arrow: boolean; width: number; color: string }> = {
  flow: { arrow: true, width: 1.5, color: 'var(--color-text-muted)' },
  dependency: { arrow: true, width: 1.5, color: 'var(--color-text-muted)' },
  hierarchy: { arrow: false, width: 1, color: 'var(--color-border-strong)' },
  association: { dash: '4 4', arrow: false, width: 1, color: 'var(--color-text-muted)' },
};

export function EdgeLine({ d, kind, highlighted, inferred, id }: { d: string; kind: EdgeKind; highlighted: boolean; inferred?: boolean; id: string }) {
  const s = EDGE_STYLE[kind];
  return (
    <path
      d={d}
      data-edge-id={id}
      data-component-id="diagram-edge"
      fill="none"
      stroke={highlighted ? 'var(--color-action)' : s.color}
      strokeWidth={highlighted ? s.width + 1 : s.width}
      strokeDasharray={inferred ? '4 4' : s.dash}
      markerEnd={s.arrow ? (highlighted ? 'url(#abap-arrow-hl)' : 'url(#abap-arrow)') : undefined}
    />
  );
}

export function ArrowDefs() {
  return (
    <defs>
      {[
        ['abap-arrow', 'var(--color-text-muted)'],
        ['abap-arrow-hl', 'var(--color-action)'],
      ].map(([id, color]) => (
        <marker key={id} id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill={color} />
        </marker>
      ))}
    </defs>
  );
}

/** Same square geometry for every type; type = label + icon, validation = dashed border. */
export function NodeShape({ node, box, selected, dimmed, onSelect }: { node: DiagramNode; box: Box; selected: boolean; dimmed: boolean; onSelect: (id: string) => void }) {
  const { label: typeLabel, Icon } = TYPE_META[node.type];
  const footer = [node.status, node.flag ? `⚑ ${node.flag}` : null, node.unvalidated ? 'Lacuna / não validado' : null].filter(Boolean).join(' · ');
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect(node.id);
    }
  };
  return (
    <g
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      // No aria-label: the visible texts (type · id, label, status) name the node, so the
      // accessible name always contains what is on screen (WCAG 2.5.3, axe label-content-name-mismatch).
      data-node-id={node.id}
      data-component-id="diagram-node"
      transform={`translate(${box.x},${box.y})`}
      opacity={dimmed ? 0.3 : 1}
      className="cursor-pointer outline-none [&:focus-visible>rect.frame]:stroke-[var(--color-focus)] [&:focus-visible>rect.frame]:[stroke-width:3]"
      onClick={() => onSelect(node.id)}
      onKeyDown={onKey}
    >
      <rect
        className="frame"
        width={box.w}
        height={box.h}
        rx={8}
        fill="var(--color-surface)"
        stroke={selected ? 'var(--color-action)' : node.flag === 'BLOCKED' ? 'var(--color-danger)' : 'var(--color-border-strong)'}
        strokeWidth={selected ? 2.5 : 1}
        strokeDasharray={node.unvalidated ? '6 4' : undefined}
      />
      {node.status && <rect width={5} height={box.h} rx={2} fill={STRIPE[node.status] ?? 'var(--color-border)'} />}
      <Icon x={12} y={9} width={14} height={14} aria-hidden color="var(--color-text-muted)" />
      <text x={30} y={20} className="fill-muted text-label font-[var(--weight-title)]">
        {truncate(`${typeLabel}${node.subtitle ? ` · ${node.subtitle}` : ''}`, 26)}
      </text>
      <foreignObject x={12} y={26} width={box.w - 20} height={34}>
        <div className="line-clamp-2 text-label font-[var(--weight-title)] text-text">{node.label}</div>
      </foreignObject>
      {footer && (
        <text x={12} y={box.h - 9} className={node.flag ? 'fill-danger text-label' : 'fill-muted text-label'}>
          {truncate(footer, 34)}
        </text>
      )}
    </g>
  );
}

export function DiagramView({ graph, projection: p, selectedId, highlight, zoom, onSelect }: { graph: Graph; projection: Projection; selectedId: string | null; highlight: { lane?: string; group?: string }; zoom: number; onSelect: (id: string) => void }) {
  const nodes = graph.nodes.filter((n) => n.id in p.placements);
  const edges = graph.edges.filter((e) => p.edgeIds.includes(e.id));
  const dim = (n: DiagramNode) => (highlight.lane !== undefined && n.lane !== highlight.lane) || (highlight.group !== undefined && n.group !== highlight.group);
  const eventBoxes: Record<string, Box> = Object.fromEntries(p.decorations.filter((d) => d.kind === 'start' || d.kind === 'end').map((d) => [d.id, d]));
  const boxOf = (id: string) => p.placements[id] ?? eventBoxes[id];

  return (
    <svg role="group" aria-label={`Diagrama: ${graph.title}`} width={p.width * zoom} height={p.height * zoom} viewBox={`0 0 ${p.width} ${p.height}`} className="block">
      <ArrowDefs />
      {p.decorations.map((d) => {
        if (d.kind === 'lane')
          return (
            <g key={d.id} data-component-id="lane-band">
              <rect x={d.x} y={d.y} width={d.w} height={d.h} fill="none" stroke="var(--color-border)" />
              <rect x={d.x} y={d.y} width={124} height={d.h} fill="var(--color-field)" stroke="var(--color-border)" />
              <foreignObject x={d.x + 8} y={d.y + 8} width={110} height={d.h - 16}>
                <div className="text-label font-[var(--weight-title)] text-muted">{d.label}</div>
              </foreignObject>
            </g>
          );
        if (d.kind === 'frame')
          return (
            <g key={d.id} data-component-id="phase-frame">
              <rect x={d.x} y={d.y} width={d.w} height={d.h} rx={16} fill="var(--color-bg-subtle)" stroke="var(--color-border)" />
              <text x={d.x + 10} y={d.y + 20} className="fill-text text-label font-[var(--weight-title)]">
                {truncate(d.label, 28)}
              </text>
              {d.detail && (
                <text x={d.x + 10} y={d.y + 36} className="fill-muted text-label">
                  {d.detail}
                </text>
              )}
            </g>
          );
        return (
          <g key={d.id} data-component-id="bpmn-event">
            <rect x={d.x} y={d.y} width={d.w} height={d.h} rx={8} fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth={d.kind === 'end' ? 3 : 1.5} />
            <text x={d.x + d.w / 2} y={d.y + d.h / 2 + 4} textAnchor="middle" className="fill-text text-label font-[var(--weight-title)]">
              {d.kind === 'start' ? 'INÍCIO' : 'FIM'}
            </text>
          </g>
        );
      })}
      {p.eventLinks.map((l) => {
        const a = boxOf(l.from);
        const b = boxOf(l.to);
        return a && b ? <EdgeLine key={`${l.from}>${l.to}`} id={`event:${l.from}>${l.to}`} d={edgePath(a, b)} kind="flow" highlighted={false} /> : null;
      })}
      {edges.map((e) => (
        <EdgeLine key={e.id} id={e.id} d={edgePath(p.placements[e.from]!, p.placements[e.to]!)} kind={e.kind} inferred={e.inferred} highlighted={selectedId !== null && (e.from === selectedId || e.to === selectedId)} />
      ))}
      {nodes.map((n) => (
        <NodeShape key={n.id} node={n} box={p.placements[n.id]!} selected={n.id === selectedId} dimmed={dim(n)} onSelect={onSelect} />
      ))}
    </svg>
  );
}
