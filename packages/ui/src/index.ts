// @organon/ui — fonte única de componentes do ORGANON (ADR-0001).
// SEMENTE: primitivas do SOT (legacy/admin-polis@3d4ae28). O ui-builder expande (components, patterns, layouts, charts).
export * from './primitives';
export { cn } from './lib/cn';
export { useMedia, useReducedMotion } from './lib/use-media';
export { LIMITS, type Limit, type LimitKey } from './lib/limits';
