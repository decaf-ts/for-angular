/**
 * @module for-angular/graph/components/graph-node-shared/graph-node-inspection-state
 * @summary Shared run-view state logic for the node inspection dock and the three-column node view.
 * @description Pure projections both node surfaces read from the canonical document,
 * catalogue and `graphInspection` store: the open node's identity meta, the run-view
 * state (`hasPayload`, `showRunPanes`, `runFailed`, resolved run state and empty
 * reason), the status pill badge colour and icon, the loop body nodes with their
 * payloads, inline-save patches and debug workflow inputs. Keeping one copy here stops
 * the sidebar (`ngx-decaf-graph-node-inspection`) and the three-column view
 * (`ngx-decaf-graph-node-view`) from drifting apart.
 */
import type { FormGroup } from '@angular/forms';
import type { Node } from 'ng-diagram';
import {
  GraphVisualState,
  type GraphNodeInspectionPayload,
  type GraphNodeInstance,
  type GraphWorkflowDocument,
} from '@decaf-ts/as-graph/shared';
import { normalizeWorkflowInputValues, type WorkflowInputFieldDefinition } from '../../workflow-inputs';
import type { GraphNodeEditResult } from '../graph-node-edit-modal/graph-node-edit-modal.component';
import type { GraphNodeStatusPillState } from '../graph-node-template/graph-node-status';
import { graphNodeStatusPillOf } from '../graph-node-template/graph-node-status';

/** Run-result lifecycle the node surfaces render their run panes from (G3-12). */
export type GraphInspectionRunState = 'idle' | 'pending' | 'ready' | 'failed';

/** Structured validation issue surfaced by a run (G3-33). */
export interface GraphRunValidationIssue {
  path?: string;
  message: string;
  code?: string;
}

/** Resolved identity (title / source class / kind / description) of a node. */
export interface IGraphNodeMeta {
  title: string;
  sourceClass: string;
  kind: string;
  description: string;
}

/** One loop body node with the run payload it can be reviewed from. */
export interface IGraphNestedBodyNodeView {
  node: GraphNodeInstance;
  payload: GraphNodeInspectionPayload | null;
  state: string;
  derived: boolean;
}

/** Locale key plus its English fallback, resolved by the rendering surface. */
export interface IGraphLocaleText {
  key: string;
  fallback: string;
}

/** Run-view state shared by the node surfaces for the open node. */
export interface IGraphNodeRunView {
  hasPayload: boolean;
  showRunPanes: boolean;
  runFailed: boolean;
  state: string;
  emptyReason: IGraphLocaleText;
}

/** Semantic badge colour for a status pill state. */
export type GraphNodeStatusBadgeColor = 'success' | 'error' | 'warning' | 'info' | 'primary' | 'light';

/** Patch the inline editor's result writes into the canonical document. */
export interface IGraphNodeInlineSavePatch {
  inputBindings: GraphNodeEditResult['inputBindings'];
  parameters: GraphNodeEditResult['parameters'];
  disabled?: boolean;
  metadata?: GraphNodeEditResult['metadata'];
}

/**
 * Visits every node of a workflow document, descending into nested loop bodies.
 * @param document - Workflow document whose nodes are visited.
 * @param visit - Callback invoked for every node, outer nodes first.
 */
export function graphDocumentNodesDepthFirst(
  document: GraphWorkflowDocument,
  visit: (node: GraphNodeInstance) => void
): void {
  for (const node of document.nodes) {
    visit(node);
    if (node.loop?.body) graphDocumentNodesDepthFirst(node.loop.body, visit);
  }
}

/**
 * Collects the body nodes a loop executes. Only direct nested bodies are
 * returned for the open loop; a nested loop's own body is shown under that
 * loop, not flattened into its parent.
 * @param node - Open loop node instance, when any.
 * @returns {GraphNodeInstance[]} Body nodes in depth-first document order.
 */
export function graphLoopBodyNodesOf(node: GraphNodeInstance | null): GraphNodeInstance[] {
  const body = node?.loop?.body;
  if (!body) return [];
  const nodes: GraphNodeInstance[] = [];
  graphDocumentNodesDepthFirst(body, (member) => nodes.push(member));
  return nodes;
}

