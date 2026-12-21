import type { EdgeKind, NodeType } from '../../lib/diagram';

/**
 * Node type → label + text glyph. Type is never shown by colour or shape alone (ABAP diagramming
 * system). ABAP drew lucide icons; apps/web has no icon dependency, so a text glyph stands in.
 */
export const TYPE_META: Record<NodeType, { label: string; glyph: string }> = {
  start: { label: 'INÍCIO', glyph: '◉' },
  end: { label: 'FIM', glyph: '◼' },
  process: { label: 'ATIVIDADE', glyph: '□' },
  decision: { label: 'DECISÃO', glyph: '◇' },
  document: { label: 'DOCUMENTO', glyph: '▤' },
  person: { label: 'PESSOA', glyph: '○' },
  group: { label: 'GRUPO', glyph: '◎' },
};

/**
 * Status stripe, mapped to ORGANON tokens (contract tokens.md). The status is also written in
 * the node footer, so the stripe is redundant (never state by colour only).
 */
export const STRIPE: Record<string, string> = {
  'NOT STARTED': 'var(--color-border)',
  'IN PROGRESS': 'var(--viz-3)',
  PREPARED: 'var(--viz-3)',
  'IN REVIEW': 'var(--color-warning)',
  APPROVED: 'var(--color-warning)',
  VERIFIED: 'var(--color-text-muted)',
  DONE: 'var(--color-action)',
  BLOCKED: 'var(--color-danger)',
};

export const EDGE_LABEL: Record<EdgeKind, string> = { flow: 'sequência', dependency: 'dependência', hierarchy: 'hierarquia', association: 'associação' };

/** camelCase data key → readable label (effectivelyDone → effectively done). */
export const humanize = (k: string) => k.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();

export const truncate = (t: string, n: number) => (t.length > n ? t.slice(0, n - 1) + '…' : t);

export const clampZoom = (z: number) => Math.min(2, Math.max(0.3, Math.round(z * 10) / 10));
