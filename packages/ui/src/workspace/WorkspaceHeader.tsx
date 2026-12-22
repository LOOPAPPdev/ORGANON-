import type { ReactNode } from 'react';

export interface WorkspaceProgress { done: number; total: number; pct: number }

export interface WorkspaceHeaderProps {
  /** Marca (logo/monograma) — o app fornece. */
  brand?: ReactNode;
  brandName?: string;
  brandHref?: string;
  brandLabel?: string;
  /** Linha fina acima do título, ex.: "PL 123/2025 · Câmara Municipal de Santos". */
  meta?: string;
  title?: string;
  /** Normalmente um `PipelineStepper`. */
  stepper?: ReactNode;
  progress: WorkspaceProgress;
  progressLabel?: string;
  unitLabel?: string;
}

/** TopBar do Workspace: marca · pauta · stepper · progresso (role=progressbar). */
export function WorkspaceHeader({
  brand, brandName, brandHref = '/', brandLabel, meta, title, stepper, progress: p,
  progressLabel = 'Progresso do workflow', unitLabel = 'tarefas',
}: WorkspaceHeaderProps) {
  const pct = Math.max(0, Math.min(100, Math.round(p.pct)));
  return (
    <header className="flex min-h-16 flex-wrap items-center gap-x-6 gap-y-2 border-b border-line bg-bg px-[var(--gutter)] py-2 lg:flex-nowrap">
      {(brand || brandName) && (
        <a href={brandHref} className="flex min-h-[var(--hit-min)] min-w-[var(--hit-min)] shrink-0 items-center justify-center gap-2 rounded-field font-[var(--weight-title)] text-text" aria-label={brandLabel}>
          {brand}
          {brandName && <span className="hidden text-cta sm:inline">{brandName}</span>}
        </a>
      )}
      {(meta || title) && (
        <div className="hidden min-w-0 flex-1 flex-col md:flex">
          {meta && <span className="truncate text-label text-muted">{meta}</span>}
          {title && <span className="truncate text-cta font-[var(--weight-title)] text-text" title={title}>{title}</span>}
        </div>
      )}
      {stepper && <div className="order-last w-full overflow-x-auto lg:order-none lg:w-auto">{stepper}</div>}
      <div className="ml-auto flex shrink-0 items-center gap-3 lg:ml-0">
        <div className="flex flex-col items-end gap-1">
          <span className="tabular text-label text-muted">{`${p.done}/${p.total} ${unitLabel}`}</span>
          <div
            role="progressbar"
            aria-label={progressLabel}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            className="h-1.5 w-28 overflow-hidden rounded-pill bg-field"
          >
            <span className="block h-full rounded-pill bg-action transition-[width] duration-[var(--dur-slow)] ease-standard" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <span className="tabular text-title font-[var(--weight-title)] text-text">{`${pct}%`}</span>
      </div>
    </header>
  );
}