/**
 * Derives the `core.flow.break` inspection payload from the enclosing loop's
 * run result. The break node carries `value` on its `GraphBreakSignal`, and the
 * loop appends that value to its collected results, so the carried value is the
 * last collected result when the loop reports `broken: true`. Break declares no
 * output port, so the payload carries inputs only.
 * @param node - Candidate break node.
 * @param loopPayload - Run payload of the enclosing loop node.
 * @returns {GraphNodeInspectionPayload | null} Derived payload, or `null` when not applicable.
 */
export function graphNestedBreakPayloadOf(
  node: GraphNodeInstance,
  loopPayload: GraphNodeInspectionPayload | null
): GraphNodeInspectionPayload | null {
  if (node.kind !== 'core.flow.break' || !loopPayload) return null;
  const outputs = (loopPayload.outputs ?? {}) as Record<string, unknown>;
  if (outputs['broken'] !== true) return null;
  const collected = outputs['completed'] ?? outputs['results'];
  const value = Array.isArray(collected) ? collected[collected.length - 1] : collected;
  return {
    runId: loopPayload.runId,
    workflowId: loopPayload.workflowId,
    nodeId: node.id,
    state: GraphVisualState.SUCCEEDED,
    inputs: { value },
  };
}

/**
 * Maps loop body nodes onto their review payloads: a direct inspection payload
 * when present, otherwise the payload a break node derives from the enclosing
 * loop result.
 * @param bodyNodes - Body nodes of the open loop.
 * @param inspections - Inspection payloads keyed by node id.
 * @param loopPayload - Run payload of the enclosing loop node.
 * @returns {IGraphNestedBodyNodeView[]} One view entry per body node.
 */
export function graphNestedBodyNodesOf(
  bodyNodes: GraphNodeInstance[],
  inspections: Record<string, GraphNodeInspectionPayload>,
  loopPayload: GraphNodeInspectionPayload | null
): IGraphNestedBodyNodeView[] {
  return bodyNodes.map((node) => {
    const direct = inspections[node.id] ?? null;
    const derived = direct ? null : graphNestedBreakPayloadOf(node, loopPayload);
    const payload = direct ?? derived;
    return {
      node,
      payload,
      state: derived ? 'break' : String(payload?.state ?? (node.kind === 'core.flow.break' ? 'break' : 'nested')),
      derived: derived !== null,
    };
  });
}

/**
 * Resolves the identity meta (title, source class, kind, description) of a
 * canvas node, falling back to the node id.
 * @param node - Canvas node, when still on canvas.
 * @param nodeId - Open node id used as fallback.
 * @returns {IGraphNodeMeta} Resolved node identity.
 */
export function graphNodeMetaOf(node: Node | undefined, nodeId: string): IGraphNodeMeta {
  const data = (node?.data ?? {}) as Record<string, unknown>;
  return {
    title: String(data['title'] ?? nodeId),
    sourceClass: String(data['sourceClass'] ?? nodeId),
    kind: String(data['kind'] ?? 'node'),
    description: String(data['description'] ?? ''),
  };
}

/**
 * Derives the locale key of the explicit empty-state reason for a run pane.
 * @param runState - Run-result lifecycle state.
 * @returns {IGraphLocaleText} Locale key plus English fallback.
 */
export function graphNodeEmptyReasonOf(runState: GraphInspectionRunState): IGraphLocaleText {
  if (runState === 'pending') {
    return { key: 'graph.editor.node.empty.pending', fallback: 'Fetching the run result…' };
  }
  if (runState === 'failed') {
    return { key: 'graph.editor.node.empty.failed', fallback: 'The run result could not be fetched.' };
  }
  return { key: 'graph.editor.node.empty.idle', fallback: 'No run data recorded for this node.' };
}

/**
 * Resolves the run-view state of the open node from its payload and the
 * run-result lifecycle: whether a payload landed, whether run panes show (R4-8:
 * a node that has run or is still fetching shows its run panes), whether the
 * fetch failed, the display state and the explicit empty-state reason.
 * @param payload - Inspection payload of the open node, or `null`.
 * @param runState - Run-result lifecycle state.
 * @returns {IGraphNodeRunView} Resolved run-view state.
 */
