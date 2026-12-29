/**
 * @module for-angular/graph/components/graph-node-inspection
 * @summary Three-pane node split view for double-click CRUD (D3/G3-10..G3-12).
 * @description Renders the D3 split view for the current
 * `graphInspection.openNodeId()`: run inputs LEFT, the node's CRUD form
 * CENTER, run outputs RIGHT — all three populated after a run. The panel always
 * renders an explicit empty/failed state for a node that has run status but no
 * inspection payload, so it can never render nothing ("right now NOTHING APPEARS",
 * DECAF-50 §4.22 D3/G3-12). Boundary (workflow-input) nodes render the
 * editable workflow-input form as their CRUD center pane (G3-10/G3-13).
 */
import { Component, computed, inject, input, output, signal } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgDiagramModelService, type Node } from 'ng-diagram';
import {
  GraphVisualState,
  type GraphNodeInspectionPayload,
  type GraphNodeInstance,
  type GraphWorkflowDocument,
} from '@decaf-ts/as-graph/shared';
import { graphInspection } from '../../execution/GraphInspectionStore';
import { graphExecutionState } from '../../execution/GraphExecutionStateService';
import { GraphNodePinningService } from './graph-node-pinning.service';
import {
  DcfAlertComponent,
  DcfBadgeComponent,
  DcfButtonComponent,
  DcfCardComponent,
  DcfEmptyStateComponent,
  DcfIconComponent,
  DcfTabComponent,
} from '@decaf-ts/for-angular';
import { GraphNodeCatalogService } from '../../catalog/GraphNodeCatalogService';
import { GraphWorkflowDocumentStore } from '../../document/GraphWorkflowDocumentStore';
import { normalizeWorkflowInputValues, type WorkflowInputFieldDefinition } from '../../workflow-inputs';
import { GraphIoViewerComponent } from '../graph-io-viewer/graph-io-viewer.component';
import type { GraphNodeEditResult } from '../graph-node-edit-modal/graph-node-edit-modal.component';
import { GraphNodeInlineEditorComponent } from './graph-node-inline-editor.component';
import { GraphWorkflowInputEditorComponent } from './graph-workflow-input-editor.component';
import { GraphTranslateService } from '../../i18n/graph-translate.service';
import { GraphEngineCapabilityService } from '../../capabilities';
import { GraphNodeExecutionService, type GraphNodeExecutionMode } from '../../execution/GraphNodeExecutionService';
import { graphNodeStatusPillOf } from '../graph-node-template/graph-node-status';
import { graphIconNameOf } from '../graph-node-template/graph-icon';
import type { IGraphNodeInspectionTheme } from './theme';
import { graphNodeInspectionTheme, graphNodeInspectionTabsTheme } from './theme';

/** Run-result lifecycle the split view renders its run panes from (G3-12). */
export type GraphInspectionRunState = 'idle' | 'pending' | 'ready' | 'failed';

/** Structured validation issue surfaced by a run (G3-33). */
export interface GraphRunValidationIssue {
  path?: string;
  message: string;
  code?: string;
}

/** Tabs of the full-height node inspector dock (§4.3, UI8). */
type GraphInspectionTab = 'parameters' | 'settings' | 'docs' | 'output';

interface InspectionNodeMeta {
  title: string;
  sourceClass: string;
  kind: string;
  description: string;
}

interface NestedBodyNodeView {
  node: GraphNodeInstance;
  payload: GraphNodeInspectionPayload | null;
  state: string;
  derived: boolean;
}

/**
 * Visits every node of a workflow document, descending into nested loop bodies.
 */
function graphDocumentNodesDepthFirst(document: GraphWorkflowDocument, visit: (node: GraphNodeInstance) => void): void {
  for (const node of document.nodes) {
    visit(node);
    if (node.loop?.body) graphDocumentNodesDepthFirst(node.loop.body, visit);
  }
}

/**
 * Collects the body nodes a loop executes. Only direct nested bodies are
 * returned for the open loop; a nested loop's own body is shown under that
 * loop, not flattened into its parent.
 */
