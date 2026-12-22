import { useId, useState, type ReactNode } from 'react';
import { Check, CircleAlert, CircleHelp, CloudOff, Info, Lock, TriangleAlert, X } from 'lucide-react';
import { cn } from '../lib/cn';
import { useOnline } from '../lib/state';
import { Button, Spinner } from '../primitives/Button';
import { Dialog } from '../primitives/Dialog';

const BANNER = {
  info: { icon: Info, sr: 'Aviso', cls: 'bg-action-soft' },
  success: { icon: Check, sr: 'Sucesso', cls: 'bg-bg-subtle' },
  warning: { icon: TriangleAlert, sr: 'Atenção', cls: 'bg-bg-subtle' },
  danger: { icon: CircleAlert, sr: 'Falha', cls: 'bg-bg-subtle' },
} as const;

/** Alerta persistente no contexto (inline) ou no topo (`global`). Ícone + texto; nunca só cor. */
export function Banner({ tone = 'info', children, action, onDismiss, global = false, className }: {
  tone?: keyof typeof BANNER; children: ReactNode; action?: ReactNode; onDismiss?: () => void; global?: boolean; className?: string;
}) {
  const t = BANNER[tone];
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} data-tone={tone} className={cn('flex min-h-[var(--hit-min)] items-center gap-[var(--space-3)] px-[var(--space-4)] py-[var(--space-2)] text-body text-text', t.cls, global ? 'border-b border-line' : 'rounded-panel border border-line', className)}>
      <t.icon aria-hidden className="size-5 shrink-0" />
      <p className="min-w-0 flex-1"><span className="sr-only">{`${t.sr}: `}</span>{children}</p>
      {action}
      {onDismiss && (
        <button type="button" onClick={onDismiss} aria-label="Fechar aviso" className="inline-flex size-[var(--hit-min)] shrink-0 items-center justify-center rounded-pill hover:bg-field"><X aria-hidden className="size-4" /></button>
      )}
    </div>
  );
}

/** Some quando há rede. A região `status` já está no DOM para o leitor de tela anunciar a queda. */
export function OfflineBanner({ children = 'Sem conexão. Você pode ler esta página; para salvar, aguarde a rede voltar.' }: { children?: ReactNode }) {
  const online = useOnline();
  return (
    <div role="status" data-shell-chrome>
      {!online && (
        <p className="flex min-h-[var(--hit-min)] items-center justify-center gap-[var(--space-2)] border-b border-line bg-bg-subtle px-[var(--gutter)] text-cta text-text">
          <CloudOff aria-hidden className="size-4 shrink-0" />{children}
        </p>
      )}
    </div>
  );
}

/** "Salvando…", "Salvo às 14:22" ou falha com nova tentativa. */
export function SaveStatus({ state, at, onRetry }: { state: 'idle' | 'dirty' | 'saving' | 'saved' | 'error'; at?: Date; onRetry?: () => void }) {
  const time = at && new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(at);
  return (
    <p role="status" data-state={state} className="inline-flex items-center gap-[var(--space-2)] text-label text-muted">
      {state === 'dirty' && 'Alterações não salvas'}
      {state === 'saving' && <><Spinner className="size-3" />Salvando…</>}
      {state === 'saved' && <><Check aria-hidden className="size-4" />{time ? `Salvo às ${time}` : 'Salvo'}</>}
      {state === 'error' && <><CircleAlert aria-hidden className="size-4" />Não foi possível salvar{onRetry && <button type="button" onClick={onRetry} className="min-h-[var(--hit-min)] text-action underline">Tentar novamente</button>}</>}
    </p>
  );
}

/** Ação irreversível: verbo específico no botão ("Excluir projeto"), foco inicial fora dele e, se pedido, nome digitado. */
export function ConfirmDialog({ open, onClose, onConfirm, title, description, confirmLabel, cancelLabel = 'Cancelar', typeToConfirm, busy }: {
  open: boolean; onClose: () => void; onConfirm: () => void; title: string; description: ReactNode; confirmLabel: string; cancelLabel?: string; typeToConfirm?: string; busy?: boolean;
}) {
  const [typed, setTyped] = useState('');
  const id = useId();
  const close = () => { setTyped(''); onClose(); };
  return (
    <Dialog open={open} onClose={close} title={title} closeLabel="Fechar">
      <div className="flex flex-col gap-[var(--space-5)]">
        <div className="text-body text-muted">{description}</div>
        {typeToConfirm && (
          <div className="flex flex-col gap-[var(--space-2)]">
            <label htmlFor={id} className="text-cta text-text">Digite <strong>{typeToConfirm}</strong> para confirmar</label>
            <input id={id} value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" className="h-[var(--control-h-md)] rounded-field bg-field px-[var(--space-3)] text-body text-text" />
          </div>
        )}
        <div className="flex flex-wrap justify-end gap-[var(--space-3)]">
          <Button variant="secondary" onClick={close}>{cancelLabel}</Button>
          <Button onClick={onConfirm} loading={busy} disabled={Boolean(typeToConfirm) && typed !== typeToConfirm} className="bg-danger text-on-danger hover:bg-danger">{confirmLabel}</Button>
        </div>
      </div>
    </Dialog>
  );
}

/** Recurso sem permissão: visível, desativado e com o motivo em texto (não some, não depende de hover). */
export function LockedAction({ label, reason, request }: { label: string; reason: string; request?: ReactNode }) {
  const id = useId();
  return (
    <div className="flex flex-col items-start gap-[var(--space-1)]">
      <button type="button" aria-disabled="true" aria-describedby={id} onClick={(e) => e.preventDefault()} className="inline-flex h-[var(--control-h-md)] cursor-not-allowed items-center gap-[var(--space-2)] rounded-pill bg-field px-[var(--space-4)] text-cta font-[var(--weight-title)] text-muted">
        <Lock aria-hidden className="size-4" />{label}
      </button>
      <p id={id} className="text-label text-muted">{reason} {request}</p>
    </div>
  );
}

/** Ajuda curta para termo ou fórmula: abre por toque, clique ou teclado (disclosure). */
export function HelpTip({ term, children }: { term: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <span className="relative inline-flex">
      <button type="button" aria-label={`O que é ${term}?`} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} onBlur={() => setOpen(false)} onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }} className="inline-flex size-[var(--hit-min)] items-center justify-center rounded-pill text-muted hover:text-text">
        <CircleHelp aria-hidden className="size-4" />
      </button>
      <span id={id} role="note" hidden={!open} className="absolute left-1/2 top-full z-[var(--z-tooltip)] w-64 max-w-[80vw] -translate-x-1/2 rounded-field border border-line bg-surface p-[var(--space-3)] text-label text-text shadow-float">{children}</span>
    </span>
  );
}