export function graphNodeRunViewOf(
  payload: GraphNodeInspectionPayload | null,
  runState: GraphInspectionRunState
): IGraphNodeRunView {
  const hasPayload = payload !== null;
  return {
    hasPayload,
    showRunPanes: hasPayload || runState !== 'idle',
    runFailed: runState === 'failed',
    state: payload ? String(payload.state ?? '') : String(runState === 'ready' ? 'succeeded' : runState),
    emptyReason: graphNodeEmptyReasonOf(runState),
  };
}

/**
 * Resolves the status pill of a node for a surface, localizing its label.
 * @param state - Execution state (payload or run state).
 * @param pinned - Whether the canonical document pins the node.
 * @param resolve - Locale resolver `(key, fallback) => string`.
 * @returns {{ state: GraphNodeStatusPillState; label: string }} Pill state and label.
 */
export function graphNodeStatusPillViewOf(
  state: string | null | undefined,
  pinned: boolean,
  resolve: (key: string, fallback: string) => string
): { state: GraphNodeStatusPillState; label: string } {
  const pill = graphNodeStatusPillOf(state, pinned);
  return {
    state: pill.state,
    label: resolve(`graph.editor.node.status.${pill.state}`, pill.label),
  };
}

/**
 * Semantic badge colour of a status pill state.
 * @param state - Status pill state.
 * @returns {GraphNodeStatusBadgeColor} Badge colour.
 */
export function graphNodeStatusBadgeColorOf(state: GraphNodeStatusPillState): GraphNodeStatusBadgeColor {
  switch (state) {
    case 'success':
      return 'success';
    case 'error':
      return 'error';
    case 'running':
      return 'info';
    case 'pinned':
      return 'primary';
    default:
      return 'light';
  }
}

/**
 * Tabler icon paired with a status pill state so status never relies on colour alone (OD11).
 * @param state - Status pill state.
 * @returns {string} Tabler icon name.
 */
export function graphNodeStatusBadgeIconOf(state: GraphNodeStatusPillState): string {
  switch (state) {
    case 'running':
      return 'loader-2';
    case 'success':
      return 'check';
    case 'error':
      return 'x';
    case 'pinned':
      return 'pin';
    case 'skipped':
      return 'minus';
    default:
      return 'circle-dot';
  }
}

/**
 * Builds the canonical document patch an inline-editor save writes through
 * `GraphWorkflowDocumentStore.updateNode`.
 * @param result - Patch emitted by the inline editor.
 * @returns {IGraphNodeInlineSavePatch} Patch for `updateNode`.
 */
export function graphNodeInlineSavePatchOf(result: GraphNodeEditResult): IGraphNodeInlineSavePatch {
  return {
    inputBindings: result.inputBindings,
    parameters: result.parameters,
    ...(result.disabled !== undefined ? { disabled: result.disabled } : {}),
    ...(result.metadata && Object.keys(result.metadata).length ? { metadata: result.metadata } : {}),
  };
}

/**
 * Collects the workflow input values a debug run submits: the renderer's bound
 * workflow-input form when present, otherwise the document input defaults.
 * @param document - Canonical workflow document.
 * @param form - Renderer's workflow-input form, when bound.
 * @param fields - Renderer's workflow-input field definitions.
 * @returns {Record<string, unknown>} Input values keyed by input id.
 */
export function graphNodeWorkflowInputsForDebug(
  document: GraphWorkflowDocument,
  form: FormGroup | null,
  fields: WorkflowInputFieldDefinition[]
): Record<string, unknown> {
  if (form && fields.length) {
    return normalizeWorkflowInputValues(fields, form.getRawValue() as Record<string, unknown>);
  }
  const inputs: Record<string, unknown> = {};
  for (const port of document.inputs ?? []) {
    if (port.defaultValue !== undefined) inputs[port.id] = port.defaultValue;
  }
  return inputs;
}
