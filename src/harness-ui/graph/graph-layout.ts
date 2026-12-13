import type {
  TaskEdgeKind,
  TaskGraphView,
  TaskPriority,
  TaskStatus,
} from "../api/types";

export type { TaskPriority };

/**
 * @description Laid-out graph node.
 * @summary One task placed on the canvas: its grid position (`layer`, `index`),
 * pixel origin (`x`, `y`), fixed box size, and the wrapped title lines that fit
 * inside the box (at most two, with the trailing line ellipsized when the full
 * title does not fit).
 * @interface GraphLayoutNode
 * @memberOf module:for-angular/harness-ui/graph
 */
export interface GraphLayoutNode {
  id: string;
  title: string;
  status: TaskStatus;
  priority?: TaskPriority;
  assignee?: string;
  layer: number;
  index: number;
  x: number;
  y: number;
  width: number;
  height: number;
  lines: string[];
  truncated: boolean;
}

/**
 * @description Restrict a task graph to the subtree rooted at one task.
 * @summary Keeps the root and every descendant reachable through
 * `decomposes` edges (parent → child), plus any `depends` edges whose two
 * endpoints both belong to that subtree. When the root is not part of the
 * projection an empty graph is returned so the canvas can show its empty
 * state instead of silently rendering the whole project.
 * @param {TaskGraphView} view - the full task graph projection.
 * @param {string | null | undefined} rootTaskId - the subtree root, or a
 * falsy value to keep the whole graph.
 * @returns {TaskGraphView} the filtered node/edge/order projection.
 * @function subtreeOf
 * @memberOf module:for-angular/harness-ui/graph
 */
export function subtreeOf(
  view: TaskGraphView,
  rootTaskId?: string | null,
): TaskGraphView {
  if (!rootTaskId) return view;
  const known = new Set(view.nodes.map((node) => node.id));
  if (!known.has(rootTaskId)) {
    return { nodes: [], edges: [], order: [] };
  }
  const children = new Map<string, string[]>();
  for (const edge of view.edges) {
    if (edge.kind !== "decomposes") continue;
    const list = children.get(edge.from);
    if (list) list.push(edge.to);
    else children.set(edge.from, [edge.to]);
  }
  const included = new Set<string>([rootTaskId]);
  const queue = [rootTaskId];
  while (queue.length) {
    const current = queue.shift() as string;
    for (const child of children.get(current) ?? []) {
      if (included.has(child) || !known.has(child)) continue;
      included.add(child);
      queue.push(child);
    }
  }
  return {
    nodes: view.nodes.filter((node) => included.has(node.id)),
    edges: view.edges.filter(
      (edge) => included.has(edge.from) && included.has(edge.to),
    ),
    order: view.order.filter((id) => included.has(id)),
  };
}

/**
 * @description Laid-out graph edge.
 * @summary A directed task edge with a precomputed SVG cubic-bezier `path`
 * whose target end stops just before the destination node so the arrowhead is
 * never occluded by the node box.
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
export const GRAPH_NODE_HEIGHT = 64;

/**
 * @description Maximum characters that fit on one node-title line.
 * @const GRAPH_TITLE_MAX_CHARS
 * @memberOf module:for-angular/harness-ui/graph
 */
export const GRAPH_TITLE_MAX_CHARS = 18;

const GAP_X = 72;
const GAP_Y = 24;
const PAD = 20;
const EDGE_TARGET_INSET = 2;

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
 * @description Wrap a node title into the two lines a node box can display.
 * @summary Greedily breaks the title at word boundaries (hard-breaking a word
 * that alone exceeds the line width), keeps at most `maxLines` lines, and
 * ellipsizes the final line when text remains. The untruncated original stays
 * on {@link GraphLayoutNode.title} so the full text can be exposed on hover,
 * focus, and the accessible name.
 * @param {string} title - the raw task title.
 * @param {number} [maxChars] - characters per line (defaults to 18).
 * @param {number} [maxLines] - maximum lines (defaults to 2).
 * @returns {{lines: string[], truncated: boolean}} the wrapped lines and
 * whether any text was dropped.
 * @function wrapGraphTitle
 * @memberOf module:for-angular/harness-ui/graph
 */
export function wrapGraphTitle(
  title: string,
  maxChars = GRAPH_TITLE_MAX_CHARS,
  maxLines = 2
): { lines: string[]; truncated: boolean } {
  const text = title.replace(/\s+/g, " ").trim();
  if (!text) return { lines: [""], truncated: false };
  const lines: string[] = [];
  let rest = text;
  while (rest.length && lines.length < maxLines) {
    if (rest.length <= maxChars) {
      lines.push(rest);
      rest = "";
      break;
    }
    let cut = rest.lastIndexOf(" ", maxChars);
    if (cut <= 0) cut = maxChars;
    lines.push(rest.slice(0, cut).trimEnd());
    rest = rest.slice(cut).trimStart();
  }
  const truncated = rest.length > 0;
  if (truncated && lines.length) {
    const last = lines.length - 1;
    let value = lines[last];
    if (value.length >= maxChars) {
      value = value.slice(0, maxChars - 1).trimEnd();
    }
    lines[last] = `${value}…`;
  }
  return { lines: lines.length ? lines : [text], truncated };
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
 * @summary Places layered nodes on a fixed grid, wraps each title into at most
 * two lines, draws a cubic-bezier edge for each relationship ending just
 * before the target node (leaving room for a target-end arrowhead), and returns
 * the canvas dimensions needed to contain them.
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
      const wrapped = wrapGraphTitle(source.title);
      const node: GraphLayoutNode = {
        id,
        title: source.title,
        status: source.status,
        priority: source.priority,
        assignee: source.assignee,
        layer: layerIndex,
        index,
        x: PAD + layerIndex * (GRAPH_NODE_WIDTH + GAP_X),
        y: PAD + index * (GRAPH_NODE_HEIGHT + GAP_Y),
        width: GRAPH_NODE_WIDTH,
        height: GRAPH_NODE_HEIGHT,
        lines: wrapped.lines,
        truncated: wrapped.truncated,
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
    const x2 = to.x - EDGE_TARGET_INSET;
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
