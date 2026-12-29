/** @module for-angular/graph/document/GraphWorkflowLayoutLoader
 * @summary Lazy boundary for the shared graph auto-layout engine (DECAF-50 §4.12).
 * @description The single static reference to `computeGraphWorkflowLayout`. The
 * workflow document store imports this module dynamically so esbuild can split the
 * layout/elk code into a lazy chunk and keep it out of every eager bundle.
 *
 * TEMPORARY WORKAROUND, move to `@decaf-ts/as-graph` (`computeGraphWorkflowLayout`):
 * everything below the exports compensates for what the shared layout does not do
 * yet: boundary inputs/outputs, real node sizes, label spacing and loop-return
 * edges. Once as-graph covers them, delete it and re-export the function again.
 */
import {
  computeGraphWorkflowLayout,
  GraphLayoutMode,
  type GraphEndpoint,
  type GraphLayoutOptions,
  type GraphNodeInstance,
  type GraphWorkflowDocument,
  type GraphWorkflowLayoutResult,
} from '@decaf-ts/as-graph/shared';
import { graphWorkflowDocumentBoundaryNodeIdsOf } from './GraphDiagramAdapter';
import { GRAPH_LOOP_CONNECTION_PORT, isGraphLoopKind } from './LoopChainRepair';
import type { GraphNodeLayoutBox } from './GraphWorkflowDocumentStore';

export type { GraphLayoutOptions, GraphWorkflowLayoutResult } from '@decaf-ts/as-graph/shared';

/** Horizontal room, in flow units, kept after a node whose outgoing edges carry a label. */
const EDGE_LABEL_GUTTER = 48;

/** Box of a boundary badge that was not measured (the adapter's projected badge size). */
const BOUNDARY_BOX: GraphNodeLayoutBox = { left: 0, top: 0, width: 72, height: 32 };

/** Canvas node id of an edge endpoint: boundary endpoints resolve to their badge. */
function canvasNodeIdOf(endpoint: GraphEndpoint, side: 'source' | 'target'): string {
  if (endpoint.scope === 'node') return endpoint.nodeId;
  return `${side === 'source' ? 'input' : 'output'}-${endpoint.port}`;
}

/**
 * Lays out members and boundary badges together, using the measured canvas boxes.
 * The enriched document is a throwaway copy: sizes and badges are never persisted.
 *
 * TEMPORARY WORKAROUND, move to `@decaf-ts/as-graph` (see the module header).
 *
 * @param document - Workflow document to lay out; it is not mutated.
 * @param options - Layout options; defaults to the READABILITY preset.
 * @param boxes - Measured box per canvas node id, port labels included.
 * @returns Node positions keyed by canvas node id, badges included.
 */
export async function computeGraphCanvasLayout(
  document: GraphWorkflowDocument,
  options: GraphLayoutOptions = { mode: GraphLayoutMode.READABILITY },
  boxes: Readonly<Record<string, GraphNodeLayoutBox>> = {}
): Promise<GraphWorkflowLayoutResult> {
  const boundaryIds = graphWorkflowDocumentBoundaryNodeIdsOf(document);
  const members = document.nodes.filter((node) => !boundaryIds.has(node.id));
  const loopIds = new Set(members.filter((node) => isGraphLoopKind(node.kind)).map((node) => node.id));
  // A loop-return edge closes a cycle. The engine would break that cycle at an
  // arbitrary edge and could put a body node in the first column, so drop it here.
  const edges = document.edges
    .filter(
      ({ target }) =>
        !(target.scope === 'node' && loopIds.has(target.nodeId) && target.port === GRAPH_LOOP_CONNECTION_PORT)
    )
    .map((edge) => ({
      ...edge,
      source: { scope: 'node' as const, nodeId: canvasNodeIdOf(edge.source, 'source'), port: edge.source.port },
      target: { scope: 'node' as const, nodeId: canvasNodeIdOf(edge.target, 'target'), port: edge.target.port },
    }));
  const labelledSources = new Set(edges.filter((edge) => edge.label).map((edge) => edge.source.nodeId));
  const boxOf = (id: string) => boxes[id] ?? (boundaryIds.has(id) ? BOUNDARY_BOX : undefined);
  const badges = [...boundaryIds].map((id): GraphNodeInstance => ({ id, kind: id, label: id, parameters: {} }));
  const nodes = [...badges, ...members].map((node) => {
    const box = boxOf(node.id);
    if (!box) return node;
    const width = box.width + (labelledSources.has(node.id) ? EDGE_LABEL_GUTTER : 0);
    return { ...node, ui: { position: { x: 0, y: 0 }, size: { width, height: box.height } } };
  });

  const result = await computeGraphWorkflowLayout({ ...document, nodes, edges }, options);
  // The engine places the whole box; the canvas positions the node body inside it.
  const positions: GraphWorkflowLayoutResult['nodes'] = {};
  for (const [id, { x, y }] of Object.entries(result.nodes)) {
    const box = boxOf(id);
    positions[id] = { x: Math.round(x + (box?.left ?? 0)), y: Math.round(y + (box?.top ?? 0)) };
  }
  return { nodes: positions };
}
