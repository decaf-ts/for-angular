/** @module for-angular/graph/document/GraphWorkflowLayoutLoader
 * @summary Lazy boundary for the shared graph auto-layout engine (DECAF-50 §4.12).
 * @description The single static reference to the shared layout engine. The
 * workflow document store imports this module dynamically so esbuild can split the
 * layout/elk code into a lazy chunk and keep it out of every eager bundle.
 *
 * TEMPORARY WORKAROUND, move to `@decaf-ts/as-graph` (`computeGraphWorkflowLayout`):
 * everything below the exports compensates for what the shared layout does not do
 * yet: boundary inputs/outputs, real node sizes, label spacing, loop-return
 * edges, node ports with fixed side/position (Switch outputs included), output
 * badges constrained to the last layer, and manual edge routes (ELK route points
 * plus a lane route for the loop-return edges) fed back to the canvas. Once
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
  type GraphLayoutPoint,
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
 * Clearance, in flow units, between the loop-return lane routes and the nodes
 * or existing edge routes; also the spacing between lanes of different loops.
 */
const LOOP_RETURN_LANE_MARGIN = 40;

/** Vertical clearance above the loop's name label for the loop-return approach. */
const LOOP_RETURN_LABEL_CLEARANCE = 3;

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
 * Matches a canvas edge endpoint port against the node's layout ports so the
 * edge binds the actual port id ELK knows: the collision-suffixed output id for
 * a source whose handle collides with an input, else the raw port id.
 */
function layoutPortOf(ports: GraphLayoutPort[], endpoint: GraphCanvasEndpoint, side: 'source' | 'target'): string {
  const wantedSide = side === 'source' ? 'EAST' : endpoint.port === GRAPH_LOOP_CONNECTION_PORT ? 'SOUTH' : 'WEST';
  const match = ports.find(
    (port) =>
      port.side === wantedSide &&
      (port.id === endpoint.port || port.id === `${endpoint.port}${GRAPH_CANVAS_OUTPUT_PORT_SUFFIX}`)
  );
  return match?.id ?? endpoint.port;
}

/**
 * Position, relative to the node's measured box top-left, of a port handle in
 * ELK coordinates. Measured handle centers are stored relative to the drawn node
 * body, so the measured box offsets are added back; without measurements the
 * port falls back to its side's border position.
 */
function elkPortPositionOf(
  nodeId: string,
  port: GraphLayoutPort,
  box: GraphNodeLayoutBox | undefined,
  fallbackWidth: number,
  fallbackHeight: number
): GraphLayoutPoint {
  const measured = box?.ports?.[port.id];
  if (measured) return { x: (box?.left ?? 0) + measured.x, y: (box?.top ?? 0) + measured.y };
  if (port.side === 'EAST') return { x: fallbackWidth, y: fallbackHeight / 2 };
  if (port.side === 'WEST') return { x: 0, y: fallbackHeight / 2 };
  return { x: fallbackWidth / 2, y: fallbackHeight };
}

/**
 * Drops duplicate consecutive points and collinear intermediate points from an
 * orthogonal route.
 */
function simplifyRoute(points: GraphLayoutPoint[]): GraphLayoutPoint[] {
  const deduped: GraphLayoutPoint[] = [];
  for (const point of points) {
    const previous = deduped[deduped.length - 1];
    if (previous && Math.abs(previous.x - point.x) < 0.01 && Math.abs(previous.y - point.y) < 0.01) continue;
    deduped.push({ x: point.x, y: point.y });
  }
  const simplified: GraphLayoutPoint[] = [];
  for (let index = 0; index < deduped.length; index += 1) {
    const previous = deduped[index - 1];
    const current = deduped[index];
    const next = deduped[index + 1];
    if (
      previous &&
      next &&
      ((Math.abs(previous.x - current.x) < 0.01 && Math.abs(current.x - next.x) < 0.01) ||
        (Math.abs(previous.y - current.y) < 0.01 && Math.abs(current.y - next.y) < 0.01))
    ) {
      continue;
    }
    simplified.push(current);
  }
  return simplified;
}

