import type { ReactNode } from 'react';
import { Description, Stories, Subtitle, Title, Unstyled, useOf } from '@storybook/addon-docs/blocks';
import { Card, Heading } from '@organon/ui';
import catalog from '../generated/catalog.json';
import { ROUTES } from '../registry/routes';
import { PATTERNS, PATTERN_NOTES, TEMPLATES, type PatternId, type TemplateId } from '../registry/templates';
import { ResponsiveFrames, StoryLink } from './blocks';

type Route = (typeof catalog.routes)[number];
type Component = (typeof catalog.components)[number];
const Row = ({ k, children }: { k: string; children: ReactNode }) => <div className="contents"><dt className="text-label text-muted">{k}</dt><dd className="m-0 text-body break-words">{children}</dd></div>;

/** Purpose, structure and route → pattern → component chain of one typology. */
function Sheet({ id }: { id: TemplateId }) {
  const t = TEMPLATES[id];
  const routes = (catalog.routes as Route[]).filter((r) => r.template === id);
  return (
    <Card tone="outline" pad="density" className="my-[var(--space-6)]">
      <Heading level={2} size="h4">Mapa de composição</Heading>
      <dl className="mt-[var(--space-4)] grid gap-x-[var(--space-6)] gap-y-[var(--space-3)] md:grid-cols-[max-content_minmax(0,1fr)]">
        <Row k="Finalidade">{t.when}</Row>
        <Row k="Estrutura">{t.skeleton}</Row>
        <Row k="Padrões">{[...new Set(Object.values(ROUTES).filter((r) => r.template === id).flatMap((r) => r.patterns))].map((p) => PATTERNS[p]).join(', ')}</Row>
        {routes.map((r) => (
          <Row key={r.path} k={r.path}>
            {(r.components as string[]).join(', ') || '—'}{r.story && <> · <StoryLink id={r.story.id}>ver tela</StoryLink></>}
          </Row>
        ))}
      </dl>
    </Card>
  );
}

function usePage() {
  const { csfFile } = useOf('meta', ['meta']);
  const first = Object.keys(csfFile.stories)[0] ?? '';
  return { id: csfFile.meta.parameters?.template as TemplateId, title: String(csfFile.meta.title).split('/').at(-1) ?? '', first };
}

export function TemplateDocs() {
  const p = usePage();
  return <><Title /><Subtitle /><Description /><Unstyled><Sheet id={p.id} /></Unstyled><ResponsiveFrames id={p.first} title={p.title} /><Stories title="Receita e estados" /></>;
}

export function PageDocs() {
  const p = usePage();
  return <><Title /><Subtitle /><Description /><Unstyled><Sheet id={p.id} /></Unstyled><ResponsiveFrames id={p.first} title={p.title} /><Stories title="Telas e estados reais" /></>;
}

/** When, rules, components and routes of one pattern. */
export function PatternDocs() {
  const { csfFile } = useOf('meta', ['meta']);
  const { pattern, components } = csfFile.meta.parameters as { pattern: PatternId; components: string[] };
  const note = PATTERN_NOTES[pattern];
  const used = (catalog.routes as Route[]).filter((r) => (r.patterns as string[]).includes(pattern));
  return (
    <>
      <Title />
      <Unstyled>
        <Card tone="outline" pad="density" className="my-[var(--space-6)]">
          <dl className="grid gap-x-[var(--space-6)] gap-y-[var(--space-3)] md:grid-cols-[max-content_minmax(0,1fr)]">
            <Row k="Quando">{note.when}</Row>
            <Row k="Regras"><ul className="list-disc pl-[var(--space-5)]">{note.rules.map((r) => <li key={r}>{r}</li>)}</ul></Row>
            <Row k="Componentes">{components.map((c, i) => { const s = (catalog.components as Component[]).find((x) => x.name === c)?.stories[0]; return <span key={c}>{i > 0 && ', '}{s ? <StoryLink id={s.id}>{c}</StoryLink> : c}</span>; })}</Row>
            <Row k="Rotas">{used.map((r) => r.path).join(', ') || '—'}</Row>
          </dl>
        </Card>
      </Unstyled>
      <Stories title="Exemplos" />
    </>
  );
}
