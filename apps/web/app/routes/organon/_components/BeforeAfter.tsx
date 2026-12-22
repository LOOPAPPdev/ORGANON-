import { useState } from 'react';
import { ArrowRight, CircleAlert, Clock, Sparkles, UserRound } from 'lucide-react';
import { BottomSheet, Button, Card, cn, ProcessGraph, SegmentedControl, useMedia } from '@organon/ui';
import { graphDur, graphEase } from '@organon/design-system/organon';
import { a11y, processCopy as copy } from '../content/pt-BR';
import { track } from '../lib/analytics';
import { processGraph, type ProcessMode } from '../lib/graphs';
import { Appear, Band, THEME } from './shared';

const MODES = (Object.keys(copy.modes) as ProcessMode[]).map((id) => ({ id, label: copy.modes[id] }));
const ROWS = [
  { key: 'today', icon: Clock, mode: 'atual', tint: 'text-muted' },
  { key: 'bottleneck', icon: CircleAlert, mode: 'atual', tint: 'text-muted' },
  { key: 'ai', icon: Sparkles, mode: 'proposto', tint: 'text-action' },
  { key: 'human', icon: UserRound, mode: 'proposto', tint: 'text-success' },
] as const;

function StepDetail({ step, mode }: { step: number; mode: ProcessMode }) {
  const s = copy.steps[step]!;
  return (
    <dl className="flex flex-col gap-2">
      {ROWS.map((r) => (
        <div key={r.key} className={cn('relative rounded-field border py-3 pr-3 pl-11 transition-colors duration-[var(--dur-base)]', r.mode === mode ? 'border-line bg-bg-subtle' : 'border-transparent')}>
          <dt className="font-mono text-label text-muted"><r.icon aria-hidden className={cn('absolute top-3 left-3 size-5', r.tint)} />{copy.labels[r.key]}</dt>
          <dd className="text-body">{s[r.key]}</dd>
        </div>
      ))}
    </dl>
  );
}

export function BeforeAfter() {
  const [mode, setMode] = useState<ProcessMode>('atual');
  const [step, setStep] = useState(0);
  const [sheet, setSheet] = useState(false);
  const phone = useMedia('(max-width: 47.99rem)');
  const names = copy.nodes[mode];
  const pickMode = (m: ProcessMode) => { setMode(m); track('before_after_interaction', m); };
  const pickStep = (id: string) => {
    setStep(Number(id.slice(1)));
    setSheet(phone);
    track('before_after_interaction', id);
  };
  const graph = { label: a11y.processGraph, selectedId: `s${step}`, onSelect: pickStep, duration: graphDur.morph, easing: graphEase };

  return (
    <Band id="processo" title={copy.title} text={copy.text}>
      <Appear className="flex flex-col gap-6">
        <SegmentedControl idBase="versao" items={MODES} value={mode} onChange={pickMode} label={a11y.modeTabs} className="self-start max-[400px]:w-full" />
        <div role="tabpanel" id={`versao-panel-${mode}`} aria-labelledby={`versao-tab-${mode}`} className="grid gap-6 lg:grid-cols-12">
          <div data-theme={THEME.navy} className="dot-stage h-[var(--workspace-h)] overflow-hidden rounded-xl p-4 lg:col-span-8 lg:h-auto lg:min-h-112">
            <ProcessGraph {...processGraph('horizontal', mode)} {...graph} className="hidden lg:block" />
            <ProcessGraph {...processGraph('vertical', mode)} {...graph} className="lg:hidden" />
          </div>
          <Card aria-live="polite" className="hidden flex-col gap-4 p-5 md:flex lg:col-span-4" data-testid="painel-etapa">
            <p className="text-title font-[var(--weight-title)]">{names[step]}</p>
            <StepDetail step={step} mode={mode} />
          </Card>
        </div>
        <EquivalentTable />
        <Button href="#diagnostico" variant="secondary" className="self-start max-[400px]:w-full" iconRight={<ArrowRight aria-hidden className="size-4" />}>{copy.cta}</Button>
      </Appear>
      <BottomSheet theme={THEME.light} open={sheet && phone} onClose={() => setSheet(false)} title={names[step] ?? ''} snap="full">
        <StepDetail step={step} mode={mode} />
      </BottomSheet>
    </Band>
  );
}

/** Texto equivalente ao grafo: leitores de tela sempre; todos os leitores quando não há JavaScript. */
function EquivalentTable() {
  return (
    <div className="sr-only" data-nojs="show">
      <ol>
        {copy.steps.map((s, i) => (
          <li key={s.today}>
            {`${copy.nodes.atual[i]} → ${copy.nodes.proposto[i]}. `}
            {ROWS.map((r) => `${copy.labels[r.key]}: ${s[r.key]}`).join(' ')}
          </li>
        ))}
      </ol>
    </div>
  );
}
