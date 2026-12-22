/**
 * Duração de um token CSS de movimento (--dur-*) em segundos, para a lib motion.
 * Lê o valor vivo, então respeita o override de prefers-reduced-motion do design system.
 */
export function cssDur(name: string, fallback: number): number {
  if (typeof window === 'undefined') return fallback;
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const n = parseFloat(raw);
  if (!Number.isFinite(n)) return fallback;
  return raw.endsWith('ms') ? n / 1000 : n;
}
