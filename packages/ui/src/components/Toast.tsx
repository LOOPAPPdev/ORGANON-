import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Check, CircleAlert, Info, TriangleAlert, X } from 'lucide-react';
import { cn } from '../lib/cn';

export type ToastTone = 'info' | 'success' | 'warning' | 'danger';

export interface ToastOptions {
  tone?: ToastTone;
  /** Segundos até sumir (padrão do CLEMA: 3,2 s). `0` = só fecha manualmente. */
  duration?: number;
  action?: { label: string; onClick: () => void };
}

export interface ToastItem extends Required<Pick<ToastOptions, 'tone' | 'duration'>> {
  id: number;
  message: string;
  action?: ToastOptions['action'];
}

export interface ToastApi {
  show: (message: string, options?: ToastOptions) => number;
  dismiss: (id: number) => void;
  /** Últimos avisos desta página (mais novo primeiro), para a central de avisos. */
  history: readonly ToastRecord[];
}

export interface ToastRecord { id: number; message: string; tone: ToastTone; at: Date }

const MAX_HISTORY = 20;

/** Comportamento do CLEMA (README do handoff): auto-dismiss em 3,2 s. Segundos, como `dur` dos tokens. */
const AUTO_DISMISS_S = 3.2;
/** Com ação (ex.: "Desfazer") o aviso fica mais tempo: 5–8 s. */
const UNDO_S = 7;

/** Estado nunca só por cor: cada tom tem ícone + rótulo para leitores de tela. */
const TONE: Record<ToastTone, { icon: ReactNode; sr: string; cls: string }> = {
  info: { icon: <Info className="size-4" />, sr: 'Aviso', cls: 'bg-text text-bg' },
  success: { icon: <Check className="size-4" />, sr: 'Sucesso', cls: 'bg-text text-bg' },
  warning: { icon: <TriangleAlert className="size-4" />, sr: 'Atenção', cls: 'bg-warning text-on-danger' },
  danger: { icon: <CircleAlert className="size-4" />, sr: 'Falha', cls: 'bg-danger text-on-danger' },
};

const Ctx = createContext<ToastApi | null>(null);

/** API de toast. Fora de um `ToastProvider` lança erro (evita confirmações silenciosas). */
export function useToast(): ToastApi {
  const v = useContext(Ctx);
  if (!v) throw new Error('useToast() precisa de <ToastProvider>.');
  return v;
}

/** Um toast (visual). Normalmente renderizado pelo `ToastProvider`. */
export function Toast({ item, onDismiss, dismissLabel = 'Fechar aviso' }: { item: ToastItem; onDismiss: () => void; dismissLabel?: string }) {
  const t = TONE[item.tone];
  return (
    <div className={cn('pointer-events-auto flex min-h-[var(--hit-min)] w-full items-center gap-3 rounded-field py-2 pl-4 pr-1 text-cta shadow-overlay', t.cls)} data-tone={item.tone}>
      <span aria-hidden className="shrink-0">{t.icon}</span>
      <p className="min-w-0 flex-1"><span className="sr-only">{`${t.sr}: `}</span>{item.message}</p>
      {item.action && (
        <button type="button" onClick={() => { item.action?.onClick(); onDismiss(); }} className="min-h-[var(--hit-min)] shrink-0 rounded-pill px-3 font-[var(--weight-title)] underline underline-offset-2">
          {item.action.label}
        </button>
      )}
      <button type="button" onClick={onDismiss} aria-label={dismissLabel} className="inline-flex size-11 shrink-0 items-center justify-center rounded-pill">
        <X aria-hidden className="size-4" />
      </button>
    </div>
  );
}

/**
 * Provider + região `aria-live`. Falhas (`danger`) vão numa região `assertive`; o resto em `polite`.
 * Posição do CLEMA: base da tela, acima da bottom bar, margens laterais de --gutter.
 */
export function ToastProvider({ children, max = 3, className }: { children: ReactNode; max?: number; className?: string }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const [history, setHistory] = useState<ToastRecord[]>([]);
  const seq = useRef(0);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    const t = timers.current.get(id);
    if (t) clearTimeout(t);
    timers.current.delete(id);
    setItems((xs) => xs.filter((x) => x.id !== id));
  }, []);

  const show = useCallback((message: string, o: ToastOptions = {}) => {
    seq.current += 1;
    const id = seq.current;
    const item: ToastItem = { id, message, tone: o.tone ?? 'info', duration: o.duration ?? (o.action ? UNDO_S : AUTO_DISMISS_S), action: o.action };
    setItems((xs) => [...xs, item].slice(-max));
    setHistory((xs) => [{ id, message, tone: item.tone, at: new Date() }, ...xs].slice(0, MAX_HISTORY));
    if (item.duration > 0) timers.current.set(id, setTimeout(() => dismiss(id), item.duration * 1000));
    return id;
  }, [dismiss, max]);

  useEffect(() => {
    const map = timers.current;
    return () => { map.forEach(clearTimeout); map.clear(); };
  }, []);

  const api = useMemo(() => ({ show, dismiss, history }), [show, dismiss, history]);
  const region = (assertive: boolean) => (
    <div
      role={assertive ? 'alert' : 'status'}
      aria-live={assertive ? 'assertive' : 'polite'}
      className="flex flex-col gap-2"
    >
      {items.filter((i) => (i.tone === 'danger') === assertive).map((i) => <Toast key={i.id} item={i} onDismiss={() => dismiss(i.id)} />)}
    </div>
  );

  return (
    <Ctx.Provider value={api}>
      {children}
      <div className={cn('pointer-events-none fixed inset-x-0 bottom-20 z-[var(--z-toast)] mx-auto flex w-full max-w-md flex-col gap-2 px-[var(--gutter)]', className)}>
        {region(true)}
        {region(false)}
      </div>
    </Ctx.Provider>
  );
}
