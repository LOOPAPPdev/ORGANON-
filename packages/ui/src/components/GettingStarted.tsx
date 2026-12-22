import { Check, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

export interface StartStep { id: string; title: string; desc: string; action: ReactNode }

/** Primeiros passos no contexto: lista curta com progresso; a pessoa pode pular. O estado fica com quem usa. */
export function GettingStarted({ title = 'Primeiros passos', steps, done, onSkip, className }: {
  title?: string; steps: readonly StartStep[]; done: ReadonlySet<string>; onSkip: () => void; className?: string;
}) {
  const count = steps.filter((s) => done.has(s.id)).length;
  return (
    <section aria-label={title} data-print="hide" className={cn('rounded-panel border border-line bg-surface p-[var(--density-card-pad)]', className)}>
      <div className="flex items-center gap-[var(--space-3)]">
        <h2 className="text-title font-[var(--weight-heading)] text-text">{title}</h2>
        <p className="text-label text-muted tabular">{`${count} de ${steps.length}`}</p>
        <button type="button" onClick={onSkip} className="ml-auto inline-flex min-h-[var(--hit-min)] items-center gap-[var(--space-1)] rounded-pill px-[var(--space-3)] text-label text-muted hover:bg-field hover:text-text">
          <X aria-hidden className="size-4" />Pular
        </button>
      </div>
      <ol className="mt-[var(--space-3)] grid gap-[var(--grid-gutter)] md:grid-cols-3">
        {steps.map((s, i) => {
          const ok = done.has(s.id);
          return (
            <li key={s.id} className="flex gap-[var(--space-3)]">
              <span aria-hidden className={cn('flex size-6 shrink-0 items-center justify-center rounded-pill text-caption', ok ? 'bg-action text-on-action' : 'bg-field text-text')}>
                {ok ? <Check className="size-4" /> : i + 1}
              </span>
              <div className="flex min-w-0 flex-col items-start">
                <p className="text-body font-[var(--weight-title)] text-text">{s.title}{ok && <span className="sr-only"> (feito)</span>}</p>
                <p className="text-label text-muted">{s.desc}</p>
                {s.action}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
