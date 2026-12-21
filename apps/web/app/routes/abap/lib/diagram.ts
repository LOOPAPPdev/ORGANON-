/**
 * Client-safe seam to the pure diagram domain (`@organon/abap-core/diagram` and `/models`,
 * ported from ABAP `src/domain/{diagram,models}`). Same names as ABAP.
 */
export { fromGovernance, neighbours, NODE_TYPES, project, VIEW_LABELS, VIEWS } from '@organon/abap-core/diagram';
export type { Box, DiagramNode, EdgeKind, Graph, NodeType, Projection, ViewId } from '@organon/abap-core/diagram';
export { fromDiagnostic, fromFlowModel, fromOrgModel } from '@organon/abap-core/models';
