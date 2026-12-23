/**
 * Page template recipes: slot compositions of @organon/ui derived from the real routes of apps/web.
 * They are references to copy, not an API. Promotion to `@organon/ui/templates` depends on the owner (docs/design-system/showroom/AUDIT.md).
 * Every recipe renders inside the global shell, except `Landing`.
 */
import type { ReactNode } from 'react';
import { Card, Col, Container, Grid, Heading, PageHeader, Section, SectionHeader } from '@organon/ui';

const stack = 'flex flex-col gap-[var(--density-gap)]';
type Head = { title: string; subtitle?: ReactNode; actions?: ReactNode; breadcrumb?: ReactNode; eyebrow?: ReactNode };
const Top = ({ title, subtitle, actions, breadcrumb, eyebrow }: Head) => <PageHeader title={title} subtitle={subtitle} actions={actions} breadcrumb={breadcrumb} eyebrow={eyebrow} />;

export function HomeTemplate({ start, groups, ...head }: Head & { start?: ReactNode; groups: readonly { id: string; title: string; cards: readonly ReactNode[] }[] }) {
  return (
    <div className={stack}>
      <Top {...head} />
      {start}
      {groups.map((g) => (
        <section key={g.id} aria-labelledby={g.id} className="flex flex-col gap-[var(--space-4)]">
          <Heading id={g.id} level={2} size="h4">{g.title}</Heading>
          <Grid role="list">{g.cards.map((c, i) => <Col key={i} span={4} role="listitem">{c}</Col>)}</Grid>
        </section>
      ))}
    </div>
  );
}

export function LandingTemplate({ hero, sections }: { hero: ReactNode; sections: readonly { id: string; title: string; subtitle?: string; body: ReactNode }[] }) {
  return (
    <main>
      <Section><Container>{hero}</Container></Section>
      {sections.map((s, i) => (
        <Section key={s.id} labelledBy={s.id} tone={i % 2 ? 'default' : 'subtle'}>
          <Container className="flex flex-col gap-[var(--space-8)]"><SectionHeader id={s.id} title={s.title} subtitle={s.subtitle} />{s.body}</Container>
        </Section>
      ))}
    </main>
  );
}

export function DashboardTemplate({ kpis, chart, side, children, ...head }: Head & { kpis: readonly { label: string; value: string; note?: string }[]; chart: ReactNode; side: ReactNode; children?: ReactNode }) {
  return (
    <div className={stack}>
      <Top {...head} />
      <Grid role="list" aria-label="Indicadores">
        {kpis.map((k) => (
          <Col key={k.label} span={3} role="listitem">
            <Card pad="density" className="flex h-full min-h-[var(--kpi-h)] flex-col gap-[var(--space-1)]">
              <p className="text-label text-muted">{k.label}</p><p className="text-page tabular-nums">{k.value}</p>{k.note && <p className="text-caption text-muted">{k.note}</p>}
            </Card>
          </Col>
        ))}
      </Grid>
      <Grid><Col span={8}><Card pad="density" className="h-full">{chart}</Card></Col><Col span={4}><Card pad="density" className="h-full">{side}</Card></Col></Grid>
      {children}
    </div>
  );
}

export function WorkspaceTemplate({ header, technique, chips, regions, aside, footer }: { header: ReactNode; technique: ReactNode; chips?: ReactNode; regions: ReactNode; aside?: ReactNode; footer: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      {header}
      <div className="flex flex-1 flex-col gap-[var(--density-gap)] px-[var(--gutter)] py-[var(--space-6)]">
        {technique}
        {chips}
        <Grid className="flex-1"><Col span={aside ? 9 : 12} className="min-h-[calc(var(--spacing)*150)]">{regions}</Col>{aside && <Col span={3}>{aside}</Col>}</Grid>
      </div>
      {footer}
    </div>
  );
}

export function ListTemplate({ filters, table, bulk, ...head }: Head & { filters?: ReactNode; table: ReactNode; bulk?: ReactNode }) {
  return <div className={stack}><Top {...head} />{filters}{table}{bulk}</div>;
}

export function DetailTemplate({ main, side, ...head }: Head & { main: ReactNode; side: ReactNode }) {
  return (
    <div className={stack}>
      <Top {...head} />
      <Grid><Col span={8} className={stack}>{main}</Col><Col span={4}><aside aria-label="Ações e propriedades" className={stack}>{side}</aside></Col></Grid>
    </div>
  );
}

export function FormTemplate({ status, fields, submit, error, onSubmit, ...head }: Head & { status?: ReactNode; fields: ReactNode; submit: ReactNode; error?: ReactNode; onSubmit?: () => void }) {
  return (
    <div className={stack}>
      <Top {...head} actions={status} />
      <Grid>
        <Col span={8}>
          <Card pad="density">
            <form noValidate className="flex flex-col gap-[var(--space-5)]" onSubmit={(e) => { e.preventDefault(); onSubmit?.(); }}>{error}{fields}<div className="flex flex-wrap gap-[var(--space-3)]">{submit}</div></form>
          </Card>
        </Col>
      </Grid>
    </div>
  );
}

export function AuthTemplate({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <Container size="narrow" className="py-[var(--space-12)]">
      <Card pad="density" className="mx-auto flex max-w-md flex-col gap-[var(--space-5)]"><PageHeader title={title} subtitle={intro} />{children}</Card>
    </Container>
  );
}

export function SettingsTemplate({ panels, ...head }: Head & { panels: readonly { id: string; title: string; desc: string; body: ReactNode }[] }) {
  return (
    <div className={stack}>
      <Top {...head} />
      {panels.map((p) => (
        <Card key={p.id} pad="density" role="region" aria-labelledby={p.id}>
          <Grid><Col span={4}><Heading id={p.id} level={2} size="h4">{p.title}</Heading><p className="mt-[var(--space-1)] text-body text-muted">{p.desc}</p></Col><Col span={8}>{p.body}</Col></Grid>
        </Card>
      ))}
    </div>
  );
}

export function CanvasTemplate({ bar, library, canvas, inspector }: { bar: ReactNode; library: ReactNode; canvas: ReactNode; inspector: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <div className="flex flex-wrap items-center gap-[var(--space-3)] border-b border-line px-[var(--gutter)] py-[var(--space-3)]">{bar}</div>
      <Grid className="flex-1 px-[var(--gutter)] py-[var(--space-4)]">
        <Col span={3}><nav aria-label="Biblioteca">{library}</nav></Col><Col span={6}>{canvas}</Col><Col span={3}><aside aria-label="Inspector">{inspector}</aside></Col>
      </Grid>
    </div>
  );
}

export function DocsTemplate({ sections, ...head }: Head & { sections: readonly { id: string; title: string; body: ReactNode }[] }) {
  return <div className={stack}><Top {...head} />{sections.map((s) => <section key={s.id} aria-labelledby={s.id} className="flex flex-col gap-[var(--space-4)] border-t border-line pt-[var(--space-6)]"><Heading id={s.id} level={2} size="h4">{s.title}</Heading>{s.body}</section>)}</div>;
}
