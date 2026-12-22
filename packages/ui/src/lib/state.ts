import { useCallback, useEffect, useState } from 'react';

/** Estado lembrado entre sessões (localStorage). `null` = só em memória. Lê depois da montagem, para o HTML do servidor não divergir. */
export function useStoredState<T>(key: string | null, initial: T): [T, (v: T) => void] {
  const [value, setValue] = useState<T>(initial);
  useEffect(() => {
    if (key === null) return;
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) setValue(JSON.parse(raw) as T);
    } catch { /* sem armazenamento: vale o padrão */ }
  }, [key]);
  const set = useCallback((v: T) => {
    setValue(v);
    if (key === null) return;
    try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* modo privado */ }
  }, [key]);
  return [value, set];
}

/** `false` quando o navegador perde a rede. */
export function useOnline(): boolean {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const on = () => setOnline(navigator.onLine);
    on();
    window.addEventListener('online', on);
    window.addEventListener('offline', on);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', on); };
  }, []);
  return online;
}

/** Pede confirmação do navegador ao fechar ou recarregar com alterações não salvas. */
export function useUnsavedGuard(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const on = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener('beforeunload', on);
    return () => window.removeEventListener('beforeunload', on);
  }, [dirty]);
}
