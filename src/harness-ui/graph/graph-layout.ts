import type { TaskEdgeKind, TaskGraphView, TaskStatus } from "../api/types";

/**
 * @description Laid-out graph node.
 * @summary One task placed on the canvas: its grid position (`layer`, `index`),
 * pixel origin (`x`, `y`), and fixed box size.
 * @interface GraphLayoutNode
 * @memberOf module:for-angular/harness-ui/graph
 */
export interface GraphLayoutNode {
  id: string;
  title: string;
  status: TaskStatus;
  layer: number;
  index: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * @description Laid-out graph edge.
 * @summary A directed task edge with a precomputed SVG cubic-bezier `path`.
 * @interface GraphLayoutEdge
 * @memberOf module:for-angular/harness-ui/graph
 */
export interface GraphLayoutEdge {
  id: string;
  from: string;
  to: string;
  kind: TaskEdgeKind;
  path: string;
}

/**
 * @description Complete graph layout result.
 * @summary Nodes, edges, the per-layer node ids, and the overall canvas size
 * returned by {@link layoutGraph}.
 * @interface GraphLayout
 * @memberOf module:for-angular/harness-ui/graph
 */
export interface GraphLayout {
  nodes: GraphLayoutNode[];
  edges: GraphLayoutEdge[];
  layers: string[][];
  width: number;
  height: number;
}

/**
 * @description Fixed rendered width of a graph node, in pixels.
 * @const GRAPH_NODE_WIDTH
 * @memberOf module:for-angular/harness-ui/graph
 */
export const GRAPH_NODE_WIDTH = 168;

/**
 * @description Fixed rendered height of a graph node, in pixels.
 * @const GRAPH_NODE_HEIGHT
 * @memberOf module:for-angular/harness-ui/graph
 */
export const GRAPH_NODE_HEIGHT = 56;
const GAP_X = 72;
const GAP_Y = 24;
const PAD = 20;

function buildOrder(view: TaskGraphView): string[] {
  const known = new Set(view.nodes.map((node) => node.id));
  const ordered: string[] = [];
  const seen = new Set<string>();
  for (const id of view.order) {
    if (known.has(id) && !seen.has(id)) {
      ordered.push(id);
      seen.add(id);
    }
  }
  for (const node of view.nodes) {
    if (!seen.has(node.id)) {
      ordered.push(node.id);
      seen.add(node.id);
    }
  }
  return ordered;
}

/**
 * @description Group task ids into dependency layers.
 * @summary Orders the graph by its topological `order` (then any remaining
 * nodes) and assigns each node the deepest layer of its incoming edges, so an
 * edge always points from an earlier to a later layer. Cycles degrade to the
 * order they are encountered.
 * @param {TaskGraphView} view - the task graph projection.
 * @returns {string[][]} node ids grouped by layer, in draw order.
 * @function computeLayers
 * @memberOf module:for-angular/harness-ui/graph
 */
export function computeLayers(view: TaskGraphView): string[][] {
  const order = buildOrder(view);
  const incoming = new Map<string, string[]>();
  for (const id of order) incoming.set(id, []);
  for (const edge of view.edges) {
    const targets = incoming.get(edge.to);
    if (targets && incoming.has(edge.from)) targets.push(edge.from);
  }
  const rank = new Map<string, number>();
  for (const id of order) {
    let value = 0;
    for (const parent of incoming.get(id) ?? []) {
      value = Math.max(value, (rank.get(parent) ?? 0) + 1);
    }
    rank.set(id, value);
  }
  const layers: string[][] = [];
  for (const id of order) {
    const level = rank.get(id) ?? 0;
    while (layers.length <= level) layers.push([]);
    layers[level].push(id);
  }
  return layers;
}

/**
 * @description Compute a deterministic drawing layout for a task graph.
 * @summary Places layered nodes on a fixed grid, draws a cubic-bezier edge for
 * each relationship, and returns the canvas dimensions needed to contain them.
 * @param {TaskGraphView} view - the task graph projection.
 * @returns {GraphLayout} nodes, edges, layers, and canvas size.
 * @function layoutGraph
 * @memberOf module:for-angular/harness-ui/graph
 */
export function layoutGraph(view: TaskGraphView): GraphLayout {
  const layers = computeLayers(view);
  const meta = new Map(view.nodes.map((node) => [node.id, node]));
  const nodes: GraphLayoutNode[] = [];
  const byId = new Map<string, GraphLayoutNode>();
  let maxRows = 0;
  layers.forEach((layer, layerIndex) => {
    maxRows = Math.max(maxRows, layer.length);
    layer.forEach((id, index) => {
      const source = meta.get(id);
      if (!source) return;
      const node: GraphLayoutNode = {
        id,
        title: source.title,
        status: source.status,
        layer: layerIndex,
        index,
        x: PAD + layerIndex * (GRAPH_NODE_WIDTH + GAP_X),
        y: PAD + index * (GRAPH_NODE_HEIGHT + GAP_Y),
        width: GRAPH_NODE_WIDTH,
        height: GRAPH_NODE_HEIGHT,
      };
      nodes.push(node);
      byId.set(id, node);
    });
  });

  const edges: GraphLayoutEdge[] = [];
  for (const edge of view.edges) {
    const from = byId.get(edge.from);
    const to = byId.get(edge.to);
    if (!from || !to) continue;
    const x1 = from.x + from.width;
    const y1 = from.y + from.height / 2;
    const x2 = to.x;
    const y2 = to.y + to.height / 2;
    const control = Math.max(28, Math.abs(x2 - x1) / 2);
    edges.push({
      id: edge.id,
      from: edge.from,
      to: edge.to,
      kind: edge.kind,
      path: `M ${x1} ${y1} C ${x1 + control} ${y1}, ${x2 - control} ${y2}, ${x2} ${y2}`,
    });
  }

  const layerCount = Math.max(1, layers.length);
  const width = PAD * 2 + layerCount * GRAPH_NODE_WIDTH + (layerCount - 1) * GAP_X;
  const rows = Math.max(1, maxRows);
  const height = PAD * 2 + rows * GRAPH_NODE_HEIGHT + (rows - 1) * GAP_Y;

  return { nodes, edges, layers, width, height };
}
