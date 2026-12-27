/**
 * @module for-angular/graph/components/graph-renderer/graph-renderer.component
 * @summary Canvas renderer component for the graph editor.
 * @description Hosts the ng-diagram canvas, binds it to the canonical document store through the diagram adapter, delegates palette, panel, canvas, annotation, workflow-input and state concerns to extracted controllers and exposes canvas snapshots for autosave/history.
 */
import {
  AfterViewInit,
  Component,
  computed,
  effect,
  ElementRef,
  HostListener,
  inject,
  Injector,
  input,
  OnDestroy,
  output,
  runInInjectionContext,
  signal,
  untracked,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, type AbstractControl } from '@angular/forms';
import type { GraphNodeManifest, GraphWorkflowSnapshot } from '@decaf-ts/as-graph/shared';
import { graphNodeEndpointId } from '@decaf-ts/as-graph/shared';
import { IonSpinner } from '@ionic/angular';
import {
  createMiddlewares,
  NgDiagramBackgroundComponent,
  NgDiagramComponent,
  NgDiagramEdgeTemplateMap,
  NgDiagramMinimapComponent,
  NgDiagramNodeTemplateMap,
  NgDiagramService,
  NgDiagramViewportService,
  provideNgDiagram,
  type EdgeDrawEndedEvent,
  type EdgeDrawnEvent,
  type Middleware,
  type NodeDragEndedEvent,
  type SelectionRemovedEvent,
  type ViewportChangedEvent,
} from 'ng-diagram';
import { GraphNodeCatalogService } from '../../catalog/GraphNodeCatalogService';
import { GraphEngineCapabilityService } from '../../capabilities';
import { GraphWorkflowValidateClient, graphValidity } from '../../validation';
import { GRAPH_DEV_MODE } from '../../tokens/graph-configuration.tokens';
import { GraphDiagramAdapter, graphWorkflowDocumentBoundaryNodeIdsOf } from '../../document/GraphDiagramAdapter';
import { isGraphNodeGhost, type NgDiagramMutation } from '../../document/GraphDocumentMutation';
import { graphDocumentHandleOfNodeCanvasPortId } from '../../document/GraphCanvasPortIds';
import { GraphWorkflowDocumentStore } from '../../document/GraphWorkflowDocumentStore';
import type { GraphCanvasAnnotation } from '../../document/GraphCanvasAnnotations';
import { ghostNodeStore } from '../../execution/GhostNodeStore';
import { graphLoopBodyOrdersOf, type GraphLoopBodyStep } from '../../document/LoopChainRepair';
import { graphRunLog } from '../../execution/GraphRunLogStore';
import { graphInspection } from '../../execution/GraphInspectionStore';
import { graphSelection } from '../../execution/GraphSelectionStore';
import { GraphCanvasControlService, type GraphCanvasController } from './graph-canvas-control.service';
import { GraphRendererAnnotations } from './graph-renderer-annotations';
import { GraphRendererCanvas } from './graph-renderer-canvas';
import { GraphRendererPalette } from './graph-renderer-palette';
import { GraphRendererState } from './graph-renderer-state';
import { GraphRendererPanels, type GraphDockTab } from './graph-renderer-panels';
import { GraphRendererWorkflowInputs } from './graph-renderer-workflow-inputs';
import {
  appendGraphNodeToLoop,
  connectGraphTriggerToAction,
  graphLoopContainingNodeId,
  graphPaletteInputPortOf,
  graphPaletteOutputPortOf,
  insertGraphNodeAfter,
  isGraphForeachLoopNode,
  prependGraphNodeToLoop,
  repairGraphLoopChains,
} from './graph-renderer-loop-mutations';
import {
  buildGraphRendererModel,
  graphWorkflowUnresolvedNodeKinds,
  parseGraphRendererSnapshot,
  type GraphPaletteEntry,
} from '../../utils';
import type { GraphPaletteMode } from './graph-node-picker';
import {
  GraphKeyboardShortcutsService,
  type GraphEditorShortcutCommands,
} from '../../services/GraphKeyboardShortcutsService';
import { GraphTranslateService } from '../../i18n/graph-translate.service';
import type { WorkflowInputFieldDefinition } from '../../workflow-inputs';
import { GraphBoundaryNodeTemplateComponent } from '../boundary-node-template/boundary-node-template.component';
import { GraphEdgeTemplateComponent } from '../graph-edge-template/graph-edge-template.component';
import { GraphGhostNodeTemplateComponent } from '../graph-ghost-node-template/graph-ghost-node-template.component';
import { GraphLogsWidgetComponent } from '../graph-logs-widget/graph-logs-widget.component';
import {
  GraphNodeInspectionComponent,
  type GraphInspectionRunState,
  type GraphRunValidationIssue,
} from '../graph-node-inspection/graph-node-inspection.component';
import { GraphNodeTemplateComponent } from '../graph-node-template/graph-node-template.component';
import type { GraphIoBinaryEntry } from '../graph-io-viewer/graph-io-viewer.component';
import { GRAPH_BACKEND_URL } from '../../execution/GraphExecutionService';

/** @description Custom drag data type carrying a dragged workflow input field path. */
const WORKFLOW_INPUT_DRAG_TYPE = 'application/x-graph-workflow-input';

@Component({
  selector: 'app-graph-renderer',
  standalone: true,
  imports: [
    NgTemplateOutlet,
    ReactiveFormsModule,
    NgDiagramComponent,
    NgDiagramBackgroundComponent,
    NgDiagramMinimapComponent,
    IonSpinner,
    GraphLogsWidgetComponent,
    GraphNodeInspectionComponent,
  ],
  providers: [provideNgDiagram()],
  templateUrl: './graph-renderer.component.html',
  styleUrl: './graph-renderer.component.scss',
  encapsulation: ViewEncapsulation.None,
})
/**
 * @description Canvas renderer for the graph editor.
 * @summary Hosts the diagram, binds it to the document store through the diagram adapter and mutation translator, and exposes canvas snapshots for autosave/history. Delegates palette, panels, canvas viewport, annotations, workflow inputs and state to extracted controllers.
 * @class GraphRendererComponent
 */
