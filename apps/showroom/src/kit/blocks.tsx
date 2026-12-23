/** Documentation blocks used by the MDX pages. Built only with @organon/ui and DS tokens. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, X } from 'lucide-react';
import { Unstyled } from '@storybook/addon-docs/blocks';
import { Button, Card, Chip, Col, EmptyState, FilterBar, Grid, Heading, Input, Table, Text, type TableColumn } from '@organon/ui';
import { breakpoints } from '@organon/design-system/tokens';
import catalog from '../generated/catalog.json';
import { COMPONENTS } from '../registry/components';
import { ROUTES } from '../registry/routes';
import { PATTERNS, TEMPLATES, type TemplateId } from '../registry/templates';
import { DARK, TOKENS, byPrefix, type Token } from './tokens';

export const storyHref = (id: string) => `./?path=/story/${id}`;
export function StoryLink({ id, children }: { id: string; children: ReactNode }) {
  return <a className="text-action underline underline-offset-4" href={storyHref(id)} target="_top">{children}</a>;
}
const Code = ({ children }: { children: ReactNode }) => <code className="text-caption break-words">{children}</code>;
const Block = ({ children }: { children: ReactNode }) => <Unstyled><div className="my-[var(--space-6)] text-body text-text">{children}</div></Unstyled>;
const list = (xs: readonly string[]) => (xs.length ? <span className="flex flex-wrap gap-x-[var(--space-2)]">{xs.map((x) => <Code key={x}>{x}</Code>)}</span> : '—');
const Count = ({ n, label }: { n: number; label: string }) => (
  <Col span={3}><Card tone="outline" pad="density"><p className="text-page tabular-nums">{n}</p><p className="text-caption text-muted">{label}</p></Card></Col>
);

/** Numbers measured from the code by scripts/catalog.mjs. */
export function Totals() {
  const t = catalog.totals;
  return <Block><Grid><Count n={TOKENS.length} label="tokens" /><Count n={t.components} label="componentes" /><Count n={t.stories} label="stories" /><Count n={t.routes} label="rotas mapeadas" /></Grid></Block>;
}

/** Correct and incorrect use, side by side, both rendered with real components. */
export function DoDont({ good, bad, why, whyNot }: { good: ReactNode; bad: ReactNode; why: string; whyNot: string }) {
  const side = (ok: boolean, demo: ReactNode, text: string) => (
    <Col span={6}>
      <Card tone="outline" pad="density" className="flex h-full flex-col gap-[var(--space-4)]">
        <p className={`flex items-center gap-[var(--space-2)] text-label ${ok ? 'text-action' : 'text-danger'}`}>
          {ok ? <Check aria-hidden className="size-4" /> : <X aria-hidden className="size-4" />}{ok ? 'Correto' : 'Incorreto'}
        </p>
        <div className="flex flex-1 flex-wrap items-center gap-[var(--space-3)]">{demo}</div>
        <Text variant="body-sm" tone="muted">{text}</Text>
      </Card>
    </Col>
  );
  return <Block><Grid>{side(true, good, why)}{side(false, bad, whyNot)}</Grid></Block>;
}

const LEVEL = { aprovado: 'action', derivado: 'neutral', observado: 'field' } as const;
function Sample({ t }: { t: Token }) {
  if (!t.css) return <span className="text-muted">—</span>;
  const v = `var(${t.css})`;
  if (t.type === 'color' || t.path.startsWith('gradient')) return <span aria-hidden className="block h-[var(--space-6)] w-[var(--space-16)] rounded-field border border-line-strong" style={{ background: v }} />;
  if (t.path.startsWith('radius')) return <span aria-hidden className="block size-[var(--space-10)] border border-line-strong bg-action-soft" style={{ borderRadius: v }} />;
  if (t.type === 'shadow') return <span aria-hidden className="block h-[var(--space-8)] w-[var(--space-16)] rounded-field bg-surface" style={{ boxShadow: v }} />;
  if (t.path.startsWith('space')) return <span aria-hidden className="block h-[var(--space-3)] bg-action" style={{ width: v }} />;
  if (t.path.startsWith('font.size')) return <span style={{ fontSize: v }}>Aa</span>;
  if (t.path.startsWith('font.weight')) return <span style={{ fontWeight: v }}>Aa</span>;
  if (t.path.startsWith('font.family')) return <span style={{ fontFamily: v }}>Aa 123</span>;
  return <span className="text-muted">—</span>;
}
const COLS: TableColumn<Token>[] = [
  { id: 'path', header: 'Token', cell: (t) => <Code>{t.path}</Code>, sortValue: (t) => t.path, rowHeader: true },
  { id: 'sample', header: 'Amostra', cell: (t) => <Sample t={t} /> },
  { id: 'value', header: 'Valor na fonte', cell: (t) => <Code>{t.value}</Code> },
  { id: 'css', header: 'Variável', cell: (t) => <Code>{t.css ?? 'só alias'}</Code> },
  { id: 'level', header: 'Nível', cell: (t) => <Chip tone={LEVEL[t.level as keyof typeof LEVEL] ?? 'neutral'}>{t.level}</Chip>, sortValue: (t) => t.level },
];

