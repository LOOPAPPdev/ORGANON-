import { Check, Lock } from 'lucide-react';
import { cn } from '../lib/cn';
import type { PhaseStatus } from './types';

export interface PipelinePhase {
  id: string;
  /** Rótulo curto, ex.: "Fase 01". */
  label: string;
  name: string;
  order: number;
  status: PhaseStatus;
  /** Motivo do bloqueio (vira "Aguardando: …" em aria-describedby). */
  waiting?: readonly string[];
}

export interface PipelineStepperProps {
  phases: readonly PipelinePhase[];
  /** Fase vista (aria-current="step"). */
  current: string | null;
  onSelect: (id: string) => void;
  label?: string;
  className?: string;
}

/**
 * Stepper das fases. Fase vista = aria-current="step". Bloqueada = aria-disabled + motivo.
 * Estado por forma + ícone: concluída (cheia + ✓), executando (anel 2), liberada (anel 1), bloqueada (tracejado + cadeado).
 */
export function PipelineStepper({ phases, current, onSelect, label = 'Fases do workflow', className }: PipelineStepperProps) {
  return (
    <nav aria-label={label} className={cn('min-w-0', className)}>
      <ol className="flex items-center gap-1">
        {phases.map((f, i) => {
          const st = f.status;
          const isCurrent = current === f.id;
          const locked = st === 'bloqueada';
          const reason = `motivo-${f.id}`;
          return (
            <li key={f.id} className="flex min-w-0 items-center gap-1">
              {i > 0 && <span aria-hidden className={cn('hidden h-px w-3 shrink-0 xl:block', locked ? 'bg-line' : 'bg-action')} />}
              <button
                type="button"
                aria-current={isCurrent ? 'step' : undefined}
                aria-disabled={locked || undefined}
                aria-describedby={locked ? reason : undefined}
                onClick={() => !locked && onSelect(f.id)}
                title={`${f.label} · ${f.name}`}
                className={cn(
                  'relative flex h-[var(--hit-min)] min-w-[var(--hit-min)] items-center gap-1.5 rounded-pill px-1 text-label font-[var(--weight-title)] transition-colors duration-[var(--dur-fast)]',
                  isCurrent ? 'xl:pr-3' : '2xl:pr-3',
                  isCurrent ? 'bg-action-soft text-action' : 'text-muted hover:bg-field hover:text-text',
                  locked && 'cursor-not-allowed hover:bg-transparent hover:text-muted',
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'tabular flex size-7 shrink-0 items-center justify-center rounded-pill',
                    st === 'concluida' && 'bg-action text-on-action',
                    st === 'executando' && 'border-2 border-action text-action',
                    st === 'liberada' && 'border border-action text-action',
                    locked && 'border border-dashed border-gray text-muted',
                  )}
                >
                  {st === 'concluida' ? <Check className="size-3.5" /> : locked ? <Lock className="size-3" /> : String(f.order).padStart(2, '0')}
                </span>
                <span className={cn('hidden max-w-36 truncate', isCurrent ? 'xl:inline' : '2xl:inline')}>{f.name}</span>
                <span className="sr-only">{`${f.label}: ${f.name}, ${st}`}</span>
              </button>
              {locked && <span id={reason} className="sr-only">{`Aguardando: ${(f.waiting ?? []).join(', ') || 'fase anterior'}`}</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