export class GraphRendererComponent implements AfterViewInit, OnDestroy {
  private readonly formBuilder = inject(FormBuilder);
  private readonly injector = inject(Injector);
  private readonly diagramService = inject(NgDiagramService, { optional: true });
  private readonly viewportService = inject(NgDiagramViewportService, { optional: true });
  /** Canvas control bridge (P4-10/UI7): the toolbar drives zoom/expand through it. */
  private readonly canvasControls = inject(GraphCanvasControlService);
  private readonly documentStore = inject(GraphWorkflowDocumentStore, { optional: true });
  private readonly catalogService = inject(GraphNodeCatalogService, { optional: true });
  private readonly validateClient = inject(GraphWorkflowValidateClient, { optional: true });
  private readonly backendUrl = inject(GRAPH_BACKEND_URL, { optional: true }) ?? '';
  /** Developer-mode chrome gate (G3-36): the raw snapshot textarea renders only in dev mode. */
  readonly devMode = inject(GRAPH_DEV_MODE);
  /** Global editor shortcuts (P1-09): `N`, `/`, `Cmd/Ctrl+K`, `?`. */
  private readonly shortcuts = inject(GraphKeyboardShortcutsService);
  /** Locale resolver with English fallbacks for the picker's own copy. */
  private readonly i18n = inject(GraphTranslateService);
  /** Served engine capability facade: edit gating + capability failure state. */
  private readonly capabilities = inject(GraphEngineCapabilityService);
  private readonly capabilityRuntime = this.capabilities as unknown as {
    degraded?: () => boolean;
    failure?: () => { kind: string; message: string } | null;
  };
  /** Command callbacks registered with {@link GraphKeyboardShortcutsService}. */
  private readonly shortcutCommands: GraphEditorShortcutCommands = {
    addNode: () => this.openPalette('nodes'),
    focusNodeSearch: () => this.focusNodeSearch(),
    openCommandPalette: () => this.openPalette('commands'),
    showShortcuts: () => this.showShortcuts(),
  };
  /**
   * Viewport controller registered with {@link GraphCanvasControlService}
   * (P4-10/UI7): the projected toolbar renders the zoom/fit/expand controls,
   * but the renderer owns the `ng-diagram` viewport, so it registers these
   * callbacks instead of the toolbar reaching across injectors.
   */
  private readonly canvasController: GraphCanvasController = {
    zoomIn: () => this.canvasView.zoomCanvasIn(),
    zoomOut: () => this.canvasView.zoomCanvasOut(),
    fitToContent: () => this.canvasView.fitDiagramToViewport(),
    // Reading the viewport's zoom signals before the `ng-diagram` engine is
    // initialized throws ("Library engine not initialized yet"), so the
    // controller reports neutral values until the diagram is ready.
    scale: () => (this.diagramService?.isInitialized() ? (this.viewportService?.scale() ?? 1) : 1),
    canZoomIn: () => (this.diagramService?.isInitialized() ? (this.viewportService?.canZoomIn() ?? false) : false),
    canZoomOut: () => (this.diagramService?.isInitialized() ? (this.viewportService?.canZoomOut() ?? false) : false),
  };
  /** Canvas viewport/geometry controller (decomposed from the component). */
  private readonly canvasView: GraphRendererCanvas = new GraphRendererCanvas({
    diagramService: this.diagramService ?? null,
    viewportService: this.viewportService ?? null,
    canvasRoot: () => this.canvasRoot?.nativeElement ?? null,
    canvasFitPadding: () => this.canvasFitPadding(),
    canvasScale: () => this.canvasControls.scale(),
    beforeScheduledFit: () => this.panels.measureDock(),
    fitToViewport: () => this.fitDiagramToViewport(),
  });
  /** Side-panel and inspector-dock controller (decomposed from the component). */
  private readonly panels = new GraphRendererPanels({
    dockPanel: () => this.dockPanel?.nativeElement ?? null,
    scheduleFitToViewport: () => this.canvasView.scheduleFitToViewport(),
  });
  /** Workflow run-form and output state controller (decomposed from the component). */
  private readonly workflowInputs: GraphRendererWorkflowInputs = new GraphRendererWorkflowInputs({
    documentStore: this.documentStore ?? null,
    formBuilder: this.formBuilder,
    workflowDefinition: () => this.workflowDefinition(),
    outputs: () => this.outputs(),
    backendUrl: this.backendUrl,
  });
  /** Model/view-model and snapshot state controller (decomposed from the component). */
  private readonly state: GraphRendererState = new GraphRendererState({
    injector: this.injector,
    documentStore: this.documentStore ?? null,
    catalogService: () => this.catalogService ?? null,
    workflowInputs: this.workflowInputs,
    graphRoot: () => this.graphRoot(),
    availableNodes: () => this.availableNodes(),
    runResultState: () => this.runResultState(),
  });
  /** Sticky-note annotation controller (decomposed from the component). */
  private readonly annotationsController = new GraphRendererAnnotations({
    documentStore: this.documentStore ?? null,
    canEditWorkflow: () => this.canEditWorkflow(),
    i18n: this.i18n,
    viewportRevision: () => this.canvasView.viewportRevision(),
    canvasViewportScale: () => this.canvasView.canvasViewportScale(),
    annotationCanvasRect: () => this.canvasView.annotationCanvasRect(),
    clientToFlowPosition: (clientX, clientY) => this.canvasView.clientToFlowPosition(clientX, clientY),
    flowToClientPoint: (point) => this.canvasView.flowToClientPoint(point),
  });
  /** Add-node/command palette controller (decomposed from the component). */
  private readonly palette = new GraphRendererPalette({
    availableNodes: () => this.availableNodes(),
    canEditWorkflow: () => this.canEditWorkflow(),
    documentStore: this.documentStore ?? null,
    catalogService: () => this.catalogService ?? null,
    i18n: this.i18n,
    paletteRoot: () => this.paletteRoot?.nativeElement ?? null,
    addNode: (entry, options) => this.addNode(entry, options),
    connectTriggerToAction: (source, entry, targetNodeId) =>
      connectGraphTriggerToAction(this.documentStore ?? undefined, source, entry, targetNodeId),
    paletteOutputPortOf: (entry) => graphPaletteOutputPortOf(entry),
    setActiveDockTab: (tab) => this.panels.setActiveDockTab(tab),
    reloadCatalogue: () => this.reloadCatalogue(),
  });
  private readonly canvasAdapter = new GraphDiagramAdapter();
  private restoreOptions: { restore: boolean; applyViewport?: boolean } | null = null;
  private readonly duplicateCounts = this.state.duplicateCounts;
  /** Run-form values, shared with the workflow-inputs controller. */
  private readonly workflowInputValues = this.workflowInputs.values;
  private readonly snapshotJson = this.state.snapshotJson;
  /** @description Reactive form bound to the served workflow inputs. */
  readonly workflowInputForm = this.workflowInputs.form;
  /** @description Current diagram model, or `null` before it is built. */
  readonly model = this.state.model;
  /** Canvas-wide node expansion (P4-10/UI7), driven by the toolbar controls. */
  readonly nodesExpanded = this.canvasControls.nodesExpanded;
  /** Default sticky-note fill, exposed to the annotation template. */
  readonly defaultAnnotationColor = this.annotationsController.defaultAnnotationColor;
  /** Persisted canvas annotations (P4-13 / UI12) read from the document UI block. */
  readonly annotations = this.annotationsController.annotations;
  /** Annotation overlay geometry: canvas-space notes projected into canvas pixels. */
  readonly annotationViews = this.annotationsController.annotationViews;
  /** @description Localized add-note affordance label. */
  protected readonly addNoteLabel = this.annotationsController.addNoteLabel;
  /** @description Title for the add-note control; explains read-only mode when editing is disabled. */
  protected readonly addNoteTitle = this.annotationsController.addNoteTitle;
  /** @description Accessible region label for the canvas annotation overlay. */
  protected readonly annotationsLabel = this.annotationsController.annotationsLabel;
  /** @description Localized header label for a sticky-note card. */
  protected readonly annotationHeaderLabel = this.annotationsController.annotationHeaderLabel;
  /** @description Label for deleting a sticky note. */
  protected readonly removeNoteLabel = this.annotationsController.removeNoteLabel;
  /** @description Accessible label for a sticky note's text area. */
  protected readonly noteTextLabel = this.annotationsController.noteTextLabel;
  /** @description Placeholder shown in an empty sticky-note text area. */
  protected readonly notePlaceholder = this.annotationsController.notePlaceholder;
  /** @description Whether the workflow inputs side panel is collapsed. */
  readonly inputsPanelCollapsed = this.panels.inputsPanelCollapsed;
  /** @description Whether the workflow outputs side panel is collapsed. */
  readonly outputsPanelCollapsed = this.panels.outputsPanelCollapsed;
  /** @description Width of the workflow inputs side panel, in CSS pixels. */
  readonly inputsPanelWidth = this.panels.inputsPanelWidth;
  /** @description Width of the workflow outputs side panel, in CSS pixels. */
  readonly outputsPanelWidth = this.panels.outputsPanelWidth;
  /** The unified right-hand inspector dock (§4.1/§4.3, UI8). */
  readonly inspection = graphInspection;
  /** Active workflow-scoped tab in the dock (node selection owns its own tabs). */
  readonly activeDockTab = this.panels.activeDockTab;
  /** Resizable width of the inspector dock, in CSS pixels. */
  readonly dockWidth = this.panels.dockWidth;
  /** @description Path of the workflow input field currently being dragged onto the canvas, or `null`. */
  readonly draggingInputPath = signal<string | null>(null);
  /** @description Whether a valid workflow-input drag is hovering over the canvas. */
  readonly canvasDropActive = signal(false);
  /**
   * Viewport coordinates the add-node palette is anchored at when it was opened
   * from a loop ghost; null keeps the default button-anchored popup.
   */
  readonly paletteAnchor = this.palette.paletteAnchor;
  /** Palette root (button + popup): the outside-click close target (R2-3(5)). */
  @ViewChild('paletteRoot') private paletteRoot?: ElementRef<HTMLElement>;

  /** @description Unified right-hand inspector dock element, when rendered. */
  @ViewChild('dockPanel') private dockPanel?: ElementRef<HTMLElement>;

  /** @description Canvas host element used for coordinate projection and drag/drop. */
  @ViewChild('canvasRoot') private canvasRoot?: ElementRef<HTMLElement>;

  /**
   * Wrapper around the projected floating toolbar. Its rendered toolbar is
   * measured so the add-node palette can sit below the real (possibly wrapped)
   * toolbar height instead of a fixed offset that overlaps it on phones.
   */
  @ViewChild('floatingControls') private floatingControlsRoot?: ElementRef<HTMLElement>;

  /** Canvas-relative top offset (px) for the add-node palette actions. */
  readonly paletteTop = this.palette.paletteTop;

  /**
   * Viewport-bounded max height (px) for the open palette popup, measured from
   * the space left inside the (clipping) canvas below the palette actions. On a
   * short phone the popup would otherwise overflow the canvas bottom and be
   * clipped, hiding the last node options.
   */
  readonly paletteMaxHeight = this.palette.paletteMaxHeight;

  /**
   * Inverse of the live canvas zoom. The diagram scales all canvas content,
   * including node/boundary chrome, so touch controls multiply by this to stay
   * a real 44x44 screen target when fit-to-viewport zooms far out.
   *
   * The 2% headroom absorbs the float error of `scale(1 / zoom) * zoom`, which
   * otherwise rounds a 44px box down to 43.9999px and trips a strict >=44 touch
   * target check.
   */
  protected readonly canvasInverseScale = this.canvasView.canvasInverseScale;

