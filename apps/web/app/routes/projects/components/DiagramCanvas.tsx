import { useId } from 'react';
import { cn } from '@organon/ui';
import type { Box, DiagramEdge, DiagramNode, EdgeKind, Graph, Projection } from '@organon/abap-core/diagram';

/**
 * Canvas de modelo (leitura): desenha a MESMA projeção do domínio (`project(graph, view)`), sem copiar a UI do ABAP.
 * Geometria em unidades do viewBox (vem do domínio); cor, texto e traço só por tokens (`var(--…)` / utilitárias).
 * Tipo do nó = rótulo + borda; não validado = borda tracejada (nunca só cor).
 */

const TYPE_LABEL: Record<DiagramNode['type'], string> = {
  start: 'INÍCIO',
  end: 'FIM',
  process: 'ATIVIDADE',
  decision: 'DECISÃO',
  document: 'DOCUMENTO',
  person: 'PESSOA',
  group: 'GRUPO',
};

export const typeLabel = (t: DiagramNode['type']) => TYPE_LABEL[t] ?? t;

const ARC = 28;
/** Na mesma linha, uma volta ou um salto precisa sair do caminho reto. */
function detour(a: Box, b: Box): 'below' | 'above' | null {
  if (a.y !== b.y || a.h !== b.h) return null;
  if (b.x < a.x) return 'below';
  return b.x - a.x > 2 * a.w ? 'above' : null;
}

const backAcross = (a: Box, b: Box) => b.x < a.x && (b.y + b.h < a.y || b.y > a.y + a.h);

/** Caminho entre duas caixas (horizontal ou vertical, pela posição relativa). Mesma regra do domínio de diagramas. */
export function edgePath(a: Box, b: Box): string {
  const side = detour(a, b);
  if (side) {
    // Volta por baixo; salto por cima. Assim a linha não passa por dentro das outras caixas.
    const [ax, bx] = [a.x + a.w / 2, b.x + b.w / 2];
    const y = side === 'below' ? a.y + a.h : a.y;
    const out = side === 'below' ? y + ARC : y - ARC;
    return `M${ax},${y} C${ax},${out} ${bx},${out} ${bx},${y}`;
  }
  const ac = { x: a.x + a.w / 2, y: a.y + a.h / 2 };
  const bc = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
  // Volta para outra raia: passa pelo vão entre as raias.
  if (!backAcross(a, b) && Math.abs(bc.x - ac.x) >= Math.abs(bc.y - ac.y)) {
    const right = bc.x >= ac.x;
    const sx = right ? a.x + a.w : a.x;
    const tx = right ? b.x : b.x + b.w;
    const mx = (sx + tx) / 2;
    return `M${sx},${ac.y} C${mx},${ac.y} ${mx},${bc.y} ${tx},${bc.y}`;
  }
  const down = bc.y >= ac.y;
  const sy = down ? a.y + a.h : a.y;
  const ty = down ? b.y : b.y + b.h;
  const my = (sy + ty) / 2;
  return `M${ac.x},${sy} C${ac.x},${my} ${bc.x},${my} ${bc.x},${ty}`;
}

/** Condição de uma decisão, perto da chegada: as duas saídas partem do mesmo ponto. */
function labelAt(a: Box, b: Box) {
  const side = detour(a, b);
  if (side) return { x: (a.x + a.w / 2 + b.x + b.w / 2) / 2, y: side === 'below' ? a.y + a.h + ARC - 2 : a.y - ARC + 14 };
  if (backAcross(a, b)) return { x: (a.x + a.w / 2 + b.x + b.w / 2) / 2, y: (b.y < a.y ? b.y + b.h + a.y : a.y + a.h + b.y) / 2 + 4 };
  const [dx, dy] = [b.x + b.w / 2 - a.x - a.w / 2, b.y + b.h / 2 - a.y - a.h / 2];
  if (Math.abs(dx) >= Math.abs(dy)) return { x: dx >= 0 ? b.x - 24 : b.x + b.w + 24, y: b.y + b.h / 2 - 8 };
  return { x: b.x + b.w / 2 + 20, y: dy >= 0 ? b.y - 12 : b.y + b.h + 20 };
}

const EDGE_CLASS: Record<EdgeKind, string> = {
  flow: 'stroke-[var(--viz-ink)]',
  dependency: 'stroke-[var(--viz-ink)]',
  hierarchy: 'stroke-[var(--color-border-strong)]',
  association: 'stroke-[var(--viz-gray)] [stroke-dasharray:4_4]',
};
const ARROW: Record<EdgeKind, boolean> = { flow: true, dependency: true, hierarchy: false, association: false };

const clip = (t: string, n: number) => (t.length > n ? `${t.slice(0, n - 1)}…` : t);

