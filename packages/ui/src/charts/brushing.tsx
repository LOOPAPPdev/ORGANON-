import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from 'react';

/**
 * Linked brushing (SOT §2.8): um trecho ativo compartilhado entre documento e canvas.
 * No SOT era um store zustand; aqui é um store mínimo sem dependência, por contexto.
 * Sem `BrushProvider`, usa um store padrão do módulo (comportamento do SOT).
 */
export type BrushSource = 'doc' | 'canvas';
export interface BrushState { span: string | null; source: BrushSource | null; enabled: boolean }
export interface BrushStore {
  get: () => BrushState;
  set: (span: string | null, source: BrushSource) => void;
  clear: () => void;
  setEnabled: (enabled: boolean) => void;
  subscribe: (cb: () => void) => () => void;
}

export function createBrushStore(initial: Partial<BrushState> = {}): BrushStore {
  let state: BrushState = { span: null, source: null, enabled: true, ...initial };
  const subs = new Set<() => void>();
  const emit = (next: BrushState) => { state = next; subs.forEach((f) => f()); };
  return {
    get: () => state,
    set: (span, source) => { if (state.enabled || !span) emit({ ...state, span, source: span ? source : null }); },
    clear: () => emit({ ...state, span: null, source: null }),
    setEnabled: (enabled) => emit({ ...state, enabled, span: enabled ? state.span : null, source: enabled ? state.source : null }),
    subscribe: (cb) => { subs.add(cb); return () => { subs.delete(cb); }; },
  };
}

const defaultStore = createBrushStore();
const Ctx = createContext<BrushStore>(defaultStore);

export function BrushProvider({ store, children }: { store?: BrushStore; children: ReactNode }) {
  const s = useMemo(() => store ?? createBrushStore(), [store]);
  return <Ctx.Provider value={s}>{children}</Ctx.Provider>;
}

export const useBrushStore = () => useContext(Ctx);

/** Seleciona uma fatia do estado de brushing. */
export function useBrush<T>(select: (s: BrushState) => T): T {
  const store = useContext(Ctx);
  return useSyncExternalStore(store.subscribe, () => select(store.get()), () => select(store.get()));
}

/** Props de ponteiro/foco para qualquer elemento ligado a um trecho. */
export function useBrushHandlers(span: string | undefined, source: BrushSource) {
  const store = useContext(Ctx);
  const active = useBrush((s) => !!span && s.span === span);
  if (!span) return { active: false, handlers: {} };
  return {
    active,
    handlers: {
      onPointerEnter: () => store.set(span, source),
      onPointerLeave: () => store.set(null, source),
      onFocus: () => store.set(span, source),
      onBlur: () => store.set(null, source),
    },
  };
}