  private floatingControlsObserver?: ResizeObserver;

  /**
   * Highest document version already reconciled to the canvas. Reconcile runs
   * at most once per document version so render-cycle effect re-firing can
   * never enter a reconcile loop (the nodes/edges updates inside `reconcile`
   * would otherwise trigger another view refresh per cycle).
   */
  private reconciledVersion = -1;

  /**
   * R4-3: the palette search input is focused as soon as the popup renders so a
   * keyboard-first user can start typing the node name immediately. The `@if`
   * around the popup recreates the input on each open, re-firing the setter.
   */
  @ViewChild('paletteSearch')
  set paletteSearchInput(ref: ElementRef<HTMLInputElement> | undefined) {
    this.palette.setSearchInput(ref);
  }

  /** @description Workflow root: a decorated model class or model instance to render. */
  readonly graphRoot = input.required<unknown>();
  /** @description Last run outputs keyed by output port, or `null` when no run result is available. */
  readonly outputs = input<Record<string, unknown> | null>(null);
  /** @description Node manifests available to the editor's palette and canvas templates. */
  readonly availableNodes = input<GraphNodeManifest[]>([]);
  /** Run-result lifecycle of the last run (drives the split view's run panes, G3-12). */
  readonly runResultState = input<GraphInspectionRunState>('idle');
  /** Whether the last run reached a `workflow.failed` terminal (SAA-1361 D8). */
  readonly runFailed = input<boolean>(false);
  /** Human-readable run failure surfaced on the canvas (SAA-1361 D8). */
  readonly runError = input<string | null>(null);
  /** Structured validation issues surfaced by the last run (G3-33). */
  readonly validationIssues = input<GraphRunValidationIssue[]>([]);

  /**
   * Editor validity projection (D5/G3-16..G3-18): the canvas/document
   * invalid state, the structured graph issues, and their readable label. The
   * renderer feeds the projection continuously as the document changes; the
   * toolbar/page read the same singleton to gate Run.
   */
  /** @description Validity status of the current workflow document. */
  readonly graphValidityStatus = graphValidity.status;
  /** @description Human-readable validity status label. */
  readonly graphValidityLabel = graphValidity.label;
  /** @description Structured validation issues for the current workflow document. */
  readonly graphIssues = graphValidity.issues;
  /** @description Whether the current workflow document is invalid. */
  readonly graphInvalid = graphValidity.isInvalid;

  /** Whether the selected engine allows editing the workflow document. */
  protected readonly canEditWorkflow = computed(() => this.capabilities.canUpdateWorkflow());

  /** Title explaining why the add-node affordance is blocked, when it is. */
  protected readonly addNodeTitle = computed(() =>
    this.canEditWorkflow()
      ? ''
      : this.i18n.key('graph.editor.node.readonly.body', 'The selected engine does not support editing workflows.')
  );

  /** The classified capability failure, when the manifest degraded or failed. */
  protected readonly capabilityFailure = computed(() => {
    const runtime = this.capabilityRuntime;
    if (typeof runtime.degraded !== 'function') return null;
    return runtime.degraded() ? (runtime.failure?.() ?? null) : null;
  });

  /** Localized capability failure notice for the editor banner. */
  protected readonly capabilityFailureLabel = computed(() => {
    const failure = this.capabilityFailure();
    if (!failure) return '';
    return failure.kind === 'backend-down'
      ? this.i18n.key(
          'graph.editor.capability.failure.backendDown',
          'Engine capabilities are unavailable; controls use safe defaults.'
        )
      : this.i18n.key(
          'graph.editor.capability.failure.malformed',
          'Engine capabilities could not be read; controls use safe defaults.'
        );
  });

  /** @description Emits after a node drag-end has been committed to the document. */
  readonly nodeDragEndedEvent = output<void>();
  /** @description Emits after a drawn edge has been committed to the document. */
  readonly edgeDrawnEvent = output<void>();
  /** @description Emits after canvas elements have been removed from the document. */
  readonly elementsRemovedEvent = output<void>();
  /** Requests a run-result re-fetch from the page (split-view retry, G3-33). */
  readonly retryRunResultEvent = output<void>();

  /** @description Middleware that strips orphaned port-only bulk updates from diagram model changes. */
  readonly portGuardMiddleware: Middleware = {
    name: 'port-guard',
    execute: async (context, next, _cancel) => {
      const actions = context.modelActionTypes;
      if (actions.includes('deletePortsBulk') && !actions.includes('deleteNodes')) {
        const update = context.initialUpdate;
        const cleaned = {
          ...update,
          nodesToUpdate: update.nodesToUpdate?.filter((n) => !('measuredPorts' in n && Object.keys(n).length <= 2)),
        };
        await next(cleaned);
        return;
      }
      await next();
    },
  };

  /**
   * Prevents deletion of mandatory edges (item→ghost→loop) and ghost nodes.
   */
  readonly mandatoryEdgeGuardMiddleware: Middleware = {
    name: 'mandatory-edge-guard',
    execute: async (context, next, _cancel) => {
      const actions = context.modelActionTypes;
      const update = context.initialUpdate;
      const diagram = this.model();

      // Filter out mandatory edges from deletion
      if (
        diagram &&
        update.edgesToRemove?.length &&
        (actions.includes('deleteEdges') || actions.includes('deleteElements') || actions.includes('deleteSelection'))
      ) {
        const allowedEdges = update.edgesToRemove.filter((edgeId: string) => {
          const edge = diagram.getEdges().find((e) => (e as { id: string }).id === edgeId) as
            { data?: { mandatory?: boolean } } | undefined;
          return !edge?.data?.mandatory;
        });
        if (allowedEdges.length === 0 && update.edgesToRemove.length > 0) {
          // All edges were mandatory — strip edges from the update
          const { edgesToRemove, ...rest } = update;
          if (Object.keys(rest).length === 0 || (actions.includes('deleteEdges') && !actions.includes('deleteNodes'))) {
            return; // block entirely
          }
          await next(rest);
          return;
        }
        if (allowedEdges.length < update.edgesToRemove.length) {
          await next({ ...update, edgesToRemove: allowedEdges });
          return;
        }
      }

      // Filter out ghost nodes from deletion
      if (
        update.nodesToRemove?.length &&
        (actions.includes('deleteNodes') || actions.includes('deleteElements') || actions.includes('deleteSelection'))
      ) {
        const allowedNodes = update.nodesToRemove.filter((nodeId: string) => !nodeId.startsWith('ghost-'));
        if (allowedNodes.length === 0 && update.nodesToRemove.length > 0) {
          const { nodesToRemove, ...rest } = update;
          if (Object.keys(rest).length === 0 || (actions.includes('deleteNodes') && !actions.includes('deleteEdges'))) {
            return;
          }
          await next(rest);
          return;
        }
        if (allowedNodes.length < update.nodesToRemove.length) {
          await next({ ...update, nodesToRemove: allowedNodes });
          return;
        }
      }

      await next();
    },
  };

  /** @description Diagram middleware chain combining ng-diagram defaults with the graph editor guards. */
  readonly middlewares = createMiddlewares((defaults) => [
    ...defaults,
    this.portGuardMiddleware,
    this.mandatoryEdgeGuardMiddleware,
  ]);

  private readonly staticNodeTemplateMap = new NgDiagramNodeTemplateMap([
    ['workflow', GraphNodeTemplateComponent],
    ['pipeline', GraphNodeTemplateComponent],
    ['node', GraphNodeTemplateComponent],
    ['core.loop.foreach', GraphNodeTemplateComponent],
    ['core.loop.while', GraphNodeTemplateComponent],
    ['core.loop.until', GraphNodeTemplateComponent],
    // Trigger nodes (DECAF-32 §22.2.1)
    ['core.trigger.manual', GraphNodeTemplateComponent],
    ['core.trigger.webhook', GraphNodeTemplateComponent],
    ['core.trigger.schedule', GraphNodeTemplateComponent],
    ['core.trigger.event', GraphNodeTemplateComponent],
    ['core.trigger.form', GraphNodeTemplateComponent],
    ['core.trigger.chat', GraphNodeTemplateComponent],
    // Flow-control nodes (DECAF-32 §22.2.2)
    ['core.flow.if', GraphNodeTemplateComponent],
    ['core.flow.switch', GraphNodeTemplateComponent],
    ['core.flow.parallel', GraphNodeTemplateComponent],
    ['core.flow.merge', GraphNodeTemplateComponent],
    ['core.flow.delay', GraphNodeTemplateComponent],
    ['core.flow.errorBoundary', GraphNodeTemplateComponent],
    ['core.flow.humanApproval', GraphNodeTemplateComponent],
    ['core.flow.return', GraphNodeTemplateComponent],
    ['core.flow.log', GraphNodeTemplateComponent],
    ['core.flow.break', GraphNodeTemplateComponent],
    // Utility nodes (DECAF-48 §4.4): the DECAF-50 demo fixture adds a text-log
    // node to the mandated canvas→run proof, and the Code/Map nodes are
    // reclassified out of `core.flow.*` (DECAF-50 R2).
    ['core.utility.code', GraphNodeTemplateComponent],
    ['core.utility.map', GraphNodeTemplateComponent],
    ['core.utility.log', GraphNodeTemplateComponent],
    // Agent node (DECAF-32 §21.3)
    ['core.agent', GraphNodeTemplateComponent],
    ['value', GraphBoundaryNodeTemplateComponent],
    ['graph.ghost', GraphGhostNodeTemplateComponent],
  ]);

