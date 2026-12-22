import { useEffect, useState } from 'react';
import type { ShellIndex } from '../routes/shell-index';

const EMPTY: ShellIndex = { projects: [], activities: [] };

/** Busca o índice quando o painel abre. Convidado ou sessão expirada: o servidor redireciona e a lista fica vazia. */
export function useShellIndex(open: boolean) {
  const [index, setIndex] = useState<ShellIndex>(EMPTY);
  const [state, setState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  useEffect(() => {
    if (!open) return;
    const ctrl = new AbortController();
    setState('loading');
    fetch('/shell-index', { redirect: 'manual', signal: ctrl.signal })
      .then(async (r) => { setIndex(r.ok ? ((await r.json()) as ShellIndex) : EMPTY); setState('ready'); })
      .catch(() => { if (!ctrl.signal.aborted) setState('error'); });
    return () => ctrl.abort();
  }, [open]);
  return { index, state };
}