/** Token table for one or more prefixes (`color`, `font.size`…). */
export function TokenTable({ of, caption }: { of: readonly string[]; caption: string }) {
  return <Block><Table caption={caption} columns={COLS} rows={byPrefix(...of)} rowKey={(t) => t.path} /></Block>;
}

/** Full inventory with search. */
export function TokenInventory() {
  const [q, setQ] = useState('');
  const rows = TOKENS.filter((t) => `${t.path} ${t.css} ${t.value} ${t.type} ${t.level}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <Block>
      <div className="flex flex-col gap-[var(--space-4)]">
        <Input label="Buscar token" hint="Nome, variável, tipo, valor ou nível." value={q} onChange={(e) => setQ(e.target.value)} />
        <FilterBar filters={q ? [{ id: 'q', label: `Busca: ${q}` }] : []} onRemove={() => setQ('')} onClear={() => setQ('')} count={rows.length} noun={['token', 'tokens']} />
        <Table caption="Inventário de tokens" columns={COLS} rows={rows} rowKey={(t) => t.path} pageSize={25} empty={<EmptyState title="Nenhum token encontrado" action={<Button variant="outline" onClick={() => setQ('')}>Limpar busca</Button>} />} />
      </div>
    </Block>
  );
}

/** Tokens that point to other tokens. */
export function AliasTable() {
  const rows = TOKENS.filter((t) => t.refs.length);
  return (
    <Block>
      <Table caption="Aliases e tokens derivados" rows={rows} rowKey={(t) => t.path} pageSize={25} columns={[
        { id: 'path', header: 'Token', cell: (t: Token) => <Code>{t.path}</Code> },
        { id: 'refs', header: 'Aponta para', cell: (t: Token) => list(t.refs) },
        { id: 'value', header: 'Expressão', cell: (t: Token) => <Code>{t.value}</Code> },
      ] as TableColumn<Token>[]} />
    </Block>
  );
}

/** Light × dark: values come from the CSS of each theme, side by side. */
export function ThemeCompare() {
  const swatch = (t: Token, theme: string) => (
    <span data-theme={theme} className="inline-flex"><Sample t={t} /></span>
  );
  return (
    <Block>
      <Table caption="Tokens que mudam no tema escuro" rows={DARK} rowKey={(t) => t.path} columns={[
        { id: 'path', header: 'Token', cell: (t: Token) => <Code>{t.path}</Code> },
        { id: 'light', header: 'Claro', cell: (t: Token) => swatch(t, 'light') },
        { id: 'dark', header: 'Escuro', cell: (t: Token) => swatch(t, 'dark') },
        { id: 'value', header: 'Valor no escuro', cell: (t: Token) => <Code>{t.value}</Code> },
        { id: 'why', header: 'Motivo', cell: (t: Token) => t.description ?? '—' },
      ] as TableColumn<Token>[]} />
    </Block>
  );
}

type Entry = (typeof catalog.components)[number];
/** Token → components that use it. */
export function TokenUsage() {
  const uses = new Map<string, string[]>();
  for (const c of catalog.components as Entry[]) for (const t of c.tokens as string[]) uses.set(t, [...(uses.get(t) ?? []), c.name]);
  const rows = [...uses].map(([css, names]) => ({ css, names })).sort((a, b) => b.names.length - a.names.length);
  type Row = (typeof rows)[number];
  return (
    <Block>
      <Table caption="Tokens por número de componentes" rows={rows} rowKey={(r) => r.css} pageSize={20} columns={[
        { id: 'css', header: 'Variável', cell: (r: Row) => <Code>{r.css}</Code> },
        { id: 'n', header: 'Componentes', align: 'end', cell: (r: Row) => r.names.length },
        { id: 'names', header: 'Quais', cell: (r: Row) => list(r.names) },
      ] as TableColumn<Row>[]} />
    </Block>
  );
}

/** Component inventory with search. */
export function ComponentIndex() {
  const [q, setQ] = useState('');
  const rows = (catalog.components as Entry[]).filter((c) => `${c.name} ${c.group} ${COMPONENTS[c.name]?.purpose}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <Block>
      <div className="flex flex-col gap-[var(--space-4)]">
        <Input label="Buscar componente" hint="Nome, grupo ou o que ele resolve." value={q} onChange={(e) => setQ(e.target.value)} />
        <FilterBar filters={q ? [{ id: 'q', label: `Busca: ${q}` }] : []} onRemove={() => setQ('')} onClear={() => setQ('')} count={rows.length} noun={['componente', 'componentes']} />
        <Table caption="Inventário de componentes" rows={rows} rowKey={(c) => c.name} empty={<EmptyState title="Nenhum componente encontrado" description="Antes de criar um novo, siga 12 Governance." />} columns={[
          { id: 'name', header: 'Componente', cell: (c: Entry) => (c.stories[0] ? <StoryLink id={c.stories[0].id}>{c.name}</StoryLink> : c.name) },
          { id: 'group', header: 'Grupo', cell: (c: Entry) => c.group },
          { id: 'purpose', header: 'O que resolve', cell: (c: Entry) => COMPONENTS[c.name]?.purpose ?? '—' },
          { id: 'routes', header: 'Rotas', align: 'end', cell: (c: Entry) => (c.shell ? 'todas' : c.routes.length) },
        ] as TableColumn<Entry>[]} />
      </div>
    </Block>
  );
}