  /**
   * Canvas template keyed by node type. Every catalogued kind the static map
   * does not name renders with the generic node template (SAA-836 U1), so
   * newly landed engine kinds — the mastra agent family in particular — stay
   * editable without a renderer change, while the boundary/ghost canvas
   * artifacts keep their dedicated templates.
   */
  readonly nodeTemplateMap = computed(() => {
    const map = new NgDiagramNodeTemplateMap(this.staticNodeTemplateMap);
    for (const manifest of this.availableNodes()) {
      if (manifest && typeof manifest.kind === 'string' && manifest.kind && !map.has(manifest.kind)) {
        map.set(manifest.kind, GraphNodeTemplateComponent);
      }
    }
    return map;
  });

  /**
   * Edge template keyed by the `graph-edge` type set on every canvas edge by
   * {@link buildGraphRendererViewModel}. The `graph-edge` template applies the
   * run's visual state (running / blocked / succeeded / failed / skipped) to
   * the line (DECAF-48 §4.4).
   */
  readonly edgeTemplateMap = new NgDiagramEdgeTemplateMap([['graph-edge', GraphEdgeTemplateComponent]]);

  /** @description Resolved decorated workflow root class. */
  readonly workflowRootClass: GraphRendererState['workflowRootClass'] = this.state.workflowRootClass;

  /** @description Workflow definition merged with its UI metadata. */
  readonly workflowDefinition: GraphRendererState['workflowDefinition'] = this.state.workflowDefinition;

  /** @description Run-form field definitions published with {@link workflowInputForm}. */
  readonly workflowInputFields = this.workflowInputs.fields;

  /** @description Projected renderer view model. */
  readonly viewModel = this.state.viewModel;

  /** @description Workflow title from graph metadata, falling back to the workflow tag. */
  readonly rootTitle = this.state.rootTitle;

  /** Workflow description surfaced in the dock's Docs tab, when authored. */
  readonly workflowDescription = this.state.workflowDescription;

  /**
   * Fit padding for the canvas. The inspector is a flex sibling of the canvas,
   * so it no longer overlays the diagram; only the docked run console reaches
   * into the canvas and needs bottom clearance.
   */
  readonly canvasFitPadding = this.state.canvasFitPadding;

  /** @description Initial diagram configuration, including fit-to-viewport padding. */
  readonly diagramConfig = this.state.diagramConfig;

  /**
   * Whether the canvas is showing a run (execution) rather than edit mode.
   * Loop add-node ghosts are editor affordances and must not be projected while
   * run state is on the canvas: they are not really part of the workflow.
   */
  readonly executionActive = this.state.executionActive;

  /** @description Inline offset style for the palette popup when anchored to a loop ghost. */
  readonly palettePopupStyle = this.palette.palettePopupStyle;

  /** @description Snapshot JSON exposed to the developer snapshot preview. */
  readonly snapshotPreview = this.state.snapshotPreview;

  /**
   * @description Snapshot of the workflow-input form for a run (G3-13).
   * @returns The normalized values, whether the form is valid, and the structured validation messages when it is not.
   */
  workflowInputPayload(): {
    valid: boolean;
    inputs: Record<string, unknown>;
    errors: GraphRunValidationIssue[];
  } {
    return this.workflowInputs.workflowInputPayload();
  }

  /** @description Whether the add-node/command palette popup is open. */
  readonly paletteOpen = this.palette.paletteOpen;
  /**
   * Palette search query (R6, DECAF-50 gate-4 follow-up): the node add list
   * filters its manifest entries by title, kind, and category as the user types.
   */
  readonly paletteQuery = this.palette.paletteQuery;
  /** Manifest-driven palette entries (P7 cutover §4.14). */
  readonly paletteEntries = this.palette.paletteEntries;
  /** Search-filtered palette entries (R6). */
  readonly filteredPaletteEntries = this.palette.filteredPaletteEntries;
  /** Whether the search query matched no catalogue entry (R6 empty state). */
  readonly paletteSearchEmpty = this.palette.paletteSearchEmpty;
  /** Which surface the popup presents: node discovery or the command palette (UI9). */
  readonly paletteMode = this.palette.paletteMode;
  /** Current step of the trigger-first creation flow (§4.2). */
  readonly paletteStep = this.palette.paletteStep;
  /** Whether the palette was opened as a first-run trigger → action flow. */
  readonly paletteTriggerFirst = this.palette.paletteTriggerFirst;
  /** Whether the keyboard cheat sheet is expanded inside the picker. */
  readonly paletteShortcutsVisible = this.palette.paletteShortcutsVisible;
  /** Favorite node kinds (persisted, newest toggle wins). */
  readonly paletteFavorites = this.palette.paletteFavorites;
  /** Recently added node kinds (persisted, newest first). */
  readonly paletteRecents = this.palette.paletteRecents;
  /** Whether the current document has no member nodes yet (first-run trigger flow). */
  readonly graphEmpty = this.palette.graphEmpty;
  /** Entries visible for the current step. */
  readonly paletteStepEntries = this.palette.paletteStepEntries;
  /** Step entries grouped into the report's discovery categories. */
  readonly paletteGroups = this.palette.paletteGroups;
  /** Favorite entries within the current step/query, in catalog order. */
  readonly paletteFavoriteEntries = this.palette.paletteFavoriteEntries;
  /** Recent entries within the current step/query, most recent first. */
  readonly paletteRecentEntries = this.palette.paletteRecentEntries;
  /** Whether the current step has no entries to show. */
  readonly paletteStepEmpty = this.palette.paletteStepEmpty;
  /** Whether the query matched nothing within the current step. */
  readonly paletteStepSearchEmpty = this.palette.paletteStepSearchEmpty;
  /** Header question for the current picker surface/step. */
  readonly paletteHeaderText = this.palette.paletteHeaderText;
  /** "+ Add node" trigger label. */
  readonly paletteAddLabel = this.palette.paletteAddLabel;
  /** The keyboard-first command list (UI9). */
  readonly paletteCommands = this.palette.paletteCommands;
  /** Command list filtered by the current query (label + keywords). */
  readonly filteredPaletteCommands = this.palette.filteredPaletteCommands;
  /** Live catalogue status (G3-26). */
  readonly catalogStatus = this.palette.catalogStatus;
  /** Structured failure of the last degraded/failed catalogue load (G3-27). */
  readonly catalogFailure = this.palette.catalogFailure;
  /** Whether the palette has no entries at all, driving its empty state (G3-26). */
  readonly paletteEmpty = this.palette.paletteEmpty;
  /** Human-readable catalogue status message (G3-26/G3-27). */
  readonly catalogStatusMessage = this.palette.catalogStatusMessage;