function graphLoopBodyNodesOf(node: GraphNodeInstance | null): GraphNodeInstance[] {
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
 */
function graphNestedBreakPayloadOf(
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

function nodeMeta(node: Node | undefined, nodeId: string): InspectionNodeMeta {
  const data = (node?.data ?? {}) as Record<string, unknown>;
  return {
    title: String(data['title'] ?? nodeId),
    sourceClass: String(data['sourceClass'] ?? nodeId),
    kind: String(data['kind'] ?? 'node'),
    description: String(data['description'] ?? ''),
  };
}

/**
 * Three-pane split view (D3/G3-10..G3-13, DECAF-50 §4.22): the CENTER pane is
 * the node's CRUD form (inline editor for member nodes, the editable
 * workflow-input form for boundary nodes), the LEFT pane is the run inputs and the
 * RIGHT pane is the run outputs (or the node error). A ran node without a
 * fetched payload renders explicit empty/failed states with a retry affordance,
 * never an empty panel. Both run panes reuse {@link GraphIoViewerComponent}
 * (JSON / table / raw).
 */
/**
 * Node inspection split view: renders the selected node's input and output
 * panes through {@link GraphIoViewerComponent} plus the inline and workflow
 * input editors, reading live run state from the document and catalog stores.
 * @category Graph
 */
@Component({
  selector: 'app-graph-node-inspection',
  standalone: true,
  imports: [
    DcfAlertComponent,
    DcfBadgeComponent,
    DcfButtonComponent,
    DcfCardComponent,
    DcfEmptyStateComponent,
    DcfIconComponent,
    DcfTabComponent,
    GraphIoViewerComponent,
    GraphNodeInlineEditorComponent,
    GraphWorkflowInputEditorComponent,
  ],
  templateUrl: './graph-node-inspection.component.html',
})
export class GraphNodeInspectionComponent {
  private readonly modelService = inject(NgDiagramModelService);
  private readonly documentStore = inject(GraphWorkflowDocumentStore, { optional: true });
  private readonly catalog = inject(GraphNodeCatalogService, { optional: true });
  private readonly i18n = inject(GraphTranslateService);
  private readonly capabilities = inject(GraphEngineCapabilityService);
  private readonly nodeExecution = inject(GraphNodeExecutionService);
  private readonly pinning = inject(GraphNodePinningService);

  /** The shared inspection store driving which node is shown. */
  protected get store(): typeof graphInspection {
    return graphInspection;
  }

  /** Run-result lifecycle state (drives the empty/failed run panes, G3-12). */
  readonly runState = input<GraphInspectionRunState>('idle');
  /** Structured validation issues surfaced by the run (G3-33). */
  readonly validationIssues = input<GraphRunValidationIssue[]>([]);
  /** The renderer's editable workflow-input form (boundary CRUD, G3-13). */
  readonly workflowInputForm = input<FormGroup | null>(null);
  /** The renderer's workflow-input field definitions (boundary CRUD, G3-13). */
  readonly workflowInputFields = input<WorkflowInputFieldDefinition[]>([]);
  /** Whether the surrounding renderer dock is expanded to its maximum width. */
  readonly dockExpanded = input<boolean>(false);

  /** Re-fetch the run result when a pane renders the failed state (G3-33). */
  readonly retryEvent = output<void>();
  /** Requests the surrounding renderer to expand/collapse the dock from the header. */
  readonly expandEvent = output<void>();

  /** Payload of the currently-open node, or `null` when no payload landed. */
  protected readonly payload = this.store.openPayload;

  /**
   * Active inspector tab. Opening a node that already carries run data defaults
   * to Output; a node without a payload defaults to Parameters so the editor is
   * the first thing the user sees. An explicit tab choice overrides the default.
   */
  private readonly activeTabOverride = signal<GraphInspectionTab | null>(null);
  protected readonly activeTab = computed<GraphInspectionTab>(
    () => this.activeTabOverride() ?? (this.payload() ? 'output' : 'parameters')
  );
  /** Tailwind class map of the inspection panel (`theme.ts`). */
  protected readonly theme: IGraphNodeInspectionTheme = graphNodeInspectionTheme;
  /** Theme override of the kit tab component used by the panel (`theme.ts`). */
  protected readonly tabsTheme = graphNodeInspectionTabsTheme;
  /** Panel tabs, in display order: Parameters, Settings and Output left; Docs pushed right. */
  protected readonly tabs = [
    { title: 'Parameters', value: 'parameters' },
    { title: 'Settings', value: 'settings' },
    { title: 'Output', value: 'output' },
    { title: 'Docs', value: 'docs', icon: 'external-link' },
  ];
  /** Index of {@link activeTab} in {@link tabs}. */
  protected readonly activeTabIndex = computed(() =>
    this.tabs.findIndex((tab) => tab.value === this.activeTab())
  );

  /** Selects a tab in the node inspector dock. */
  protected setActiveTab(tab: GraphInspectionTab): void {
    this.activeTabOverride.set(tab);
  }

  /**
   * Selects the inspector tab from the kit tab component's change event.
   * @param item - Activated tab item; its `value` is the tab identifier.
   * @return {void} Does not return a value.
   */
  protected onTabChange(item: { value?: string }): void {
    const value = item.value;
    if (value === 'parameters' || value === 'settings' || value === 'docs' || value === 'output') {
      this.setActiveTab(value);
    }
  }

  /** Requests the surrounding dock to toggle its expanded width. */
  protected requestExpand(): void {
    this.expandEvent.emit();
  }

  /** Canvas node the split view is showing, when it is still on canvas. */
  protected readonly openNode = computed<Node | undefined>(() => {
    const nodeId = this.store.openNodeId();
    if (!nodeId) return undefined;
    return this.modelService.nodes().find((node) => node.id === nodeId);
  });

  /** Resolved identity (title / source class / kind) of the open node. */
  protected readonly meta = computed<InspectionNodeMeta | null>(() => {
    const nodeId = this.store.openNodeId();
    if (!nodeId) return null;
    return nodeMeta(this.openNode(), nodeId);
  });

  /** Display title of the open node (falls back to the node id). */
  protected readonly nodeTitle = computed(() => this.meta()?.title ?? this.store.openNodeId() ?? '');

  /** Documentation blurb for the open node kind (node data, then manifest). */
  protected readonly nodeDescription = computed(() => {
    const fromData = this.meta()?.description ?? '';
    if (fromData) return fromData;
    const kind = this.meta()?.kind ?? '';
    const manifest = kind ? (this.catalog?.get(kind) as { description?: unknown } | undefined) : undefined;
    return typeof manifest?.description === 'string' ? manifest.description : '';
  });

  /** Whether the selected engine allows editing/saving the workflow. */
  protected readonly canEditWorkflow = this.capabilities.canUpdateWorkflow;

  /** Whether the open node can be removed from the document (members only). */
  protected readonly canDelete = computed(() => this.canEditWorkflow() && !this.isBoundary() && !!this.nodeInstance());

  /** Localized read-only notice shown when the engine blocks editing. */
  protected readonly readonlyTitle = computed(() =>
    this.i18n.key('graph.editor.node.readonly.title', 'Editing disabled')
  );

  /** Localized read-only explanation shown when the engine blocks editing. */
  protected readonly readonlyBody = computed(() =>
    this.i18n.key('graph.editor.node.readonly.body', 'The selected engine does not support editing workflows.')
  );

  /** Execution state of the open node, rendered in the header badge. */
  protected readonly nodeState = computed(() => {
    const payload = this.payload();
    if (payload) return String(payload.state ?? '');
    return String(this.runState() === 'ready' ? 'succeeded' : this.runState());
  });

  /** Whether the open node is pinned in the canonical document (D4/UI2). */
  protected readonly isPinned = computed(() => this.nodeInstance()?.pinned !== undefined);

  /** Whether the open node is disabled in the canonical document (UI2/P1-11). */
  protected readonly isDisabled = computed(() => this.nodeInstance()?.disabled === true);

  /**
   * Status pill (UI2/P1-11): the open node's run state folded onto
   * `idle | running | success | error | skipped | pinned`, with the canonical
   * pin state filling in when the node has not run.
   */
  protected readonly statusPill = computed(() => {
    const pill = graphNodeStatusPillOf(this.nodeState(), this.isPinned());
    return {
      state: pill.state,
      label: this.i18n.key(`graph.editor.node.status.${pill.state}`, pill.label),
    };
  });

  /** Semantic badge colour of the open node's status pill. */
  protected readonly statusBadgeColor = computed<
    'success' | 'error' | 'warning' | 'info' | 'primary' | 'light'
  >(() => {
    switch (this.statusPill().state) {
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
  });

  /** Tabler icon paired with the status label so status never relies on colour alone (OD11). */
  protected readonly statusBadgeIcon = computed(() => {
    switch (this.statusPill().state) {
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
  });

  /** Tabler icon name shown in the header tile for the open node; aliases unknown names and falls back to `puzzle`. */
  protected readonly headerIconName = computed(() => {
    const data = (this.openNode()?.data ?? {}) as {
      iconReference?: { type?: string; name?: string };
      icon?: unknown;
    };
    const reference = data.iconReference;
    const name =
      reference?.type === 'catalogue' && reference.name
        ? reference.name
        : typeof data.icon === 'string'
          ? data.icon
          : '';
    return graphIconNameOf(name) ?? 'puzzle';
  });

  /**
   * Semantic badge colour for a nested loop body node state.
   * @param state - Nested node run state label.
   * @return {'success' | 'error' | 'warning' | 'light' | 'info'} Badge colour.
   */
  protected nestedBadgeColor(
    state: string
  ): 'success' | 'error' | 'warning' | 'light' | 'info' {
    if (state === 'success' || state === 'succeeded') return 'success';
    if (state === 'error' || state === 'failed') return 'error';
    if (state === 'break' || state === 'blocked') return 'warning';
    if (state === 'running') return 'info';
    return 'light';
  }

  /** Localized disable-toggle label (`Disable node`/`Enable node`). */
  protected readonly disableLabel = computed(() =>
    this.isDisabled()
      ? this.i18n.key('graph.editor.node.enable', 'Enable node')
      : this.i18n.key('graph.editor.node.disable', 'Disable node')
  );

  /** Boundary role of the open node (`input`/`output`), or `null` for members. */
  protected readonly boundaryRole = computed<'input' | 'output' | null>(() => {
    const role = (this.openNode()?.data as { role?: string } | undefined)?.role;
    return role === 'input' || role === 'output' ? role : null;
  });

  /** Whether the open node is a workflow-boundary badge (G3-10). */
  protected readonly isBoundary = computed(() => this.boundaryRole() !== null);

  /** Boundary property (workflow input/output id) of the open node. */
  protected readonly boundaryProperty = computed(() =>
    String((this.openNode()?.data as { property?: string } | undefined)?.property ?? '')
  );

  /** Boundary node's current value (read-only for output boundaries). */
  protected readonly boundaryValue = computed(() => (this.openNode()?.data as { value?: unknown } | undefined)?.value);

  /** Workflow-input field definition matching the open boundary node. */
  protected readonly boundaryField = computed<WorkflowInputFieldDefinition | null>(() => {
    const property = this.boundaryProperty();
    if (!property) return null;
    return this.workflowInputFields().find((field) => field.property === property || field.path === property) ?? null;
  });

  /** Canonical node instance of the open node, when it is a member node. */
  protected readonly nodeInstance = computed(() => {
    const nodeId = this.store.openNodeId();
    if (!nodeId) return null;
    return this.documentStore?.document()?.nodes.find((node) => node.id === nodeId) ?? null;
  });

  /** Manifest parameter definitions of the open node's kind (CRUD rows). */
  protected readonly parameterDefs = computed(() => this.catalog?.get(this.meta()?.kind ?? '')?.parameters ?? []);

  /** Nested body nodes the open loop executes, with their review payloads. */
  protected readonly nestedBodyNodes = computed<NestedBodyNodeView[]>(() => {
    const bodyNodes = graphLoopBodyNodesOf(this.nodeInstance());
    if (!bodyNodes.length) return [];
    const inspections = this.store.inspections();
    const loopPayload = this.payload();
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
  });

  /** Nested body node the reviewer expanded, or `null`. */
  protected readonly expandedNestedNodeId = signal<string | null>(null);

  /** Whether a nested body node's run panes are expanded. */
  protected isNestedExpanded(nodeId: string): boolean {
    return this.expandedNestedNodeId() === nodeId;
  }

  /** Toggles a nested body node's run panes. */
  protected toggleNestedNode(nodeId: string): void {
    this.expandedNestedNodeId.update((current) => (current === nodeId ? null : nodeId));
  }

  /** Display title of a nested body node. */
  protected nestedNodeTitle(node: GraphNodeInstance): string {
    const title = (node.parameters as Record<string, unknown> | undefined)?.['title'];
    return typeof title === 'string' && title ? title : node.id;
  }

  /** Whether a run payload exists for the open node (G3-12). */
  protected readonly hasPayload = computed(() => this.payload() !== null);

  /**
   * R4-8: whether the split view renders its run panes. A node that has run
   * (or whose result is still being fetched) shows run inputs LEFT and run
   * outputs RIGHT; a node that has not run shows the same split view with only
   * the CRUD center pane, so un-ran and ran nodes share one editor surface.
   */
  protected readonly showRunPanes = computed(() => this.hasPayload() || this.runState() !== 'idle');

  /** Whether the open node's run result fetch failed (G3-12/G3-33). */
  protected readonly runFailed = computed(() => this.runState() === 'failed');

  /**
   * Explicit empty-state reason for a run pane: a node with run status but no
   * fetched payload renders this instead of nothing (G3-12).
   */
  protected readonly emptyReason = computed(() => {
    if (this.runState() === 'pending') return 'Fetching the run result…';
    if (this.runState() === 'failed') return 'The run result could not be fetched.';
    return 'No run data recorded for this node.';
  });

  /** Closes the inspector dock. */
  protected close(): void {
    this.expandedNestedNodeId.set(null);
    this.activeTabOverride.set(null);
    this.store.close();
  }

  /**
   * UI2/P1-11 disable toggle: writes `disabled` through the canonical document
   * command path (`node.update`), never a component-local flag.
   */
  protected toggleDisabled(): void {
    const nodeId = this.store.openNodeId();
    if (!this.canEditWorkflow() || !nodeId || this.isBoundary() || !this.nodeInstance()) return;
    try {
      this.documentStore?.updateNode(nodeId, { disabled: !this.isDisabled() });
    } catch (error) {
      console.warn('[GraphNodeInspectionComponent] node disable write skipped', error);
    }
  }

  /** Removes the open member node from the document through the store command. */
  protected deleteNode(): void {
    const nodeId = this.store.openNodeId();
    if (!this.canEditWorkflow() || !nodeId || !this.canDelete()) return;
    try {
      this.documentStore?.removeNode(nodeId);
    } catch (error) {
      console.warn('[GraphNodeInspectionComponent] node delete skipped', error);
      return;
    }
    this.close();
  }

  /** Requests a run-result re-fetch from the page (G3-33 retry affordance). */
  protected requestRetry(): void {
    this.retryEvent.emit();
  }

  protected readonly canTestStep = this.capabilities.canTestStep;

  protected readonly canDebugNode = computed(() => this.canTestStep() && !this.isBoundary() && !!this.nodeInstance());

  /** Whether the selected engine allows n8n-style run-data pinning (P1-13 gate). */
  protected readonly canPinNodes = this.capabilities.canPinNodes;

  /** Run that produced the open node's data — the pin API's addressing key. */
  protected readonly pinRunId = computed(() => this.payload()?.runId ?? null);

  /**
   * Whether the open node exposes the Pin/Unpin control: pinning needs a
   * completed run result, a member node, and an engine that supports pinning.
   */
  protected readonly canPinNode = computed(
    () => this.canPinNodes() && !this.isBoundary() && !!this.nodeInstance() && !!this.pinRunId()
  );

  /**
   * Whether the open node's run data is pinned. The user's own pin/unpin action
   * (service override) wins; otherwise the run-state store's `pinned` flag
   * fills in for a live run that emitted `node.pinned`.
   */
  protected readonly isEnginePinned = computed(() => {
    const nodeId = this.store.openNodeId();
    if (!nodeId) return false;
    const fallback = graphExecutionState.nodeStates()[nodeId]?.pinned === true;
    return this.pinning.isPinned(nodeId, fallback);
  });

  /** Whether a pin/unpin request is in flight for the open node. */
  protected readonly pinPending = computed(() => {
    const nodeId = this.store.openNodeId();
    return !!nodeId && this.pinning.isPending(nodeId);
  });

  /** Localized Pin/Unpin toggle label reflecting the current pin state. */
  protected readonly pinLabel = computed(() =>
    this.isEnginePinned()
      ? this.i18n.key('graph.editor.node.unpin', 'Unpin')
      : this.i18n.key('graph.editor.node.pin', 'Pin')
  );

  /** Localized visible "Pinned" indicator label. */
  protected readonly pinnedLabel = computed(() => this.i18n.key('graph.editor.node.pinned', 'Pinned'));

  /** Last pin/unpin failure message, when the latest call failed. */
  protected readonly pinError = this.pinning.lastError;

  /**
   * UI11 pin/unpin control driven by the P1-03 engine pinning API: pins the
   * open node's run data for reuse (or releases it). Addressed against the run
   * that produced the data, never a component-local or document flag.
   */
  protected togglePin(): void {
    const nodeId = this.store.openNodeId();
    const runId = this.pinRunId();
    if (!nodeId || !runId || !this.canPinNode() || this.pinPending()) return;
    const request = this.isEnginePinned() ? this.pinning.unpin(runId, nodeId) : this.pinning.pin(runId, nodeId);
    void request.catch(() => undefined);
  }

  protected readonly isFailedNode = computed(() => this.nodeState() === GraphVisualState.FAILED);

  protected readonly debugRunning = this.nodeExecution.isRunning;
  protected readonly debugError = this.nodeExecution.lastError;

  protected readonly testStepLabel = computed(() => this.i18n.key('graph.editor.node.test-step', 'Test step'));

  protected readonly runFromNodeLabel = computed(() =>
    this.i18n.key('graph.editor.node.run-from-node', 'Run from node')
  );

  protected readonly retryFromFailedLabel = computed(() =>
    this.i18n.key('graph.editor.node.retry-from-failed', 'Retry from failed node')
  );

  protected runTestStep(): void {
    void this.executeDebug('test');
  }

  protected runFromNode(): void {
    void this.executeDebug('from-node');
  }

  protected retryFromFailedNode(): void {
    void this.executeDebug('retry');
  }

  private async executeDebug(mode: GraphNodeExecutionMode): Promise<void> {
    const nodeId = this.store.openNodeId();
    const document = this.documentStore?.document();
    if (!nodeId || !document || this.debugRunning()) return;
    const inputs = this.workflowInputsForDebug(document);
    try {
      const result =
        mode === 'test'
          ? await this.nodeExecution.testStep(document, nodeId, { inputs })
          : mode === 'retry'
            ? await this.nodeExecution.retryFromFailed(document, nodeId, { inputs })
            : await this.nodeExecution.runFromNode(document, nodeId, { inputs });
      if (result) this.activeTabOverride.set('output');
    } catch {
      return;
    }
  }

  private workflowInputsForDebug(document: GraphWorkflowDocument): Record<string, unknown> {
    const form = this.workflowInputForm();
    const fields = this.workflowInputFields();
    if (form && fields.length) {
      return normalizeWorkflowInputValues(fields, form.getRawValue() as Record<string, unknown>);
    }
    const inputs: Record<string, unknown> = {};
    for (const port of document.inputs ?? []) {
      if (port.defaultValue !== undefined) inputs[port.id] = port.defaultValue;
    }
    return inputs;
  }

  /** Dispatches the inline CRUD form's patch into the canonical document. */
  protected onInlineSave(result: GraphNodeEditResult): void {
    const store = this.documentStore;
    if (!store) return;
    try {
      store.updateNode(result.nodeId, {
        inputBindings: result.inputBindings,
        parameters: result.parameters,
        ...(result.disabled !== undefined ? { disabled: result.disabled } : {}),
        ...(result.metadata && Object.keys(result.metadata).length ? { metadata: result.metadata } : {}),
      });
    } catch (error) {
      console.warn('[GraphNodeInspectionComponent] inline document write skipped', error);
    }
  }
}