/**
 * Lays out members and boundary badges together, using the measured canvas boxes.
 * The enriched document is a throwaway copy: sizes, badges and routes are never
 * persisted.
 *
 * ELK receives the node ports with their measured fixed positions so crossing
 * minimization and edge routing account for the fixed canvas handles. Output
 * badges are constrained to the last layer. The returned `edges` carry the ELK
 * edge polylines snapped to the measured canvas handle centers plus a lane route
 * for each dropped loop-return edge (below the nodes, clear of the other
 * edges), so the canvas can draw them in manual routing mode.
 *
 * TEMPORARY WORKAROUND, move to `@decaf-ts/as-graph` (see the module header).
 *
 * @param document - Workflow document to lay out; it is not mutated.
 * @param options - Layout options; defaults to the READABILITY preset.
 * @param boxes - Measured box per canvas node id, port labels and port handle centers included.
 * @returns Node positions keyed by canvas node id (badges included) and edge routes keyed by document edge id.
 */
export async function computeGraphCanvasLayout(
  document: GraphWorkflowDocument,
  options: GraphLayoutOptions = { mode: GraphLayoutMode.READABILITY },
  boxes: Readonly<Record<string, GraphNodeLayoutBox>> = {}
): Promise<GraphWorkflowLayoutResult> {
  const boundaryIds = graphWorkflowDocumentBoundaryNodeIdsOf(document);
  const members = document.nodes.filter((node) => !boundaryIds.has(node.id));
  const loopIds = new Set(members.filter((node) => isGraphLoopKind(node.kind)).map((node) => node.id));
  const rawEdges = document.edges.map((edge) => ({
    id: edge.id,
    label: edge.label,
    source: canvasEndpointOf(edge.source, 'source'),
    target: canvasEndpointOf(edge.target, 'target'),
  }));
  const portsByNode = graphCanvasPortsOf(document, members, boundaryIds, rawEdges);
  const canvasEdges = rawEdges.map((edge) => ({
    ...edge,
    source: {
      nodeId: edge.source.nodeId,
      port: layoutPortOf(portsByNode.get(edge.source.nodeId) ?? [], edge.source, 'source'),
    },
    target: {
      nodeId: edge.target.nodeId,
      port: layoutPortOf(portsByNode.get(edge.target.nodeId) ?? [], edge.target, 'target'),
    },
  }));
  // A loop-return edge closes a cycle. The engine would break that cycle at an
  // arbitrary edge and could put a body node in the first column, so drop it
  // from the ELK input and route it through the clear lane below the nodes.
  const isLoopReturn = (edge: (typeof canvasEdges)[number]): boolean =>
    loopIds.has(edge.target.nodeId) && edge.target.port === GRAPH_LOOP_CONNECTION_PORT;
  const layoutEdges = canvasEdges.filter((edge) => !isLoopReturn(edge));
  const loopReturnEdges = canvasEdges.filter(isLoopReturn);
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
  const portIdOf = (nodeId: string, port: string): string => `${nodeId}::${port}`;
  const outputBadgeIds = new Set(document.outputs.map((port) => `output-${port.id}`));
  for (const child of graph.children ?? []) {
    const ports: GraphLayoutPort[] = portsByNode.get(child.id) ?? [];
    const box = boxOf(child.id);
    child.layoutOptions = {
      ...(child.layoutOptions ?? {}),
      ...(outputBadgeIds.has(child.id) ? { 'elk.layered.layering.layerConstraint': 'LAST' } : {}),
      ...(ports.length ? { 'elk.portConstraints': 'FIXED_POS' } : {}),
    };
    child.ports = ports.map((port, index): ElkPort => {
      const position = elkPortPositionOf(
        child.id,
        port,
        box,
        child.width ?? box?.width ?? BOUNDARY_BOX.width,
        child.height ?? box?.height ?? BOUNDARY_BOX.height
      );
      return {
        id: portIdOf(child.id, port.id),
        x: position.x,
        y: position.y,
        width: 0,
        height: 0,
        layoutOptions: { 'elk.port.side': port.side, 'elk.port.index': String(index) },
      };
    });
  }
  const layoutEdgeById = new Map(layoutEdges.map((edge) => [edge.id, edge]));
  graph.layoutOptions = { ...buildLayoutOptions(options) };
  graph.edges = (graph.edges ?? []).map((edge): ElkExtendedEdge => {
    const layoutEdge = layoutEdgeById.get(edge.id);
    if (!layoutEdge) return edge;
    // ELK attaches edges to ports through the `sources`/`targets` ids; the
    // `sourcePort`/`targetPort` fields are ignored by its JSON importer.
    return {
      ...edge,
      sources: [portIdOf(layoutEdge.source.nodeId, layoutEdge.source.port)],
      targets: [portIdOf(layoutEdge.target.nodeId, layoutEdge.target.port)],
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
    positions[id] = { x: x + (box?.left ?? 0), y: y + (box?.top ?? 0) };
  }
  const elkPorts = new Map<string, ElkPort>();
  for (const child of laidOut.children ?? []) {
    for (const port of child.ports ?? []) {
      if (port.id) elkPorts.set(port.id, port);
    }
  }
  const handleOf = (endpoint: GraphCanvasEndpoint): GraphLayoutPoint | undefined => {
    const node = result.nodes[endpoint.nodeId];
    if (!node) return undefined;
    const box = boxOf(endpoint.nodeId);
    const measured = box?.ports?.[endpoint.port];
    if (measured) {
      const body = positions[endpoint.nodeId];
      return { x: body.x + measured.x, y: body.y + measured.y };
    }
    const port = elkPorts.get(portIdOf(endpoint.nodeId, endpoint.port));
    return port && port.x !== undefined && port.y !== undefined
      ? { x: node.x + port.x, y: node.y + port.y }
      : undefined;
  };

  const routes: Record<string, GraphLayoutPoint[]> = {};
  for (const [edgeId, points] of Object.entries(result.edges ?? {})) {
    const route = points.map((point) => ({ x: point.x, y: point.y }));
    const layoutEdge = layoutEdgeById.get(edgeId);
    if (layoutEdge && route.length) {
      // ELK's fixed port position keeps the orthogonal coordinate of the real
      // handle; snap the border-normal coordinate onto the drawn handle center.
      const source = handleOf(layoutEdge.source);
      const target = handleOf(layoutEdge.target);
      if (source) route[0] = source;
      if (target) route[route.length - 1] = target;
    }
    routes[edgeId] = simplifyRoute(route);
  }

  if (loopReturnEdges.length) {
    const nodeBoxes = (laidOut.children ?? []).map((child) => ({
      right: (result.nodes[child.id]?.x ?? 0) + (child.width ?? 0),
      bottom: (result.nodes[child.id]?.y ?? 0) + (child.height ?? 0),
    }));
    let maxRight = Math.max(0, ...nodeBoxes.map((box) => box.right));
    let maxBottom = Math.max(0, ...nodeBoxes.map((box) => box.bottom));
    for (const route of Object.values(routes)) {
      for (const point of route) {
        maxRight = Math.max(maxRight, point.x);
        maxBottom = Math.max(maxBottom, point.y);
      }
    }
    const groups = new Map<string, typeof loopReturnEdges>();
    for (const edge of loopReturnEdges) {
      const key = `${edge.target.nodeId}:${edge.target.port}`;
      const group = groups.get(key) ?? [];
      group.push(edge);
      groups.set(key, group);
    }
    let laneIndex = 0;
    for (const edges of groups.values()) {
      const rightLane = maxRight + LOOP_RETURN_LANE_MARGIN * (laneIndex + 1);
      const bottomLane = maxBottom + LOOP_RETURN_LANE_MARGIN * (laneIndex + 1);
      laneIndex += 1;
      const targetNodeId = edges[0].target.nodeId;
      const targetBox = boxOf(targetNodeId);
      const targetBody = positions[targetNodeId];
      // Approach the south loop handle horizontally from just outside the
      // node's measured box so the last vertical leg never runs behind the
      // node's name label (which sits directly below the handle).
      const approachX = targetBox
        ? targetBody.x + targetBox.width - targetBox.left + LOOP_RETURN_LANE_MARGIN / 2
        : undefined;
      for (const edge of edges) {
        const source = handleOf(edge.source);
        const target = handleOf(edge.target);
        if (!source || !target) continue;
        const route: GraphLayoutPoint[] = [
          source,
          { x: rightLane, y: source.y },
          { x: rightLane, y: bottomLane },
          { x: approachX ?? target.x, y: bottomLane },
        ];
        if (approachX !== undefined) {
          // Run the last horizontal leg just above the node name label and drop
          // into the south handle, keeping the wire off the label text.
          route.push(
            { x: approachX, y: target.y - LOOP_RETURN_LABEL_CLEARANCE },
            { x: target.x, y: target.y - LOOP_RETURN_LABEL_CLEARANCE },
            target
          );
        } else {
          route.push(target);
        }
        routes[edge.id] = simplifyRoute(route);
      }
    }
  }

  return { nodes: positions, edges: routes };
}
