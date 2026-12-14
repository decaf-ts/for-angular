import type { ResolvedAgentHierarchyNode } from "../api/types";

/**
 * @description One hierarchy node positioned for absolute canvas rendering.
 * @summary `x` and `y` are the top-left pixel offsets inside the graph canvas;
 * `width` and `height` are the fixed node box dimensions. `depth` is the
 * zero-based column index (the root is depth `0`), used for the `aria-level`
 * and root styling of the rendered tree item.
 * @interface AgentHierarchyGraphNode
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/studio
 */
export interface AgentHierarchyGraphNode {
  /** Resolved hierarchy node (agent identity, label, instructions, tools). */
  node: ResolvedAgentHierarchyNode;
  /** Zero-based column index; the root node is `0`. */
  depth: number;
  /** Left offset of the node box, in canvas pixels. */
  x: number;
  /** Top offset of the node box, in canvas pixels. */
  y: number;
  /** Fixed node box width, in canvas pixels. */
  width: number;
  /** Fixed node box height, in canvas pixels. */
  height: number;
}

/**
 * @description One parent-to-child wire between two laid-out hierarchy nodes.
 * @summary `id` is the stable `${from}->${to}` key; `path` is a ready-to-render
 * SVG cubic Bézier `d` attribute connecting the parent's right port to the
 * child's left port.
 * @interface AgentHierarchyGraphEdge
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/studio
 */
export interface AgentHierarchyGraphEdge {
  /** Stable `${from}->${to}` identity used as the render track key. */
  id: string;
  /** Source parent node id. */
  from: string;
  /** Target child node id. */
  to: string;
  /** SVG path `d` value describing the connecting wire. */
  path: string;
}

/**
 * @description Fully laid-out hierarchy graph ready for rendering.
 * @summary Holds the canvas extents along with the positioned nodes and their
 * connecting edges. The canvas is at least the minimum size so an empty or
 * single-node tree still renders a usable scroll region.
 * @interface AgentHierarchyGraphLayout
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/studio
 */
export interface AgentHierarchyGraphLayout {
  /** Canvas width in pixels (at least `MIN_WIDTH`). */
  width: number;
  /** Canvas height in pixels (at least `MIN_HEIGHT`). */
  height: number;
  /** Positioned nodes in depth-first pre-order. */
  nodes: AgentHierarchyGraphNode[];
  /** Wires between each parent and its direct children. */
  edges: AgentHierarchyGraphEdge[];
}

const NODE_WIDTH = 196;
const NODE_HEIGHT = 80;
const COLUMN_PITCH = NODE_WIDTH + 52;
const ROW_PITCH = NODE_HEIGHT + 18;
const PAD = 24;
const MIN_WIDTH = 320;
const MIN_HEIGHT = 180;

/**
 * @description Depth-first placement cursor shared by the layout pass.
 * @interface Cursor
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/studio
 */
interface Cursor {
  /** Next leaf row index; incremented for every childless node. */
  leaf: number;
}

/**
 * @description Child nodes of a resolved hierarchy node.
 * @summary Normalizes the optional `children` field to an array so layout code
 * can iterate without a null check.
 * @param {ResolvedAgentHierarchyNode} node - the hierarchy node to inspect.
 * @return {ResolvedAgentHierarchyNode[]} its children, or an empty array.
 * @function childNodes
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/studio
 */
function childNodes(
  node: ResolvedAgentHierarchyNode
): ResolvedAgentHierarchyNode[] {
  return node.children ?? [];
}

/**
 * @description Lay out a resolved agent hierarchy as a left-to-right graph.
 * @summary Two passes: `place` assigns every node a column from its depth and
 * a row derived from its descendants (leaves take the next free row, parents
 * are centered between their first and last child), then `walk` emits the
 * positioned nodes and the SVG cubic Bézier wires between each parent's right
 * port and each child's left port. The result also records the maximum extents
 * so the caller can size the scrollable canvas.
 * @param {ResolvedAgentHierarchyNode} root - the resolved hierarchy root.
 * @return {AgentHierarchyGraphLayout} the sized layout with positioned nodes and edges.
 * @function layoutAgentHierarchy
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/studio
 * @example
 * ```ts
 * const tree = await api.resolveHierarchy(id);
 * const layout = layoutAgentHierarchy(tree.root);
 * // layout.nodes[0].depth === 0 (root); layout.edges wire parent ids to child ids
 * ```
 * @mermaid
 * sequenceDiagram
 *   autonumber
 *   participant Caller
 *   participant Layout as layoutAgentHierarchy
 *   participant Place as place()
 *   participant Walk as walk()
 *   Caller->>Layout: layoutAgentHierarchy(root)
 *   activate Layout
 *   Layout->>Place: place(root, 0)
 *   activate Place
 *   Place->>Place: recurse children, assign x by depth and y by leaf rows
 *   Place-->>Layout: node positions map
 *   deactivate Place
 *   Layout->>Walk: walk(root, 0)
 *   activate Walk
 *   Walk->>Walk: emit node boxes and parent→child Bézier edges
 *   Walk-->>Layout: nodes, edges, max extents
 *   deactivate Walk
 *   Layout-->>Caller: { width, height, nodes, edges }
 *   deactivate Layout
 */
export function layoutAgentHierarchy(
  root: ResolvedAgentHierarchyNode
): AgentHierarchyGraphLayout {
  const positions = new Map<string, { x: number; y: number }>();
  const cursor: Cursor = { leaf: 0 };

  const place = (
    node: ResolvedAgentHierarchyNode,
    depth: number
  ): number => {
    const children = childNodes(node);
    let y: number;
    if (!children.length) {
      y = PAD + cursor.leaf * ROW_PITCH;
      cursor.leaf += 1;
    } else {
      const childYs = children.map((child) => place(child, depth + 1));
      y = (Math.min(...childYs) + Math.max(...childYs)) / 2;
    }
    positions.set(node.nodeId, { x: PAD + depth * COLUMN_PITCH, y });
    return y;
  };
  place(root, 0);

  const nodes: AgentHierarchyGraphNode[] = [];
  const edges: AgentHierarchyGraphEdge[] = [];
  let maxX = 0;
  let maxY = 0;

  const walk = (
    node: ResolvedAgentHierarchyNode,
    depth: number
  ): void => {
    const point = positions.get(node.nodeId) ?? { x: PAD, y: PAD };
    nodes.push({
      node,
      depth,
      x: point.x,
      y: point.y,
      width: NODE_WIDTH,
      height: NODE_HEIGHT,
    });
    maxX = Math.max(maxX, point.x + NODE_WIDTH);
    maxY = Math.max(maxY, point.y + NODE_HEIGHT);

    for (const child of childNodes(node)) {
      const childPoint = positions.get(child.nodeId);
      if (!childPoint) continue;
      const startX = point.x + NODE_WIDTH;
      const startY = point.y + NODE_HEIGHT / 2;
      const endX = childPoint.x;
      const endY = childPoint.y + NODE_HEIGHT / 2;
      const midX = (startX + endX) / 2;
      edges.push({
        id: `${node.nodeId}->${child.nodeId}`,
        from: node.nodeId,
        to: child.nodeId,
        path: `M ${startX} ${startY} C ${midX} ${startY} ${midX} ${endY} ${endX} ${endY}`,
      });
      walk(child, depth + 1);
    }
  };
  walk(root, 0);

  return {
    width: Math.max(MIN_WIDTH, Math.ceil(maxX + PAD)),
    height: Math.max(MIN_HEIGHT, Math.ceil(maxY + PAD)),
    nodes,
    edges,
  };
}
