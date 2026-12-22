import { useState } from 'react';
import { Check, ClipboardCheck, FolderCog, Sparkles, UserRound, Workflow, type LucideIcon } from 'lucide-react';
import { Card, cn, ProcessGraph, SegmentedControl } from '@organon/ui';
import { a11y, meetings, processCopy, workspace } from '../content/pt-BR';
import { processGraph } from '../lib/graphs';
import { Appear, Band, Bar } from './shared';

const TABS = meetings.days.map((d) => ({ id: d.id, label: d.tab }));

/** S05: abas a partir de 768px; no mobile, linha do tempo com os três dias abertos. */
export function Meetings() {
  const [day, setDay] = useState<string>(TABS[0]!.id);
  return (
    <Band id="encontros" tone="navy" title={meetings.title} text={meetings.text}>
      <Appear className="flex flex-col gap-8">
        <SegmentedControl idBase="dia" items={TABS} value={day} onChange={setDay} label={a11y.dayTabs} className="hidden self-start md:inline-flex" />
        <div className="flex flex-col gap-12 border-l border-line-strong pl-6 md:border-0 md:pl-0">
          {meetings.days.map((d, i) => (
            <div
              key={d.id}
              role="tabpanel"
              id={`dia-panel-${d.id}`}
              aria-labelledby={`dia-tab-${d.id}`}
              data-nojs="show"
              className={cn('relative grid items-start gap-6 transition-opacity duration-[var(--dur-base)] ease-out md:starting:opacity-0 lg:grid-cols-12', d.id !== day && 'md:hidden')}
            >
              <span aria-hidden className="absolute top-1 -left-8 size-4 rounded-pill border-2 border-action bg-bg md:hidden" />
              <div className="flex flex-col gap-5 lg:col-span-3">
                <h3 className="text-title md:sr-only">{d.tab}</h3>
                <DayText label={meetings.labels.outcome} text={d.outcome} />
                <DayText label={meetings.labels.topics} text={d.topics} />
                <DayText label={meetings.labels.delivery} text={d.delivery} accent />
              </div>
              <div aria-hidden className="lg:col-span-9">{MOCKS[i]}</div>
            </div>
          ))}
        </div>
      </Appear>
    </Band>
  );
}

function DayText({ label, text, accent }: { label: string; text: string; accent?: boolean }) {
  return (
    <p className="flex flex-col gap-1 text-body">
      <span className={cn('font-mono text-label', accent ? 'text-success' : 'text-muted')}>{label}</span>
      <span>{text}</span>
    </p>
  );
}

function Frame({ icon: Icon, title, children, className }: { icon: LucideIcon; title: string; children: React.ReactNode; className?: string }) {
  return (
    <Card radius="xl" className="glass flex flex-col">
      <span className="flex items-center gap-3 border-b border-line px-5 py-4 font-mono text-label">
        <Icon className="size-4 text-action" />{title}
        <span className="ml-auto inline-flex size-6 items-center justify-center rounded-pill border border-success text-success"><Check className="size-3.5" /></span>
      </span>
      <span className={cn('block p-5', className)}>{children}</span>
    </Card>
  );
}

const day1 = processGraph('horizontal', 'atual');
const day1v = processGraph('vertical', 'atual');
const CHECKS = meetings.days[2]!.topics.replace('.', '').split(', ');

const MOCKS = [
  <Frame key="d1" icon={Workflow} title={processCopy.modes.atual} className="h-112 lg:h-96">
    <ProcessGraph {...day1} label={processCopy.modes.atual} className="hidden lg:block" />
    <ProcessGraph {...day1v} label={processCopy.modes.atual} className="lg:hidden" />
  </Frame>,
  <Frame key="d2" icon={FolderCog} title={processCopy.modes.proposto} className="grid gap-4 md:grid-cols-3 lg:min-h-96">
    {workspace.cards.slice(0, 3).map((c, i) => (
      <span key={c.title} className={cn('flex flex-col gap-4 rounded-panel border border-line bg-field p-4', i === 0 && 'edge-active')}>
        <span className="flex items-center gap-2 font-mono text-label"><Sparkles className="size-4 text-action" />{c.title}</span>
        <Bar w="1/2" tone="action" /><Bar /><Bar w="3/4" /><Bar w="2/3" />
        <span className="mt-auto flex h-8 items-center rounded-field bg-surface px-3"><Bar w="1/3" tone="success" /></span>
      </span>
    ))}
  </Frame>,
  <Frame key="d3" icon={ClipboardCheck} title={workspace.mock.panel[2]} className="flex flex-col gap-3 lg:min-h-96">
    {CHECKS.map((c, i) => {
      const last = i === CHECKS.length - 1;
      return (
        <span key={c} className={cn('flex min-h-16 items-center gap-4 rounded-panel border border-line bg-field px-4', last && 'edge-active')}>
          <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-field border border-success text-success">{last ? <UserRound className="size-4" /> : <Check className="size-4" />}</span>
          <span className="shrink-0 font-mono text-label">{c}</span>
          <span className="ml-auto hidden w-1/2 flex-col gap-2 sm:flex"><Bar /><Bar w={last ? '1/2' : '3/4'} /></span>
        </span>
      );
    })}
  </Frame>,
];
