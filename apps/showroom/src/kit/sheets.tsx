import type { ReactNode } from 'react';
import { Card, Chip, Heading } from '@organon/ui';
import type catalog from '../generated/catalog.json';
import { COMPONENTS } from '../registry/components';
import { StoryLink } from './blocks';

type Entry = (typeof catalog.components)[number];

/** Usage sheet of one component: purpose, when, when not, accessibility and measured dependencies. */
export function ComponentSheet({ name, entry }: { name: string; entry?: Entry }) {
  const note = COMPONENTS[name];
  if (!note) return null;
  const md = (s: string) => s.split('`').map((p, i) => (i % 2 ? <code key={i} className="text-caption">{p}</code> : p));
  const names = (xs: readonly string[] | undefined) => (xs?.length ? xs.join(', ') : '—');
  const rows: [string, ReactNode][] = [
    ['Use', md(note.use)],
    ['Evite', md(note.avoid)],
    ['Acessibilidade', md(note.a11y)],
    ['Depende de', names(entry?.dependsOn)],
    ['Usado por', names(entry?.usedBy)],
    ['Rotas', entry?.shell ? 'Todas (shell global)' : names(entry?.routes)],
    ['Tokens', names(entry?.tokens)],
    ['Código', <code key="c" className="text-caption break-words">{entry?.file}</code>],
  ];
  const others = (entry?.stories ?? []).slice(1);
  return (
    <Card tone="outline" pad="density" className="flex flex-col gap-[var(--space-4)]">
      <div className="flex flex-wrap items-center gap-[var(--space-3)]"><Heading level={2} size="h4">{name}</Heading><Chip>{note.group}</Chip></div>
      <p className="text-body">{md(note.purpose)}</p>
      <dl className="grid gap-x-[var(--space-6)] gap-y-[var(--space-3)] md:grid-cols-[max-content_minmax(0,1fr)]">
        {rows.map(([k, v]) => <div key={k} className="contents"><dt className="text-label text-muted">{k}</dt><dd className="m-0 text-body break-words">{v}</dd></div>)}
      </dl>
      {others.length > 0 && <p className="flex flex-wrap gap-[var(--space-3)] text-label">{others.map((s) => <StoryLink key={s.id} id={s.id}>{s.title}</StoryLink>)}</p>}
    </Card>
  );
}