/** Quebra o nome entre palavras, em até duas linhas. O que sobra é cortado com "…". */
function twoLines(t: string): string[] {
  const words = t.trim().split(/\s+/);
  let first = clip(words.shift() ?? '', 24);
  while (words.length && first.length + 1 + words[0]!.length <= 24) first += ` ${words.shift()}`;
  return words.length ? [first, clip(words.join(' '), 24)] : [first];
}

export function DiagramCanvas({ graph, projection: p, selectedId, onSelect }: {
  graph: Graph;
  projection: Projection;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const uid = useId().replace(/:/g, '');
  const arrow = `arrow-${uid}`;
  const arrowHl = `arrow-hl-${uid}`;
  const nodes = graph.nodes.filter((n) => n.id in p.placements);
  const edges = graph.edges.filter((e) => p.edgeIds.includes(e.id));
  const events = Object.fromEntries(p.decorations.filter((d) => d.kind === 'start' || d.kind === 'end').map((d) => [d.id, d]));
  const boxOf = (id: string): Box | undefined => p.placements[id] ?? events[id];
  const touches = (e: DiagramEdge) => selectedId !== null && (e.from === selectedId || e.to === selectedId);

  return (
    <svg
      role="group"
      aria-label={`Diagrama: ${graph.title}`}
      viewBox={`0 0 ${p.width} ${p.height}`}
      className="block h-auto w-full min-w-[40rem]"
      data-testid="model-diagram"
    >
      <defs>
        {[
          [arrow, 'fill-[var(--viz-ink)]'],
          [arrowHl, 'fill-[var(--color-action)]'],
        ].map(([id, cls]) => (
          <marker key={id} id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" className={cls} />
          </marker>
        ))}
      </defs>

      {p.decorations.map((d) => {
        if (d.kind === 'lane')
          return (
            <g key={d.id}>
              <rect x={d.x} y={d.y} width={d.w} height={d.h} className="fill-none stroke-[var(--color-border)]" />
              <text x={d.x + 12} y={d.y + 22} className="fill-[var(--color-text-muted)] text-label font-[var(--weight-title)]">{clip(d.label, 18)}</text>
            </g>
          );
        if (d.kind === 'frame')
          return (
            <g key={d.id}>
              <rect x={d.x} y={d.y} width={d.w} height={d.h} rx={12} className="fill-[var(--color-field)] stroke-[var(--color-border)]" />
              <text x={d.x + 12} y={d.y + 22} className="fill-[var(--color-text)] text-label font-[var(--weight-title)]">{clip(d.label, 28)}</text>
              {d.detail && <text x={d.x + 12} y={d.y + 38} className="fill-[var(--color-text-muted)] text-label">{d.detail}</text>}
            </g>
          );
        return (
          <g key={d.id} aria-label={d.label}>
            <rect x={d.x} y={d.y} width={d.w} height={d.h} rx={d.h / 2} className={cn('fill-[var(--color-surface)] stroke-[var(--viz-ink)]', d.kind === 'end' ? 'stroke-[3]' : 'stroke-[1.5]')} />
            <text x={d.x + d.w / 2} y={d.y + d.h / 2 + 4} textAnchor="middle" className="fill-[var(--color-text)] text-label font-[var(--weight-title)]">
              {d.kind === 'start' ? 'INÍCIO' : 'FIM'}
            </text>
          </g>
        );
      })}

      {p.eventLinks.map((l) => {
        const a = boxOf(l.from);
        const b = boxOf(l.to);
        return a && b ? <path key={`${l.from}>${l.to}`} d={edgePath(a, b)} className="fill-none stroke-[var(--viz-ink)] stroke-[1.5]" markerEnd={`url(#${arrow})`} /> : null;
      })}

      {edges.map((e) => {
        const a = p.placements[e.from];
        const b = p.placements[e.to];
        if (!a || !b) return null;
        const hl = touches(e);
        const line = (
          <path
            key={e.id}
            d={edgePath(a, b)}
            data-edge-id={e.id}
            className={cn('fill-none', hl ? 'stroke-[var(--color-action)] stroke-[2.5]' : cn(EDGE_CLASS[e.kind], 'stroke-[1.5]'), e.inferred && '[stroke-dasharray:4_4]')}
            markerEnd={ARROW[e.kind] ? `url(#${hl ? arrowHl : arrow})` : undefined}
          />
        );
        if (!e.label) return line;
        const at = labelAt(a, b);
        return (
          <g key={e.id}>
            {line}
            <text x={at.x} y={at.y} textAnchor="middle" className="fill-[var(--color-text)] stroke-[var(--color-surface)] stroke-[4] text-label font-[var(--weight-title)] [paint-order:stroke]">{e.label}</text>
          </g>
        );
      })}

      {nodes.map((n) => {
        const b = p.placements[n.id]!;
        const selected = n.id === selectedId;
        const lines = twoLines(n.label);
        const subtitle = n.subtitle && clip(n.subtitle, 26);
        // O nome acessível começa pelo texto visível. Se algo foi cortado, o texto inteiro vem depois.
        const cut = lines.join(' ') !== n.label.trim().replace(/\s+/g, ' ') || subtitle !== n.subtitle;
        return (
          <g
            key={n.id}
            role="button"
            tabIndex={0}
            aria-pressed={selected}
            aria-label={[`${typeLabel(n.type)} · ${n.id}`, ...lines, subtitle, cut && `${n.label} ${n.subtitle ?? ''}`, n.unvalidated && '(não validado)'].filter(Boolean).join(' ')}
            data-node-id={n.id}
            onClick={() => onSelect(n.id)}
            onKeyDown={(ev) => {
              if (ev.key === 'Enter' || ev.key === ' ') {
                ev.preventDefault();
                onSelect(n.id);
              }
            }}
            className="cursor-pointer outline-none focus-visible:[&>rect]:stroke-[var(--color-focus)]"
          >
            <rect
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
              rx={12}
              className={cn(
                'fill-[var(--color-surface)]',
                selected ? 'stroke-[var(--color-action)] stroke-[2.5]' : 'stroke-[var(--color-border-strong)] stroke-[1]',
                n.unvalidated && '[stroke-dasharray:5_4]',
              )}
            />
            <text x={b.x + 12} y={b.y + 20} className="fill-[var(--color-text-muted)] text-label">
              {typeLabel(n.type)} · {clip(n.id, 14)}
            </text>
            {/* Espaços entre os textos: o conteúdo lido coincide com o nome acessível (WCAG 2.5.3). */ ' '}
            {lines.map((l, i) => (
              <text key={i} x={b.x + 12} y={b.y + 40 + (lines.length === 1 ? 2 : i * 15)} className="fill-[var(--color-text)] text-label font-[var(--weight-title)]">
                {l}{' '}
              </text>
            ))}
            {subtitle && (
              <text x={b.x + 12} y={b.y + (lines.length === 1 ? 60 : 71)} className="fill-[var(--color-text-muted)] text-label">
                {subtitle}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

const EDGE_LABEL: Record<EdgeKind, string> = { flow: 'sequência', dependency: 'dependência', hierarchy: 'hierarquia', association: 'associação' };
const humanize = (k: string) => k.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/_/g, ' ').toLowerCase();

/** Inspector (leitura): dados do elemento selecionado e relações navegáveis. */
export function Inspector({ graph, projection, selectedId, onSelect, viewLabel }: {
  graph: Graph;
  projection: Projection;
  selectedId: string | null;
  onSelect: (id: string) => void;
  viewLabel: string;
}) {
  const node = graph.nodes.find((n) => n.id === selectedId) ?? null;
  const label = (id: string) => graph.nodes.find((n) => n.id === id)?.label ?? id;
  if (!node) return <p className="text-body text-muted">Selecione um elemento no diagrama ou na lista Estrutura.</p>;
  const incoming = graph.edges.filter((e) => e.to === node.id);
  const outgoing = graph.edges.filter((e) => e.from === node.id);
  return (
    <div className="flex flex-col gap-4" data-testid="inspector">
      <div>
        <p className="text-label text-muted">{typeLabel(node.type)} · <span className="font-mono">{node.id}</span></p>
        <h3 className="text-title font-[var(--weight-title)]">{node.label}</h3>
      </div>
      {projection.hiddenIds.includes(node.id) && (
        <p role="status" className="rounded-field bg-field p-3 text-label">Não representado na visão {viewLabel}. O elemento continua no modelo.</p>
      )}
      {node.unvalidated && <p className="text-label text-text">⚑ Lacuna ou dado não validado.</p>}
      <dl className="flex flex-col gap-2">
        {Object.entries(node.data).map(([k, v]) => (
          <div key={k}>
            <dt className="text-label text-muted">{humanize(k)}</dt>
            <dd className="text-body break-words">{v === null || v === '' ? '—' : String(v)}</dd>
          </div>
        ))}
      </dl>
      {(incoming.length > 0 || outgoing.length > 0) && (
        <div className="flex flex-col gap-1">
          <h4 className="text-label text-muted">Relações</h4>
          <ul className="flex flex-col gap-1 text-body">
            {incoming.map((e) => (
              <li key={e.id}>
                ← <button type="button" className="min-h-[var(--hit-min)] text-action underline" onClick={() => onSelect(e.from)}>{label(e.from)}</button>{' '}
                <span className="text-muted">({EDGE_LABEL[e.kind]}{e.inferred ? ', inferida' : ''})</span>
              </li>
            ))}
            {outgoing.map((e) => (
              <li key={e.id}>
                → <button type="button" className="min-h-[var(--hit-min)] text-action underline" onClick={() => onSelect(e.to)}>{label(e.to)}</button>{' '}
                <span className="text-muted">({EDGE_LABEL[e.kind]}{e.inferred ? ', inferida' : ''})</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
