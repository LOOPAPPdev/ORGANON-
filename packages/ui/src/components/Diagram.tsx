import { Fragment, type ReactNode } from 'react';
import { cn } from '../lib/cn';

export interface DiagramNode { title: string; items?: readonly string[] }
export interface DiagramLayer {
  id: string;
  /** root = cabeçalho cinza · modules = duas colunas · band = faixa horizontal · core = base com borda forte. */
  kind: 'root' | 'modules' | 'band' | 'core';
  nodes: readonly DiagramNode[];
}

const BOX: Record<DiagramLayer['kind'], string> = {
  root: 'border-[var(--diagram-border)] bg-[var(--diagram-root)] text-center',
  modules: 'border-[var(--diagram-border)] bg-[var(--diagram-surface)] text-left',
  band: 'border-[var(--diagram-border)] bg-[var(--diagram-surface)] text-left',
  core: 'border-[length:var(--diagram-core-w)] border-[var(--diagram-core)] bg-[var(--diagram-surface)] text-center',
};

/** Diagrama estrutural monocromático: hierarquia só por superfície e borda, setas ↓ entre camadas. Sem sombra nem gradiente. */
export function Diagram({ title, layers, caption, className }: { title: string; layers: readonly DiagramLayer[]; caption?: ReactNode; className?: string }) {
  return (
    <figure aria-label={title} data-print="block" className={cn('rounded-panel border border-[var(--diagram-border)] bg-[var(--diagram-surface)] p-[var(--space-5)] text-[var(--diagram-text)]', className)}>
      <ol className="flex flex-col gap-[var(--space-3)]">
        {layers.map((l, i) => (
          <Fragment key={l.id}>
            {i > 0 && <li aria-hidden className="text-center text-cta leading-none text-[var(--diagram-muted)]">↓</li>}
            <li>
              <ul className={cn('grid gap-[var(--space-3)]', l.kind === 'modules' && 'sm:grid-cols-2')}>
                {l.nodes.map((n) => (
                  <li key={n.title} className={cn('rounded-field border px-[var(--space-4)] py-[var(--space-3)]', BOX[l.kind])}>
                    <p className="text-cta font-[var(--weight-heading)]">{n.title}</p>
                    {n.items && n.items.length > 0 && <p className="text-label text-[var(--diagram-muted)]">{n.items.join(' · ')}</p>}
                  </li>
                ))}
              </ul>
            </li>
          </Fragment>
        ))}
      </ol>
      {caption && <figcaption className="mt-[var(--space-3)] text-label text-[var(--diagram-muted)]">{caption}</figcaption>}
    </figure>
  );
}
