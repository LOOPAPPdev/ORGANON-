import { Check, Minus } from 'lucide-react';
import { Accordion, Card, cn, Container } from '@organon/ui';
import { a11y, brand, company, criteria, deliverables, faq, followUp, footer, scope } from '../content/pt-BR';
import { track } from '../lib/analytics';
import { CRITERIA_ART, DOCS } from './miniatures';
import { Appear, Band } from './shared';

/** S04 */
export function Criteria() {
  return (
    <Band id="criterio" title={criteria.title} text={criteria.text}>
      <Appear>
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {criteria.cards.map((c, i) => (
            <li key={c.title}>
              <Card className="flex h-full flex-col gap-4 p-5">
                <span aria-hidden className="block">{CRITERIA_ART[i]}</span>
                <span className="flex flex-col gap-1">
                  <h3 className="text-title">{c.title}</h3>
                  <p className="text-body text-muted">{c.text}</p>
                </span>
              </Card>
            </li>
          ))}
        </ul>
      </Appear>
      <Appear className="max-w-3xl"><Accordion items={[criteria.more]} defaultOpen={null} clamp={false} keepMounted /></Appear>
    </Band>
  );
}

/** S07: 6 marcos em 3 fases; horizontal a partir de 1024px. */
export function Timeline() {
  return (
    <Band id="acompanhamento" title={followUp.title} text={followUp.text}>
      <Appear>
        <ol className="flex flex-col lg:grid lg:grid-cols-3">
          {followUp.phases.map((p, i) => (
            <li key={p.tag} className="relative flex gap-6 pb-10 last:pb-0 lg:flex-col lg:pb-0">
              <span aria-hidden className="absolute top-0 bottom-0 left-5.5 w-px bg-line-strong lg:top-5.5 lg:right-0 lg:bottom-auto lg:left-0 lg:h-px lg:w-auto" />
              <ol className="relative flex shrink-0 flex-col gap-6 lg:flex-row lg:justify-around lg:gap-0">
                {p.visits.map((v) => (
                  <li key={v} aria-label={a11y.visit(v)} className={cn('flex size-11 items-center justify-center rounded-pill border bg-bg font-mono text-label', i === 2 ? 'border-success text-success' : 'border-action text-action')}>{v}</li>
                ))}
              </ol>
              <div className="flex flex-col gap-2 lg:pr-8">
                <p className="font-mono text-label text-muted">{p.tag}</p>
                <h3 className="text-title">{p.title}</h3>
                <p className="text-body text-muted">{p.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Appear>
    </Band>
  );
}

/** S08 */
export function Deliverables() {
  return (
    <Band id="entregaveis" tone="subtle" title={deliverables.title}>
      <Appear>
        <ul className="grid gap-6 md:grid-cols-2">
          {deliverables.cards.map((c, i) => (
            <li key={c.title}>
              <Card className="flex h-full flex-col justify-between gap-6 px-6 pt-6">
                <div className="flex flex-col gap-1">
                  <h3 className="text-title">{c.title}</h3>
                  <p className="text-body text-muted">{c.text}</p>
                </div>
                <span aria-hidden className="mx-auto block w-full max-w-md">{DOCS[i]}</span>
              </Card>
            </li>
          ))}
        </ul>
      </Appear>
    </Band>
  );
}

function ScopeList({ list, included }: { list: { title: string; items: readonly string[] }; included?: boolean }) {
  const Icon = included ? Check : Minus;
  return (
    <Card className="flex flex-col gap-5 p-6" tone={included ? 'outline' : 'muted'}>
      <h3 className="text-title">{list.title}</h3>
      <ul className="flex flex-col gap-3">
        {list.items.map((t) => (
          <li key={t} className="flex items-start gap-3 text-body"><Icon aria-hidden className={cn('mt-1 size-4 shrink-0', included ? 'text-success' : 'text-muted')} />{t}</li>
        ))}
      </ul>
    </Card>
  );
}

/** S09 */
export function Scope() {
  return (
    <Band id="escopo" title={scope.title}>
      <Appear className="flex flex-col gap-6">
        <div className="grid gap-6 md:grid-cols-2"><ScopeList list={scope.included} included /><ScopeList list={scope.excluded} /></div>
        <div className="grid gap-4 border-t border-line pt-6 lg:grid-cols-4">
          <h3 className="text-title">{scope.logistics.title}</h3>
          {scope.logistics.items.map((t) => <p key={t} className="text-body text-muted">{t}</p>)}
        </div>
      </Appear>
    </Band>
  );
}

/** S10 */
export function Faq() {
  return (
    <Band id="perguntas" title={faq.title}>
      <Appear className="max-w-3xl">
        <Accordion items={faq.items} clamp={false} keepMounted onOpenChange={(i) => { if (i !== null) track('faq_expand', String(i + 1)); }} />
      </Appear>
    </Band>
  );
}

export function LandingFooter() {
  const legal = [{ label: footer.privacy, href: company.privacyUrl }, { label: footer.terms, href: company.termsUrl }];
  const facts = [brand.line, company.email, company.address, company.cnpj].filter((x): x is string => x !== null);
  return (
    <footer className="border-t border-line bg-bg pt-10 pb-28 md:pb-10">
      <Container className="flex flex-col gap-6 text-cta text-muted">
        <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <li className="font-[var(--weight-title)] text-text">{brand.name}</li>
          {facts.map((f) => <li key={f}>{f}</li>)}
          {/* Sem documento publicado não há link: o rótulo fica como texto. */}
          {legal.map((l) => <li key={l.label}>{l.href ? <a href={l.href} className="inline-flex min-h-[var(--hit-min)] items-center underline underline-offset-2 hover:text-text">{l.label}</a> : l.label}</li>)}
        </ul>
        <ol className="flex max-w-3xl list-decimal flex-col gap-2 pl-5 text-label">
          {footer.notes.map((n, i) => <li key={n} id={`nota-${i + 1}`}>{n}</li>)}
        </ol>
      </Container>
    </footer>
  );
}
