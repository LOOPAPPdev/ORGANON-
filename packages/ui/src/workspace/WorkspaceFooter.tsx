import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '../primitives/Button';

export interface WorkspacePrimary {
  label: string;
  disabled?: boolean;
  loading?: boolean;
  onClick: () => void;
}

export interface WorkspaceFooterProps {
  /** Ex.: "Pauta carregada · PL 123/2025". */
  status: string;
  /** Contadores DERIVADOS do YAML, ex.: "6 fases • 48 tarefas • 12 entregáveis". */
  counters?: string;
  /** Ação primária única da tela. */
  primary: WorkspacePrimary;
  onReset?: () => void;
  canReset?: boolean;
  onBack?: () => void;
  canBack?: boolean;
  /** Execução automática: `auto` = rodando. */
  auto?: boolean;
  canAuto?: boolean;
  onRunPhase?: () => void;
  onStopAuto?: () => void;
}

/** Rodapé fixo: pauta · contadores derivados · Reiniciar · Voltar · Auto · ação primária (única). */
export function WorkspaceFooter({
  status, counters, primary, onReset, canReset = true, onBack, canBack = true, auto, canAuto = true, onRunPhase, onStopAuto,
}: WorkspaceFooterProps) {
  return (
    <footer className="sticky bottom-0 z-[var(--z-nav)] flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line bg-bg px-[var(--gutter)] py-3">
      <div className="hidden min-w-0 flex-1 flex-col md:flex">
        <span className="truncate text-cta font-[var(--weight-title)] text-text">{status}</span>
        {counters && <span className="tabular truncate text-label text-muted" data-testid="counters">{counters}</span>}
      </div>
      <div className="flex w-full items-center gap-2 md:w-auto">
        {onReset && (
          <Button variant="ghost" size="sm" iconLeft={<RotateCcw aria-hidden className="size-4" />} onClick={onReset} disabled={!canReset} aria-label="Reiniciar demo">
            <span className="hidden lg:inline">Reiniciar</span>
          </Button>
        )}
        {onBack && (
          <Button variant="ghost" size="sm" iconLeft={<ArrowLeft aria-hidden className="size-4" />} onClick={onBack} disabled={!canBack} aria-label="Voltar a visão">
            <span className="hidden sm:inline">Voltar</span>
          </Button>
        )}
        {auto && onStopAuto ? (
          <Button variant="secondary" size="sm" iconLeft={<Pause aria-hidden className="size-4" />} onClick={onStopAuto} aria-label="Pausar execução">
            <span className="hidden sm:inline">Pausar</span>
          </Button>
        ) : onRunPhase ? (
          <Button variant="secondary" size="sm" iconLeft={<Play aria-hidden className="size-4" />} onClick={onRunPhase} disabled={!canAuto} aria-label="Executar fase automaticamente">
            <span className="hidden sm:inline">Executar fase</span>
          </Button>
        ) : null}
        <Button
          className="ml-auto flex-1 aria-disabled:opacity-60 sm:flex-none md:ml-0"
          data-testid="primary-action"
          aria-disabled={primary.disabled || undefined}
          loading={primary.loading}
          iconRight={primary.disabled ? undefined : <ArrowRight aria-hidden className="hidden size-4 sm:block" />}
          onClick={() => !primary.disabled && primary.onClick()}
          aria-keyshortcuts="ArrowRight Space"
        >
          {primary.label}
        </Button>
      </div>
    </footer>
  );
}
