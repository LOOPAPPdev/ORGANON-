import { useState } from 'react';
import { Check, CircleAlert, CornerUpLeft, FileText, Folder, ScrollText, Sparkles, UserRound, Workflow, type LucideIcon } from 'lucide-react';
import { Accordion, Button, Card, Chip, Container, IconTile, Reveal, SectionHeader, StatusPill, Text } from '@organon/ui';
import { FeatureRow } from '../../polis/_components/landing/layout/FeatureRow';
import { G, InboxCard, SceneConnect, SceneControl, SceneGoals, ScenePersonal } from '../../polis/_components/landing/mockups';
import { a11y, brand, criteria, diagnosis, meetings, workspace } from '../content/pt-BR';
import { day1Scene, day3Scene, diagnosisScene, REVIEW, reviewScene, type Review } from '../content/scenes';
import { track } from '../lib/analytics';
import { useOnceVisible } from './hooks';
import { FORM_ID, NoteRef } from './NoteRef';

const PT = 'pt-BR';

/** Cartões do DS: ícone, título e texto. */
export function IconCards({ cards, icons, className }: { cards: readonly { title: string; text: string }[]; icons: readonly LucideIcon[]; className: string }) {
  return (
    <ul className={`grid gap-[var(--grid-gutter)] ${className}`}>
      {cards.map((c, i) => (
        <li key={c.title}>
          <Card pad="density" className="flex h-full flex-col gap-3">
            <IconTile icon={icons[i]!} />
            <h3 className="text-title">{c.title}</h3>
            <Text>{c.text}</Text>
          </Card>
        </li>
      ))}
    </ul>
  );
}

/** S03 */
export function Diagnosis() {
  const ref = useOnceVisible<HTMLDivElement>(() => track('diagnosis_section_view'), 0.3);
  return (
    <div ref={ref}>
      <FeatureRow id="diagnostico-titulo" sectionId="diagnostico" title={diagnosis.title} body={diagnosis.text} mockLeft srMockup={a11y.mocks.diagnosis} lang={PT} mock={<SceneGoals d={diagnosisScene} />}>
        <Accordion items={[diagnosis.more]} defaultOpen={null} clamp={false} className="max-w-[38rem]" />
        <Button href={`#${FORM_ID}`} className="mt-2 self-start">{diagnosis.cta}</Button>
      </FeatureRow>
      <Container size="site" className="pb-24"><Reveal><IconCards cards={diagnosis.cards} icons={[Workflow, CircleAlert, Sparkles]} className="md:grid-cols-3" /></Reveal></Container>
    </div>
  );
}

/** S04 */
export function Criteria() {
  return (
    <section id="criterio" aria-labelledby="criterio-titulo" className="bg-bg-subtle py-[var(--section-y)]">
      <Container size="site" className="flex flex-col gap-10">
        <Reveal><SectionHeader clamp={false} id="criterio-titulo" align="split" title={criteria.title} subtitle={criteria.text} /></Reveal>
        <Reveal delay={0.08} className="flex flex-col gap-10">
          <IconCards cards={criteria.cards} icons={[UserRound, Workflow, CircleAlert]} className="md:grid-cols-3" />
          <Accordion items={[criteria.more]} defaultOpen={null} clamp={false} />
        </Reveal>
      </Container>
    </section>
  );
}

const DAY_MOCKS = [
  <ScenePersonal key="1" d={day1Scene} name={brand.name} />,
  <SceneConnect key="2" />,
  <InboxCard key="3" d={day3Scene} />,
];

/** S05: um FeatureRow por encontro. */
export function Meetings() {
  return (
    <div id="encontros">
      <Container size="media" className="pt-24 lg:pt-32"><Reveal><SectionHeader clamp={false} id="encontros-titulo" title={meetings.title} subtitle={meetings.text} /></Reveal></Container>
      {meetings.days.map((d, i) => (
        <FeatureRow key={d.id} id={`${d.id}-titulo`} sectionId={d.id} title={d.tab.replaceAll(' · ', '\u00a0· ').replace('3 h', '3\u00a0h')} mockLeft={i % 2 === 0} tone={i % 2 === 0 ? 'bg' : 'subtle'} srMockup={a11y.mocks.days[i]!} lang={PT} mock={DAY_MOCKS[i]} design={i === 2 ? { ...G.inbox, zoom: 1.5 } : undefined}>
          <dl className="flex max-w-[38rem] flex-col gap-4">
            {([['outcome', d.outcome], ['topics', d.topics], ['delivery', d.delivery]] as const).map(([k, text]) => (
              <div key={k} className="flex flex-col gap-1 border-t border-line pt-4">
                <dt className="text-label font-[var(--weight-title)] text-muted">{meetings.labels[k]}</dt>
                <dd className="text-body-lg text-text">{text}</dd>
              </div>
            ))}
          </dl>
        </FeatureRow>
      ))}
    </div>
  );
}

const PILL = { pendente: 'executando', aprovado: 'concluida', devolvido: 'pronta' } as const;

/** S06 em tokens do tema escuro: a pessoa aprova ou devolve, e a cena responde. */
export function Workspace() {
  const [review, setReview] = useState<Review>('pendente');
  const act = (r: Review) => { setReview(r); track('implementation_demo_interaction', r); };
  return (
    <div data-theme="dark" className="bg-bg text-text">
      <FeatureRow id="ambiente-titulo" sectionId="ambiente" tone="dark" title={workspace.title} body={workspace.text} srMockup={a11y.mocks.workspace} lang={PT} mock={<SceneControl d={reviewScene(review)} name={brand.name} icon={FileText} />}>
        <ul className="flex flex-wrap gap-2">
          {[workspace.mock.projects, ...workspace.mock.panel].map((t) => <li key={t}><Chip tone="field">{t}</Chip></li>)}
        </ul>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <Button aria-pressed={review === 'aprovado'} onClick={() => act('aprovado')} iconLeft={<Check aria-hidden className="size-4" />}>{workspace.mock.approve}</Button>
          <Button variant="secondary" aria-pressed={review === 'devolvido'} onClick={() => act('devolvido')} iconLeft={<CornerUpLeft aria-hidden className="size-4" />}>{workspace.mock.reject}</Button>
          <span role="status"><StatusPill state={PILL[review]} label={REVIEW[review]} /></span>
          <NoteRef n={2} />
        </div>
      </FeatureRow>
      <Container size="site" className="pb-24"><Reveal><IconCards cards={workspace.cards} icons={[ScrollText, Sparkles, Folder, UserRound]} className="sm:grid-cols-2 lg:grid-cols-4" /></Reveal></Container>
    </div>
  );
}
