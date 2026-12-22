import { useState } from 'react';
import { breakpoints } from '@organon/design-system/tokens';
import { Button, Container, Reveal, SectionHeader, SegmentedControl, useMedia } from '@organon/ui';
import { BrushProvider, createBrushStore } from '@organon/ui/charts';
import { RegionChips, RegionGrid, type RegionId } from '@organon/ui/workspace';
import { a11y, processCopy as copy } from '../content/pt-BR';
import { track } from '../lib/analytics';
import { processRegions, type ProcessMode } from '../lib/process';
import { NoteRef } from './NoteRef';

const MODES = (Object.keys(copy.modes) as ProcessMode[]).map((id) => ({ id, label: copy.modes[id] }));

/**
 * S02: o processo no mesmo workspace de /polis/dashboard. Grade A–F 3×2 no desktop;
 * abaixo de 1024px, uma região por vez com os chips (mesma adaptação do dashboard).
 */
export function ProcessWorkspace() {
  const [mode, setMode] = useState<ProcessMode>('atual');
  const [region, setRegion] = useState<RegionId | null>(null);
  const [brush] = useState(() => createBrushStore());
  const single = useMedia(`(max-width: ${breakpoints.lg - 1}px)`);
  const regions = processRegions(mode);
  const pick = (id: RegionId) => { setRegion((cur) => (cur === id && !single ? null : id)); track('before_after_interaction', id); };

  return (
    <section id="processo" aria-labelledby="processo-titulo" className="bg-bg-subtle pb-[7rem] pt-16">
      <Container size="media">
        <Reveal><SectionHeader clamp={false} id="processo-titulo" title={copy.title} subtitle={copy.text} /></Reveal>
        <Reveal delay={0.08} className="mt-12">
          <div className="flex flex-col gap-4 rounded-media bg-gradient-showcase p-4 md:p-6">
            <SegmentedControl idBase="versao" items={MODES} value={mode} onChange={(m) => { setMode(m); track('before_after_interaction', m); }} label={a11y.modeTabs} className="self-center" />
            <div role="tabpanel" id={`versao-panel-${mode}`} aria-labelledby={`versao-tab-${mode}`} className="flex min-w-0 flex-col gap-4">
              <div className="lg:hidden">
                <RegionChips items={regions.map(({ id, title, state }) => ({ id, title, state }))} value={region ?? 'A'} onChange={pick} label={a11y.regions} />
              </div>
              <BrushProvider store={brush}>
                <div className="flex h-[22rem] flex-col lg:h-[38rem]">
                  <RegionGrid key={mode} layout={single ? 'focus' : 'grid3x2'} label={a11y.regions} regions={regions} selected={single ? region ?? 'A' : region} onSelect={pick} />
                </div>
              </BrushProvider>
            </div>
          </div>
          <div className="mt-6 flex items-center justify-center">
            <Button href="#diagnostico" variant="secondary">{copy.cta}</Button>
            <NoteRef n={1} />
          </div>
          <EquivalentList />
        </Reveal>
      </Container>
    </section>
  );
}

/** As duas versões em texto: leitores de tela sempre; todos quando não há JavaScript. */
function EquivalentList() {
  return (
    <ol className="sr-only" data-nojs="show">
      {copy.steps.map((s, i) => (
        <li key={s.today}>
          {`${copy.nodes.atual[i]} → ${copy.nodes.proposto[i]}. ${copy.labels.today}: ${s.today} ${copy.labels.bottleneck}: ${s.bottleneck} ${copy.labels.ai}: ${s.ai} ${copy.labels.human}: ${s.human}`}
        </li>
      ))}
    </ol>
  );
}
