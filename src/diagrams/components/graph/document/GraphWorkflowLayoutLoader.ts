/** @module for-angular/graph/document/GraphWorkflowLayoutLoader
 * @summary Lazy boundary for the shared graph auto-layout engine (DECAF-50 §4.12).
 * @description The single static reference to the shared layout engine. The
 * workflow document store imports this module dynamically so esbuild can split the
 * layout/elk code into a lazy chunk and keep it out of every eager bundle.
 *
 * TEMPORARY WORKAROUND, move to `@decaf-ts/as-graph` (`computeGraphWorkflowLayout`):
 * everything below the exports compensates for what the shared layout does not do
 * yet: boundary inputs/outputs, real node sizes, label spacing, loop-return
 * edges, node ports with fixed side/order (Switch outputs included), output
 * badges constrained to the last layer and median crossing minimization. Once
 * as-graph covers them, delete it and re-export the function again.
 */
import {
  buildLayoutOptions,
  fromElkLayout,
  GraphLayoutMode,
  toElkGraph,
  type GraphEndpoint,
  type GraphJsonValue,
  type GraphLayoutOptions,
  type GraphNodeInstance,
  type GraphWorkflowDocument,
  type GraphWorkflowLayoutResult,
} from '@decaf-ts/as-graph/shared';
import type { ElkExtendedEdge, ElkNode, ElkPort } from 'elkjs/lib/elk-api';
import { graphWorkflowDocumentBoundaryNodeIdsOf } from './GraphDiagramAdapter';
import { GRAPH_CANVAS_OUTPUT_PORT_SUFFIX } from './GraphCanvasPortIds';
import { GRAPH_LOOP_CONNECTION_PORT, isGraphLoopKind } from './LoopChainRepair';
import type { GraphNodeLayoutBox } from './GraphWorkflowDocumentStore';

export type { GraphLayoutOptions, GraphWorkflowLayoutResult } from '@decaf-ts/as-graph/shared';

/** Horizontal room, in flow units, kept after a node whose outgoing edges carry a label. */
const EDGE_LABEL_GUTTER = 48;

/** Box of a boundary badge that was not measured (the adapter's projected badge size). */
const BOUNDARY_BOX: GraphNodeLayoutBox = { left: 0, top: 0, width: 72, height: 32 };

/** Port id every boundary badge exposes (its single `value` handle). */
const BOUNDARY_PORT = 'value';

/**
 * ELK layered edge with endpoint ports. `elkjs` reads `sourcePort`/`targetPort`
 * from the JSON input, although its `ElkExtendedEdge` typing omits them.
 */
type ElkPortEdge = ElkExtendedEdge & { sourcePort?: string; targetPort?: string };

/** Canvas endpoint of an edge: the canvas node id and its canvas port id. */
interface GraphCanvasEndpoint {
  nodeId: string;
  port: string;
}

/** Canvas port metadata fed to ELK (id and side, ordered clockwise per node). */
interface GraphLayoutPort {
  id: string;
  side: 'EAST' | 'WEST' | 'SOUTH';
}

/**
 * Canvas node id and port id of an edge endpoint: workflow endpoints resolve to
 * the boundary badge node and its single `value` port; node endpoints keep their
 * document port.
 */
function canvasEndpointOf(endpoint: GraphEndpoint, side: 'source' | 'target'): GraphCanvasEndpoint {
  if (endpoint.scope === 'node') return { nodeId: endpoint.nodeId, port: endpoint.port };
  return { nodeId: `${side === 'source' ? 'input' : 'output'}-${endpoint.port}`, port: BOUNDARY_PORT };
}

/**
 * Ordered output ports of a switch node: its declared cases first, then the
 * default port, then any remaining output in document edge order. The canvas
 * stacks output handles in the same manifest order.
 */
