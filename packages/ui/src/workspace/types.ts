/**
 * Tipos mínimos locais do workspace (espelham legacy/admin-polis src/workflow/engine.ts e schema.ts).
 * O ui não depende de @organon/workflows: o polis-integrator mapeia a máquina para estas props.
 */
export const REGION_IDS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
export type RegionId = (typeof REGION_IDS)[number];
export type ActivityStatus = 'pendente' | 'pronta' | 'executando' | 'concluida' | 'bloqueada' | 'erro';
export type PhaseStatus = 'bloqueada' | 'liberada' | 'executando' | 'concluida';
