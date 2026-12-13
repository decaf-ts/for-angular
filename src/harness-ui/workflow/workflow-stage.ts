import type {
  BlockKind,
  WorkflowBlock,
  WorkflowBlockCost,
  WorkflowDocument,
} from "../api/types";
import type { WorkflowLiveBlock } from "./workflow-live-run";

export type WorkflowStageTone =
  | "control"
  | "llm"
  | "agent"
  | "human"
  | "deterministic";

export interface WorkflowStageNodeView {
  node: WorkflowBlock;
  x: number;
  y: number;
  width: number;
  height: number;
  tone: WorkflowStageTone;
  hasIncoming: boolean;
  hasOutgoing: boolean;
  selected: boolean;
  held: boolean;
  status?: string;
  cost?: WorkflowBlockCost;
}

export interface WorkflowStageEdgeView {
  id: string;
  from: string;
  to: string;
  branch?: "true" | "false";
  path: string;
  labelX: number;
  labelY: number;
}

export interface WorkflowStageView {
  width: number;
  height: number;
  nodes: WorkflowStageNodeView[];
  edges: WorkflowStageEdgeView[];
  gates: number;
}

export interface WorkflowStageInputs {
  selectedNodeId?: string;
  pendingNodeId?: string;
  blocks?: WorkflowLiveBlock[];
  costByBlock?: Record<string, WorkflowBlockCost>;
}

const NODE_WIDTH = 176;
const NODE_HEIGHT = 92;
const COL_PITCH = 208;
const ROW_PITCH = 122;
const PAD = 28;
const MIN_WIDTH = 640;
const MIN_HEIGHT = 340;

export function workflowStageTone(kind: BlockKind): WorkflowStageTone {
  switch (kind) {
    case "llm":
      return "llm";
    case "agent":
      return "agent";
    case "human":
      return "human";
    case "trigger":
    case "parallel":
    case "merge":
      return "control";
    default:
      return "deterministic";
  }
}

function computeDepths(
  nodes: WorkflowBlock[],
  edges: WorkflowDocument["edges"]
): Map<string, number> {
  const ids = new Set(nodes.map((node) => node.id));
  const incoming = new Map<string, number>();
  const outgoing = new Map<string, string[]>();
  for (const node of nodes) {
    incoming.set(node.id, 0);
    outgoing.set(node.id, []);
  }
  for (const edge of edges) {
    if (!ids.has(edge.from) || !ids.has(edge.to)) continue;
    incoming.set(edge.to, (incoming.get(edge.to) ?? 0) + 1);
    outgoing.get(edge.from)!.push(edge.to);
  }

  const depth = new Map<string, number>();
  const roots = nodes.filter((node) => (incoming.get(node.id) ?? 0) === 0);
  const queue: string[] = [];
  for (const root of roots.length ? roots : nodes.slice(0, 1)) {
    depth.set(root.id, 0);
    queue.push(root.id);
  }

  let guard = 0;
  const limit = nodes.length * nodes.length + 8;
  while (queue.length && guard < limit) {
    guard += 1;
    const current = queue.shift()!;
    const base = depth.get(current) ?? 0;
    for (const next of outgoing.get(current) ?? []) {
      const candidate = base + 1;
      if ((depth.get(next) ?? -1) < candidate) {
        depth.set(next, candidate);
        queue.push(next);
      }
    }
  }

  for (const node of nodes) {
    if (!depth.has(node.id)) depth.set(node.id, 0);
  }
  return depth;
}

export function buildWorkflowStage(
  document: WorkflowDocument,
  inputs: WorkflowStageInputs = {}
): WorkflowStageView {
  const nodes = document.nodes;
  const edges = document.edges;
  const depth = computeDepths(nodes, edges);

  const incoming = new Set(edges.map((edge) => edge.to));
  const outgoing = new Set(edges.map((edge) => edge.from));

  const statusByNode = new Map<string, string>();
  for (const block of inputs.blocks ?? []) {
    if (block.nodeId) statusByNode.set(block.nodeId, block.status);
  }

  const perColumn = new Map<number, number>();
  const positions = new Map<string, { x: number; y: number }>();

  nodes.forEach((node) => {
    const col = depth.get(node.id) ?? 0;
    const row = perColumn.get(col) ?? 0;
    perColumn.set(col, row + 1);
    const computedX = PAD + col * COL_PITCH;
    const computedY = PAD + row * ROW_PITCH;
    const positioned =
      node.position &&
      Number.isFinite(node.position.x) &&
      Number.isFinite(node.position.y)
        ? { x: node.position.x, y: node.position.y }
        : { x: computedX, y: computedY };
    positions.set(node.id, positioned);
  });

  let maxX = 0;
  let maxY = 0;
  const nodeViews: WorkflowStageNodeView[] = nodes.map((node) => {
    const point = positions.get(node.id)!;
    maxX = Math.max(maxX, point.x + NODE_WIDTH);
    maxY = Math.max(maxY, point.y + NODE_HEIGHT);
    return {
      node,
      x: point.x,
      y: point.y,
      width: NODE_WIDTH,
      height: NODE_HEIGHT,
      tone: workflowStageTone(node.kind),
      hasIncoming: incoming.has(node.id),
      hasOutgoing: outgoing.has(node.id),
      selected: node.id === inputs.selectedNodeId,
      held: node.id === inputs.pendingNodeId,
      status: statusByNode.get(node.id),
      cost: inputs.costByBlock?.[node.id],
    };
  });

  const edgeViews: WorkflowStageEdgeView[] = [];
  edges.forEach((edge, index) => {
    const from = positions.get(edge.from);
    const to = positions.get(edge.to);
    if (!from || !to) return;
    const sx = from.x + NODE_WIDTH;
    const sy = from.y + NODE_HEIGHT / 2;
    const tx = to.x;
    const ty = to.y + NODE_HEIGHT / 2;
    const midX = (sx + tx) / 2;
    const path = `M ${sx} ${sy} C ${midX} ${sy} ${midX} ${ty} ${tx} ${ty}`;
    edgeViews.push({
      id: edge.id ?? `${edge.from}-${edge.to}-${index}`,
      from: edge.from,
      to: edge.to,
      branch: edge.branch,
      path,
      labelX: midX,
      labelY: (sy + ty) / 2 - 6,
    });
  });

  return {
    width: Math.max(MIN_WIDTH, Math.ceil(maxX + PAD)),
    height: Math.max(MIN_HEIGHT, Math.ceil(maxY + PAD)),
    nodes: nodeViews,
    edges: edgeViews,
    gates: nodes.filter((node) => node.kind === "human").length,
  };
}