function orderedSwitchOutputs(metadata: Record<string, GraphJsonValue> | undefined, outputs: string[]): string[] {
  const declared = metadata?.['switch'];
  if (!declared || typeof declared !== 'object' || Array.isArray(declared)) return outputs;
  const ordered: string[] = [];
  const push = (port: unknown): void => {
    if (typeof port === 'string' && outputs.includes(port) && !ordered.includes(port)) ordered.push(port);
  };
  const cases = (declared as Record<string, GraphJsonValue>)['cases'];
  if (Array.isArray(cases)) {
    for (const entry of cases) {
      if (entry && typeof entry === 'object' && !Array.isArray(entry)) push(entry['outputPort']);
    }
  }
  const record = declared as Record<string, GraphJsonValue>;
  if (record['hasDefault'] !== false) push(record['defaultPort']);
  return [...ordered, ...outputs.filter((port) => !ordered.includes(port))];
}

/**
 * Builds the ELK ports of every canvas node from the canvas edges: used outputs
 * on the east side (switch case order first), used inputs on the west side, and
 * the loop connection port on the south side of loop nodes. Output handles that
 * collide with an input handle of the same id on the same node take the
 * canvas-only `__out` suffix.
 *
 * TEMPORARY WORKAROUND, move to `@decaf-ts/as-graph` (see the module header).
 */
function graphCanvasPortsOf(
  document: GraphWorkflowDocument,
  members: GraphNodeInstance[],
  boundaryIds: Set<string>,
  canvasEdges: { source: GraphCanvasEndpoint; target: GraphCanvasEndpoint }[]
): Map<string, GraphLayoutPort[]> {
  const inputs = new Map<string, string[]>();
  const outputs = new Map<string, string[]>();
  const pushUnique = (map: Map<string, string[]>, nodeId: string, port: string): void => {
    const ports = map.get(nodeId) ?? [];
    if (!ports.includes(port)) ports.push(port);
    map.set(nodeId, ports);
  };
  for (const edge of canvasEdges) {
    pushUnique(outputs, edge.source.nodeId, edge.source.port);
    pushUnique(inputs, edge.target.nodeId, edge.target.port);
  }
  const loopIds = new Set(members.filter((node) => isGraphLoopKind(node.kind)).map((node) => node.id));
  for (const id of loopIds) pushUnique(inputs, id, GRAPH_LOOP_CONNECTION_PORT);
  for (const id of boundaryIds) {
    if (id.startsWith('input-')) outputs.set(id, [BOUNDARY_PORT]);
    else inputs.set(id, [BOUNDARY_PORT]);
  }
  const metadataById = new Map(members.map((node) => [node.id, node.metadata]));
  const portsByNode = new Map<string, GraphLayoutPort[]>();
  const nodeIds = new Set([...boundaryIds, ...members.map((node) => node.id)]);
  for (const nodeId of nodeIds) {
    const nodeInputs = inputs.get(nodeId) ?? [];
    const nodeOutputs = orderedSwitchOutputs(metadataById.get(nodeId), outputs.get(nodeId) ?? []);
    const east: GraphLayoutPort[] = nodeOutputs.map((port) => ({
      id: nodeInputs.includes(port) ? `${port}${GRAPH_CANVAS_OUTPUT_PORT_SUFFIX}` : port,
      side: 'EAST',
    }));
    const south: GraphLayoutPort[] = loopIds.has(nodeId)
      ? [{ id: GRAPH_LOOP_CONNECTION_PORT, side: 'SOUTH' }]
      : [];
    const west: GraphLayoutPort[] = nodeInputs
      .filter((port) => !(loopIds.has(nodeId) && port === GRAPH_LOOP_CONNECTION_PORT))
      .reverse()
      .map((port) => ({ id: port, side: 'WEST' }));
    portsByNode.set(nodeId, [...east, ...south, ...west]);
  }
  return portsByNode;
}

