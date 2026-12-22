import type { ReactNode } from 'react';
import { CircleAlert, Inbox } from 'lucide-react';
import { cn } from '../lib/cn';
import { Button } from '../primitives/Button';

export interface EmptyStateProps {
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  /** Uma ação (ex.: "Carregar pauta"). */
  action?: ReactNode;
  /** Centra no Main Canvas (vertical e horizontal), sem caixa (App Shell §4). */
  fill?: boolean;
  className?: string;
}

/**
 * Vazio (SOT §10 + App Shell §4): ícone/ilustração neutra + título curto (18 px) + descrição de uma
 * linha (14 px) + ação primária opcional. Nunca um gráfico ou tabela vazios.
 */
export function EmptyState({ title, description, icon, action, fill = false, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-3 text-center',
        fill ? 'min-h-[60dvh] justify-center p-[var(--space-6)]' : 'rounded-panel bg-bg-subtle p-8',
        className,
      )}
      data-state="empty"
    >
      <span aria-hidden className="flex size-12 items-center justify-center rounded-pill bg-field text-muted">
        {icon ?? <Inbox className="size-5" />}
      </span>
      <h3 className="text-body-lg font-[var(--weight-title)] text-text">{title}</h3>
      {description && <p className="max-w-md text-cta text-muted">{description}</p>}
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}

export interface ErrorStateProps {
  title: string;
  description?: ReactNode;
  /** Mostra "Tentar novamente" (botão secundário). */
  onRetry?: () => void;
  retryLabel?: string;
  /** Detalhe técnico (código, caminho do campo). */
  detail?: ReactNode;
  className?: string;
}

/**
 * Erro (SOT §4.3 `erro`): preenchimento ink + ícone "!" + texto. `role=alert` anuncia ao aparecer.
 * Usa --color-danger só via tema quando aprovado (DS-1); aqui a forma já diferencia o estado.
 */
export function ErrorState({ title, description, onRetry, retryLabel = 'Tentar novamente', detail, className }: ErrorStateProps) {
  return (
    <div role="alert" className={cn('flex flex-col items-center gap-3 rounded-panel p-8 text-center ring-1 ring-line', className)} data-state="error">
      <span aria-hidden className="flex size-12 items-center justify-center rounded-pill bg-ink text-bg">
        <CircleAlert className="size-5" />
      </span>
      <h3 className="text-title text-text">{title}</h3>
      {description && <p className="max-w-md text-cta text-muted">{description}</p>}
      {detail && <code className="max-w-full truncate rounded-field bg-field px-3 py-1 text-label text-text">{detail}</code>}
      {onRetry && <Button variant="secondary" size="sm" onClick={onRetry}>{retryLabel}</Button>}
    </div>
  );
}