  constructor() {
    this.canvasControls.register(this.canvasController);
    effect((onCleanup) => {
      const cleanup = this.workflowInputs.rebuildBinding();
      onCleanup(() => cleanup());
    });

    effect(() => {
      // One-way doc ownership (§4.12): once the document store owns a canvas,
      // the decorated-root model never rebuilds it — the doc-driven reconcile
      // alone drives the canvas so gesture commit/store re-projection stays.
      if (this.documentStore?.document()) return;
      const root = this.workflowRootClass() as never;
      const inputValues = this.workflowInputValues();
      const duplicateCounts = this.duplicateCounts();
      // R2-1 metadata-only: when the workflow nodes carry only kinds (no node
      // classes), the canvas nodes are built from the serializable catalogue
      // manifests. Reading the signal makes the seed rebuild once the catalogue
      // resolves.
      const manifests = this.catalogService?.manifests?.() ?? [];
      // The catalogue load is asynchronous: while a kind-only entry's manifest
      // has not landed, defer the legacy seed and let this effect re-run once the
      // manifest signal resolves rather than throwing from inside the effect.
      if (graphWorkflowUnresolvedNodeKinds(this.workflowRootClass() as never, manifests).length) return;
      const previousModel = untracked(() => this.model());
      runInInjectionContext(this.injector, () => {
        this.model.set(
          buildGraphRendererModel(
            root,
            this.injector,
            inputValues,
            duplicateCounts,
            previousModel,
            manifests,
            this.workflowDefinition()
          )
        );
      });
    });

    // Canonical document projection (§4.12): when the doc store owns a
    // document, the canvas reconciles to its projection; while it is empty, the
    // decorated-root canvas is used as the seed for the lossless conversion.
    // Dependencies are the doc document and the catalogue status; the reconcile
    // itself is version-gated inside {@link settleCanvasFromDocument} so the
    // same document version can never reconcile twice (render-cycle safety).
    effect(() => {
      void this.catalogService?.status?.();
      this.settleCanvasFromDocument();
    });

    // Continuous validity projection (D5/G3-16): every semantic document
    // change re-validates through `POST /graph/workflows/validate`, and the
    // result drives the canvas invalid state, the structured issue list, and the
    // Run gate. The read is untracked so the projection's own signal writes
    // can never re-enter this effect; `validateIfChanged` dedupes layout-only
    // edits by semantic hash.
    effect(() => {
      const document = this.documentStore?.document();
      const validateClient = this.validateClient;
      if (!document || !validateClient) return;
      untracked(() => {
        void graphValidity.validateIfChanged(document, validateClient);
      });
    });

    // R2-3(3): track which for-each loops already hold a real loop body node
    // (an `item` edge toward a node that is not the loop's own ghost), so the
    // loop's add-node ghost can fade out except while the loop is hovered.
    effect(() => {
      const document = this.documentStore?.document();
      const bodyIds = new Set<string>();
      for (const edge of document?.edges ?? []) {
        if (edge.source?.port !== 'item') continue;
        const sourceId = graphNodeEndpointId(edge.source);
        const targetId = graphNodeEndpointId(edge.target);
        if (!sourceId || !targetId) continue;
        if (targetId === `ghost-${sourceId}`) continue;
        bodyIds.add(sourceId);
      }
      ghostNodeStore.setLoopBodyIds(bodyIds);
    });

    // Open palette when a ghost node + is clicked, or when a node-side add
    // connector is clicked (G3-29 n8n-look ruling).
    effect(() => {
      const pendingId = ghostNodeStore.pendingParentId();
      const pendingAdd = ghostNodeStore.pendingAddSource();
      const anchor = ghostNodeStore.pendingAnchor();
      if (pendingId || pendingAdd) {
        this.paletteOpen.set(true);
      }
      this.paletteAnchor.set(this.paletteAnchorOffsetOf(anchor));
    });

    // Re-project once when the canvas enters/leaves run (execution) mode so the
    // editor-only loop ghosts are present in edit mode and absent during a run.
    let lastExecutionActive: boolean | undefined;
    effect(() => {
      const active = this.executionActive();
      if (active === lastExecutionActive) return;
      lastExecutionActive = active;
      untracked(() => {
        this.reconciledVersion = -1;
        this.settleCanvasFromDocument();
      });
    });

    effect(() => {
      this.dockWidth();
      this.activeDockTab();
      this.inspection.openNodeId();
      graphRunLog.open();
      graphRunLog.collapsed();
      untracked(() => this.scheduleFitToViewport());
    });
  }

  /** Measures the inspector dock and binds the editor shortcuts once the view is ready. */
  ngAfterViewInit(): void {
    this.measureDock();
    this.observeFloatingControls();
    this.shortcuts?.registerCommands?.(this.shortcutCommands);
    this.shortcuts?.attach?.();
  }

  /** Releases the global shortcuts this renderer registered. */
  ngOnDestroy(): void {
    this.floatingControlsObserver?.disconnect();
    this.canvasControls.unregister(this.canvasController);
    this.shortcuts?.clearCommands?.(this.shortcutCommands);
    this.shortcuts?.detach?.();
  }

  /**
   * Reloads the node catalogue from its source (G3-26 retry affordance): the
   * palette's failed state offers a retry so a transient backend failure is
   * recoverable without a page reload.
   */
  async reloadCatalogue(): Promise<void> {
    try {
      await this.catalogService?.refresh();
    } catch (error) {
      console.warn('[GraphRendererComponent] catalogue reload failed', error);
    }
  }

  /**
   * @description Publishes the current canvas node selection to the selection store.
   * @param event - Selection payload carrying the selected node ids.
   */
  onSelectionChanged(event: { selectedNodes?: { id: string }[] }) {
    graphSelection.setSelected((event.selectedNodes ?? []).map((n) => n.id));
  }

  /**
   * Canvas gestures become canonical document commands (§4.12): the canvas event
   * payload maps onto the {@link NgDiagramMutation}-shaped gesture and the
   * document store dispatches the translated commands; the doc-driven effect
   * then reconciles the canvas from the refreshed store output — never the
   * reverse. Palette/Autosave notifications still flow to the page for the
   * unsaved-changes indicator and the run history trigger.
   */
  onNodeDragEnded(event: NodeDragEndedEvent): void {
    // Drag-end commit policy (§4.12): positions commit when the gesture ends.
    if (event?.nodes?.length) {
      this.applyCanvasMutation({
        type: 'nodes-moved',
        nodes: event.nodes.map((node) => ({
          nodeId: node.id,
          position: { x: node.position.x, y: node.position.y },
        })),
      });
    }
    this.nodeDragEndedEvent.emit();
  }

  /**
   * @description Commits a newly drawn canvas edge to the document and notifies the page.
   * @param event - Edge-drawn payload carrying the source and target endpoints.
   */
  onEdgeDrawn(event: EdgeDrawnEvent): void {
    if (event?.source?.id && event?.target?.id) {
      this.applyCanvasMutation({
        type: 'edges-added',
        edges: [
          {
            sourceNodeId: event.source.id,
            sourcePort: event.sourcePort,
            targetNodeId: event.target.id,
            targetPort: event.targetPort,
          },
        ],
      });
    }
    this.edgeDrawnEvent.emit();
  }

  /**
   * Add-node on empty canvas (R5, supersedes G3-29/PR-H): when a connection
   * drag from an output port is released over empty canvas (no target), the
   * add-node palette opens; the node the user selects is placed at the drop point
   * and appears already connected from the drag's source output port into the new
   * node's first available input port. The node-side "+" button is gone.
   */
  onEdgeDrawEnded(event: EdgeDrawEndedEvent): void {
    if (!this.canEditWorkflow()) return;
    if (event?.success) return;
    if (event?.reason !== 'noTarget') return;
    const sourceId = event?.source?.id;
    if (!sourceId || !event?.sourcePort) return;
    const document = this.documentStore?.document();
    const catalogue = this.catalogService?.reader();
    const sourcePort =
      document && catalogue
        ? (graphDocumentHandleOfNodeCanvasPortId(document, catalogue, sourceId, event.sourcePort) ?? event.sourcePort)
        : event.sourcePort;
    ghostNodeStore.requestAddNodeFrom(sourceId, sourcePort, {
      x: event.dropPosition?.x ?? 0,
      y: event.dropPosition?.y ?? 0,
    });
    this.paletteOpen.set(true);
  }

  /**
   * @description Commits removed canvas elements to the document, repairs affected loop chains and notifies the page.
   * @param event - Selection-removed payload listing the deleted edges and nodes.
   */
  onElementsRemoved(event: SelectionRemovedEvent): void {
    // Capture each loop's ordered body before the removal so a deleted mid-loop
    // node can be spliced out and its surviving neighbours reconnected.
    const beforeDocument = this.documentStore?.document();
    const beforeOrders: Map<string, GraphLoopBodyStep[]> = beforeDocument
      ? graphLoopBodyOrdersOf(beforeDocument)
      : new Map();
    const edgeIds = (event?.deletedEdges ?? []).map((edge) => edge.id);
    const nodeIds = (event?.deletedNodes ?? []).map((node) => node.id);
    if (edgeIds.length) this.applyCanvasMutation({ type: 'edges-removed', edgeIds });
    if (nodeIds.length) this.applyCanvasMutation({ type: 'nodes-removed', nodeIds });
    repairGraphLoopChains(this.documentStore ?? undefined, beforeOrders);
    this.elementsRemovedEvent.emit();
  }

  /**
   * Dispatches one canvas gesture's canonical document commands through the
   * adapter (the only translator, §4.12) onto the document store. Guarded when
   * the store/catalogue are not ready and when an optimistic connection is
   * rejected: the canvas then silently keeps its gesture-local change out of
   * the document (the reconcile drops it), keeping the seed/failed state visible.
   */
  private applyCanvasMutation(mutation: NgDiagramMutation): void {
    if (!this.canEditWorkflow()) return;
    const documentStore = this.documentStore;
    const current = documentStore?.document();
    const catalogue = this.catalogService?.reader();
    if (!documentStore || !current || !catalogue) return;
    try {
      const commands = this.canvasAdapter.commandsForDiagramMutation(current, mutation, catalogue);
      for (const command of commands) documentStore.dispatchCommand(command);
    } catch (error) {
      // Invalid optimistic connections stay canvas-local: the document keeps
      // its pre-gesture shape so the next reconcile drops the rejected edge.
      console.warn('[GraphRendererComponent] canvas mutation rejected', error);
    }
  }

