// @organon/ui/charts — dataviz do SOT (legacy/admin-polis src/viz), dados sempre por props.
export * from './types';
export * from './BarsViz';
export * from './LinesViz';
export * from './NetworkViz';
export * from './MatrixViz';
export * from './ListViz';
export * from './Iceberg';
export * from './RegionViz';
export { KIND_CLASS, RAMP_CLASS, SERIES_STYLE, VB } from './encoding';
export { place, route, nodeWidth, rectOf, segHitsRect, validateNetwork, type Placed, type Pt } from './route';
export { icebergGeometry, icebergMode, pointsAttr, ICE, type IcebergGeo, type IcebergMode, type Band } from './iceberg-geometry';
export { BrushProvider, createBrushStore, useBrush, useBrushHandlers, useBrushStore, type BrushSource, type BrushState, type BrushStore } from './brushing';
