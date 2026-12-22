import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button, Chip, Container, Heading, ProcessGraph, Text, useReducedMotion } from '@organon/ui';
import { graphDur, graphEase } from '@organon/design-system/organon';
import { a11y, hero } from '../content/pt-BR';
import { track } from '../lib/analytics';
import { heroGraph } from '../lib/graphs';
import { useOnceVisible } from './hooks';
import { AiDetail, FieldsDetail, HumanDetail, ResultDetail } from './miniatures';
import { FORM_ID, Lead, NoteRef, THEME } from './shared';

const DETAILS = [<FieldsDetail key="e" />, <AiDetail key="i" />, <HumanDetail key="h" />, <ResultDetail key="r" />];
const withDetails = (g: ReturnType<typeof heroGraph>) => ({
  ...g,
  nodes: g.nodes.map((n) => (n.id.startsWith('f') ? { ...n, detail: DETAILS[Number(n.id.slice(1))] } : n)),
});

export function Hero() {
  return (
    <section id="topo" aria-labelledby="hero-titulo" className="bg-bg pt-12 pb-[var(--section-y)] md:pt-18">
      <Container className="flex flex-col items-center gap-6 text-center">
        <Chip tone="action">{hero.eyebrow}</Chip>
        <Heading id="hero-titulo" level={1} size="display" className="max-w-[20ch]">{hero.title}</Heading>
        <Lead>{hero.text}</Lead>
        <div className="flex w-full flex-col items-center gap-3">
          <Button href={`#${FORM_ID}`} size="lg" className="max-[400px]:w-full" onClick={() => track('hero_cta_click')}>{hero.cta}</Button>
          <Text variant="body-sm">{hero.support}</Text>
        </div>
        <ul className="flex flex-wrap justify-center gap-2">
          {hero.facts.map((f) => <li key={f}><Chip className="h-8 font-mono">{f}</Chip></li>)}
        </ul>
      </Container>
      <Container className="mt-12"><Stage /></Container>
    </section>
  );
}

/** Palco navy: 6 tarefas soltas convergem no fluxo. Roda uma vez; SSR e movimento reduzido mostram o estado final. */
function Stage() {
  const reduced = useReducedMotion();
  const [converged, setConverged] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const converge = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setConverged(true), graphDur.converge * 1000);
  }, []);
  // Sai do estado final só no cliente e só com movimento permitido.
  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && typeof IntersectionObserver !== 'undefined') setConverged(false);
    return () => clearTimeout(timer.current);
  }, []);
  const ref = useOnceVisible<HTMLDivElement>(converge, 0.4);
  const replay = () => {
    if (reduced) return;
    setConverged(false);
    converge();
  };
  const motion = { label: a11y.heroGraph, duration: graphDur.converge, easing: graphEase };

  return (
    <div className="flex flex-col gap-3">
      <div ref={ref} data-theme={THEME.navy} data-state={converged ? 'fluxo' : 'solto'} className="dot-stage h-[var(--stage-h)] overflow-hidden rounded-xl p-4 lg:p-6">
        <ProcessGraph {...withDetails(heroGraph('horizontal', converged || reduced))} {...motion} className="hidden lg:block" />
        <ProcessGraph {...heroGraph('vertical', converged || reduced)} {...motion} className="lg:hidden" />
      </div>
      <div className="flex items-center justify-between">
        <NoteRef n={1} />
        <Button variant="ghost" size="sm" onClick={replay} iconLeft={<RotateCcw aria-hidden className="size-4" />}>{hero.replay}</Button>
      </div>
    </div>
  );
}