  /**
   * Auto-arranges the workflow through the canonical drag-end commit path
   * (DECAF-50 §4.12): the document store computes the layout lazily and
   * commits it as one `node.moves` command — the same path a drag-end uses —
   * and the document-driven reconcile projects the result.
   * @returns {Promise<boolean>} true when at least one node moved.
   */
  async arrangeWorkflow(): Promise<boolean> {
    const documentStore = this.documentStore;
    if (!documentStore) return false;
    const arranged = await documentStore.arrange();
    if (typeof requestAnimationFrame !== 'undefined') {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    }
    await this.fitDiagramToViewport();
    return arranged;
  }

  /** Collapses or expands the workflow inputs side panel. */
  toggleInputsPanel(): void {
    this.panels.toggleInputsPanel();
  }

  /** Collapses or expands the workflow outputs side panel. */
  toggleOutputsPanel(): void {
    this.panels.toggleOutputsPanel();
  }

  /** Selects the workflow-scoped tab shown in the unified inspector dock. */
  setActiveDockTab(tab: GraphDockTab): void {
    this.panels.setActiveDockTab(tab);
  }

  /**
   * @description Begins a pointer drag that resizes the inspector dock. The dock is on the right edge, so dragging left widens it (full-height resizable dock, §4.3).
   * @param event - Primary pointer-down event starting the resize gesture.
   */
  startDockResize(event: PointerEvent): void {
    this.panels.startDockResize(event);
  }

  /**
   * Starts dragging a workflow input field onto the canvas.
   *
   * @param field - The input field being dragged.
   * @param event - The originating drag event carrying the data transfer.
   */
  onInputDragStart(field: WorkflowInputFieldDefinition, event: DragEvent): void {
    if (!event.dataTransfer) return;
    event.dataTransfer.effectAllowed = 'copy';
    event.dataTransfer.setData(WORKFLOW_INPUT_DRAG_TYPE, field.path);
    event.dataTransfer.setData('text/plain', field.path);
    this.draggingInputPath.set(field.path);
  }

  /** Clears the drag state when an input drag ends without a drop. */
  onInputDragEnd(): void {
    this.draggingInputPath.set(null);
    this.canvasDropActive.set(false);
  }

  /**
   * Accepts a workflow-input drag over the canvas, showing the drop affordance.
   *
   * @param event - The canvas drag-over event.
   */
  onCanvasDragOver(event: DragEvent): void {
    const types = event.dataTransfer?.types;
    if (!this.draggingInputPath() && !(types && Array.from(types).includes(WORKFLOW_INPUT_DRAG_TYPE))) {
      return;
    }
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
    this.canvasDropActive.set(true);
  }

  /**
   * Clears the drop affordance when the pointer leaves the canvas (ignoring
   * moves onto descendants).
   *
   * @param event - The canvas drag-leave event.
   */
  onCanvasDragLeave(event: DragEvent): void {
    const canvas = this.canvasRoot?.nativeElement;
    const next = event.relatedTarget as Node | null;
    if (canvas && next && canvas.contains(next)) return;
    this.canvasDropActive.set(false);
  }

  /**
   * Drops a dragged workflow input onto the canvas, placing its boundary node at
   * the pointer position.
   *
   * @param event - The canvas drop event carrying the dragged field path.
   */
  onCanvasDrop(event: DragEvent): void {
    event.preventDefault();
    this.canvasDropActive.set(false);
    const path =
      event.dataTransfer?.getData(WORKFLOW_INPUT_DRAG_TYPE) ||
      event.dataTransfer?.getData('text/plain') ||
      this.draggingInputPath();
    this.draggingInputPath.set(null);
    if (!path) return;
    const field = this.workflowInputFields().find(
      (candidate) => candidate.path === path || candidate.property === path || candidate.controlName === path
    );
    if (!field) return;
    this.placeWorkflowInputBoundary(field, this.dropPositionOf(event));
  }

  /**
   * Adds an input boundary node for a field at the default canvas position.
   *
   * @param field - The input field to place on the canvas.
   */
  addInputToCanvas(field: WorkflowInputFieldDefinition): void {
    this.placeWorkflowInputBoundary(field, this.defaultInputPosition());
  }

  /**
   * Places the input boundary node for a field at the supplied flow position.
   *
   * @param field - The workflow input field to materialise.
   * @param position - The flow-space position for the boundary node.
   */
  private placeWorkflowInputBoundary(field: WorkflowInputFieldDefinition, position: { x: number; y: number }): void {
    if (!this.canEditWorkflow()) return;
    const documentStore = this.documentStore;
    const document = documentStore?.document();
    if (!documentStore || !document) return;
    const port = document.inputs.find((input) => input.id === field.path || input.id === field.property);
    if (!port) return;
    documentStore.dispatchCommand({
      type: 'boundary.moves',
      moves: [{ nodeId: `input-${port.id}`, position }],
    });
    this.nodeDragEndedEvent.emit();
  }

  /**
   * Converts a drop event's client coordinates into flow-space coordinates,
   * falling back to canvas-relative offsets when the viewport API is unavailable.
   *
   * @param event - The drop event.
   * @returns The flow-space drop position.
   */
  private dropPositionOf(event: DragEvent): { x: number; y: number } {
    const point = this.clientToFlowPosition(event.clientX, event.clientY);
    if (point) return point;
    const rect = this.canvasRoot?.nativeElement.getBoundingClientRect();
    return {
      x: Math.max(0, event.clientX - (rect?.left ?? 0)),
      y: Math.max(0, event.clientY - (rect?.top ?? 0)),
    };
  }

  /**
   * Default flow-space position for a newly added input boundary node.
   *
   * @returns The default position inside the padded viewport.
   */
  private defaultInputPosition(): { x: number; y: number } {
    const rect = this.canvasRoot?.nativeElement.getBoundingClientRect();
    const padding = this.canvasFitPadding();
    const point = rect ? this.clientToFlowPosition(rect.left + padding[3] + 80, rect.top + 160) : null;
    return point ?? { x: 120, y: 160 };
  }

  /**
   * Converts client coordinates into flow-space coordinates.
   *
   * @param clientX - The viewport x coordinate.
   * @param clientY - The viewport y coordinate.
   * @returns The flow-space point, or `null` before the diagram is initialised.
   */
  private clientToFlowPosition(clientX: number, clientY: number): { x: number; y: number } | null {
    return this.canvasView.clientToFlowPosition(clientX, clientY);
  }

  /** Records the rendered width of the inspector dock (desktop only). */
  private measureDock(): void {
    this.panels.measureDock();
  }

  /**
   * Keeps the add-node palette below the projected floating toolbar. The
   * toolbar wraps to several rows on phone widths and its height is not a fixed
   * token, so measure the rendered `.graph-float-controls` and park the palette
   * underneath it instead of at a fixed `top: 4rem` that overlapped the rows.
   */
  private observeFloatingControls(): void {
    const toolbar = this.floatingToolbarElement();
    this.floatingControlsObserver?.disconnect();
    if (typeof ResizeObserver !== 'undefined') {
      this.floatingControlsObserver = new ResizeObserver(() => this.measurePaletteTop());
      if (toolbar) this.floatingControlsObserver.observe(toolbar);
    }
    this.measurePaletteTop();
  }

  /** The absolute-positioned toolbar element inside the projected wrapper. */
  private floatingToolbarElement(): HTMLElement | null {
    const host = this.floatingControlsRoot?.nativeElement;
    return (host?.querySelector('.graph-float-controls') as HTMLElement | null) ?? null;
  }

  /** Positions the palette a small gap below the toolbar's rendered bottom edge. */
  private measurePaletteTop(): void {
    this.palette.measurePlacement(this.canvasRoot?.nativeElement ?? null, this.floatingToolbarElement());
  }

  /**
   * Debounces a fit-to-viewport pass after a layout change (panel toggles,
   * console open/close) so the canvas is measured before it is framed.
   */
  private scheduleFitToViewport(): void {
    this.canvasView.scheduleFitToViewport();
  }

  /** Frames the whole workflow inside the canvas, honouring the fit padding. */
  private async fitDiagramToViewport(): Promise<void> {
    await this.canvasView.fitDiagramToViewport();
  }

  /**
   * Zooms the canvas in one explicit step (P4-10/UI7). Exposed for the toolbar
   * controls and the shortcut surface; the viewport clamps to its own bounds.
   */
  zoomCanvasIn(): Promise<void> {
    return this.canvasView.zoomCanvasIn();
  }

