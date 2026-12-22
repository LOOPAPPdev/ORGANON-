import { AnimatePresence, motion } from 'motion/react';
import { forwardRef, useState, type ReactNode } from 'react';
import { Table2 } from 'lucide-react';
import { dur } from '@organon/design-system/tokens';
import { cn } from '../lib/cn';
import { Button } from '../primitives/Button';
import { EvidenceTag, type EvidenceKind } from '../primitives/EvidenceTag';
import { Skeleton } from '../primitives/Skeleton';
import { StatusPill } from '../primitives/StatusPill';
import { RegionViz, VizTable } from '../charts/RegionViz';
import type { VizSpec } from '../charts/types';
import type { ActivityStatus, RegionId } from './types';

export interface RegionProps {
  id: RegionId;
  title: string;
  question: string;
  state: ActivityStatus;
  /** Técnica da atividade (rodapé antes de concluir; rótulo da viz). */
  technique: string;
  /** Nº de etapas da atividade. */
  steps: number;
  /** Etapas concluídas e se há uma em execução agora. */
  done: number;
  running: boolean;
  /** Nomes do que falta (atividades/entregáveis) → "Aguardando: …". */
  waiting?: readonly string[];
  evidence?: EvidenceKind;
  /** Nome do agente (rodapé após concluir). */
  agent: string;
  preview?: boolean;
  selected: boolean;
  /** Região produtora do entregável selecionado. */
  linked?: boolean;
  /** Dados da viz (o consumidor resolve por atividade). */
  viz?: VizSpec | null;
  /** Substitui a viz padrão (recebe a fração 0–1). */
  renderViz?: (fraction: number) => ReactNode;
  tabIndex?: number;
  onSelect: () => void;
  onRetry?: () => void;
  onFocusIndex?: () => void;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export const DEFAULT_LABELS = {
  pendente: 'Pendente',
  pronta: 'Pronta',
  executando: 'Processando…',
  concluida: 'Concluída',
  bloqueada: 'Bloqueada',
  erro: 'Erro',
  preview: 'Prévia',
  error: 'A atividade falhou. Só ela e as dependentes ficaram bloqueadas.',
  retry: 'Tentar novamente',
  ready: 'Pronta para executar',
  waiting: 'Aguardando',
  asTable: 'Ver como tabela',
  asChart: 'Ver gráfico',
};

/** Uma célula da RegionGrid. Estados: skeleton · running · done · selected · preview · error. */
export const Region = forwardRef<HTMLButtonElement, RegionProps>(function Region(p, ref) {
  const L = { ...DEFAULT_LABELS, ...p.labels };
  const [table, setTable] = useState(false);
  const n = Math.max(1, p.steps);
  const fraction = p.state === 'concluida' ? 1 : (p.done + (p.running ? 0.5 : 0)) / n;
  const showViz = fraction > 0 && p.state !== 'erro';
  const pill = p.state === 'executando' && !p.running
    ? { state: 'pronta' as const, label: `Etapa ${p.done}/${n}` }
    : { state: p.state, label: p.state === 'executando' ? `Etapa ${p.done + 1}/${n}` : L[p.state] };
  const headingId = `region-${p.id}-title`;
  const waiting = p.waiting ?? [];

  return (
    <section
      aria-labelledby={headingId}
      data-region={p.id}
      data-state={p.state}
      data-linked={p.linked || undefined}
      className={cn(
        '@container relative flex min-h-0 min-w-0 flex-col gap-3 overflow-hidden bg-surface p-4 transition-colors duration-[var(--dur-base)]',
        p.selected && 'bg-gradient-panel',
        p.linked && 'bg-action-soft',
      )}
    >
      {(p.selected || p.linked) && <span aria-hidden className="pointer-events-none absolute inset-0 ring-2 ring-action ring-inset" />}
      <div className="flex min-w-0 items-start gap-3">
        <h3 id={headingId} className="min-w-0 flex-1">
          <button
            ref={ref}
            type="button"
            tabIndex={p.tabIndex}
            aria-pressed={p.selected}
            aria-expanded={p.selected}
            onClick={p.onSelect}
            onFocus={p.onFocusIndex}
            className="group flex min-h-[var(--hit-min)] w-full min-w-0 items-start gap-3 rounded-field text-left"
          >
            <span
              aria-hidden
              className={cn(
                'flex size-7 shrink-0 items-center justify-center rounded-pill text-label font-[var(--weight-title)]',
                p.selected ? 'bg-action text-on-action' : 'bg-field text-text group-hover:bg-field-hover',
              )}
            >
              {p.id}
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-body font-[var(--weight-title)] text-text" title={p.title}>{p.title}</span>
              <span className="truncate text-label text-muted" title={p.question}>{p.question}</span>
            </span>
          </button>
        </h3>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <StatusPill state={pill.state} label={pill.label} />
          {p.preview && <span className="text-label text-muted">{L.preview}</span>}
        </div>
      </div>

      <div className="relative min-h-0 flex-1">
        <AnimatePresence mode="wait" initial={false}>
          {p.state === 'erro' ? (
            <motion.div key="erro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex size-full flex-col items-start justify-center gap-3">
              <p className="text-cta text-text">{L.error}</p>
              {p.onRetry && <Button variant="secondary" size="sm" onClick={p.onRetry}>{L.retry}</Button>}
            </motion.div>
          ) : showViz ? (
            <motion.div key="viz" className="size-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: dur.fast * 1.3 }}>
              {table && p.state === 'concluida' ? (
                <VizTable spec={p.viz} caption={`${p.title}: dados em tabela`} />
              ) : p.renderViz ? (
                p.renderViz(fraction)
              ) : (
                <RegionViz spec={p.viz} fraction={fraction} label={`${p.title}: ${p.technique}`} />
              )}
            </motion.div>
          ) : (
            <motion.div key="skel" className="flex size-full flex-col justify-center gap-2.5" exit={{ opacity: 0 }} transition={{ duration: dur.fast * 1.3 }}>
              <Skeleton className="w-3/4" />
              <Skeleton className="w-1/2" />
              <Skeleton shape="block" className="h-12 w-full" />
              <p className="mt-1 truncate text-label text-muted">
                {p.state === 'pronta' ? L.ready : waiting.length ? `${L.waiting}: ${waiting.join(', ')}` : L.waiting}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex min-h-6 min-w-0 items-center gap-2">
        <span className="min-w-0 flex-1 truncate text-label text-muted" title={p.technique}>{p.state === 'concluida' ? p.agent : p.technique}</span>
        {p.state === 'concluida' && p.evidence && <EvidenceTag kind={p.evidence} />}
        {p.state === 'concluida' && p.viz && (
          <button
            type="button"
            onClick={() => setTable((t) => !t)}
            aria-pressed={table}
            aria-label={table ? L.asChart : L.asTable}
            className="inline-flex h-6 shrink-0 items-center gap-1 rounded-pill px-2 text-label text-muted hover:bg-field hover:text-text"
          >
            <Table2 aria-hidden className="size-3.5" />
            <span aria-hidden className="hidden @2xs:inline">{table ? L.asChart : L.asTable}</span>
          </button>
        )}
      </div>
    </section>
  );
});
