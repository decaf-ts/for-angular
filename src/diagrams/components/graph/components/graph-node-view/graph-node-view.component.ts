/**
 * @module for-angular/graph/components/graph-node-view
 * @summary Three-column node view for the graph editor (`graph-node-view`).
 * @description n8n-style node details view: input column (run inputs) | center column (node
 * settings: Parameters and Settings tabs, Docs from the header link) | output column (run outputs
 * or error, loop body nodes below). Like n8n it always renders three columns, also for a node that
 * has not run (the side columns show empty states); trigger nodes have no input column. The center
 * column resizes by dragging either edge, moves by its top drag tab, resets on double-click and resizes from
 * the keyboard (arrow keys on its `role="separator"` handles). The Parameters/Settings tabs
 * follow the kit tab contract (ARIA tablist/tab/tabpanel with `aria-controls` and
 * `aria-labelledby`, roving `tabindex`, ArrowLeft/ArrowRight, Home/End and Enter/Space). Widths persist in `localStorage`
 * per pane type and never persist before the container is measured. Below 900px the columns stack.
 * The component fills its host and never imports the dialog host: `ngx-decaf-graph-renderer` projects it
 * inside `ngx-decaf-dialog` when `graphInspection.dialogNodeId()` is set (double-click or Enter on a
 * member node or boundary badge), while the existing sidebar (`ngx-decaf-graph-node-inspection`) keeps
 * working from its own `graphInspection.openNodeId()` intent.
 */
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import type { FormGroup } from '@angular/forms';
import { NgDiagramModelService, type Node } from 'ng-diagram';
import { GraphVisualState, type GraphNodeInstance } from '@decaf-ts/as-graph/shared';
import { DcfAlertComponent, DcfBadgeComponent, DcfButtonComponent, DcfIconComponent } from '@decaf-ts/for-angular';
import { graphInspection } from '../../execution/GraphInspectionStore';
import { graphExecutionState } from '../../execution/GraphExecutionStateService';
import { GraphNodePinningService } from '../graph-node-inspection/graph-node-pinning.service';
import { GraphNodeCatalogService } from '../../catalog/GraphNodeCatalogService';
import { GraphWorkflowDocumentStore } from '../../document/GraphWorkflowDocumentStore';
import { GraphTranslateService } from '../../i18n/graph-translate.service';
import { GraphEngineCapabilityService } from '../../capabilities';
import { GraphNodeExecutionService, type GraphNodeExecutionMode } from '../../execution/GraphNodeExecutionService';
import { GraphIoViewerComponent } from '../graph-io-viewer/graph-io-viewer.component';
import { graphIoErrorAlertTheme } from '../graph-io-viewer/theme';
import type { GraphNodeEditResult } from '../graph-node-edit-modal/graph-node-edit-modal.component';
import { GraphNodeInlineEditorComponent } from '../graph-node-inspection/graph-node-inline-editor.component';
import { GraphWorkflowInputEditorComponent } from '../graph-node-inspection/graph-workflow-input-editor.component';
import {
  graphLoopBodyNodesOf,
  graphNestedBodyNodesOf,
  graphNodeInlineSavePatchOf,
  graphNodeMetaOf,
  graphNodeRunViewOf,
  graphNodeStatusBadgeColorOf,
  graphNodeStatusBadgeIconOf,
  graphNodeStatusPillViewOf,
  graphNodeWorkflowInputsForDebug,
  type GraphInspectionRunState,
  type GraphRunValidationIssue,
  type IGraphNodeMeta,
  type IGraphNestedBodyNodeView,
} from '../graph-node-shared/graph-node-inspection-state';
import { graphIconNameOf } from '../graph-node-template/graph-icon';
import { isTriggerPaletteEntry } from '../graph-renderer/graph-node-picker';
import type { WorkflowInputFieldDefinition } from '../../workflow-inputs';
import {
  GRAPH_NODE_VIEW_DEFAULT_INPUTLESS_WIDTH,
  GRAPH_NODE_VIEW_DEFAULT_MAIN_WIDTH,
  GRAPH_NODE_VIEW_DEFAULT_WIDE_WIDTH,
  GRAPH_NODE_VIEW_MIN_MAIN_WIDTH,
  GRAPH_NODE_VIEW_MIN_SIDE_CONTENT_WIDTH,
  GRAPH_NODE_VIEW_MIN_SIDE_WIDTH,
  GRAPH_NODE_VIEW_RESIZE_STEP,
  GRAPH_NODE_VIEW_STACK_BREAKPOINT,
  GRAPH_NODE_VIEW_STORAGE_PREFIX,
  graphNodeViewTheme,
  type GraphNodeViewPaneType,
  type GraphNodeViewResizeSide,
  type GraphNodeViewTab,
  type IGraphNodeViewSize,
  type IGraphNodeViewTheme,
} from './theme';

/** Fallback container width used before the host is measured. */
const GRAPH_NODE_VIEW_FALLBACK_WIDTH = 1024;
/** Node kind that uses the wide center column (code editor). */
const GRAPH_NODE_VIEW_WIDE_KIND = 'core.utility.code';
/** Counter producing one unique tab/panel DOM id prefix per mounted view. */
let graphNodeViewTabSetCounter = 0;

/** In-flight edge resize drag of the center column. */
interface IGraphNodeViewResizeDrag {
  side: GraphNodeViewResizeSide;
  startX: number;
  initial: IGraphNodeViewSize;
  width: number;
}

/** In-flight move drag of the center column by its top handle. */
interface IGraphNodeViewMoveDrag {
  initial: IGraphNodeViewSize;
  width: number;
  containerLeft: number;
}

/**
 * Three-column node view for the graph editor: run inputs left, node settings
 * center (Parameters and Settings tabs, Docs from the header link) and run
 * outputs right, with a resizable and movable center column, one single header
 * carrying the node identity and the pin, debug, disable/delete actions, and no
 * footer.
 * @category Graph
 */
