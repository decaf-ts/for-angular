/**
 * @module for-angular/graph/components/graph-node-template/graph-node-status
 * @summary Node status-pill projection for the graph editor (UI2, P1-11).
 * @description Resolves a node's run state and document-carried pin state into
 * the single status-pill vocabulary the canvas face and the inspector dock
 * render: `idle | running | success | error | skipped | pinned`. The pill is a
 * presentation projection only; the authority stays the canonical document
 * (pin/disabled) and the run-state store (execution status).
 */

/**
 * The status-pill vocabulary (UI2, 09-ui-expert-review §4.3).
 */
export type GraphNodeStatusPillState = 'idle' | 'running' | 'success' | 'error' | 'skipped' | 'pinned';

/** One resolved status pill: the machine state plus its English fallback label. */
export interface GraphNodeStatusPill {
  state: GraphNodeStatusPillState;
  label: string;
}

const GRAPH_NODE_STATUS_PILL_LABELS: Record<GraphNodeStatusPillState, string> = {
  idle: 'Idle',
  running: 'Running',
  success: 'Success',
  error: 'Error',
  skipped: 'Skipped',
  pinned: 'Pinned',
};

/**
 * Engine/visual execution statuses that override the pin/idle fallback. Blocked,
 * pending and idle are not pill states (UI2 defines no queued/blocked pill), so
 * they fall through to `pinned` when the document pins the node, else `idle` —
 * the node face still renders its own blocked/pending visual state.
 */
const GRAPH_NODE_RUN_STATUS_TO_PILL: Record<string, GraphNodeStatusPillState> = {
  running: 'running',
  failed: 'error',
  succeeded: 'success',
  cached: 'success',
  skipped: 'skipped',
};

/**
 * Resolves a node's status pill (UI2). Precedence is run state first — an active
 * or finished run is more specific than the pin — then the document pin state,
 * then `idle`. A pinned node that has not run shows `pinned`.
 * @param status - Execution status from the run-state store, when present.
 * @param pinned - Whether the canonical document carries a pin state for the node.
 * @returns {GraphNodeStatusPill} the pill state and English fallback label.
 */
export function graphNodeStatusPillOf(status: string | null | undefined, pinned: boolean): GraphNodeStatusPill {
  const normalized = String(status ?? '')
    .trim()
    .toLowerCase();
  const mapped = GRAPH_NODE_RUN_STATUS_TO_PILL[normalized];
  if (mapped) {
    return { state: mapped, label: GRAPH_NODE_STATUS_PILL_LABELS[mapped] };
  }
  if (pinned) {
    return { state: 'pinned', label: GRAPH_NODE_STATUS_PILL_LABELS.pinned };
  }
  return { state: 'idle', label: GRAPH_NODE_STATUS_PILL_LABELS.idle };
}