  /**
   * Zooms the canvas out one explicit step (P4-10/UI7). Exposed for the toolbar
   * controls and the shortcut surface; the viewport clamps to its own bounds.
   */
  zoomCanvasOut(): Promise<void> {
    return this.canvasView.zoomCanvasOut();
  }

  /** Fits the workflow content to the canvas (P4-10/UI7 explicit fit control). */
  fitCanvasToContent(): Promise<void> {
    return this.canvasView.fitCanvasToContent();
  }

  /**
   * Converts a viewport-space pointer anchor into an offset relative to the
   * palette root (the popup's positioned ancestor), clamping and flipping the
   * 280x420 popup so it stays inside the viewport.
   */
  private paletteAnchorOffsetOf(anchor: { x: number; y: number } | null): { x: number; y: number } | null {
    return this.palette.paletteAnchorOffsetOf(anchor);
  }

  /**
   * @description Opens the node-creation palette when closed, or closes the open palette.
   */
  togglePalette(): void {
    this.palette.togglePalette();
  }

  /**
   * Opens the picker on the requested surface and picks the right step (§4.2):
   * an empty workflow starts trigger-first, anything else starts on the grouped
   * "add a node" list. The command palette always opens on its command surface.
   *
   * @param mode - `nodes` for the creation picker, `commands` for Cmd/Ctrl+K.
   */
  openPalette(mode: GraphPaletteMode): void {
    this.palette.openPalette(mode);
  }

  /**
   * `/` shortcut: focuses node search, opening the picker if it is closed.
   */
  focusNodeSearch(): void {
    this.palette.focusNodeSearch();
  }

  /**
   * `?` shortcut / command: opens the picker and reveals the shortcut cheat
   * sheet so a keyboard-first user can learn the surface in place.
   */
  showShortcuts(): void {
    this.palette.showShortcuts();
  }

  /**
   * @description Closes the palette, clears any pending add-node request and resets search, mode and step state.
   */
  closePalette(): void {
    this.palette.closePalette();
  }

  /**
   * Moves the trigger-first flow back to step 1 without discarding the trigger
   * already placed on the canvas.
   */
  backToTriggerStep(): void {
    this.palette.backToTriggerStep();
  }

  /** Toggles the keyboard cheatsheet inside the picker. */
  toggleShortcuts(): void {
    this.palette.toggleShortcuts();
  }

  /**
   * Selects a palette entry through the two-step flow: a trigger placed in step
   * 1 keeps the picker open on step 2 and remembers the trigger as the source,
   * so the chosen action is auto-connected. Any other selection adds the node
   * (and connects it to a pending trigger when present).
   *
   * @param entry - The chosen catalogue entry.
   */
  selectPaletteEntry(entry: GraphPaletteEntry): void {
    this.palette.selectPaletteEntry(entry);
  }

  /**
   * Adds a node kind to (or removes it from) the favorites list and refreshes
   * the palette's favorite group.
   *
   * @param entry - The entry to favorite/unfavorite.
   * @param event - The originating click; stopped so it never adds the node.
   */
  toggleFavorite(entry: GraphPaletteEntry, event: Event): void {
    this.palette.toggleFavorite(entry, event);
  }

  /**
   * Whether a palette entry is favorited.
   *
   * @param entry - The entry to test.
   */
  isFavorite(entry: GraphPaletteEntry): boolean {
    return this.palette.isFavorite(entry);
  }

  /**
   * Keyboard navigation from the search field: ArrowDown jumps into the list,
   * Escape closes, and Enter picks the single remaining match.
   *
   * @param event - The keydown event on the search input.
   */
  onPaletteSearchKeydown(event: KeyboardEvent): void {
    this.palette.onPaletteSearchKeydown(event);
  }

  /**
   * Roving keyboard navigation inside the palette list: Arrow keys move focus
   * between item buttons and Escape closes the picker.
   *
   * @param event - The keydown event on a palette item.
   */
  onPaletteItemKeydown(event: KeyboardEvent): void {
    this.palette.onPaletteItemKeydown(event);
  }

  /** Fallback from an empty trigger step to the full grouped catalogue. */
  showAllNodes(): void {
    this.palette.showAllNodes();
  }

  /**
   * R2-3(5) (round-2): clicking outside the add-node popup closes it. The
   * pointerdown on the palette root (button + popup) is inside and never closes;
   * a pointerdown anywhere else in the document closes the open palette and clears
   * any pending add-node request so the next open starts clean.
   */
  @HostListener('document:pointerdown', ['$event'])
  onDocumentPointerDown(event: Event): void {
    this.palette.onDocumentPointerDown(event);
  }

  /**
   * Applies the palette search query (R6): the node add list filters its
   * manifest entries by title/kind/category.
   */
  onPaletteQueryChange(value: string): void {
    this.palette.onPaletteQueryChange(value);
  }

  /** Clears the palette search query (R6). */
  clearPaletteQuery(): void {
    this.palette.clearPaletteQuery();
  }

  /**
   * Adds a palette node through the canonical document pipeline (§4.4.4 §4.14):
   * the manifest drives the built instance (id/defaults/label), the store
   * dispatches `node.add`, the reconcile in the doc-driven effect renders it.
   * No node constructor participates in the editor path.
   *
   * Three insertion modes (G3-29 n8n-look ruling): a node-side add connector
   * places the new node beside its source and auto-connects it, a foreach ghost
   * inserts into the loop body, and the canvas-level "+ Add node" places an
   * unconnected node.
   */
  addNode(entry: GraphPaletteEntry, options: { close?: boolean } = {}): { id: string } | null {
    if (!this.canEditWorkflow()) return null;
    const documentStore = this.documentStore;
    if (!documentStore) return null;

    const existing = documentStore.document()?.nodes.length ?? 0;
    const offset = existing * 40;
    const ghostParentId = ghostNodeStore.consume();
    const addSource = ghostNodeStore.consumeAddSource();
    let position = { x: 420 + offset, y: 200 + offset };
    const label = entry.title;

    if (ghostParentId) {
      const ghostNode = this.model()
        ?.getNodes()
        .find((n: { id: string }) => n.id === `ghost-${ghostParentId}`);
      position = (ghostNode as { position?: { x: number; y: number } })?.position ?? position;
    } else if (addSource) {
      // Add-node on empty canvas (R5, supersedes G3-29): a connection drag
      // released over empty canvas places the new node at the drop point and
      // connects the source output port into its first available input port.
      // A programmatic node-side request without a drop point places the new
      // node beside its source instead.
      if (addSource.position) {
        position = { x: addSource.position.x, y: addSource.position.y };
      } else {
        const sourceNode = this.model()
          ?.getNodes()
          .find((n: { id: string }) => n.id === addSource.nodeId) as
          { position?: { x: number; y: number }; size?: { width?: number; height?: number } } | undefined;
        const sourcePosition = sourceNode?.position ?? position;
        const sourceWidth = sourceNode?.size?.width ?? 96;
        position = { x: sourcePosition.x + sourceWidth + 120, y: sourcePosition.y };
      }
    }

    const node = documentStore.addNodeFromManifest(entry.manifest, position, label);
    // The manifest marks the default data ports; a configuration field that
    // happens to be declared first is never the port an auto-created edge
    // lands on.
    const inputPort = graphPaletteInputPortOf(entry);
    const outputPort = graphPaletteOutputPortOf(entry);
    this.palette.recordRecent(entry.kind);

    if (ghostParentId) {
      // A loop ghost only exists for an empty loop: the added node becomes the
      // first body node and the ghost is not persisted anywhere. The canonical
      // chain is `for-each:item → added → for-each:loop`.
      appendGraphNodeToLoop(documentStore, ghostParentId, node.id, inputPort, outputPort);
    } else if (addSource) {
      const loopId = graphLoopContainingNodeId(documentStore.document(), addSource.nodeId);
      if (loopId) {
        // A node-side add from inside a loop body splices the new node after
        // its source instead of creating a parallel edge, so the loop chain
        // stays a single ordered path.
        insertGraphNodeAfter(documentStore, loopId, addSource.nodeId, node.id, inputPort, outputPort);
      } else if (isGraphForeachLoopNode(documentStore.document(), addSource.nodeId) && addSource.portId === 'item') {
        prependGraphNodeToLoop(documentStore, addSource.nodeId, node.id, inputPort, outputPort);
      } else {
        documentStore.addEdge({
          id: `${addSource.nodeId}:${addSource.portId}->${node.id}:${inputPort}`,
          type: 'data',
          source: { scope: 'node', nodeId: addSource.nodeId, port: addSource.portId },
          target: { scope: 'node', nodeId: node.id, port: inputPort },
          label: inputPort,
        });
      }
    }
    if (options.close !== false) {
      this.paletteQuery.set('');
      this.paletteOpen.set(false);
    }
    // A node added beside a loop or at the end of a chain can land outside
    // the visible canvas (under a side panel): re-frame the workflow.
    this.scheduleFitToViewport();
    return { id: node.id };
  }

