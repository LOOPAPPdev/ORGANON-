import { useEffect, useRef, useState } from 'react';
import { CircleAlert, Sparkles, Workflow } from 'lucide-react';
import { Accordion, Button, Card, IconTile, ProcessGraph } from '@organon/ui';
import { graphDur, graphEase } from '@organon/design-system/organon';
import { a11y, diagnosis } from '../content/pt-BR';
import { track } from '../lib/analytics';
import { MAP_LAYERS, systemGraph, type MapLayer } from '../lib/graphs';
import { useOnceVisible } from './hooks';
import { Appear, Band, FORM_ID } from './shared';

const ICONS = [Workflow, CircleAlert, Sparkles] as const;

/** S03: três camadas do mapa em sequência; cada card destaca a sua. */
export function Diagnosis() {
  const [revealed, setRevealed] = useState<MapLayer>(MAP_LAYERS as MapLayer);
  const [focus, setFocus] = useState<MapLayer>(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && typeof IntersectionObserver !== 'undefined') setRevealed(0);
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);
  const ref = useOnceVisible<HTMLDivElement>(() => {
    track('diagnosis_section_view');
    ([1, 2, 3] as const).forEach((l, i) => timers.current.push(setTimeout(() => setRevealed((r) => (r < l ? l : r)), (graphDur.layers * 1000 * i) / MAP_LAYERS)));
  }, 0.3);
  const graph = { label: a11y.systemMap, duration: graphDur.layers / MAP_LAYERS, easing: graphEase };

  return (
    <Band id="diagnostico" tone="subtle" title={diagnosis.title} text={diagnosis.text}>
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="grid content-start gap-4 md:grid-cols-3 lg:col-span-4 lg:grid-cols-1">
          {diagnosis.cards.map((c, i) => {
            const layer = (i + 1) as MapLayer;
            const on = focus === layer;
            return (
              <button
                key={c.title}
                type="button"
                aria-pressed={on}
                onClick={() => { setRevealed(3); setFocus(on ? 0 : layer); }}
                className="group rounded-panel text-left"
              >
                <Card interactive active={on} className="flex h-full gap-4 p-5 group-hover:-translate-y-1">
                  <IconTile icon={ICONS[i]!} />
                  <span className="flex flex-col gap-1">
                    <span className="text-title font-[var(--weight-title)]">{c.title}</span>
                    <span className="text-body text-muted">{c.text}</span>
                  </span>
                </Card>
              </button>
            );
          })}
        </div>
        <Card ref={ref} radius="xl" className="h-[var(--stage-h)] p-4 lg:col-span-8 lg:h-auto lg:min-h-112">
          <ProcessGraph {...systemGraph('horizontal', revealed, focus)} {...graph} className="hidden lg:block" />
          <ProcessGraph {...systemGraph('vertical', revealed, focus)} {...graph} className="lg:hidden" />
        </Card>
      </div>
      <Appear className="flex max-w-3xl flex-col gap-6">
        <Accordion items={[diagnosis.more]} defaultOpen={null} clamp={false} keepMounted />
        <Button href={`#${FORM_ID}`} className="self-start max-[400px]:w-full">{diagnosis.cta}</Button>
      </Appear>
    </Band>
  );
}
