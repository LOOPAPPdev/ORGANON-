/**
 * Tipos de dados das visualizações (portados de legacy/admin-polis src/viz/data.ts, SEM os dados de demo).
 * `EvidenceKind` é o mesmo do primitive `EvidenceTag` (o SOT o tirava de workflow/schema; aqui é local
 * para o ui não depender de @organon/workflows).
 * Coordenadas de rede em unidades do viewBox (0–100 × 0–60).
 */
import type { EvidenceKind } from '../primitives/EvidenceTag';

export type { EvidenceKind };

export interface Item { id: string; label: string; /** Trecho de origem (linked brushing). */ span?: string; kind?: EvidenceKind }
export interface BarItem extends Item { value: number; low?: number }
export interface Node extends Item {
  x: number;
  y: number;
  group?: 'ator' | 'conceito' | 'estoque' | 'fluxo' | 'agente';
  /** Nó de resultado: o único com cor cheia (≤ 1 por diagrama). */
  outcome?: boolean;
}
export interface Edge { from: string; to: string; pol?: '+' | '-'; /** Ordem do cotovelo ortogonal. */ via?: 'hv' | 'vh' }
export interface Series { id: string; label: string; values: number[]; tone: 1 | 2 | 3 | 'ink'; band?: number }
export interface Loop { x: number; y: number; label: string }
export interface IcebergLayer { label: string; items: Item[] }

export type BarsSpec = { kind: 'bars'; unit?: string; items: BarItem[]; max: number; diverging?: boolean };
export type LinesSpec = { kind: 'lines'; from: number; to: number; unit: string; series: Series[] };
export type NetworkSpec = { kind: 'network'; nodes: Node[]; edges: Edge[]; loops?: Loop[] };
export type IcebergSpec = { kind: 'iceberg'; layers: IcebergLayer[] };
export type ListSpec = { kind: 'list'; items: (Item & { meta?: string })[] };
export type MatrixSpec = { kind: 'matrix'; rows: string[]; cols: string[]; values: number[][]; legend: [string, string] };

export type VizSpec = BarsSpec | LinesSpec | NetworkSpec | IcebergSpec | ListSpec | MatrixSpec;

/** Props comuns: `fraction` 0–1 = progresso da atividade (reveal por etapa); `label` = nome acessível. */
export interface VizProps<S> { spec: S; fraction?: number; label: string }

/** Quantos itens mostrar para a fração de progresso (0 → nada; >0 → pelo menos 1). */
export const revealCount = (n: number, fraction: number) => (fraction <= 0 ? 0 : Math.max(1, Math.ceil(n * Math.min(1, fraction))));