/**
 * Lays out members and boundary badges together, using the measured canvas boxes.
 * The enriched document is a throwaway copy: sizes and badges are never persisted.
 *
 * ELK receives the node ports (fixed side and order) so crossing minimization
 * accounts for the fixed canvas handles, and output badges are constrained to the
 * last layer so they never land mid-screen. Node placement also uses median
 * crossing minimization, which keeps the loop-return wires drawn by the canvas
 * out of the other nodes on the canvas.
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
  const canvasEdges = document.edges.map((edge) => ({
    id: edge.id,
    label: edge.label,
    source: canvasEndpointOf(edge.source, 'source'),
    target: canvasEndpointOf(edge.target, 'target'),
  }));
  // A loop-return edge closes a cycle. The engine would break that cycle at an
  // arbitrary edge and could put a body node in the first column, so drop it
  // from the ELK input. The canvas still draws it between the laid-out nodes.
  const layoutEdges = canvasEdges.filter(
    (edge) => !(loopIds.has(edge.target.nodeId) && edge.target.port === GRAPH_LOOP_CONNECTION_PORT)
  );
  const labelledSources = new Set(layoutEdges.filter((edge) => edge.label).map((edge) => edge.source.nodeId));
  const boxOf = (id: string) => boxes[id] ?? (boundaryIds.has(id) ? BOUNDARY_BOX : undefined);
  const badges = [...boundaryIds].map((id): GraphNodeInstance => ({ id, kind: id, label: id, parameters: {} }));
  const nodes = [...badges, ...members].map((node) => {
    const box = boxOf(node.id);
    if (!box) return node;
    const width = box.width + (labelledSources.has(node.id) ? EDGE_LABEL_GUTTER : 0);
    return { ...node, ui: { position: { x: 0, y: 0 }, size: { width, height: box.height } } };
  });
  const enriched: GraphWorkflowDocument = {
    ...document,
    nodes,
    edges: layoutEdges.map((edge) => ({
      id: edge.id,
      type: 'connection',
      source: { scope: 'node', nodeId: edge.source.nodeId, port: edge.source.port },
      target: { scope: 'node', nodeId: edge.target.nodeId, port: edge.target.port },
      ...(edge.label === undefined ? {} : { label: edge.label }),
    })),
  };

  const graph = toElkGraph(enriched, options);
  const portsByNode = graphCanvasPortsOf(document, members, boundaryIds, canvasEdges);
  const portIdOf = (nodeId: string, port: string): string => `${nodeId}::${port}`;
  const outputBadgeIds = new Set(document.outputs.map((port) => `output-${port.id}`));
  for (const child of graph.children ?? []) {
    const ports: GraphLayoutPort[] = portsByNode.get(child.id) ?? [];
    child.layoutOptions = {
      ...(child.layoutOptions ?? {}),
      ...(outputBadgeIds.has(child.id) ? { 'elk.layered.layering.layerConstraint': 'LAST' } : {}),
      ...(ports.length ? { 'elk.portConstraints': 'FIXED_ORDER' } : {}),
    };
    child.ports = ports.map(
      (port, index): ElkPort => ({
        id: portIdOf(child.id, port.id),
        layoutOptions: { 'elk.port.side': port.side, 'elk.port.index': String(index) },
      })
    );
  }
  const layoutEdgeById = new Map(layoutEdges.map((edge) => [edge.id, edge]));
  graph.layoutOptions = {
    ...buildLayoutOptions(options),
    // Median heuristic: on the sample workflow it keeps the canvas-drawn loop
    // returns out of the other nodes (LAYER_SWEEP let them run behind them).
    'elk.layered.crossingMinimization.strategy': 'MEDIAN_LAYER_SWEEP',
  };
  graph.edges = (graph.edges ?? []).map((edge): ElkPortEdge => {
    const layoutEdge = layoutEdgeById.get(edge.id);
    if (!layoutEdge) return edge;
    return {
      ...edge,
      sourcePort: portIdOf(layoutEdge.source.nodeId, layoutEdge.source.port),
      targetPort: portIdOf(layoutEdge.target.nodeId, layoutEdge.target.port),
    };
  });

  const module = await import('elkjs/lib/elk.bundled.js');
  const Constructor = (module.default ?? module) as unknown as new () => {
    layout(graph: ElkNode): Promise<ElkNode>;
  };
  const laidOut = await new Constructor().layout(graph);
  const result = fromElkLayout(laidOut, enriched);
  // The engine places the whole box; the canvas positions the node body inside it.
  const positions: GraphWorkflowLayoutResult['nodes'] = {};
  for (const [id, { x, y }] of Object.entries(result.nodes)) {
    const box = boxOf(id);
    positions[id] = { x: Math.round(x + (box?.left ?? 0)), y: Math.round(y + (box?.top ?? 0)) };
  }
  return { nodes: positions };
}
