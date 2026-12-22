import type { ReactNode } from 'react';
import { Accordion, Button, Card, Chip, Container, Heading, Reveal, SectionHeader, Text } from '@organon/ui';
import { CardVisits, CourseArt, CoverChat, CoverInbox, CoverProject, G, MockupStage, ScenePersonal } from '../../polis/_components/landing/mockups';
import { a11y, brand, course, followUp, hero, meetings, nav, processCopy as p, workspace } from '../content/pt-BR';
import { day3Scene, heroScene } from '../content/scenes';
import { track } from '../lib/analytics';
import { MockCover } from './MockCard';
import { FORM_ID } from './NoteRef';

/** Capa do curso: painel escuro do SOT, texto e inscrição à esquerda, capa empilhada com a cena à direita. */
export function Hero() {
  return (
    <section id="topo" aria-labelledby="hero-titulo" className="bg-bg pb-10 pt-4">
      <Container size="site">
        <div data-theme="dark" className="grid items-center gap-10 overflow-hidden rounded-media bg-gradient-panel px-6 py-12 text-text md:grid-cols-2 md:px-10 lg:gap-16 lg:px-16 lg:py-16">
          <div className="flex min-w-0 flex-col items-start gap-6">
            <Chip tone="action">{hero.eyebrow}</Chip>
            <h1 id="hero-titulo" className="text-display font-[var(--weight-title)] leading-[1.2] tracking-[-0.02em]">{hero.title}</h1>
            <Text variant="body-lg" className="max-w-[36rem]">{hero.text}</Text>
            <div className="flex w-full flex-col gap-3 sm:w-auto">
              <Button href={`#${FORM_ID}`} size="lg" onClick={() => track('hero_cta_click')}>{hero.cta}</Button>
              <p className="text-label text-muted">{hero.support}</p>
            </div>
            <ul className="flex flex-wrap gap-2">{hero.facts.map((f) => <li key={f}><Chip tone="field">{f}</Chip></li>)}</ul>
          </div>
          <div className="relative mx-auto w-full max-w-[36rem] p-3">
            {([['rotate-3', 2], ['-rotate-2', 3]] as const).map(([r, seed]) => (
              <span key={r} aria-hidden className={`absolute inset-3 overflow-hidden rounded-media opacity-60 ${r}`}><CourseArt seed={seed} /></span>
            ))}
            <div className="relative isolate overflow-hidden rounded-media pt-6 text-text shadow-float">
              <CourseArt seed={0} />
              <MockupStage designW={G.scene.w} designH={G.scene.h} zoom={G.scene.zoom} srLabel={a11y.mocks.hero} lang="pt-BR"><ScenePersonal d={heroScene} name={brand.name} /></MockupStage>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

const SPLIT = 'grid gap-8 lg:grid-cols-[4fr_8fr] lg:gap-[var(--gap-split)]';

/** Visão geral + ficha do curso. */
export function Overview() {
  return (
    <section id="visao-geral" aria-labelledby="visao-geral-titulo" className="bg-bg py-16 lg:py-24">
      <Container size="site" className={SPLIT}>
        <Reveal><Heading id="visao-geral-titulo" level={2} size="h1">{course.overview}</Heading></Reveal>
        <Reveal delay={0.08} className="flex flex-col gap-8">
          <Text variant="body-lg" tone="default">{meetings.text}</Text>
          <dl className="border-t border-line">
            {course.facts.map((f) => (
              <div key={f.label} className="grid grid-cols-2 sm:grid-cols-[2fr_3fr] gap-4 border-b border-line py-4 text-body-lg">
                <dt className="text-muted">{f.label}</dt><dd className="text-text">{f.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </Container>
    </section>
  );
}

const [intake, search] = p.steps;
const COVERS: readonly ReactNode[] = [
  <CoverChat key="1" name={brand.name} status={p.modes.atual} agent={intake.ai} user={[intake.human, search.human]} />,
  <CoverProject key="2" title={p.modes.proposto} folders={[workspace.mock.projects, ...workspace.mock.panel]} items={p.nodes.proposto} />,
  <CoverInbox key="3" d={day3Scene} note={p.nodes.proposto[3]} />,
];

/** Os três encontros como módulos de curso: capa, para que serve, ementa e inscrição. */
export function Modules() {
  return (
    <section id="encontros" aria-labelledby="encontros-titulo" className="bg-bg-subtle py-16 lg:py-24">
      <Container size="site" className="flex flex-col gap-10">
        <Reveal><Heading id="encontros-titulo" level={2} size="h1">{meetings.title}</Heading></Reveal>
        <ol className="grid items-start gap-[var(--grid-gutter)] md:grid-cols-2 lg:grid-cols-3">
          {meetings.days.map((d, i) => (
            <li key={d.id} id={d.id} className="h-full">
              <Reveal delay={i * 0.06} className="h-full">
                <Card className="flex h-full flex-col">
                  <MockCover size="cover" art={<CourseArt seed={i + 1} />}>{COVERS[i]}</MockCover>
                  <div className="flex flex-1 flex-col gap-3 p-6">
                    <p className="text-cta font-[var(--weight-title)] text-action">{d.tag}</p>
                    <Heading level={3} size="h2">{d.title}</Heading>
                    <Text tone="default">{`${meetings.labels.outcome} ${d.outcome}`}</Text>
                    <div className="mt-auto flex flex-col gap-6 pt-3">
                      <Accordion items={[{ q: meetings.labels.topics, list: d.topics, a: `${meetings.labels.delivery} ${d.delivery}` }]} clamp={false} />
                      <Button href={`#${FORM_ID}`} className="self-start">{nav.cta}</Button>
                    </div>
                  </div>
                </Card>
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

const VISIT_NOTES = [p.steps[0].human, p.steps[2].human, p.steps[3].human] as const;
const TOTAL_VISITS = followUp.phases.flatMap((f) => f.visits).length;

/** Trilha dos 90 dias: passos numerados ligados por linha tracejada. */
export function Path() {
  return (
    <section id="acompanhamento" aria-labelledby="acompanhamento-titulo" className="bg-bg py-[var(--section-y)]">
      <Container size="site" className={SPLIT}>
        <Reveal className="flex flex-col gap-4 lg:sticky lg:top-28 lg:self-start">
          <Heading id="acompanhamento-titulo" level={2} size="h1">{followUp.title}</Heading>
          <Text variant="body-lg">{followUp.text}</Text>
        </Reveal>
        <ol className="relative flex flex-col gap-6">
          <span aria-hidden className="absolute inset-y-16 left-5 border-l border-dashed border-line-strong" />
          {followUp.phases.map((f, i) => (
            <li key={f.tag} className="relative grid grid-cols-[2.5rem_minmax(0,1fr)] items-center gap-4 md:gap-6">
              <span aria-hidden className="relative flex size-10 items-center justify-center rounded-pill bg-field text-body font-[var(--weight-title)]">{i + 1}</span>
              <Reveal delay={0.05}>
                <Card className="grid items-center sm:grid-cols-[5fr_6fr]">
                  <MockCover className="h-full"><CardVisits title={f.title.replace('.', '')} total={TOTAL_VISITS} current={f.visits} note={VISIT_NOTES[i]!} /></MockCover>
                  <div className="flex flex-col gap-2 p-6">
                    <p className="text-cta font-[var(--weight-title)] text-action">{f.tag}</p>
                    <Heading level={3} size="h2">{f.title}</Heading>
                    <Text>{f.text}</Text>
                  </div>
                </Card>
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
