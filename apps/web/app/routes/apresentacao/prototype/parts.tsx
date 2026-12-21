// Peças de composição das telas CLEMA. Só utilitárias do @theme / var(--…) do contrato de tokens.
import type { ReactNode } from 'react';
import { cn, EvidenceTag, StatusPill, type StatusState } from '@organon/ui';
import type { DocStatus } from '../data';
import { Icon } from './icons';

/** Alvo de toque mínimo (ADR-0001: 48, mín. 44). */
export const TOUCH = 'min-h-[var(--hit-min)]';
export const TOUCH_ROW = 'min-h-[var(--control-h-md)]';

/** Marca obrigatória de dado simulado (README do handoff). */
export function Sim({ className }: { className?: string }) {
  return <EvidenceTag kind="simulado" label="SIMULADO" className={className} />;
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="font-mono text-label uppercase tracking-[0.08em] text-muted">{children}</p>;
}

export function Panel({ children, className, label }: { children: ReactNode; className?: string; label?: string }) {
  return (
    <section aria-label={label} className={cn('flex flex-col gap-3 rounded-panel border border-line bg-surface p-4', className)}>
      {children}
    </section>
  );
}

export function Alert({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div role="note" className="flex items-start gap-3 rounded-field border border-warning bg-bg p-3 text-cta text-text">
      <Icon name="alert" className="mt-0.5 size-4 shrink-0 text-warning" />
      <span className="flex-1">{children}</span>
      {action}
    </div>
  );
}

export function NavRow({ title, detail, onClick, trailing }: { title: string; detail?: string; onClick: () => void; trailing?: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(TOUCH_ROW, 'flex w-full items-center gap-3 border-b border-line py-2 text-left last:border-b-0 hover:bg-field')}
    >
      <span className="flex flex-1 flex-col">
        <span className="truncate text-body font-[var(--weight-title)] text-text">{title}</span>
        {detail && <span className="truncate text-label text-muted">{detail}</span>}
      </span>
      {trailing}
      <Icon name="chevronRight" className="size-4 shrink-0 text-muted" />
    </button>
  );
}

const DOC_STATE: Record<DocStatus, StatusState> = {
  faltando: 'pendente',
  anexado: 'pronta',
  validado: 'concluida',
  reprovado: 'erro',
};
export function DocPill({ status }: { status: DocStatus }) {
  return <StatusPill state={DOC_STATE[status]} label={status} />;
}

/** Barra de progresso nativa (sem style=), cores por token. */
export function Progress({ value, label }: { value: number; label: string }) {
  return (
    <progress
      max={100}
      value={value}
      aria-label={label}
      className="h-2 w-full appearance-none overflow-hidden rounded-pill bg-field [&::-moz-progress-bar]:bg-action [&::-webkit-progress-bar]:bg-field [&::-webkit-progress-value]:bg-action"
    />
  );
}

/** Moldura do aparelho 390×844 (tokens --mobile-frame-w/h do @organon/design-system). */
export function PhoneFrame({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div
      data-device="390x844"
      aria-label={label}
      role="region"
      className="relative flex h-[var(--mobile-frame-h)] max-h-[calc(100dvh-var(--space-9))] w-[var(--mobile-frame-w)] max-w-full flex-col overflow-hidden rounded-xl border border-line bg-bg shadow-float"
    >
      {children}
    </div>
  );
}
