import { BookOpen, Check, ClipboardCheck, FileText, Folder, Minus } from 'lucide-react';
import { Accordion, AvatarStack, Card, Chip, cn, Container, Heading, ListRow, Logo, Reveal, SectionHeader, Text } from '@organon/ui';
import { brand, company, deliverables, faq, followUp, footer, scope } from '../content/pt-BR';
import { track } from '../lib/analytics';

/** S07: três fases, duas visitas em cada. */
export function FollowUp() {
  return (
    <section id="acompanhamento" aria-labelledby="acompanhamento-titulo" className="bg-bg py-[var(--section-y)]">
      <Container size="site" className="flex flex-col gap-10">
        <Reveal><SectionHeader clamp={false} id="acompanhamento-titulo" align="split" title={followUp.title} subtitle={followUp.text} /></Reveal>
        <Reveal delay={0.08}>
          <ol className="grid gap-[var(--grid-gutter)] md:grid-cols-3">
            {followUp.phases.map((p) => (
              <li key={p.tag}>
                <Card tone="panel" pad="density" className="flex h-full flex-col gap-4">
                  <span className="flex items-center justify-between gap-2"><Chip tone="action">{p.tag}</Chip><AvatarStack items={p.visits.map(String)} /></span>
                  <h3 className="text-title">{p.title}</h3>
                  <Text>{p.text}</Text>
                </Card>
              </li>
            ))}
          </ol>
        </Reveal>
      </Container>
    </section>
  );
}

const DELIVERABLE_LINKS = [
  { icon: FileText, href: '#processo' }, { icon: Folder, href: '#ambiente' },
  { icon: ClipboardCheck, href: '#dia-3' }, { icon: BookOpen, href: '#encontros' },
] as const;

/** S08 no layout "Learn more" de /polis: título fixo à esquerda, lista à direita. */
export function Deliverables() {
  return (
    <section id="entregaveis" aria-labelledby="entregaveis-titulo" className="bg-bg-subtle py-[var(--section-y)]">
      <Container className="grid max-w-[82rem] gap-10 lg:grid-cols-[5fr_7fr] lg:gap-8">
        <Reveal><Heading id="entregaveis-titulo" level={2} size="h1" className="max-w-[12ch] leading-[1.25]">{deliverables.title}</Heading></Reveal>
        <Reveal delay={0.08}>
          <ul>
            {deliverables.cards.map((c, i) => (
              <li key={c.title}><ListRow variant="plain" icon={DELIVERABLE_LINKS[i]!.icon} title={c.title} desc={c.text} href={DELIVERABLE_LINKS[i]!.href} divider={i < deliverables.cards.length - 1} /></li>
            ))}
          </ul>
        </Reveal>
      </Container>
    </section>
  );
}

function ScopeCard({ list, included }: { list: { title: string; items: readonly string[] }; included?: boolean }) {
  const Icon = included ? Check : Minus;
  return (
    <Card pad="density" tone={included ? 'outline' : 'muted'} className="flex h-full flex-col gap-4">
      <h3 className="text-title">{list.title}</h3>
      <ul className="flex flex-col">
        {list.items.map((t) => (
          <li key={t} className="flex items-start gap-3 border-b border-line py-3 text-body last:border-0"><Icon aria-hidden className={cn('mt-0.5 size-4 shrink-0', included ? 'text-action' : 'text-muted')} />{t}</li>
        ))}
      </ul>
    </Card>
  );
}

/** S09 */
export function Scope() {
  return (
    <section id="escopo" aria-labelledby="escopo-titulo" className="bg-bg py-[var(--section-y)]">
      <Container size="site" className="flex flex-col gap-10">
        <Reveal><SectionHeader clamp={false} id="escopo-titulo" title={scope.title} /></Reveal>
        <Reveal delay={0.08} className="flex flex-col gap-[var(--grid-gutter)]">
          <div className="grid gap-[var(--grid-gutter)] md:grid-cols-2"><ScopeCard list={scope.included} included /><ScopeCard list={scope.excluded} /></div>
          <Card pad="density" className="grid gap-4 lg:grid-cols-4">
            <h3 className="text-title">{scope.logistics.title}</h3>
            {scope.logistics.items.map((t) => <Text key={t}>{t}</Text>)}
          </Card>
        </Reveal>
      </Container>
    </section>
  );
}

/** S10 */
export function Faq() {
  return (
    <section id="perguntas" aria-labelledby="perguntas-titulo" className="bg-bg-subtle py-[var(--section-y)]">
      <Container className="grid max-w-[82rem] gap-10 lg:grid-cols-[5fr_7fr] lg:gap-8">
        <Reveal><Heading id="perguntas-titulo" level={2} size="h1" className="leading-[1.25]">{faq.title}</Heading></Reveal>
        <Reveal delay={0.08}><Accordion items={faq.items} clamp={false} onOpenChange={(i) => { if (i !== null) track('faq_expand', String(i + 1)); }} /></Reveal>
      </Container>
    </section>
  );
}

/** Rodapé de /polis: uma linha muted, mais as notas. */
export function LandingFooter() {
  const legal = [{ label: footer.privacy, href: company.privacyUrl }, { label: footer.terms, href: company.termsUrl }];
  const facts = [brand.line, company.email, company.address, company.cnpj].filter((x): x is string => x !== null);
  return (
    <footer className="bg-bg pt-8 pb-28 md:pb-8">
      <Container size="site" className="flex flex-col gap-6 text-label text-muted">
        <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <li><Logo size="sm" label={brand.name} /></li>
          {facts.map((f) => <li key={f}>{f}</li>)}
          {/* Sem documento publicado não há link: o rótulo fica como texto. */}
          {legal.map((l) => <li key={l.label}>{l.href ? <a href={l.href} className="inline-flex min-h-[var(--hit-min)] items-center underline underline-offset-2 hover:text-text">{l.label}</a> : l.label}</li>)}
        </ul>
        <ol className="flex list-decimal flex-col gap-1 pl-5">{footer.notes.map((n, i) => <li key={n} id={`nota-${i + 1}`}>{n}</li>)}</ol>
      </Container>
    </footer>
  );
}
