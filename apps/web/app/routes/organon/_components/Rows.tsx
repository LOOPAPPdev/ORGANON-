import { useState, type ReactNode } from 'react';
import { Check, CornerUpLeft, FileText } from 'lucide-react';
import { Accordion, Button, Chip, Container, Reveal, SectionHeader, StatusPill } from '@organon/ui';
import { FeatureRow } from '../../polis/_components/landing/layout/FeatureRow';
import { CardChannels, CardControls, CardDocs, CardEditor, CardGrid, CardIdeas, CardMap, CardPalette, CardPerson, CardReview, SceneControl, SceneGoals } from '../../polis/_components/landing/mockups';
import { a11y, brand, criteria, diagnosis, hero, processCopy as p, workspace } from '../content/pt-BR';
import { diagnosisScene, REVIEW, reviewScene, type Review } from '../content/scenes';
import { track } from '../lib/analytics';
import { useOnceVisible } from './hooks';
import { MockCards } from './MockCard';
import { FORM_ID, NoteRef } from './NoteRef';

const PT = 'pt-BR';
const [intake, search, draft] = p.steps;

const DIAGNOSIS_MOCKS: readonly ReactNode[] = [
  <CardChannels key="1" channels={hero.loose} title={p.modes.atual} steps={p.nodes.atual} />,
  <CardMap key="2" title={p.nodes.atual[1]} legend={[p.labels.today, p.labels.bottleneck]} note={search.bottleneck} />,
  <CardIdeas key="3" d={diagnosisScene} composer={p.nodes.atual[2]} />,
];
/** Etiquetas = palavras do próprio card. */
const CRITERIA_MOCKS: readonly ReactNode[] = [
  <CardPerson key="1" id="criterio-pessoa" notes={['Função', 'Responsabilidades', 'Rotina']} />,
  <CardDocs key="2" titles={['Informações', 'Dependências', 'Ferramentas']} />,
  <CardControls key="3" rows={[{ label: 'Dados usados', on: true }, { label: 'Autonomia', on: false }, { label: 'Revisão', on: true }]} />,
];
const WORKSPACE_MOCKS: readonly ReactNode[] = [
  <CardEditor key="1" title={workspace.mock.panel[0]} note={draft.ai} />,
  <CardPalette key="2" query={workspace.mock.panel[1]} items={[intake.ai, search.ai, p.steps[3].ai]} />,
  <CardGrid key="3" />,
  <CardReview key="4" title={hero.flow[3]} state={p.labels.human} allow={workspace.mock.approve} deny={workspace.mock.reject} />,
];

/** S03 */
export function Diagnosis() {
  const ref = useOnceVisible<HTMLDivElement>(() => track('diagnosis_section_view'), 0.3);
  return (
    <div ref={ref}>
      <FeatureRow id="diagnostico-titulo" sectionId="diagnostico" title={diagnosis.title} body={diagnosis.text} mockLeft srMockup={a11y.mocks.diagnosis} lang={PT} mock={<SceneGoals d={diagnosisScene} />}>
        <Accordion items={[diagnosis.more]} defaultOpen={null} clamp={false} className="max-w-[38rem]" />
        <Button href={`#${FORM_ID}`} className="mt-2 self-start">{diagnosis.cta}</Button>
      </FeatureRow>
      <Container size="site" className="pb-24"><Reveal><MockCards cards={diagnosis.cards} mocks={DIAGNOSIS_MOCKS} className="md:grid-cols-3" /></Reveal></Container>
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
          <MockCards cards={criteria.cards} mocks={CRITERIA_MOCKS} className="md:grid-cols-3" />
          <Accordion items={[criteria.more]} defaultOpen={null} clamp={false} />
        </Reveal>
      </Container>
    </section>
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
      <Container size="site" className="pb-24"><Reveal><MockCards cards={workspace.cards} mocks={WORKSPACE_MOCKS} className="sm:grid-cols-2 lg:grid-cols-4" /></Reveal></Container>
    </div>
  );
}
