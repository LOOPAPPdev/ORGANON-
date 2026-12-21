// @organon/workflows — engine do POLIS Dashboard (portado de ADMIN_POLIS src/workflow).
// Regras só em engine.ts (puro). machine.ts orquestra tempo e modo automático.
export * from './schema';
export * from './derive';
export * as engine from './engine';
export type { ActivityStatus, DeliverableStatus, LogEntry, LogEvent, Model, View, PautaStatus, PhaseStatus, RunState } from './engine';
