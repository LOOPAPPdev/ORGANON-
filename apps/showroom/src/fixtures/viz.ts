import type { VizSpec } from '@organon/ui/charts';
import { VIZ } from './demo';

/** First demo spec of a given kind (fictitious data). */
export function specOf<K extends VizSpec['kind']>(kind: K): Extract<VizSpec, { kind: K }> {
  const spec = Object.values(VIZ).find((v) => v.kind === kind);
  if (!spec) throw new Error(`Sem gráfico de demonstração: ${kind}`);
  return spec as Extract<VizSpec, { kind: K }>;
}
