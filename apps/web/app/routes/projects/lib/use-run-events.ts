import { useEffect, useRef, useState } from 'react';
import { useRevalidator } from 'react-router';
import type { RunEvent } from '@organon/workflows/run';

export type LiveState = 'off' | 'connecting' | 'live' | 'reconnecting';
/** Mudam o estado da execução: a tela lê de novo os dados do servidor. */
const REFRESH = /^(run\.|step\.|approval\.)/;

/**
 * Eventos gravados + ao vivo (SSE, ADR-0010). Na queda, o navegador volta sozinho com `Last-Event-ID`
 * e o servidor manda só o que falta. A conexão só lê: fechar a aba não para a execução.
 */
export function useRunEvents(runId: string, initial: readonly RunEvent[], active: boolean) {
  const { revalidate } = useRevalidator();
  const refresh = useRef(revalidate);
  refresh.current = revalidate;
  const [extra, setExtra] = useState<readonly RunEvent[]>([]);
  const [live, setLive] = useState<LiveState>('off');
  const known = initial.at(-1)?.sequence ?? 0;
  const events = [...initial, ...extra.filter((e) => e.runId === runId && e.sequence > known)];
  const cursor = useRef(0);
  cursor.current = events.at(-1)?.sequence ?? 0;

  useEffect(() => {
    if (!active || typeof EventSource === 'undefined') return setLive('off');
    setLive('connecting');
    const source = new EventSource(`/api/v1/runs/${encodeURIComponent(runId)}/events?after=${cursor.current}`);
    source.onopen = () => setLive('live');
    source.onerror = () => setLive(source.readyState === EventSource.CLOSED ? 'off' : 'reconnecting');
    source.addEventListener('run', (m) => {
      const e = JSON.parse((m as MessageEvent<string>).data) as RunEvent;
      setExtra((list) => (list.some((x) => x.eventId === e.eventId) ? list : [...list, e]));
      if (REFRESH.test(e.type)) void refresh.current();
    });
    source.addEventListener('end', () => {
      source.close();
      setLive('off');
      void refresh.current();
    });
    return () => source.close();
  }, [runId, active]);

  return { events, live };
}