  /**
   * @description Resolves the form control for a run-form field.
   * @param controlName - The field's form control name.
   * @returns The matching control, or `null` when absent.
   */
  controlFor(controlName: string): AbstractControl | null {
    return this.workflowInputs.controlFor(controlName);
  }

  /**
   * @description Validation messages for a field, shown once its control is dirty or touched.
   * @param field - The field whose errors are requested.
   * @returns The validation messages, or an empty array when the field is valid or untouched.
   */
  fieldErrors(field: WorkflowInputFieldDefinition): string[] {
    return this.workflowInputs.fieldErrors(field);
  }

  /**
   * @description Resolves the display label of a workflow input field.
   * @param property - The field path or property name.
   * @returns The field's label, falling back to the property name.
   */
  inputLabel(property: string): string {
    return this.workflowInputs.inputLabel(property);
  }

  /**
   * @description Formats an arbitrary value for display in output and input readouts.
   * @param value - The value to format.
   * @returns A readable string; empty values become `empty`, dates use ISO-8601 and objects are JSON-serialized.
   */
  displayValue(value: unknown): string {
    return this.workflowInputs.displayValue(value);
  }

  /**
   * @description Formats a workspace output port value from the last run.
   * @param portProperty - The output port property name.
   * @returns The binary-stripped value, `pending run result` when no run outputs exist, or `empty` for an empty value.
   */
  workflowOutputValue(portProperty: string): string {
    return this.workflowInputs.workflowOutputValue(portProperty);
  }

  /**
   * Whether a workflow output holds a real value (not a status label such as
   * "empty" or "pending run result"). Data renders as-is.
   */
  workflowOutputHasValue(portProperty: string): boolean {
    return this.workflowInputs.workflowOutputHasValue(portProperty);
  }

  /**
   * Files a workflow output carries. A run never sends bytes to the editor;
   * each binary is a store reference, listed with links to the run binary
   * endpoint.
   */
  workflowOutputBinaries(portProperty: string): GraphIoBinaryEntry[] {
    return this.workflowInputs.workflowOutputBinaries(portProperty);
  }

  /** Link to a workflow output binary on the last run, or `null`. */
  workflowOutputBinaryUrl(entry: GraphIoBinaryEntry, action: 'view' | 'download') {
    return this.workflowInputs.workflowOutputBinaryUrl(entry, action);
  }

  /** @description Saves the current canvas as a serialized snapshot for the dev preview. */
  saveSnapshot(): void {
    this.state.saveSnapshot();
  }

  /**
   * @description Builds the serializable snapshot of the current workflow canvas.
   * @returns The canonical snapshot, or `null` before the diagram model exists.
   */
  buildSnapshot(): GraphWorkflowSnapshot | null {
    return this.state.buildSnapshot();
  }

  /**
   * Adds a sticky note near the canvas centre (P4-13 / UI12). The note is
   * written through the canonical document store, so it persists with the
   * workflow and is authorable through the builder/JSON path too.
   */
  addStickyNote(): void {
    this.annotationsController.addStickyNote();
  }

  /** Persists a sticky note's edited text. */
  updateAnnotationText(annotationId: string, event: Event): void {
    this.annotationsController.updateAnnotationText(annotationId, event);
  }

  /** Deletes a sticky note through the document store. */
  removeAnnotation(annotationId: string, event: Event): void {
    this.annotationsController.removeAnnotation(annotationId, event);
  }

  /**
   * Drags a sticky note across the canvas. The note previews locally during the
   * gesture and commits one `annotation.move` on pointer-up, mirroring the
   * node drag-end commit path.
   */
  onAnnotationPointerDown(event: PointerEvent, annotation: GraphCanvasAnnotation): void {
    this.annotationsController.onAnnotationPointerDown(event, annotation);
  }

  /** Re-projects the annotation overlay whenever the viewport pans or zooms. */
  onCanvasViewportChanged(_event: ViewportChangedEvent): void {
    this.canvasView.onCanvasViewportChanged();
  }

  /**
   * Document-driven canvas reconcile (§4.12): when the canonical document store
   * owns a document, the canvas reconciles to its projection. While the store
   * is still empty, the decorated-root legacy canvas builds once and seeds the
   * store through the sanctioned lossless conversion (§4.11) so the demo graph
   * always starts as a canonical document.
   * The reconcile itself is version-gated: it runs at most once per store
   * document version, so render-cycle re-firing of the underlying effects can
   * never re-enter the reconcile loop.
   */
  private settleCanvasFromDocument(): void {
    const documentStore = this.documentStore;
    const document = documentStore?.document();
    const version = documentStore?.version?.() ?? 0;
    if (document && version <= this.reconciledVersion) return;
    if (!document || !documentStore) {
      const seedSnapshot = this.buildSnapshot();
      if (!seedSnapshot || !documentStore || documentStore.document()) return;
      documentStore.initialize(seedSnapshot.document);
      return;
    }
    const catalogue = this.catalogService?.reader();
    if (!catalogue) return;
    // The fixture catalogue load is asynchronous: until every member kind is
    // registered, the projection would throw and permanently freeze the canvas
    // on its legacy seed. Defer and let the catalogue-ready effect retry.
    // Boundary badges are projected from `document.inputs`/`document.outputs`;
    // a lossless legacy snapshot may also carry one inside `document.nodes`
    // (unregistered as a member kind), which must not defer the reconcile.
    const boundaryNodeIds = graphWorkflowDocumentBoundaryNodeIdsOf(document);
    const missingKinds = document.nodes.filter(
      (node) => !isGraphNodeGhost(node) && !boundaryNodeIds.has(node.id) && !catalogue.get(node.kind)
    );
    if (missingKinds.length) return;
    const restoredOptions = this.restoreOptions;
    const previousModel = untracked(() => this.model());
    const diagram = this.canvasAdapter.reconcile(document, previousModel, catalogue, this.injector, {
      ...(restoredOptions ?? {}),
      includeLoopGhosts: !untracked(() => this.executionActive()),
    });
    this.restoreOptions = null;
    this.reconciledVersion = version;
    this.model.set(diagram as never);
    // A restored document without a persisted viewport (server fixtures, fresh
    // imports) uses its authored coordinates; frame them so the workflow is
    // visible instead of living below the initial pan offset. The diagram may
    // still be initializing when the document lands, so retry until measured.
    if (restoredOptions?.restore && !restoredOptions.applyViewport) {
      void this.fitRestoredDiagramWhenReady();
    }
  }

  /** Fits a restored document once ng-diagram has measured and initialized. */
  private async fitRestoredDiagramWhenReady(attempts = 20): Promise<void> {
    await this.canvasView.fitRestoredDiagramWhenReady(attempts);
  }

  /**
   * Reinstates a persisted canonical wrapper (`{ document, editor, metadata }`,
   * §4.10): the loaded document replaces the store's current one, and the next
   * reconcile applies the document positions/sizes/viewport verbatim
   * (restore mode; 12-step E2E steps 6–7).
   */
  restoreFromDocument(saved: GraphWorkflowSnapshot): void {
    const documentStore = this.documentStore;
    if (!documentStore || !saved?.document) return;
    documentStore.replace(saved.document);
    const duplicateCounts = saved.editor?.duplicateCounts;
    if (duplicateCounts) {
      this.duplicateCounts.set({ ...duplicateCounts });
    }
    this.restoreOptions = { restore: true, applyViewport: !!saved.document.ui?.viewport };
    this.settleCanvasFromDocument();
  }

  /**
   * Restores an undo/redo history entry (canonical snapshot; §4.11): every
   * entry is the document-first wrapper (`{ document, editor?, metadata? }`,
   * §4.26 R2-2), so it restores through the same document path as a load.
   */
  restoreFromSnapshot(snapshot: GraphWorkflowSnapshot): void {
    this.restoreFromDocument(snapshot);
  }

  /**
   * @description Parses the raw snapshot JSON, restores its input values and loads the document onto the canvas.
   */
  loadSnapshot() {
    const raw = this.snapshotJson().trim();
    if (!raw) return;

    const snapshot = parseGraphRendererSnapshot(raw);
    const inputValues = snapshot.metadata?.['inputValues'];
    if (inputValues && typeof inputValues === 'object') {
      this.workflowInputValues.set({ ...(inputValues as Record<string, unknown>) });
    }
    this.restoreFromDocument(snapshot);
  }

  /**
   * @description Current raw snapshot JSON value.
   * @returns The serialized snapshot JSON, or an empty string when none has been built.
   */
  snapshotValue(): string {
    return this.state.snapshotValue();
  }

  /**
   * @description Updates the raw snapshot JSON value.
   * @param value - The snapshot JSON text to store.
   */
  updateSnapshotValue(value: string): void {
    this.state.updateSnapshotValue(value);
  }
}