type RouteRow = (typeof catalog.routes)[number];
const templateOf = (r: RouteRow) => (r.template ? TEMPLATES[r.template as TemplateId].name : '—');
/** Route → Page Template → Pattern → Component → Story. */
export function RouteMatrix() {
  return (
    <Block>
      <Table caption="Matriz de rotas" rows={catalog.routes as RouteRow[]} rowKey={(r) => r.path} columns={[
        { id: 'path', header: 'Rota', cell: (r: RouteRow) => <Code>{r.path}</Code> },
        { id: 'template', header: 'Template', cell: (r: RouteRow) => templateOf(r) },
        { id: 'patterns', header: 'Padrões', cell: (r: RouteRow) => (r.patterns as string[]).map((p) => PATTERNS[p as keyof typeof PATTERNS]).join(', ') || '—' },
        { id: 'components', header: 'Componentes', cell: (r: RouteRow) => (r.noScreen ? r.noScreen : list(r.components as string[])) },
        { id: 'story', header: 'Story', cell: (r: RouteRow) => (r.story ? <StoryLink id={r.story.id}>Abrir</StoryLink> : '—') },
      ] as TableColumn<RouteRow>[]} />
    </Block>
  );
}

/** Purpose, skeleton, components and routes of each template. */
export function TemplateMap() {
  return (
    <Block>
      <Grid>
        {(Object.keys(TEMPLATES) as TemplateId[]).map((id) => {
          const routes = Object.entries(ROUTES).filter(([, r]) => r.template === id).map(([p]) => p);
          return (
            <Col key={id} span={6}>
              <Card tone="outline" pad="density" className="flex h-full flex-col gap-[var(--space-3)]">
                <Heading level={3} size="h4">{TEMPLATES[id].name}</Heading>
                <Text variant="body-sm" tone="muted">{TEMPLATES[id].when}</Text>
                <Text variant="body-sm">{TEMPLATES[id].skeleton}</Text>
                <div>{list(routes)}</div>
                <p><StoryLink id={`06-layouts-templates-${slug(TEMPLATES[id].name)}--receita`}>Abrir receita</StoryLink></p>
              </Card>
            </Col>
          );
        })}
      </Grid>
    </Block>
  );
}
const slug = (s: string) => s.toLowerCase().replace(/[ ’–—―′¿'`~!@#$%^&*()_|+\-=?;:'",.<>{}[\]\\/]/gi, '-').replace(/-+/g, '-').replace(/^-+|-+$/g, '');

/** The same story at three real widths. Each frame is a live page, not an image. */
export function ResponsiveFrames({ id, title }: { id: string; title: string }) {
  const frames = [['Celular', 390], ['Tablet', breakpoints.md], ['Desktop', 1440]] as const;
  const host = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setNear(true); io.disconnect(); } });
    if (host.current) io.observe(host.current);
    return () => io.disconnect();
  }, []);
  return (
    <Block>
      <div ref={host} role="region" aria-label={`${title} em três larguras`} tabIndex={0} className="flex gap-[var(--space-6)] overflow-x-auto pb-[var(--space-4)]">
        {frames.map(([name, width]) => (
          <figure key={name} className="m-0 shrink-0">
            <figcaption className="mb-[var(--space-2)] text-label text-muted">{name} · {width}</figcaption>
            {near && <iframe title={`${title} · ${name}`} src={`./iframe.html?id=${id}&viewMode=story`} width={width} height={720} loading="lazy" className="rounded-field border border-line-strong bg-bg" />}
          </figure>
        ))}
      </div>
    </Block>
  );
}
