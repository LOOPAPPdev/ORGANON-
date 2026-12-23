import { useLayoutEffect, useRef, useState } from 'react';

/** `true` quando o conteúdo é mais largo que o contêiner. Observa o contêiner e o primeiro filho. */
export function useOverflowX<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [over, setOver] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setOver(el.scrollWidth > el.clientWidth);
    read();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, []);
  return [ref, over] as const;
}