@Component({
  selector: 'ngx-decaf-graph-node-view',
  standalone: true,
  imports: [
    DcfAlertComponent,
    DcfBadgeComponent,
    DcfButtonComponent,
    DcfIconComponent,
    GraphIoViewerComponent,
    GraphNodeInlineEditorComponent,
    GraphWorkflowInputEditorComponent,
  ],
  templateUrl: './graph-node-view.component.html',
  styleUrl: './graph-node-view.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GraphNodeViewComponent implements AfterViewInit {
  private readonly modelService = inject(NgDiagramModelService);
  private readonly documentStore = inject(GraphWorkflowDocumentStore, { optional: true });
  private readonly catalog = inject(GraphNodeCatalogService, { optional: true });
  private readonly i18n = inject(GraphTranslateService);
  private readonly capabilities = inject(GraphEngineCapabilityService);
  private readonly nodeExecution = inject(GraphNodeExecutionService);
  private readonly pinning = inject(GraphNodePinningService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Tailwind class map of the view (`theme.ts`). */
  protected readonly theme: IGraphNodeViewTheme = graphNodeViewTheme;
  /** Shared run-error alert override: top-aligned icon, no border, no shadow and no vertical divider. */
  protected readonly errorAlertTheme = graphIoErrorAlertTheme;
  /** The shared inspection store driving which node is shown. */
  protected get store(): typeof graphInspection {
    return graphInspection;
  }

  /** Run-result lifecycle state (drives the empty/failed run columns, G3-12). */
  readonly runState = input<GraphInspectionRunState>('idle');
  /** Structured validation issues surfaced by the run (G3-33). */
  readonly validationIssues = input<GraphRunValidationIssue[]>([]);
  /** The renderer's editable workflow-input form (boundary CRUD, G3-13). */
  readonly workflowInputForm = input<FormGroup | null>(null);
  /** The renderer's workflow-input field definitions (boundary CRUD, G3-13). */
  readonly workflowInputFields = input<WorkflowInputFieldDefinition[]>([]);

  /** Re-fetch the run result when a run column renders the failed state (G3-33). */
  readonly retryEvent = output<void>();

  /** Payload of the currently-open node, or `null` when no payload landed. */
  protected readonly payload = this.store.dialogPayload;

  /** Canvas node the view is showing, when it is still on canvas. */
  protected readonly openNode = computed<Node | undefined>(() => {
    const nodeId = this.store.dialogNodeId();
    if (!nodeId) return undefined;
    return this.modelService.nodes().find((node) => node.id === nodeId);
  });

  /** Resolved identity (title / source class / kind / description) of the open node. */
  protected readonly meta = computed<IGraphNodeMeta | null>(() => {
    const nodeId = this.store.dialogNodeId();
    if (!nodeId) return null;
    return graphNodeMetaOf(this.openNode(), nodeId);
  });

  /** Display title of the open node (falls back to the node id). */
  protected readonly nodeTitle = computed(() => this.meta()?.title ?? this.store.dialogNodeId() ?? '');

  /** Documentation blurb for the open node kind (node data, then manifest). */
  protected readonly nodeDescription = computed(() => {
    const fromData = this.meta()?.description ?? '';
    if (fromData) return fromData;
    const kind = this.meta()?.kind ?? '';
    const manifest = kind ? (this.catalog?.get(kind) as { description?: unknown } | undefined) : undefined;
    return typeof manifest?.description === 'string' ? manifest.description : '';
  });

  /** Run-view state shared with the node inspection dock (payload, retry, empty reason). */
  protected readonly runView = computed(() => graphNodeRunViewOf(this.payload(), this.runState()));

  /** Whether a run payload exists for the open node (G3-12). */
  protected readonly hasPayload = computed(() => this.runView().hasPayload);

  /** Whether the open node's run result fetch failed (G3-12/G3-33). */
  protected readonly runFailed = computed(() => this.runView().runFailed);

  /** Localized explicit empty-state reason for a run column. */
  protected readonly emptyReason = computed(() => {
    const reason = this.runView().emptyReason;
    return this.i18n.key(reason.key, reason.fallback);
  });

  /** Execution state of the open node. */
  protected readonly nodeState = computed(() => this.runView().state);

  /** Whether the open node is pinned in the canonical document (D4/UI2). */
  protected readonly isPinned = computed(() => this.nodeInstance()?.pinned !== undefined);

  /** Whether the open node is disabled in the canonical document (UI2/P1-11). */
  protected readonly isDisabled = computed(() => this.nodeInstance()?.disabled === true);

  /** Status pill (UI2/P1-11) resolved by the shared status projection. */
  protected readonly statusPill = computed(() =>
    graphNodeStatusPillViewOf(this.nodeState(), this.isPinned(), (key, fallback) => this.i18n.key(key, fallback))
  );

  /** Semantic badge colour of the open node's status pill. */
  protected readonly statusBadgeColor = computed(() => graphNodeStatusBadgeColorOf(this.statusPill().state));

  /** Tabler icon paired with the status label so status never relies on colour alone (OD11). */
  protected readonly statusBadgeIcon = computed(() => graphNodeStatusBadgeIconOf(this.statusPill().state));

  /** Tabler icon name shown in the header tile; aliases unknown names and falls back to `puzzle`. */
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
    const nodeId = this.store.dialogNodeId();
    if (!nodeId) return null;
    return this.documentStore?.document()?.nodes.find((node) => node.id === nodeId) ?? null;
  });

  /** Manifest parameter definitions of the open node's kind (CRUD rows). */
  protected readonly parameterDefs = computed(() => this.catalog?.get(this.meta()?.kind ?? '')?.parameters ?? []);

  /** Whether the open node is a workflow trigger (no input column). */
  protected readonly isTriggerNode = computed(() => {
    const data = (this.openNode()?.data ?? {}) as { kind?: string; category?: string };
    const kind = String(data.kind ?? this.meta()?.kind ?? '');
    const manifest = kind ? (this.catalog?.get(kind) as { category?: string } | undefined) : undefined;
    return isTriggerPaletteEntry({ kind, category: String(data.category ?? manifest?.category ?? '') });
  });

  /** Pane type of the layout: inputless (trigger), wide (code) or regular. */
  protected readonly paneType = computed<GraphNodeViewPaneType>(() => {
    if (this.isTriggerNode()) return 'inputless';
    if ((this.meta()?.kind ?? '') === GRAPH_NODE_VIEW_WIDE_KIND) return 'wide';
    return 'regular';
  });

  /** Whether the input column renders (trigger nodes have none). */
  protected readonly hasInputColumn = computed(() => this.paneType() !== 'inputless');

  /** Nested body nodes the open loop executes, with their review payloads. */
  protected readonly nestedBodyNodes = computed<IGraphNestedBodyNodeView[]>(() => {
    const bodyNodes = graphLoopBodyNodesOf(this.nodeInstance());
    if (!bodyNodes.length) return [];
    return graphNestedBodyNodesOf(bodyNodes, this.store.inspections(), this.payload());
  });

  /** Whether the input column renders content (payload present), raising its minimum width. */
  protected readonly inputHasContent = computed(() => this.hasPayload());

  /** Whether the output column renders content (payload or loop body nodes). */
  protected readonly outputHasContent = computed(() => this.hasPayload() || this.nestedBodyNodes().length > 0);

  /** Active center tab; Parameters by default. */
  private readonly activeTabSignal = signal<GraphNodeViewTab>('parameters');
  /** Currently active center tab. */
  protected readonly activeTab = this.activeTabSignal.asReadonly();
  /** Center tab items in display order (Parameters, Settings); Docs opens from the header link. */
  protected readonly tabs = computed<{ title: string; value: GraphNodeViewTab }[]>(() => [
    { title: this.i18n.key('graph.editor.node.parameters', 'Parameters'), value: 'parameters' },
    { title: this.i18n.key('graph.editor.node.settings', 'Settings'), value: 'settings' },
  ]);
  /** Domain id prefix of this view instance's tabs and panels. */
  private readonly tabSetId = `graph-node-view-tabs-${(graphNodeViewTabSetCounter += 1)}`;
  /** Tab that currently holds focus (roving tab stop), or `null` before any tab is focused. */
  private readonly focusedTab = signal<GraphNodeViewTab | null>(null);
  /** Tab holding the roving tab stop: the focused tab, else the selected tab, else the first tab. */
  protected readonly rovingTab = computed<GraphNodeViewTab>(() => {
    const values = this.tabs().map((tab) => tab.value);
    const focused = this.focusedTab();
    if (focused && values.includes(focused)) return focused;
    const active = this.activeTab();
    return values.includes(active) ? active : (values[0] ?? 'parameters');
  });

  /** Nested body node the reviewer expanded, or `null`. */
  protected readonly expandedNestedNodeId = signal<string | null>(null);

  /** Localized labels of the view, resolved once per instance through `@ngx-translate`. */
  protected readonly labels = computed(() => ({
    inputTitle: this.i18n.key('graph.editor.node.view.input_title', 'Run inputs'),
    outputTitle: this.i18n.key('graph.editor.node.view.output_title', 'Run outputs'),
    retry: this.i18n.key('graph.editor.node.view.retry', 'Retry result fetch'),
    fetchFailed: this.i18n.key('graph.editor.node.view.fetch_failed', 'Could not fetch the run result'),
    running: this.i18n.key('graph.editor.node.view.running', 'Running…'),
    inputLabel: this.i18n.key('graph.editor.node.view.input_label', 'Input'),
    outputLabel: this.i18n.key('graph.editor.node.view.output_label', 'Output'),
    inputEmptyTitle: this.i18n.key('graph.editor.node.view.no_input_data', 'No input data'),
    outputEmptyTitle: this.i18n.key('graph.editor.node.view.no_output_data', 'No output data'),
    executeStep: this.i18n.key('graph.editor.node.view.execute_step', 'Execute step'),
    close: this.i18n.key('graph.editor.node.view.close', 'Close node details'),
    docs: this.i18n.key('graph.editor.node.view.docs_link', 'Docs'),
    tabs: this.i18n.key('graph.editor.node.view.tabs', 'Node settings'),
    nodeId: this.i18n.key('graph.editor.node.view.settings.node_id', 'Node id'),
    kind: this.i18n.key('graph.editor.node.view.settings.kind', 'Kind'),
    sourceClass: this.i18n.key('graph.editor.node.view.settings.source_class', 'Source class'),
    state: this.i18n.key('graph.editor.node.view.settings.state', 'State'),
    validation: this.i18n.key('graph.editor.node.view.settings.validation', 'Validation'),
    validationIssue: this.i18n.key('graph.editor.node.view.settings.validation_issue', 'Validation issue'),
    noIssues: this.i18n.key(
      'graph.editor.node.view.settings.no_issues',
      'No validation issues are recorded for this node.'
    ),
    noDescription: this.i18n.key(
      'graph.editor.node.view.docs.no_description',
      'No description is published for this node kind.'
    ),
    loopBodyNodes: this.i18n.key('graph.editor.node.view.nested.title', 'Loop body nodes'),
    loopBodyHint: this.i18n.key(
      'graph.editor.node.view.nested.hint',
      'Executed inside this loop · select a node to review its run inputs and outputs'
    ),
    noRunOutputs: this.i18n.key('graph.editor.node.view.nested.no_outputs', 'No run outputs'),
    breakNoOutput: this.i18n.key(
      'graph.editor.node.view.nested.break_no_output',
      'Break declares no output port; it ends the enclosing loop.'
    ),
    nestedNoOutput: this.i18n.key(
      'graph.editor.node.view.nested.nested_no_output',
      'The nested node recorded no output value.'
    ),
    noPerNodeData: this.i18n.key('graph.editor.node.view.nested.no_per_node', 'No per-node run data'),
    noPerNodeHint: this.i18n.key(
      'graph.editor.node.view.nested.no_per_node_hint',
      'This node runs inside the loop body; the engine records its results on the enclosing loop node.'
    ),
    derivedNote: this.i18n.key(
      'graph.editor.node.view.nested.derived',
      "Derived from the loop's broken output: the break carried value into the collected results."
    ),
    resizeLeft: this.i18n.key('graph.editor.node.view.resize.left', 'Resize input and node settings columns'),
    resizeRight: this.i18n.key('graph.editor.node.view.resize.right', 'Resize node settings and output columns'),
    moveCenter: this.i18n.key('graph.editor.node.view.resize.move', 'Move node settings column'),
    resizeReset: this.i18n.key('graph.editor.node.view.resize.reset', 'Double-click to reset'),
  }));

  /** Tabler glyph size used by the header, tab bar and nested-node controls. */
  protected readonly iconSize = this.theme.iconSize;

  /** Measured host width in pixels (`0` before the first measurement). */
  private readonly containerWidth = signal(0);
  /** User-adjusted column size percentages for the loaded pane type, or `null`. */
  private readonly sizeState = signal<IGraphNodeViewSize | null>(null);
  /** Pane type whose width state is currently loaded. */
  private readonly loadedPaneType = signal<GraphNodeViewPaneType | null>(null);
  /** In-flight edge resize drag. */
  private resizeDrag: IGraphNodeViewResizeDrag | null = null;
  /** In-flight center move drag. */
  private moveDrag: IGraphNodeViewMoveDrag | null = null;
  /** Host resize observer. */
  private observer: ResizeObserver | null = null;
  /** Resize handle currently under the pointer, or `null`. */
  private readonly hoveredResizeSide = signal<GraphNodeViewResizeSide | null>(null);
  /** Resize handle currently focused from the keyboard, or `null`. */
  private readonly focusedResizeSide = signal<GraphNodeViewResizeSide | null>(null);
  /** Resize handle whose edge drag is in flight, or `null`. */
  private readonly draggedResizeSide = signal<GraphNodeViewResizeSide | null>(null);
  /** Edge whose center-column hairline is highlighted (drag wins over focus, focus over hover). */
  protected readonly activeResizeSide = computed<GraphNodeViewResizeSide | null>(
    () => this.draggedResizeSide() ?? this.focusedResizeSide() ?? this.hoveredResizeSide()
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => this.observer?.disconnect());
    // An in-flight column drag belongs to the previous node; clear it when the
    // dialog switches node so a missed pointerup never carries over.
    effect(() => {
      this.store.dialogNodeId();
      untracked(() => {
        this.resizeDrag = null;
        this.moveDrag = null;
        this.draggedResizeSide.set(null);
        this.hoveredResizeSide.set(null);
        this.focusedResizeSide.set(null);
      });
    });
    effect(() => {
      const paneType = this.paneType();
      if (!this.measured()) return;
      if (untracked(this.loadedPaneType) === paneType) return;
      const width = this.containerWidth();
      const stored = this.readStoredSize(paneType);
      this.loadedPaneType.set(paneType);
      this.sizeState.set(stored ? this.normalizeSize(stored, width) : this.defaultSizeOf(width, paneType));
    });
  }

  /** Starts observing the host width once the view is in the DOM. */
  ngAfterViewInit(): void {
    if (typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver((entries) => this.handleContainerResize(entries));
      this.observer.observe(this.host.nativeElement);
    }
    this.measureContainer();
  }

  /** Whether the container has been measured. */
  protected readonly measured = computed(() => this.containerWidth() > 0);

  /** Whether the columns stack instead of sitting side by side (below the breakpoint). */
  protected readonly stacked = computed(
    () => this.measured() && this.containerWidth() < GRAPH_NODE_VIEW_STACK_BREAKPOINT
  );

  /** Container width used for percentage math (falls back before the first measurement). */
  private readonly effectiveWidth = computed(() => this.containerWidth() || GRAPH_NODE_VIEW_FALLBACK_WIDTH);

  /** Current column widths in percentages, normalized to the minimums and summing to 100. */
  protected readonly panelSize = computed<IGraphNodeViewSize>(() => {
    const width = this.effectiveWidth();
    const paneType = this.paneType();
    const raw = this.sizeState() ?? this.defaultSizeOf(width, paneType);
    return this.normalizeSize(raw, width);
  });

  /** Center column width in pixels (separator `aria-valuenow`). */
  protected readonly mainWidthPx = computed(() => Math.round((this.panelSize().main / 100) * this.effectiveWidth()));

  /** Minimum center column width in pixels (separator `aria-valuemin`). */
  protected readonly minMainPx = GRAPH_NODE_VIEW_MIN_MAIN_WIDTH;

  /** Maximum center column width in pixels (separator `aria-valuemax`). */
  protected readonly maxMainPx = computed(() =>
    Math.max(GRAPH_NODE_VIEW_MIN_MAIN_WIDTH, Math.round(this.effectiveWidth() - this.minLeftPx() - this.minRightPx()))
  );

  /** Center column position in pixels from the container left (move handle `aria-valuenow`). */
  protected readonly leftWidthPx = computed(() => Math.round((this.panelSize().left / 100) * this.effectiveWidth()));

  /** Minimum input column width in pixels (move handle `aria-valuemin`). */
  protected readonly minLeftPx = computed(() => {
    if (!this.hasInputColumn()) return 0;
    return this.inputHasContent() ? GRAPH_NODE_VIEW_MIN_SIDE_CONTENT_WIDTH : GRAPH_NODE_VIEW_MIN_SIDE_WIDTH;
  });

  /** Minimum output column width in pixels. */
  protected readonly minRightPx = computed(() =>
    this.outputHasContent() ? GRAPH_NODE_VIEW_MIN_SIDE_CONTENT_WIDTH : GRAPH_NODE_VIEW_MIN_SIDE_WIDTH
  );

  /**
   * Maximum input column width in pixels (move handle `aria-valuemax`).
   * @summary Moving keeps the center column at its current width, so the input column can grow
   * only up to the space left after the center column and the output minimum.
   */
  protected readonly maxLeftPx = computed(() =>
    Math.max(this.minLeftPx(), Math.round(this.effectiveWidth() - this.mainWidthPx() - this.minRightPx()))
  );

  /**
   * Selects a center tab and makes it the roving tab stop.
   * @param tab - Tab identifier to activate.
   */
  protected setActiveTab(tab: GraphNodeViewTab): void {
    this.focusedTab.set(tab);
    this.activeTabSignal.set(tab);
  }

  /**
   * DOM id of a center tab button.
   * @param tab - Tab identifier.
   * @returns {string} Stable per-instance tab id referenced by the pane's `aria-labelledby`.
   */
  protected tabId(tab: GraphNodeViewTab): string {
    return `${this.tabSetId}-tab-${tab}`;
  }

  /**
   * DOM id of a center tab panel.
   * @param tab - Tab identifier.
   * @returns {string} Stable per-instance panel id referenced by the tab's `aria-controls`.
   */
  protected panelId(tab: GraphNodeViewTab): string {
    return `${this.tabSetId}-panel-${tab}`;
  }

  /**
   * Aligns the roving tab stop with the focused tab.
   * @param tab - Tab that received focus.
   */
  protected handleTabFocus(tab: GraphNodeViewTab): void {
    this.focusedTab.set(tab);
  }

  /**
   * Implements the kit tab keyboard contract: arrows move focus and wrap, Home/End jump to the
   * boundaries, and Enter/Space activate the focused tab.
   * @param event - Keyboard event from the focused tab.
   * @param current - Tab that received the event.
   */
  protected handleTabKeydown(event: KeyboardEvent, current: GraphNodeViewTab): void {
    const order = this.tabs().map((tab) => tab.value);
    const index = order.indexOf(current);
    if (index < 0) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.setActiveTab(current);
      return;
    }
    let target = -1;
    if (event.key === 'ArrowRight') target = (index + 1) % order.length;
    else if (event.key === 'ArrowLeft') target = (index - 1 + order.length) % order.length;
    else if (event.key === 'Home') target = 0;
    else if (event.key === 'End') target = order.length - 1;
    if (target < 0) return;
    event.preventDefault();
    this.focusedTab.set(order[target]);
    const next = this.host.nativeElement.querySelector<HTMLButtonElement>(`[id="${this.tabId(order[target])}"]`);
    next?.focus();
  }

  /**
   * Tailwind classes of one center tab button (`tab` plus its active or idle state).
   * @param tab - Tab identifier.
   * @returns {string} The tab class string.
   */
  protected tabClass(tab: GraphNodeViewTab): string {
    return this.activeTab() === tab
      ? `${this.theme.tab} ${this.theme.tabActive}`
      : `${this.theme.tab} ${this.theme.tabInactive}`;
  }

  /**
   * Hairline classes of the raised center column: both side borders plus the primary
   * highlight on the edge whose resize handle is hovered, focused or dragged.
   * @returns {string} The center-column border class string.
   */
  protected centerBorderClass(): string {
    const active = this.activeResizeSide();
    if (active === 'left') return `${this.theme.centerBorder} ${this.theme.centerBorderLeftActive}`;
    if (active === 'right') return `${this.theme.centerBorder} ${this.theme.centerBorderRightActive}`;
    return this.theme.centerBorder;
  }

  /**
   * Shows the Docs pane from the header docs link, or returns to Parameters when Docs is already open.
   */
  protected toggleDocs(): void {
    this.activeTabSignal.update((tab) => (tab === 'docs' ? 'parameters' : 'docs'));
  }

  /**
   * Closes the node-view dialog by clearing the dialog intent; the hosting dialog follows its
   * `[open]` binding and restores focus.
   */
  protected closeDialog(): void {
    this.store.closeDialog();
  }

  /**
   * Semantic badge colour for a nested loop body node state.
   * @param state - Nested node run state label.
   * @returns {'success' | 'error' | 'warning' | 'light' | 'info'} Badge colour.
   */
  protected nestedBadgeColor(state: string): 'success' | 'error' | 'warning' | 'light' | 'info' {
    if (state === 'success' || state === 'succeeded') return 'success';
    if (state === 'error' || state === 'failed') return 'error';
    if (state === 'break' || state === 'blocked') return 'warning';
    if (state === 'running') return 'info';
    return 'light';
  }

  /**
   * Whether a nested body node's run panes are expanded.
   * @param nodeId - Nested node id.
   * @returns {boolean} True while expanded.
   */
  protected isNestedExpanded(nodeId: string): boolean {
    return this.expandedNestedNodeId() === nodeId;
  }

  /**
   * Toggles a nested body node's run panes.
   * @param nodeId - Nested node id.
   */
  protected toggleNestedNode(nodeId: string): void {
    this.expandedNestedNodeId.update((current) => (current === nodeId ? null : nodeId));
  }

  /**
   * Display title of a nested body node.
   * @param node - Nested node instance.
   * @returns {string} Title parameter when present, else the node id.
   */
  protected nestedNodeTitle(node: GraphNodeInstance): string {
    const title = (node.parameters as Record<string, unknown> | undefined)?.['title'];
    return typeof title === 'string' && title ? title : node.id;
  }

  /** Requests a run-result re-fetch from the page (G3-33 retry affordance). */
  protected requestRetry(): void {
    this.retryEvent.emit();
  }

  /**
   * UI2/P1-11 disable toggle: writes `disabled` through the canonical document
   * command path (`node.update`), never a component-local flag.
   */
  protected toggleDisabled(): void {
    const nodeId = this.store.dialogNodeId();
    if (!this.canEditWorkflow() || !nodeId || this.isBoundary() || !this.nodeInstance()) return;
    try {
      this.documentStore?.updateNode(nodeId, { disabled: !this.isDisabled() });
    } catch (error) {
      console.warn('[GraphNodeViewComponent] node disable write skipped', error);
    }
  }

  /** Removes the open member node from the document through the store command. */
  protected deleteNode(): void {
    const nodeId = this.store.dialogNodeId();
    if (!this.canEditWorkflow() || !nodeId || !this.canDelete()) return;
    try {
      this.documentStore?.removeNode(nodeId);
    } catch (error) {
      console.warn('[GraphNodeViewComponent] node delete skipped', error);
      return;
    }
    this.expandedNestedNodeId.set(null);
    this.store.closeDialog();
  }

  /** Localized disable-toggle label (`Disable node`/`Enable node`). */
  protected readonly disableLabel = computed(() =>
    this.isDisabled()
      ? this.i18n.key('graph.editor.node.enable', 'Enable node')
      : this.i18n.key('graph.editor.node.disable', 'Disable node')
  );

  /** Localized delete label. */
  protected readonly deleteLabel = computed(() => this.i18n.key('graph.editor.node.delete', 'Delete node'));

  /** Whether the selected engine allows step testing. */
  protected readonly canTestStep = this.capabilities.canTestStep;

  /** Whether the open member node exposes debug actions. */
  protected readonly canDebugNode = computed(() => this.canTestStep() && !this.isBoundary() && !!this.nodeInstance());

  /** Whether the selected engine allows n8n-style run-data pinning (P1-13 gate). */
  protected readonly canPinNodes = this.capabilities.canPinNodes;

  /** Run that produced the open node's data — the pin API's addressing key. */
  protected readonly pinRunId = computed(() => this.payload()?.runId ?? null);

  /** Whether the open node exposes the Pin/Unpin control. */
  protected readonly canPinNode = computed(
    () => this.canPinNodes() && !this.isBoundary() && !!this.nodeInstance() && !!this.pinRunId()
  );

  /** Whether the open node's run data is pinned. */
  protected readonly isEnginePinned = computed(() => {
    const nodeId = this.store.dialogNodeId();
    if (!nodeId) return false;
    const fallback = graphExecutionState.nodeStates()[nodeId]?.pinned === true;
    return this.pinning.isPinned(nodeId, fallback);
  });

  /** Whether a pin/unpin request is in flight for the open node. */
  protected readonly pinPending = computed(() => {
    const nodeId = this.store.dialogNodeId();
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

  /** UI11 pin/unpin control driven by the P1-03 engine pinning API. */
  protected togglePin(): void {
    const nodeId = this.store.dialogNodeId();
    const runId = this.pinRunId();
    if (!nodeId || !runId || !this.canPinNode() || this.pinPending()) return;
    const request = this.isEnginePinned() ? this.pinning.unpin(runId, nodeId) : this.pinning.pin(runId, nodeId);
    void request.catch(() => undefined);
  }

  /** Whether the open node's payload state is failed (drives Retry from failed). */
  protected readonly isFailedNode = computed(() => this.nodeState() === GraphVisualState.FAILED);

  /** Whether a debug action is in flight. */
  protected readonly debugRunning = this.nodeExecution.isRunning;
  /**
   * Last debug action failure message when it belongs to the open node, else `null`.
   * Transport and HTTP failures leave no node result, so the message is rendered in the
   * Output column; a failure recorded for another node never shows in this dialog. The alert is
   * skipped only when the payload already shows the same failure message; an older payload error
   * never hides a newer, different failure.
   */
  protected readonly debugError = computed<string | null>(() => {
    const error = this.nodeExecution.lastError();
    const nodeId = this.store.dialogNodeId();
    if (!error || !nodeId || this.nodeExecution.lastErrorNodeId() !== nodeId) return null;
    return this.payload()?.error?.message === error ? null : error;
  });

  /** Localized Execute step label shown on the tab bar action. */
  protected readonly executeStepLabel = computed(() =>
    this.i18n.key('graph.editor.node.view.execute_step', 'Execute step')
  );
  /** Localized Run from node label. */
  protected readonly runFromNodeLabel = computed(() =>
    this.i18n.key('graph.editor.node.run-from-node', 'Run from node')
  );
  /** Localized Retry from failed node label. */
  protected readonly retryFromFailedLabel = computed(() =>
    this.i18n.key('graph.editor.node.retry-from-failed', 'Retry from failed node')
  );

  /** Runs the open node step in test mode. */
  protected runTestStep(): void {
    void this.executeDebug('test');
  }

  /** Runs from the open node onwards. */
  protected runFromNode(): void {
    void this.executeDebug('from-node');
  }

  /** Retries from the failed open node. */
  protected retryFromFailedNode(): void {
    void this.executeDebug('retry');
  }

  /** Executes one debug action against the open node with the workflow inputs. */
  private async executeDebug(mode: GraphNodeExecutionMode): Promise<void> {
    const nodeId = this.store.dialogNodeId();
    const document = this.documentStore?.document();
    if (!nodeId || !document || this.debugRunning()) return;
    const inputs = graphNodeWorkflowInputsForDebug(document, this.workflowInputForm(), this.workflowInputFields());
    try {
      if (mode === 'test') await this.nodeExecution.testStep(document, nodeId, { inputs });
      else if (mode === 'retry') await this.nodeExecution.retryFromFailed(document, nodeId, { inputs });
      else await this.nodeExecution.runFromNode(document, nodeId, { inputs });
    } catch {
      return;
    }
  }

  /** Dispatches the inline CRUD form's patch into the canonical document. */
  protected onInlineSave(result: GraphNodeEditResult): void {
    const store = this.documentStore;
    if (!store) return;
    try {
      store.updateNode(result.nodeId, graphNodeInlineSavePatchOf(result));
    } catch (error) {
      console.warn('[GraphNodeViewComponent] inline document write skipped', error);
    }
  }

  /** Highlights the left or right column hairline while its resize handle is hovered. */
  protected handleResizeHover(side: GraphNodeViewResizeSide): void {
    this.hoveredResizeSide.set(side);
  }

  /** Clears the hover highlight of a resize handle. */
  protected handleResizeHoverEnd(side: GraphNodeViewResizeSide): void {
    this.hoveredResizeSide.update((current) => (current === side ? null : current));
  }

  /** Highlights the column hairline while its resize handle holds keyboard focus. */
  protected handleResizeFocus(side: GraphNodeViewResizeSide): void {
    this.focusedResizeSide.set(side);
  }

  /** Clears the focus highlight of a resize handle. */
  protected handleResizeBlur(side: GraphNodeViewResizeSide): void {
    this.focusedResizeSide.update((current) => (current === side ? null : current));
  }

  /** Starts a pointer drag on an edge resize handle of the center column. */
  protected handleResizePointerDown(side: GraphNodeViewResizeSide, event: PointerEvent): void {
    if (event.button !== 0 || this.stacked()) return;
    event.preventDefault();
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    this.resizeDrag = {
      side,
      startX: event.clientX,
      initial: this.panelSize(),
      width: this.effectiveWidth(),
    };
    this.draggedResizeSide.set(side);
  }

  /**
   * Resizes the center column while dragging its left or right edge: the grabbed edge
   * follows the pointer, so dragging either edge outward grows the center column and
   * dragging it inward shrinks it.
   */
  protected handleResizePointerMove(event: PointerEvent): void {
    const drag = this.resizeDrag;
    if (!drag) return;
    const dxPct = ((event.clientX - drag.startX) / drag.width) * 100;
    const minMain = (GRAPH_NODE_VIEW_MIN_MAIN_WIDTH / drag.width) * 100;
    const minSide =
      drag.side === 'left' ? (this.minLeftPx() / drag.width) * 100 : (this.minRightPx() / drag.width) * 100;
    // Outward travel of the grabbed edge before its side column hits its minimum,
    // and inward travel before the center column hits its minimum.
    const side = drag.side === 'left' ? drag.initial.left : drag.initial.right;
    const growLimit = Math.max(0, side - minSide);
    const shrinkLimit = Math.max(0, drag.initial.main - minMain);
    const dx =
      drag.side === 'left'
        ? Math.min(Math.max(dxPct, -growLimit), shrinkLimit)
        : Math.min(Math.max(dxPct, -shrinkLimit), growLimit);
    const next =
      drag.side === 'left'
        ? { ...drag.initial, left: drag.initial.left + dx, main: drag.initial.main - dx }
        : { ...drag.initial, right: drag.initial.right - dx, main: drag.initial.main + dx };
    this.sizeState.set(this.normalizeSize(next, drag.width));
  }

  /** Ends an edge resize drag and persists the widths (only after measurement). */
  protected handleResizePointerUp(event: PointerEvent): void {
    if (!this.resizeDrag) return;
    (event.currentTarget as HTMLElement).releasePointerCapture?.(event.pointerId);
    this.resizeDrag = null;
    this.draggedResizeSide.set(null);
    this.persistSize();
  }

  /**
   * Resizes the center column from the keyboard: ArrowLeft/ArrowRight move the focused
   * edge outward/inward (the same rule as dragging), Home/End jump to the bounds.
   */
  protected handleResizeKeydown(side: GraphNodeViewResizeSide, event: KeyboardEvent): void {
    const width = this.effectiveWidth();
    const current = this.panelSize();
    const stepPct = (GRAPH_NODE_VIEW_RESIZE_STEP / width) * 100;
    const minMain = (GRAPH_NODE_VIEW_MIN_MAIN_WIDTH / width) * 100;
    const minLeft = this.hasInputColumn() ? (this.minLeftPx() / width) * 100 : 0;
    const minRight = (this.minRightPx() / width) * 100;
    let main = current.main;
    if (event.key === 'ArrowLeft') main = side === 'left' ? main + stepPct : main - stepPct;
    else if (event.key === 'ArrowRight') main = side === 'left' ? main - stepPct : main + stepPct;
    else if (event.key === 'Home') main = minMain;
    else if (event.key === 'End') main = this.hasInputColumn() ? 100 - minLeft - minRight : 100 - minRight;
    else return;
    event.preventDefault();
    this.sizeState.set(this.normalizeSize({ left: current.left, main, right: current.right }, width));
    this.persistSize();
  }

  /** Starts a pointer drag on the center column's move handle. */
  protected handleMovePointerDown(event: PointerEvent): void {
    if (event.button !== 0 || this.stacked() || !this.hasInputColumn()) return;
    event.preventDefault();
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    const rect = this.host.nativeElement.getBoundingClientRect();
    this.moveDrag = {
      initial: this.panelSize(),
      width: this.effectiveWidth(),
      containerLeft: rect.left,
    };
  }

  /** Moves the center column between the input and output columns while dragging. */
  protected handleMovePointerMove(event: PointerEvent): void {
    const drag = this.moveDrag;
    if (!drag) return;
    const minLeft = (this.minLeftPx() / drag.width) * 100;
    const minRight = (this.minRightPx() / drag.width) * 100;
    const pointerPct = ((event.clientX - drag.containerLeft) / drag.width) * 100;
    const maxLeft = Math.max(minLeft, 100 - drag.initial.main - minRight);
    const left = Math.min(Math.max(pointerPct - drag.initial.main / 2, minLeft), maxLeft);
    this.sizeState.set(
      this.normalizeSize({ left, main: drag.initial.main, right: 100 - left - drag.initial.main }, drag.width)
    );
  }

  /** Ends a center move drag and persists the widths (only after measurement). */
  protected handleMovePointerUp(event: PointerEvent): void {
    if (!this.moveDrag) return;
    (event.currentTarget as HTMLElement).releasePointerCapture?.(event.pointerId);
    this.moveDrag = null;
    this.persistSize();
  }

  /** Moves the center column from the keyboard: arrows move it, Home/End jump to the bounds. */
  protected handleMoveKeydown(event: KeyboardEvent): void {
    if (!this.hasInputColumn()) return;
    const width = this.effectiveWidth();
    const current = this.panelSize();
    const stepPct = (GRAPH_NODE_VIEW_RESIZE_STEP / width) * 100;
    const minLeft = (this.minLeftPx() / width) * 100;
    const minRight = (this.minRightPx() / width) * 100;
    const maxLeft = Math.max(minLeft, 100 - current.main - minRight);
    let left = current.left;
    if (event.key === 'ArrowLeft') left -= stepPct;
    else if (event.key === 'ArrowRight') left += stepPct;
    else if (event.key === 'Home') left = minLeft;
    else if (event.key === 'End') left = maxLeft;
    else return;
    event.preventDefault();
    this.sizeState.set(this.normalizeSize({ left, main: current.main, right: 100 - left - current.main }, width));
    this.persistSize();
  }

  /** Resets the widths to the pane type defaults and clears the stored size. */
  protected resetPanelSize(): void {
    this.removeStoredSize(this.paneType());
    this.sizeState.set(this.defaultSizeOf(this.effectiveWidth(), this.paneType()));
  }

  /** Handles a host ResizeObserver callback. */
  private handleContainerResize(entries: ResizeObserverEntry[]): void {
    const entry = entries[0];
    const width = entry?.contentRect?.width ?? this.host.nativeElement.getBoundingClientRect().width;
    this.setContainerWidth(width);
  }

  /** Measures the host once at view initialization. */
  private measureContainer(): void {
    this.setContainerWidth(this.host.nativeElement.getBoundingClientRect().width);
  }

  /** Stores the measured container width when it changed. */
  private setContainerWidth(width: number): void {
    if (!Number.isFinite(width) || width <= 0) return;
    const next = Math.round(width);
    if (next !== this.containerWidth()) this.containerWidth.set(next);
  }

  /** Default column sizes (percentages) for a pane type at a container width. */
  private defaultSizeOf(width: number, paneType: GraphNodeViewPaneType): IGraphNodeViewSize {
    if (paneType === 'inputless') {
      const main = (GRAPH_NODE_VIEW_DEFAULT_INPUTLESS_WIDTH / width) * 100;
      return { left: 0, main, right: 100 - main };
    }
    const mainPx = paneType === 'wide' ? GRAPH_NODE_VIEW_DEFAULT_WIDE_WIDTH : GRAPH_NODE_VIEW_DEFAULT_MAIN_WIDTH;
    const main = (mainPx / width) * 100;
    const side = (100 - main) / 2;
    return { left: side, main, right: side };
  }

  /**
   * Normalizes column percentages to the current minimums, keeping them finite
   * and summing to 100.
   */
  private normalizeSize(raw: IGraphNodeViewSize, width: number): IGraphNodeViewSize {
    const minMain = (GRAPH_NODE_VIEW_MIN_MAIN_WIDTH / width) * 100;
    const minLeft = this.hasInputColumn() ? (this.minLeftPx() / width) * 100 : 0;
    const minRight = (this.minRightPx() / width) * 100;
    if (!this.hasInputColumn()) {
      const maxMain = Math.max(minMain, 100 - minRight);
      const main = Math.min(Math.max(raw.main, minMain), maxMain);
      return { left: 0, main, right: Math.max(0, 100 - main) };
    }
    const maxMain = Math.max(minMain, 100 - minLeft - minRight);
    const main = Math.min(Math.max(raw.main, minMain), maxMain);
    const sides = 100 - main;
    const left = Math.min(Math.max(raw.left, minLeft), Math.max(minLeft, sides - minRight));
    return { left, main, right: Math.max(0, sides - left) };
  }

  /** `localStorage` key holding the widths of one pane type. */
  private storageKeyOf(paneType: GraphNodeViewPaneType): string {
    return `${GRAPH_NODE_VIEW_STORAGE_PREFIX}_${paneType.toUpperCase()}`;
  }

  /** Reads the stored widths of one pane type, or `null` when absent or invalid. */
  private readStoredSize(paneType: GraphNodeViewPaneType): IGraphNodeViewSize | null {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    try {
      const raw = window.localStorage.getItem(this.storageKeyOf(paneType));
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<IGraphNodeViewSize> | null;
      if (!parsed || !Number.isFinite(parsed.left) || !Number.isFinite(parsed.main) || !Number.isFinite(parsed.right)) {
        return null;
      }
      return { left: Number(parsed.left), main: Number(parsed.main), right: Number(parsed.right) };
    } catch {
      return null;
    }
  }

  /** Persists the current widths; never writes before the container is measured. */
  private persistSize(): void {
    if (!this.measured() || typeof window === 'undefined' || !window.localStorage) return;
    const size = this.panelSize();
    if (!Number.isFinite(size.left) || !Number.isFinite(size.main) || !Number.isFinite(size.right)) return;
    try {
      window.localStorage.setItem(this.storageKeyOf(this.paneType()), JSON.stringify(size));
    } catch {
      // Storage is optional (private mode, quota); the layout keeps working unpersisted.
    }
  }

  /** Removes the stored widths of one pane type. */
  private removeStoredSize(paneType: GraphNodeViewPaneType): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.removeItem(this.storageKeyOf(paneType));
    } catch {
      // Storage is optional; nothing to clear when it is unavailable.
    }
  }
}
