import {
  AfterViewInit,
  Component,
  computed,
  effect,
  ElementRef,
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
import {
  FormBuilder,
  FormControl,
  ReactiveFormsModule,
  Validators,
  type AbstractControl,
  FormGroup,
} from '@angular/forms';
import { Constructor } from '@decaf-ts/decoration';
import { Model, ModelBuilder } from '@decaf-ts/decorator-validation';
import type {
  GraphNodeManifest,
  GraphPortDefinition,
  GraphWorkflowPortInstance,
  GraphWorkflowSnapshot,
} from '@decaf-ts/as-graph/shared';
import { graphNodeEndpointId, graphWorkflowDefinitionOf, PortDirection } from '@decaf-ts/as-graph/shared';
import { IonSpinner } from '@ionic/angular';
import {
  DcfAlertComponent,
  DcfBadgeComponent,
  DcfButtonComponent,
  DcfCardComponent,
  DcfCardMetaComponent,
  DcfCardSubtitleComponent,
  DcfCheckboxComponent,
  DcfContextMenuComponent,
  DcfDialogComponent,
  DcfDropdownComponent,
  DcfDropdownItemComponent,
  DcfEmptyStateComponent,
  DcfIconComponent,
  DcfInputFieldComponent,
  DcfOffcanvasComponent,
  DcfSearchbarComponent,
  DcfTabComponent,
  DcfTextAreaComponent,
} from '@decaf-ts/for-angular';
import type { IContextMenuItem } from '@decaf-ts/for-angular';
import {
  createMiddlewares,
  NgDiagramBackgroundComponent,
  NgDiagramComponent,
  NgDiagramEdgeTemplateMap,
  NgDiagramMinimapComponent,
  NgDiagramNodeTemplateMap,
  NgDiagramModelService,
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
import {
  GraphDiagramAdapter,
  type GraphCanvasEdgeRoutes,
  graphWorkflowDocumentBoundaryNodeIdsOf,
  graphWorkflowDocumentCanvasModelOf,
} from '../../document/GraphDiagramAdapter';
import { isGraphNodeGhost, type NgDiagramMutation } from '../../document/GraphDocumentMutation';
import { graphDocumentHandleOfNodeCanvasPortId } from '../../document/GraphCanvasPortIds';
import { GraphWorkflowDocumentStore, type GraphNodeLayoutBox } from '../../document/GraphWorkflowDocumentStore';
import {
  type GraphCanvasAnnotation,
  type GraphCanvasAnnotationColorPreset,
  type GraphCanvasAnnotationPosition,
  type GraphCanvasAnnotationSize,
  GRAPH_CANVAS_ANNOTATION_COLOR_PRESETS,
  GRAPH_CANVAS_ANNOTATION_DEFAULT_COLOR,
  GRAPH_CANVAS_ANNOTATION_MIN_SIZE,
  graphCanvasAnnotationOf,
  graphWorkflowAnnotationsOf,
} from '../../document/GraphCanvasAnnotations';
import { ghostNodeStore } from '../../execution/GhostNodeStore';
import { graphExecutionState } from '../../execution/GraphExecutionStateService';
import {
  graphForeachLoopIdsOf,
  graphLoopBodyOrderOf,
  graphLoopBodyOrdersOf,
  graphLoopChainCommandsFor,
  type GraphLoopBodyStep,
} from '../../document/LoopChainRepair';
import { graphInspection } from '../../execution/GraphInspectionStore';
import { graphSelection } from '../../execution/GraphSelectionStore';
import { GraphCanvasControlService, type GraphCanvasController } from './graph-canvas-control.service';
import { GraphRendererViewModel } from '../../types';
import {
  buildGraphRendererModel,
  buildGraphRendererSnapshot,
  buildGraphRendererViewModel,
  graphPaletteEntriesOf,
  graphWorkflowUnresolvedNodeKinds,
  parseGraphRendererSnapshot,
  stringifyGraphRendererSnapshot,
  type GraphPaletteEntry,
} from '../../utils';
import {
  graphPaletteBack,
  graphPaletteCanGoBack,
  graphPaletteCategoriesOf,
  graphPaletteCategoryEntriesOf,
  graphPaletteCategoryView,
  graphPaletteEntryMatches,
  graphPaletteInitialView,
  graphPaletteNextView,
  graphPaletteOtherWaysView,
  graphPaletteSubtitleOf,
  graphPaletteTitleOf,
  graphPaletteTriggerEntriesOf,
  graphPaletteTriggerView,
  graphPaletteViewFrom,
  isTriggerPaletteEntry,
  readGraphPaletteFavorites,
  readGraphPaletteRecents,
  recordGraphPaletteRecent,
  toggleGraphPaletteFavorite,
  type GraphPaletteCategory,
  type GraphPaletteCommand,
  type GraphPaletteMode,
  type GraphPaletteSurface,
  type GraphPaletteText,
  type GraphPaletteView,
} from './graph-node-picker';
import type {
  IGraphRendererPaletteTheme,
  IGraphRendererDockTheme,
  IGraphRendererAnnotationTheme,
  GraphAnnotationResizeDirection,
} from './theme';
import {
  GRAPH_ANNOTATION_RESIZE_DIRECTIONS,
  GRAPH_ANNOTATION_RESIZE_STEP,
  graphRendererPaletteTheme,
  graphRendererPaletteOffcanvasTheme,
  graphRendererDockTheme,
  graphRendererDockTabsTheme,
  graphRendererAnnotationTheme,
} from './theme';
import {
  GraphKeyboardShortcutsService,
  type GraphEditorShortcutCommands,
} from '../../services/GraphKeyboardShortcutsService';
import { GraphTranslateService } from '../../i18n/graph-translate.service';
import {
  buildWorkflowInputFields,
  buildWorkflowInputFieldsFromPorts,
  graphWorkflowDefinitionWithUiMetadata,
  normalizeWorkflowInputValues,
  WorkflowInputFieldDefinition,
} from '../../workflow-inputs';
import { GraphBoundaryNodeTemplateComponent } from '../boundary-node-template/boundary-node-template.component';
import { GraphCanvasDockComponent } from '../graph-canvas-dock/graph-canvas-dock.component';
import { GraphCanvasRailComponent } from '../graph-canvas-rail/graph-canvas-rail.component';
import { GraphEdgeTemplateComponent } from '../graph-edge-template/graph-edge-template.component';
import { GraphGhostNodeTemplateComponent } from '../graph-ghost-node-template/graph-ghost-node-template.component';
import { GraphLogsWidgetComponent } from '../graph-logs-widget/graph-logs-widget.component';
import {
  GraphNodeInspectionComponent,
  type GraphInspectionRunState,
  type GraphRunValidationIssue,
} from '../graph-node-inspection/graph-node-inspection.component';
import { GraphNodeViewComponent } from '../graph-node-view/graph-node-view.component';
import {
  GraphNodeTemplateComponent,
  graphIconImageSrcOf,
  graphIconNameOf,
  graphNodeBrandIconOf,
  graphNodeLetterSilhouetteOf,
  type GraphNodeBrandIcon,
} from '../graph-node-template/graph-node-template.component';
import {
  graphIoBinariesOf,
  graphIoBinaryUrl,
  graphIoWithoutBinaries,
  type GraphIoBinaryEntry,
} from '../graph-io-viewer/graph-io-viewer.component';
import { GRAPH_BACKEND_URL } from '../../execution/GraphExecutionService';
import { graphRunState } from '../../runs/GraphRunStateStore';

const WORKFLOW_INPUT_DRAG_TYPE = 'application/x-graph-workflow-input';
const DOCK_MIN_WIDTH = 260;
const DOCK_MAX_WIDTH = 560;
/** One explicit canvas zoom step for the toolbar's +/− controls (P4-10/UI7). */
const GRAPH_CANVAS_ZOOM_STEP = 1.2;
/**
 * Fallback wait for the palette offcanvas open slide when no `transitionend`
 * fires (reduced motion, jsdom), mirroring the kit offcanvas leave fallback.
 */
const PALETTE_OPEN_SETTLE_MS = 320;
/**
 * Upper bound on the hidden window of the load-time auto-arrange. When the
 * arrange promise never settles (for example a hung lazy layout chunk), the
 * canvas is revealed anyway once this elapses so the user is never left with
 * an invisible canvas.
 */
const LOAD_ARRANGE_WATCHDOG_MS = 10_000;
/** Module-level counter keeping each renderer's annotation colour picker ids unique. */
let annotationColorUid = 0;
/** Module-level counter keeping each renderer's palette shortcuts menu id unique. */
let paletteShortcutsMenuUid = 0;
/**
 * WCAG relative-luminance crossover where black and white ink reach the same contrast
 * (≈4.58:1 each); fills at or below it take light ink, lighter fills take dark ink.
 */
const GRAPH_ANNOTATION_INK_LUMINANCE_THRESHOLD = 0.179;

/**
 * Numeric token of a CSS colour component, with an optional percent sign; `percentScale` converts
 * a percentage into the unit of the component (255 for channels, 1 for alpha).
 */
function graphCssColorUnitOf(raw: string, percentScale: number): number | null {
  const match = /^(-?(?:\d+\.?\d*|\.\d+))(%?)$/u.exec(raw.trim());
  if (!match) return null;
  const parsed = Number.parseFloat(match[1]) * (match[2] ? percentScale : 1);
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Parses one CSS colour (`#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb()`, `rgba()` with comma or
 * slash alpha) into sRGB channels (0-255) and alpha (0-1), or `null` when the value is not one.
 */
function parseGraphCssColorChannels(color: string): [number, number, number, number] | null {
  const value = color.trim().toLowerCase();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/u.exec(value);
  if (hex) {
    const digits = hex[1];
    const expanded =
      digits.length <= 4
        ? digits
            .split('')
            .map((digit) => `${digit}${digit}`)
            .join('')
        : digits;
    const channel = (offset: number): number => Number.parseInt(expanded.slice(offset, offset + 2), 16);
    return [channel(0), channel(2), channel(4), expanded.length === 8 ? channel(6) / 255 : 1];
  }
  const functional = /^rgba?\((.*)\)$/u.exec(value);
  if (!functional) return null;
  const [rgbPart = '', slashAlpha] = functional[1].split('/');
  const parts = rgbPart.includes(',')
    ? rgbPart.split(',').map((part) => part.trim())
    : rgbPart.trim().split(/\s+/u).filter(Boolean);
  const [red, green, blue] = parts.slice(0, 3).map((part) => graphCssColorUnitOf(part, 255 / 100));
  const alphaPart = slashAlpha ?? (parts.length > 3 ? parts[3] : undefined);
  const alpha = alphaPart === undefined ? 1 : graphCssColorUnitOf(alphaPart, 1 / 100);
  if (red === null || red === undefined || green === null || green === undefined || blue === null || blue === undefined) {
    return null;
  }
  if (alpha === null) return null;
  return [red, green, blue, Math.min(1, Math.max(0, alpha))];
}

/**
 * WCAG relative luminance of a stored sticky-note fill, or `null` when the value is not a
 * supported CSS colour (`#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb()` or `rgba()`). A
 * translucent fill is composited over the canvas `background` (`--dcf-background-color`, default
 * `#ffffff`) before the luminance is computed so the ink choice matches what renders.
 */
function graphAnnotationFillLuminance(color: string, background = '#ffffff'): number | null {
  const parsed = parseGraphCssColorChannels(color);
  if (!parsed) return null;
  let [red, green, blue] = parsed;
  const alpha = parsed[3];
  if (alpha < 1) {
    const [backdropRed = 255, backdropGreen = 255, backdropBlue = 255] =
      parseGraphCssColorChannels(background) ?? [];
    red = red * alpha + backdropRed * (1 - alpha);
    green = green * alpha + backdropGreen * (1 - alpha);
    blue = blue * alpha + backdropBlue * (1 - alpha);
  }
  const [r = 0, g = 0, b = 0] = [red, green, blue].map((channel) => {
    const normalized = Math.min(255, Math.max(0, channel)) / 255;
    return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Geometry of a sticky note resized by one handle: `dx`/`dy` are the pointer (or keyboard) delta
 * in canvas units. The size never drops below `GRAPH_CANVAS_ANNOTATION_MIN_SIZE`, and the
 * north/west handles move the opposite edge together with the size so the anchored edge stays put.
 *
 * @param annotation - Note being resized.
 * @param direction - Handle being dragged (edge or corner).
 * @param dx - Horizontal delta in canvas units.
 * @param dy - Vertical delta in canvas units.
 * @returns The previewed canvas-space position and size.
 */
function graphCanvasAnnotationResizedOf(
  annotation: GraphCanvasAnnotation,
  direction: GraphAnnotationResizeDirection,
  dx: number,
  dy: number
): { position: GraphCanvasAnnotationPosition; size: GraphCanvasAnnotationSize } {
  const size = annotation.size;
  let width = size.width;
  let height = size.height;
  let x = annotation.position.x;
  let y = annotation.position.y;
  if (direction.includes('e')) width = Math.max(GRAPH_CANVAS_ANNOTATION_MIN_SIZE.width, size.width + dx);
  if (direction.includes('w')) {
    width = Math.max(GRAPH_CANVAS_ANNOTATION_MIN_SIZE.width, size.width - dx);
    x = annotation.position.x + (size.width - width);
  }
  if (direction.includes('s')) height = Math.max(GRAPH_CANVAS_ANNOTATION_MIN_SIZE.height, size.height + dy);
  if (direction.includes('n')) {
    height = Math.max(GRAPH_CANVAS_ANNOTATION_MIN_SIZE.height, size.height - dy);
    y = annotation.position.y + (size.height - height);
  }
  return { position: { x, y }, size: { width: Math.round(width), height: Math.round(height) } };
}

/** English fallbacks for the sticky-note colour preset locale keys. */
const GRAPH_ANNOTATION_COLOR_FALLBACKS: Readonly<Record<string, string>> = {
  'graph.editor.annotations.colors.yellow': 'Yellow',
  'graph.editor.annotations.colors.gold': 'Gold',
  'graph.editor.annotations.colors.red': 'Red',
  'graph.editor.annotations.colors.green': 'Green',
  'graph.editor.annotations.colors.blue': 'Blue',
  'graph.editor.annotations.colors.purple': 'Purple',
  'graph.editor.annotations.colors.neutral': 'Neutral',
};

/** English fallbacks for the sticky-note resize handle locale keys. */
const GRAPH_ANNOTATION_RESIZE_FALLBACKS: Readonly<Record<GraphAnnotationResizeDirection, string>> = {
  n: 'Resize sticky note from the top edge',
  s: 'Resize sticky note from the bottom edge',
  e: 'Resize sticky note from the right edge',
  w: 'Resize sticky note from the left edge',
  ne: 'Resize sticky note from the top right corner',
  nw: 'Resize sticky note from the top left corner',
  se: 'Resize sticky note from the bottom right corner',
  sw: 'Resize sticky note from the bottom left corner',
};

/**
 * Entry-trigger kinds whose run payload is supplied through the run request's
 * `payload` input (`triggerRunPayload`). A workflow that declares no boundary
 * input but is started by one of these still needs that payload at run time
 * (D3/SAA-2988, the SAA-720 input-form gap), so the run form exposes it.
 */
const GRAPH_RUN_PAYLOAD_TRIGGER_KINDS: ReadonlySet<string> = new Set([
  'core.trigger.event',
  'core.trigger.manual',
  'core.trigger.schedule',
  'core.trigger.webhook',
  'core.trigger.form',
]);

/** Tabs of the unified right-hand inspector dock (§4.1/§4.3, UI8). */
type GraphDockTab = 'parameters' | 'settings' | 'docs' | 'output';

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
    DcfAlertComponent,
    DcfBadgeComponent,
    DcfButtonComponent,
    DcfCardComponent,
    DcfCardMetaComponent,
    DcfCardSubtitleComponent,
    DcfCheckboxComponent,
    DcfContextMenuComponent,
    DcfDialogComponent,
    DcfDropdownComponent,
    DcfDropdownItemComponent,
    DcfEmptyStateComponent,
    DcfIconComponent,
    DcfInputFieldComponent,
    DcfOffcanvasComponent,
    DcfSearchbarComponent,
    DcfTabComponent,
    DcfTextAreaComponent,
    GraphCanvasDockComponent,
    GraphCanvasRailComponent,
    GraphLogsWidgetComponent,
    GraphNodeInspectionComponent,
    GraphNodeViewComponent,
  ],
  providers: [provideNgDiagram()],
  templateUrl: './graph-renderer.component.html',
  styleUrl: './graph-renderer.component.scss',
  encapsulation: ViewEncapsulation.None,
})
/**
 * Rete.js-based canvas renderer for the graph editor: hosts the diagram,
 * binds it to the document store through the diagram adapter and mutation
 * translator, and exposes canvas snapshots for autosave/history.
 */
export class GraphRendererComponent implements AfterViewInit, OnDestroy {
  private readonly formBuilder = inject(FormBuilder);
  private readonly injector = inject(Injector);
  /** Host element of the renderer (used to find the rendered palette rows for roving focus). */
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly diagramService = inject(NgDiagramService, { optional: true });
  private readonly viewportService = inject(NgDiagramViewportService, { optional: true });
  private readonly diagramModelService = inject(NgDiagramModelService, { optional: true });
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
    zoomIn: () => this.zoomCanvasBy(GRAPH_CANVAS_ZOOM_STEP),
    zoomOut: () => this.zoomCanvasBy(1 / GRAPH_CANVAS_ZOOM_STEP),
    fitToContent: () => this.fitDiagramToViewport(),
    // Reading the viewport's zoom signals before the `ng-diagram` engine is
    // initialized throws ("Library engine not initialized yet"), so the
    // controller reports neutral values until the diagram is ready.
    scale: () => (this.diagramService?.isInitialized() ? (this.viewportService?.scale() ?? 1) : 1),
    canZoomIn: () => (this.diagramService?.isInitialized() ? (this.viewportService?.canZoomIn() ?? false) : false),
    canZoomOut: () => (this.diagramService?.isInitialized() ? (this.viewportService?.canZoomOut() ?? false) : false),
  };
  /** Pending trigger source for the trigger → action two-step creation flow. */
  private firstTriggerSource: { nodeId: string; portId: string } | null = null;
  private readonly canvasAdapter = new GraphDiagramAdapter();
  private restoreOptions: { restore: boolean; applyViewport?: boolean } | null = null;
  /**
   * Canvas-only manual edge routes computed by the last auto-arrange, applied
   * in manual routing mode and cleared on the first subsequent document edit
   * (a node drag returns the edges to automatic routing).
   */
  private arrangedEdgeRoutes: GraphCanvasEdgeRoutes | null = null;
  /** Document version the {@link arrangedEdgeRoutes} were computed for. */
  private arrangedEdgeRoutesVersion = -1;
  /** Whether the next reconciled document open should auto-arrange once measured. */
  private arrangeOnNextLoad = true;
  /** Generation of the pending load-time auto-arrange; a newer load or teardown cancels waits. */
  private loadArrangeGeneration = 0;
  /** Document version the pending load-time auto-arrange waits on; a user edit cancels it. */
  private loadArrangeVersion = -1;
  /** Pending load-time auto-arrange; resolves when it settles, is skipped or is superseded. */
  private loadArrangePromise: Promise<void> = Promise.resolve();
  /**
   * Whether the canvas is kept visually hidden (still measurable) while the load-time
   * auto-arrange is pending, so the user only sees the final arranged and fitted view.
   * Cleared when the arrange settles, is skipped, is superseded, or after the
   * {@link LOAD_ARRANGE_WATCHDOG_MS} watchdog elapses for a promise that never settles.
   */
  readonly canvasRevealPending = signal(false);
  /** Watchdog bounding the hidden window of the pending load-time arrange. */
  private loadArrangeWatchdog?: ReturnType<typeof setTimeout>;
  private fitTimer?: ReturnType<typeof setTimeout>;
  private readonly duplicateCounts = signal<Record<string, number>>({});
  private readonly workflowInputValues = signal<Record<string, unknown>>({});
  private readonly snapshotJson = signal('');
  /**
   * The run form's fields and `FormGroup` published together (G1/SAA-783): the
   * template renders `workflowInputFields()` and binds `workflowInputForm()`
   * from this single source, so the controls and the form's controls can never
   * momentarily disagree (a field whose control name is absent from the form
   * throws Angular's `_rawValidators` read on the null control).
   */
  private readonly workflowInputBinding = signal<{
    form: FormGroup;
    fields: WorkflowInputFieldDefinition[];
  }>({ form: this.formBuilder.group({}), fields: [] });
  readonly workflowInputForm = computed(() => this.workflowInputBinding().form);
  readonly model = signal<ReturnType<typeof buildGraphRendererModel> | null>(null);
  /** Canvas-wide node expansion (P4-10/UI7), driven by the toolbar controls. */
  readonly nodesExpanded = this.canvasControls.nodesExpanded;
  /** Default sticky-note fill, exposed to the annotation template. */
  readonly defaultAnnotationColor = GRAPH_CANVAS_ANNOTATION_DEFAULT_COLOR;
  /** Preset fills offered by the sticky-note colour picker, exposed to the annotation template. */
  protected readonly annotationColorPresets = GRAPH_CANVAS_ANNOTATION_COLOR_PRESETS;
  /** Resize handles rendered on every editable sticky note, exposed to the annotation template. */
  protected readonly annotationResizeDirections = GRAPH_ANNOTATION_RESIZE_DIRECTIONS;
  /** Unique id prefix linking each note's palette button to its colour picker panel. */
  protected readonly annotationColorPickerUid = ++annotationColorUid;
  /** Note whose colour swatch picker is open, or `null` when every picker is closed. */
  protected readonly annotationColorPickerId = signal<string | null>(null);
  /** Sticky note whose "..." actions context menu is open, or `null` when closed. */
  protected readonly annotationMenuId = signal<string | null>(null);
  /** Trigger element the sticky-note actions context menu anchors to. */
  protected readonly annotationMenuAnchor = signal<HTMLElement | null>(null);
  /** Bumped by `ng-diagram` viewport changes so the annotation overlay re-projects. */
  private readonly viewportRevision = signal(0);
  /** In-flight annotation drag/resize preview (canvas-space geometry), cleared on drop. */
  private readonly annotationPreview = signal<{
    id: string;
    position?: GraphCanvasAnnotationPosition;
    size?: GraphCanvasAnnotationSize;
  } | null>(null);
  /** Persisted canvas annotations (P4-13 / UI12) read from the document UI block. */
  readonly annotations = computed(() =>
    graphWorkflowAnnotationsOf(this.documentStore?.signals.document() ?? undefined)
  );
  /** Annotation overlay geometry: canvas-space notes projected into canvas pixels, with their ink tone. */
  readonly annotationViews = computed(() => {
    this.viewportRevision();
    const preview = this.annotationPreview();
    const scale = this.canvasViewportScale();
    const rect = this.annotationCanvasRect();
    const background = this.annotationBackgroundColor();
    return this.annotations().map((annotation) => {
      const previewed = preview?.id === annotation.id ? preview : null;
      const position = previewed?.position ?? annotation.position;
      const size = previewed?.size ?? annotation.size;
      const client = this.flowToClientPoint(position);
      const fillLuminance = graphAnnotationFillLuminance(annotation.color || this.defaultAnnotationColor, background);
      return {
        annotation,
        left: client && rect ? client.x - rect.left : position.x * scale,
        top: client && rect ? client.y - rect.top : position.y * scale,
        width: size.width * scale,
        height: size.height * scale,
        /** Dark fill in the light palette needs light ink to stay legible (>=4.5:1). */
        lightInk: fillLuminance !== null && fillLuminance <= GRAPH_ANNOTATION_INK_LUMINANCE_THRESHOLD,
      };
    });
  });
  /** Localized canvas annotation labels. */
  protected readonly annotationsLabel = computed(() =>
    this.i18n.key('graph.editor.annotations.region', 'Canvas annotations')
  );
  protected readonly annotationHeaderLabel = computed(() =>
    this.i18n.key('graph.editor.annotations.title', 'Sticky note')
  );
  protected readonly removeNoteLabel = computed(() =>
    this.i18n.key('graph.editor.annotations.remove', 'Delete sticky note')
  );
  protected readonly noteTextLabel = computed(() => this.i18n.key('graph.editor.annotations.text', 'Sticky note text'));
  protected readonly notePlaceholder = computed(() =>
    this.i18n.key('graph.editor.annotations.placeholder', 'Add a note…')
  );
  protected readonly annotationColorLabel = computed(() =>
    this.i18n.key('graph.editor.annotations.color', 'Change sticky note colour')
  );
  protected readonly annotationCustomColorLabel = computed(() =>
    this.i18n.key('graph.editor.annotations.custom_color', 'Custom colour')
  );
  /** Localized accessible name and menu label of the sticky-note actions context menu. */
  protected readonly annotationMenuLabel = computed(() =>
    this.i18n.key('graph.editor.annotations.menu', 'Sticky note actions')
  );
  /** Localized accessible name of the canvas actions context menu. */
  protected readonly canvasMenuLabel = computed(() =>
    this.i18n.key('graph.editor.canvas_menu.label', 'Canvas actions')
  );
  /**
   * Rows of the empty-canvas context menu: the editor actions that already exist
   * in the floating toolbar, rail and canvas dock (add node, add sticky note,
   * search commands, fit view, auto-arrange, expand/collapse all).
   */
  protected readonly canvasMenuItems = computed<readonly IContextMenuItem[]>(() => [
    {
      id: 'add-node',
      label: this.i18n.key('graph.editor.canvas_menu.add_node', 'Add node'),
      literal: true,
      icon: 'plus',
      disabled: !this.canEditWorkflow(),
    },
    {
      id: 'add-note',
      label: this.i18n.key('graph.editor.canvas_menu.add_note', 'Add sticky note'),
      literal: true,
      icon: 'note',
      disabled: !this.canEditWorkflow(),
    },
    {
      id: 'search',
      label: this.i18n.key('graph.editor.canvas_menu.search', 'Search commands'),
      literal: true,
      icon: 'search',
    },
    {
      id: 'fit',
      label: this.i18n.key('graph.editor.canvas_menu.fit', 'Fit view'),
      literal: true,
      icon: 'arrows-maximize',
      separatorBefore: true,
    },
    {
      id: 'arrange',
      label: this.i18n.key('graph.editor.canvas_menu.arrange', 'Auto-arrange graph'),
      literal: true,
      icon: 'layout-grid',
      disabled: this.isRunning(),
    },
    {
      id: 'expand',
      label: this.i18n.key('graph.editor.canvas_menu.expand', 'Expand all nodes'),
      literal: true,
      icon: 'maximize',
      separatorBefore: true,
    },
    {
      id: 'collapse',
      label: this.i18n.key('graph.editor.canvas_menu.collapse', 'Collapse all nodes'),
      literal: true,
      icon: 'minimize',
    },
  ]);
  readonly inputsPanelCollapsed = signal(false);
  readonly outputsPanelCollapsed = signal(false);
  readonly inputsPanelWidth = signal(280);
  readonly outputsPanelWidth = signal(280);
  /** The unified right-hand inspector dock (§4.1/§4.3, UI8). */
  readonly inspection = graphInspection;
  /**
   * Localized accessible name of the node-view dialog. The dialog renders
   * headless, so the projected `app-graph-node-view` owns the single visible
   * header; this title only names the dialog for assistive technology.
   */
  protected readonly nodeViewTitle = computed(() =>
    this.i18n.key('graph.editor.node.view.dialog_title', 'Node details')
  );
  /** Active workflow-scoped tab in the dock (node selection owns its own tabs). */
  readonly activeDockTab = signal<GraphDockTab>('parameters');
  /**
   * Whether the right inspector dock is open. Starts collapsed, opens
   * automatically when a node is opened for inspection, and can also be
   * toggled by the canvas rail's inspector control.
   */
  readonly dockOpen = signal(false);
  /** Resizable width of the inspector dock, in CSS pixels. */
  readonly dockWidth = signal(332);
  /** Whether the inspector dock is expanded to its maximum width. */
  readonly dockExpanded = signal(false);
  /** Effective dock width: the maximum while expanded, otherwise the resizable width. */
  protected readonly effectiveDockWidth = computed(() =>
    this.dockExpanded() ? DOCK_MAX_WIDTH : this.dockWidth()
  );
  /** Index of the active workflow dock tab in {@link dockTabs}. */
  protected readonly activeDockTabIndex = computed(() =>
    this.dockTabs.findIndex((tab) => tab.value === this.activeDockTab())
  );
  readonly draggingInputPath = signal<string | null>(null);
  readonly canvasDropActive = signal(false);
  @ViewChild('dockPanel') private dockPanel?: ElementRef<HTMLElement>;

  @ViewChild('canvasRoot') private canvasRoot?: ElementRef<HTMLElement>;

  /** Header keyboard button anchoring the palette shortcuts dropdown. */
  @ViewChild('paletteShortcutsButton', { read: ElementRef })
  private paletteShortcutsButton?: ElementRef<HTMLElement>;
  /** Anchor handed to the shortcuts dropdown; set when the dropdown opens. */
  private readonly paletteShortcutsAnchorSignal = signal<HTMLElement | null>(null);

  /**
   * Inverse of the live canvas zoom. The diagram scales all canvas content,
   * including node/boundary chrome, so touch controls multiply by this to stay
   * a real 44x44 screen target when fit-to-viewport zooms far out.
   *
   * The 2% headroom absorbs the float error of `scale(1 / zoom) * zoom`, which
   * otherwise rounds a 44px box down to 43.9999px and trips a strict >=44 touch
   * target check.
   */
  protected readonly canvasInverseScale = computed(() => {
    const scale = this.canvasControls.scale();
    return scale > 0 ? 1.02 / scale : 1;
  });

  /**
   * R4-3: the palette searchbar is focused as soon as the offcanvas content
   * renders so a keyboard-first user can start typing immediately. The `@if`
   * around the palette content recreates the searchbar on each open, re-firing
   * the setter; view changes refocus the same searchbar explicitly.
   */
  private paletteSearchEl?: ElementRef<HTMLElement>;

  @ViewChild('paletteSearch', { read: ElementRef })
  set paletteSearchInput(ref: ElementRef<HTMLElement> | undefined) {
    this.paletteSearchEl = ref;
    if (ref) queueMicrotask(() => this.focusPaletteSearch());
  }
  /**
   * Highest document version already reconciled to the canvas. Reconcile runs
   * at most once per document version so render-cycle effect re-firing can
   * never enter a reconcile loop (the nodes/edges updates inside `reconcile`
   * would otherwise trigger another view refresh per cycle).
   */
  private reconciledVersion = -1;

  readonly graphRoot = input.required<unknown>();
  readonly outputs = input<Record<string, unknown> | null>(null);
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
  readonly graphValidityStatus = graphValidity.status;
  readonly graphValidityLabel = graphValidity.label;
  readonly graphIssues = graphValidity.issues;
  readonly graphInvalid = graphValidity.isInvalid;

  /** Whether the selected engine allows editing the workflow document. */
  protected readonly canEditWorkflow = computed(() => this.capabilities.canUpdateWorkflow());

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

  readonly nodeDragEndedEvent = output<void>();
  readonly edgeDrawnEvent = output<void>();
  readonly elementsRemovedEvent = output<void>();
  /** Requests a run-result re-fetch from the page (split-view retry, G3-33). */
  readonly retryRunResultEvent = output<void>();
  /** Requests a workflow run from the dock header's run action. */
  readonly runWorkflowEvent = output<void>();
  /** Whether the selected engine and workflow may run (dock header run action gate). */
  readonly canRun = input<boolean>(true);
  /** Whether a workflow run is currently in flight (dock header run action state). */
  readonly isRunning = input<boolean>(false);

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

  readonly workflowRootClass = computed(() => this.resolveGraphRoot(this.graphRoot()));

  readonly workflowDefinition = computed(() => {
    const root = this.workflowRootClass();
    return graphWorkflowDefinitionWithUiMetadata(root, graphWorkflowDefinitionOf(root as never));
  });

  /**
   * Declared input ports of the loaded canonical document (G1/SAA-783). When a
   * document owns the canvas — every fixture catalog load — its own declared
   * inputs drive the run form; with no document (a bare decorated demo root)
   * the fallback is the decorated root's compiled ports.
   */
  private readonly declaredWorkflowInputPorts = computed<readonly GraphWorkflowPortInstance[] | null>(() => {
    const document = this.documentStore?.document();
    // A loaded document is authoritative even when it declares zero inputs:
    // never fall back to the decorated demo root's fields for a fixture that
    // takes no input.
    if (!document) return null;
    return document.inputs ?? [];
  });

  /**
   * Declared output ports of the loaded canonical document. The right-hand
   * "Run result" panel reads its labels from here so a fixture's outputs
   * (`collected`, …) match the keys the engine returns, instead of the
   * decorated demo root's ports.
   */
  private readonly declaredWorkflowOutputPorts = computed<readonly GraphPortDefinition[] | null>(() => {
    const outputs = this.documentStore?.document()?.outputs;
    if (!outputs || outputs.length === 0) return null;
    return outputs.map((port) => ({
      property: port.id,
      path: port.id,
      direction: PortDirection.OUTPUT,
      name: port.id,
      label: port.label ?? port.id,
      type: port.schema?.type,
      required: Boolean(port.required),
      hidden: false,
    }));
  });

  /**
   * Builds the run form's editable fields from whichever input source is
   * authoritative: the loaded document's declared ports when present, else the
   * decorated root's compiled ports.
   */
  private workflowInputFieldsFor(values?: Record<string, unknown>): WorkflowInputFieldDefinition[] {
    const ports = this.declaredWorkflowInputPorts();
    if (!ports) return buildWorkflowInputFields(this.workflowDefinition(), values);
    const modelFields = buildWorkflowInputFields(this.workflowDefinition(), values);
    const modelFieldsByPath = new Map(modelFields.map((field) => [field.path, field]));
    const fields = buildWorkflowInputFieldsFromPorts(ports, values).map((docField) => {
      const modelField = modelFieldsByPath.get(docField.path) ?? modelFieldsByPath.get(docField.property);
      if (!modelField) return docField;
      const validators = [...modelField.validators];
      if (docField.required && !modelField.required) validators.push(Validators.required);
      return {
        ...modelField,
        property: docField.property,
        path: docField.path,
        controlName: docField.controlName,
        label: modelField.label || docField.label,
        placeholder: docField.placeholder ?? modelField.placeholder,
        value: docField.value !== undefined ? docField.value : modelField.value,
        required: docField.required || modelField.required,
        validators,
      };
    });
    this.appendTriggerRunPayloadField(fields);
    return fields;
  }

  /**
   * D3/SAA-2988 (the SAA-720 run-form gap): a workflow started by an entry
   * trigger consumes the event payload from the run request's `payload` input,
   * but such fixtures declare no boundary input, so the run form had nowhere to
   * supply it. Append an optional JSON `payload` field for trigger-started
   * documents unless an input already owns that name.
   *
   * @param fields - The run form's declared fields, mutated in place.
   */
  private appendTriggerRunPayloadField(fields: WorkflowInputFieldDefinition[]): void {
    const document = this.documentStore?.document();
    if (!document) return;
    if (!document.nodes.some((node) => GRAPH_RUN_PAYLOAD_TRIGGER_KINDS.has(node.kind))) return;
    if (fields.some((field) => field.path === 'payload' || field.property === 'payload')) return;
    fields.push({
      property: 'payload',
      path: 'payload',
      controlName: 'payload',
      label: 'Payload',
      placeholder: 'JSON payload delivered to the trigger',
      controlType: 'textarea',
      value: undefined,
      validators: [],
      required: false,
      valueType: 'json',
    });
  }

  /**
   * Builds the reactive form backing the served workflow inputs.
   *
   * @param fields - The workflow input field definitions to bind.
   * @returns A form group keyed by each field's control name.
   */
  private workflowInputFormForFields(fields: WorkflowInputFieldDefinition[]): FormGroup {
    return new FormGroup(
      Object.fromEntries(
        fields.map((field) => [
          field.controlName,
          new FormControl(field.value, {
            validators: field.validators,
            nonNullable: false,
          }),
        ])
      )
    );
  }

  readonly workflowInputFields = computed<WorkflowInputFieldDefinition[]>(() => this.workflowInputBinding().fields);

  readonly viewModel = computed<GraphRendererViewModel>(() => {
    // R2-1: the frontend knows no node classes; kind-only workflow entries
    // resolve their display from the metadata catalogue manifests. The catalogue
    // load is asynchronous, so while a kind-only entry's manifest has not landed
    // the projection stays empty and re-evaluates once the manifest signal
    // resolves — never throwing from inside the computed, which would abort the
    // page's change detection before the seed effect can run.
    const manifests = this.catalogService?.manifests?.() ?? [];
    if (graphWorkflowUnresolvedNodeKinds(this.workflowRootClass() as never, manifests).length) {
      const workflow = this.workflowDefinition();
      return { workflow, inputs: [], outputs: [], nodes: [], edges: [], workflowOutputs: workflow.outputs };
    }
    const viewModel = buildGraphRendererViewModel(
      this.workflowRootClass() as never,
      this.workflowInputValues(),
      this.duplicateCounts(),
      manifests,
      this.workflowDefinition()
    );
    const declaredOutputs = this.declaredWorkflowOutputPorts();
    if (!declaredOutputs) return viewModel;
    const modelOutputs = new Map(this.workflowDefinition().outputs.map((port) => [port.property, port]));
    return {
      ...viewModel,
      workflowOutputs: declaredOutputs.map((port) => {
        const modelPort = modelOutputs.get(port.property);
        return modelPort ? { ...port, label: modelPort.label } : port;
      }) as GraphRendererViewModel['workflowOutputs'],
    };
  });

  readonly rootTitle = computed(() =>
    String(this.workflowDefinition().graph?.metadata?.['title'] ?? this.workflowDefinition().tag)
  );

  /** Workflow description surfaced in the dock's Docs tab, when authored. */
  readonly workflowDescription = computed(() => {
    const description = this.workflowDefinition().graph?.metadata?.['description'];
    return typeof description === 'string' && description ? description : '';
  });

  /**
   * Fit padding for the canvas. Fixed margins: the inspector is a flex sibling
   * of the canvas and the docked run console reduces the canvas in flow, so
   * neither overlays the diagram. Opening, closing or resizing the run console
   * must not change the fit padding or re-frame the canvas, or the graph would
   * shift upward while the user runs a workflow.
   */
  readonly canvasFitPadding = computed<[number, number, number, number]>(() => [24, 24, 88, 24]);

  readonly diagramConfig = computed(() => ({
    zoom: { zoomToFit: { onInit: true, padding: this.canvasFitPadding() } },
  }));

  /**
   * Whether the canvas is showing a run (execution) rather than edit mode.
   * Loop add-node ghosts are editor affordances and must not be projected while
   * run state is on the canvas: they are not really part of the workflow.
   */
  readonly executionActive = computed(
    () => this.runResultState() !== 'idle' || Object.keys(graphExecutionState.nodeStates()).length > 0
  );

  readonly snapshotPreview = computed(() => this.snapshotJson());

  /**
   * Snapshot of the workflow-input form for a run (G3-13): the same form the
   * renderer builds and validates drives the run inputs, so a boundary edit and a
   * Run share one input source. Returns the normalized values, whether the form is
   * valid, and the structured validation messages when it is not.
   */
  workflowInputPayload(): {
    valid: boolean;
    inputs: Record<string, unknown>;
    errors: GraphRunValidationIssue[];
  } {
    const form = this.workflowInputForm();
    const values = normalizeWorkflowInputValues(
      this.workflowInputFields(),
      form.getRawValue() as Record<string, unknown>
    );
    const errors: GraphRunValidationIssue[] = [];
    for (const field of this.workflowInputFields()) {
      const control = form.get(field.controlName);
      if (!control || !control.errors) continue;
      for (const message of this.controlErrorMessages(field)) {
        errors.push({ path: field.path, message, code: 'workflow-input' });
      }
    }
    return { valid: form.valid, inputs: values, errors };
  }

  /** Tailwind class map of the add-node palette (`theme.ts`). */
  protected readonly theme: IGraphRendererPaletteTheme = graphRendererPaletteTheme;
  /** Tailwind class map of the right-hand inspector dock (`theme.ts`). */
  protected readonly dockTheme: IGraphRendererDockTheme = graphRendererDockTheme;
  /** Theme override of the kit tab component used by the dock (`theme.ts`). */
  protected readonly dockTabsTheme = graphRendererDockTabsTheme;
  /** Tailwind class map of the canvas sticky-note annotations (`theme.ts`). */
  protected readonly annotationTheme: IGraphRendererAnnotationTheme = graphRendererAnnotationTheme;
  /** Dock tabs, in display order: Parameters, Settings, Output, Docs. Docs stays a normal last tab. */
  protected readonly dockTabs = [
    { title: 'Parameters', value: 'parameters' },
    { title: 'Settings', value: 'settings' },
    { title: 'Output', value: 'output' },
    { title: 'Docs', value: 'docs' },
  ];
  /** Offcanvas theme override keeping the palette list as its own scroll container. */
  protected readonly paletteOffcanvasTheme = graphRendererPaletteOffcanvasTheme;
  /** Whether the add-node palette offcanvas is open. */
  readonly paletteOpen = signal(false);
  /**
   * Palette search query (R6, DECAF-50 gate-4 follow-up): the node add list
   * filters the manifest entries of the current view as the user types.
   */
  readonly paletteQuery = signal('');
  /**
   * Typed navigation state of the palette (n8n-style views: trigger, next,
   * category, other-ways and commands), advanced only through the pure helpers
   * of `graph-node-picker.ts`.
   */
  readonly paletteView = signal<GraphPaletteView>(graphPaletteInitialView('nodes', false));
  /**
   * Manifest-driven palette entries (P7 cutover §4.14): entries derive from
   * {@link GraphNodeManifest}s through {@link graphPaletteEntriesOf} — no node
   * constructors participate in discovery.
   */
  readonly paletteEntries = computed(() => graphPaletteEntriesOf(this.availableNodes()));

  /** Surface the palette currently presents (`commands` or a node view). */
  readonly paletteSurface = computed<GraphPaletteSurface>(() => this.paletteView().surface);
  /** Which surface the palette presents: node discovery or the command palette (UI9). */
  readonly paletteMode = computed<GraphPaletteMode>(() =>
    this.paletteSurface() === 'commands' ? 'commands' : 'nodes'
  );
  /** Whether the current view has a previous view to return to. */
  readonly paletteCanGoBack = computed(() => graphPaletteCanGoBack(this.paletteView()));
  /** Offcanvas title for the current view, resolved through the locale service. */
  readonly paletteHeaderText = computed<string>(() => this.resolvePaletteText(graphPaletteTitleOf(this.paletteView())));
  /** Subtitle under the offcanvas header for views that carry one (trigger step). */
  protected readonly paletteSubtitleText = computed<string | null>(() => {
    const subtitle = graphPaletteSubtitleOf(this.paletteView());
    return subtitle ? this.resolvePaletteText(subtitle) : null;
  });

  /**
   * Brand logo key rendered in a palette entry tile, reusing the canvas node
   * mapping ({@link graphNodeBrandIconOf}) so palette and canvas agree.
   *
   * @param entry - Palette entry whose manifest icon and kind are inspected.
   * @returns The brand logo key, or `undefined` for kit icons.
   */
  protected paletteBrandIcon(entry: GraphPaletteEntry): GraphNodeBrandIcon | undefined {
    return graphNodeBrandIconOf(entry.kind, entry.manifest.display?.icon, entry.icon);
  }

  /**
   * Tabler symbol name for a palette entry whose manifest uses a `catalogue`
   * icon reference; aliased and unknown names follow `graphIconNameOf`.
   *
   * @param entry - Palette entry whose manifest icon reference is resolved.
   * @returns The kit icon name, or `null` when the reference is not a resolvable catalogue icon.
   */
  protected paletteIconName(entry: GraphPaletteEntry): string | null {
    return graphIconNameOf(entry.manifest.display?.icon);
  }

  /**
   * Image source for a palette entry whose manifest uses a `url` or `data:` icon reference.
   *
   * @param entry - Palette entry whose manifest icon reference is resolved.
   * @returns The image source, or `null` when the reference carries no image.
   */
  protected paletteIconImageSrc(entry: GraphPaletteEntry): string | null {
    return graphIconImageSrcOf(entry.manifest.display?.icon);
  }

  /**
   * Two-letter category silhouette fallback for a palette entry without an icon.
   *
   * @param entry - Palette entry whose title feeds the silhouette.
   * @returns The readable letter silhouette.
   */
  protected paletteIconFallback(entry: GraphPaletteEntry): string {
    return graphNodeLetterSilhouetteOf(entry.title);
  }

  /**
   * Search-filtered palette entries (R6): the palette views filter the
   * catalogue by title, kind, category or description.
   */
  readonly filteredPaletteEntries = computed(() => {
    const query = this.paletteQuery();
    return this.paletteEntries().filter((entry) => graphPaletteEntryMatches(entry, query));
  });

  /** Whether the palette has no entries at all, driving its empty state (G3-26). */
  readonly paletteEmpty = computed(() => this.paletteEntries().length === 0);

  /** Trigger rows visible on the `trigger` surface, filtered by the query. */
  readonly paletteTriggerEntries = computed<GraphPaletteEntry[]>(() =>
    graphPaletteTriggerEntriesOf(this.paletteEntries(), this.paletteQuery())
  );

  /** Non-empty action categories visible on the `next` and `other-ways` surfaces. */
  readonly paletteCategories = computed<GraphPaletteCategory[]>(() =>
    graphPaletteCategoriesOf(this.paletteEntries(), this.paletteQuery())
  );

  /** Entry rows visible on the `category` surface, filtered by the query. */
  readonly paletteCategoryEntries = computed<GraphPaletteEntry[]>(() =>
    graphPaletteCategoryEntriesOf(
      this.paletteEntries(),
      this.paletteView().categoryId ?? '',
      this.paletteQuery()
    )
  );

  /** Whether the keyboard shortcuts dropdown is open beside the palette header button. */
  readonly paletteShortcutsVisible = signal(false);
  /** Unique DOM id linking the palette keyboard button to its shortcuts menu panel. */
  protected readonly paletteShortcutsMenuId = `graph-palette-shortcuts-${++paletteShortcutsMenuUid}`;
  /** Whether `?` requested the shortcuts dropdown while the palette was still sliding open. */
  private pendingPaletteShortcuts = false;
  /** Cancels the pending palette open-slide wait before it reveals the shortcuts dropdown. */
  private cancelPaletteSettle: (() => void) | undefined;
  /** Favorite node kinds (persisted, newest toggle wins). */
  readonly paletteFavorites = signal<string[]>(readGraphPaletteFavorites());
  /** Recently added node kinds (persisted, newest first). */
  readonly paletteRecents = signal<string[]>(readGraphPaletteRecents());

  /** Whether the current document has no member nodes yet (first-run trigger flow). */
  readonly graphEmpty = computed(() => {
    const document = this.documentStore?.document();
    return !document || (document.nodes?.length ?? 0) === 0;
  });

  /** Whether a search query is active. */
  protected readonly paletteSearchActive = computed(() => this.paletteQuery().trim().length > 0);

  /** Whether the query matched no row of the current view. */
  readonly paletteSearchEmpty = computed(() => {
    if (!this.paletteSearchActive()) return false;
    switch (this.paletteSurface()) {
      case 'commands':
        return this.filteredPaletteCommands().length === 0;
      case 'trigger':
        return this.paletteTriggerEntries().length === 0;
      case 'category':
        return this.paletteCategoryEntries().length === 0;
      default:
        return this.paletteCategories().length === 0;
    }
  });

  /** Whether the current node view has no rows at all (e.g. catalogue has no triggers). */
  readonly paletteStepEmpty = computed(() => {
    if (this.paletteSearchActive() || this.paletteEmpty()) return false;
    switch (this.paletteSurface()) {
      case 'commands':
        return false;
      case 'trigger':
        return this.paletteTriggerEntries().length === 0;
      case 'category':
        return this.paletteCategoryEntries().length === 0;
      default:
        return this.paletteCategories().length === 0;
    }
  });

  /** Close-button overrides for the offcanvas header: translated name plus the palette hook class. */
  protected readonly paletteCloseButtonProps = computed(() => ({
    ariaLabel: this.paletteText('close', 'Close node picker'),
    className: 'graph-renderer__palette-close',
  }));

  /**
   * The keyboard-first command list (UI9). Commands are scoped to the editor
   * surfaces the renderer owns; the toolbar keeps Run/Save/Undo/Redo (P1-08).
   * Each row carries a Tabler icon and a one-line description, matching the
   * add-node palette rows.
   */
  readonly paletteCommands = computed<GraphPaletteCommand[]>(() => {
    const commands: GraphPaletteCommand[] = [
      {
        id: 'add-node',
        label: this.paletteText('command_add_node', 'Add a node'),
        description: this.paletteText(
          'command_add_node_description',
          'Open the node list to add a step'
        ),
        icon: 'plus',
        keywords: 'create insert palette node n',
        run: () => this.openPaletteNextView(),
      },
      {
        id: 'node-search',
        label: this.paletteText('command_search', 'Search nodes'),
        description: this.paletteText('command_search_description', 'Find a node in the catalogue'),
        icon: 'search',
        keywords: 'find filter search slash',
        run: () => this.focusNodeSearch(),
      },
      {
        id: 'tab-parameters',
        label: this.paletteText('command_parameters', 'Show workflow parameters'),
        description: this.paletteText(
          'command_parameters_description',
          'Edit the workflow inputs'
        ),
        icon: 'adjustments-horizontal',
        keywords: 'inputs parameters dock inspector',
        run: () => this.runDockCommand('parameters'),
      },
      {
        id: 'tab-settings',
        label: this.paletteText('command_settings', 'Show workflow settings'),
        description: this.paletteText(
          'command_settings_description',
          'Open validation and workflow settings'
        ),
        icon: 'settings',
        keywords: 'validation settings dock inspector',
        run: () => this.runDockCommand('settings'),
      },
      {
        id: 'tab-docs',
        label: this.paletteText('command_docs', 'Show workflow documentation'),
        description: this.paletteText(
          'command_docs_description',
          'Read the workflow documentation'
        ),
        icon: 'file-text',
        keywords: 'docs documentation help dock inspector',
        run: () => this.runDockCommand('docs'),
      },
      {
        id: 'tab-output',
        label: this.paletteText('command_output', 'Show run output'),
        description: this.paletteText(
          'command_output_description',
          'Inspect the latest run output'
        ),
        icon: 'terminal-2',
        keywords: 'output result run dock inspector',
        run: () => this.runDockCommand('output'),
      },
      {
        id: 'shortcuts',
        label: this.paletteText('command_shortcuts', 'Keyboard shortcuts'),
        description: this.paletteText(
          'command_shortcuts_description',
          'Show the keyboard shortcuts'
        ),
        icon: 'keyboard',
        keywords: 'shortcuts keys help cheat sheet question mark',
        run: () => this.showShortcuts(),
      },
    ];
    if (this.catalogStatus() === 'failed' || this.catalogStatus() === 'degraded') {
      commands.push({
        id: 'retry-catalogue',
        label: this.paletteText('command_retry', 'Retry node catalogue'),
        description: this.paletteText(
          'command_retry_description',
          'Load the node catalogue again'
        ),
        icon: 'refresh',
        keywords: 'retry reload catalogue backend',
        run: () => {
          void this.reloadCatalogue();
        },
      });
    }
    return commands;
  });

  /** Command list filtered by the current query (label + keywords). */
  readonly filteredPaletteCommands = computed<GraphPaletteCommand[]>(() => {
    if (this.paletteMode() !== 'commands') return [];
    const query = this.paletteQuery().trim().toLowerCase();
    const commands = this.paletteCommands();
    if (!query) return commands;
    return commands.filter(
      (command) => command.label.toLowerCase().includes(query) || command.keywords.toLowerCase().includes(query)
    );
  });

  /**
   * Live catalogue status (G3-26): the palette renders the catalogue's
   * loading/degraded/failed state instead of silently rendering an empty list.
   * A renderer without a catalogue service (isolated component tests) reports
   * `ready` so it never shows a spurious failure state.
   */
  readonly catalogStatus = computed(() => this.catalogService?.status() ?? 'ready');

  /** Structured failure of the last degraded/failed catalogue load (G3-27). */
  readonly catalogFailure = computed(() => this.catalogService?.failure() ?? null);

  /**
   * Human-readable catalogue status message (G3-26/G3-27): distinguishes a
   * backend that is down from one that answered out of contract, and reports the
   * fixture-only degraded fallback instead of a silently empty palette.
   */
  readonly catalogStatusMessage = computed<string>(() => {
    const failure = this.catalogFailure();
    switch (this.catalogStatus()) {
      case 'loading':
        return this.paletteText('catalog_loading', 'Loading the node catalogue…');
      case 'degraded':
        return failure?.kind === 'malformed-response'
          ? this.paletteText(
              'catalog_degraded_malformed',
              'The node catalogue backend returned an unexpected response; showing the built-in nodes only.'
            )
          : this.paletteText(
              'catalog_degraded_unavailable',
              'The node catalogue backend is unavailable; showing the built-in nodes only.'
            );
      case 'failed':
        return failure?.message ?? this.paletteText('catalog_failed', 'The node catalogue could not be loaded.');
      case 'ready':
        return this.paletteText('catalog_ready', 'Node catalogue ready.');
      default:
        return this.paletteText('catalog_pending', 'The node catalogue has not loaded yet.');
    }
  });

  constructor() {
    this.canvasControls.register(this.canvasController);
    effect((onCleanup) => {
      // The authoritative input source (the loaded document's declared ports,
      // else the decorated root) rebuilds the form. Existing values — set by a
      // snapshot restore before the document load — seed the rebuilt controls,
      // so a rebuild never clobbers restored inputs. Reading the values
      // untracked keeps this effect from re-firing on every keystroke (the
      // form's own `valueChanges` publishes them).
      const currentValues = untracked(() => this.workflowInputValues());
      const fields = this.workflowInputFieldsFor(currentValues);
      const form = this.workflowInputFormForFields(fields);
      this.workflowInputBinding.set({ form, fields });
      this.workflowInputValues.set(normalizeWorkflowInputValues(fields, form.getRawValue() as Record<string, unknown>));

      const subscription = form.valueChanges.subscribe((value) => {
        const currentValues = (value ?? {}) as Record<string, unknown>;
        this.workflowInputValues.set(normalizeWorkflowInputValues(fields, currentValues));
      });

      onCleanup(() => subscription.unsubscribe());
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
    // connector is clicked (G3-29 n8n-look ruling). These requests keep the
    // non-first-run behaviour and open the "What happens next?" category view.
    effect(() => {
      const pendingId = ghostNodeStore.pendingParentId();
      const pendingAdd = ghostNodeStore.pendingAddSource();
      if (!pendingId && !pendingAdd) return;
      untracked(() => {
        if (!this.paletteOpen()) this.openPalette('nodes');
      });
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

    // Re-frame the canvas when the inspector dock changes, never for the run
    // console: opening, closing or resizing the console reduces the canvas in
    // flow but must leave the graph where the user left it.
    effect(() => {
      this.dockOpen();
      this.dockWidth();
      this.activeDockTab();
      this.inspection.openNodeId();
      untracked(() => this.scheduleFitToViewport());
    });

    // Auto-open the dock when a node is opened for dock inspection
    // (`graphInspection.open`, e.g. retry-from-failed) without fighting the
    // manual rail toggle: closing the dock leaves `openNodeId` set, so the
    // effect also tracks `openRevision` to reopen when the same node is opened
    // again. Double-click uses the separate `openDialog` intent and never
    // opens the dock.
    effect(() => {
      const nodeId = this.inspection.openNodeId();
      this.inspection.openRevision();
      if (!nodeId) return;
      untracked(() => this.dockOpen.set(true));
    });
  }

  /** Measures the inspector dock and binds the editor shortcuts once the view is ready. */
  ngAfterViewInit(): void {
    this.measureDock();
    this.shortcuts?.registerCommands?.(this.shortcutCommands);
    this.shortcuts?.attach?.();
  }

  /** Releases the global shortcuts this renderer registered. */
  ngOnDestroy(): void {
    this.loadArrangeGeneration += 1;
    this.clearLoadArrangeWatchdog();
    this.cancelPendingPaletteShortcuts();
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
    this.repairLoopChains(beforeOrders);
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
      if (commands.length) {
        // Any user edit invalidates the arranged manual edge routes: the next
        // reconcile projects the affected edges back to automatic routing.
        const routedEdgeIds = this.arrangedEdgeRoutes ? Object.keys(this.arrangedEdgeRoutes) : [];
        this.arrangedEdgeRoutes = null;
        this.arrangedEdgeRoutesVersion = -1;
        if (routedEdgeIds.length) void this.restoreAutoEdgeRouting(routedEdgeIds);
      }
    } catch (error) {
      // Invalid optimistic connections stay canvas-local: the document keeps
      // its pre-gesture shape so the next reconcile drops the rejected edge.
      console.warn('[GraphRendererComponent] canvas mutation rejected', error);
    }
  }

  /**
   * Auto-arranges the workflow through the canonical drag-end commit path
   * (DECAF-50 §4.12): the document store computes the layout lazily and
   * commits it through the same commands a drag-end uses. The canvas nodes move
   * through ng-diagram itself (the reconcile keeps the canvas position of a
   * moved node), and the computed edge routes are applied in manual routing
   * mode so the arranged wires stay clear until the next user edit clears them.
   * A document version change during the awaited canvas updates supersedes the
   * arranged layout: the stale routes are dropped and the canvas is left to the
   * newer reconcile (no manual routes, no fit).
   * @param markDirty - When `false` the document store keeps its previous dirty
   *   flag, so the automatic arrange on document load never marks the document
   *   dirty (the toolbar Arrange keeps the default `true`).
   * @param shouldAbort - Optional predicate forwarded to the document store and
   *   re-checked after it resolves; when it returns `true` the stale moves are
   *   dropped and this method returns `false` without applying routes, node
   *   moves or the fit (the load-time arrange aborts when a run starts or the
   *   load is superseded while the layout computes).
   * @returns {Promise<boolean>} true when at least one node moved and the
   *   arranged layout is still the current document version.
   */
  async arrangeWorkflow(markDirty = true, shouldAbort?: () => boolean): Promise<boolean> {
    const documentStore = this.documentStore;
    if (!documentStore) return false;
    const arranged = await documentStore.arrange(undefined, this.measureNodeBoxes(), markDirty, shouldAbort);
    if (shouldAbort?.()) {
      this.arrangedEdgeRoutes = null;
      this.arrangedEdgeRoutesVersion = -1;
      return false;
    }
    const version = documentStore.version();
    const routes = documentStore.arrangedEdgeRoutes();
    this.arrangedEdgeRoutes = Object.keys(routes).length ? routes : null;
    this.arrangedEdgeRoutesVersion = Object.keys(routes).length ? version : -1;
    const document = documentStore.document();
    const catalogue = this.catalogService?.reader();
    if (arranged && document && catalogue && this.diagramService?.isInitialized()) {
      const { nodes } = graphWorkflowDocumentCanvasModelOf(document, catalogue, {
        includeLoopGhosts: !this.executionActive(),
      });
      await this.diagramModelService?.updateNodes(nodes.map(({ id, position }) => ({ id, position })));
      if (documentStore.version() !== version) {
        this.arrangedEdgeRoutes = null;
        this.arrangedEdgeRoutesVersion = -1;
        return false;
      }
    }
    if (this.arrangedEdgeRoutes) await this.applyManualEdgeRoutes(this.arrangedEdgeRoutes);
    if (documentStore.version() !== version) {
      this.arrangedEdgeRoutes = null;
      this.arrangedEdgeRoutesVersion = -1;
      return false;
    }
    if (typeof requestAnimationFrame !== 'undefined') {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    }
    if (documentStore.version() !== version) {
      this.arrangedEdgeRoutes = null;
      this.arrangedEdgeRoutesVersion = -1;
      return false;
    }
    await this.fitDiagramToViewport();
    return arranged;
  }

  /**
   * Applies the arranged routes to the canvas edges in ng-diagram manual
   * routing mode so the drawn wires follow the computed route points.
   */
  private async applyManualEdgeRoutes(routes: GraphCanvasEdgeRoutes): Promise<void> {
    const modelService = this.diagramModelService;
    if (!modelService || !this.diagramService?.isInitialized()) return;
    const updates = Object.entries(routes)
      .filter(([, points]) => points.length > 1)
      .map(([id, points]) => ({
        id,
        routingMode: 'manual' as const,
        points: points.map(({ x, y }) => ({ x, y })),
      }));
    if (updates.length) await modelService.updateEdges(updates);
  }

  /**
   * Returns edges whose arranged manual routes were dropped to ng-diagram's
   * automatic routing, forcing a reroute through the semantic edge update path.
   */
  private async restoreAutoEdgeRouting(edgeIds: readonly string[]): Promise<void> {
    const modelService = this.diagramModelService;
    if (!modelService || !this.diagramService?.isInitialized()) return;
    const edgeIdSet = new Set(edgeIds);
    const existing = (modelService.edges?.() ?? []).filter((edge) => edgeIdSet.has(edge.id));
    if (!existing.length) return;
    await modelService.updateEdges(
      existing.map((edge) => ({ id: edge.id, routingMode: 'auto' as const, points: undefined }))
    );
  }

  /**
   * Measures the drawn box of every canvas node, port labels included, in flow
   * units, together with each port handle's measured center relative to the node
   * body. The "add node" ghost of an empty loop counts as part of its loop,
   * because its position follows the loop.
   */
  private measureNodeBoxes(): Record<string, GraphNodeLayoutBox> {
    const elements = new Map<string, Element>();
    this.canvasRoot?.nativeElement
      .querySelectorAll('ng-diagram-node[data-node-id]')
      .forEach((element: Element) => elements.set(element.getAttribute('data-node-id') as string, element));
    const scale = this.canvasViewportScale();
    const boxes: Record<string, GraphNodeLayoutBox> = {};
    for (const [id, element] of elements) {
      const ghost = elements.get(`ghost-${id}`);
      const origin = element.getBoundingClientRect();
      const rects = [
        element,
        ...element.querySelectorAll('*'),
        ...(ghost ? [ghost, ...ghost.querySelectorAll('*')] : []),
      ]
        .map((part) => part.getBoundingClientRect())
        .filter((rect) => rect.width && rect.height);
      if (!rects.length) continue;
      const left = Math.min(...rects.map((rect) => rect.left));
      const top = Math.min(...rects.map((rect) => rect.top));
      const right = Math.max(...rects.map((rect) => rect.right));
      const bottom = Math.max(...rects.map((rect) => rect.bottom));
      const ports: Record<string, { x: number; y: number }> = {};
      element.querySelectorAll('ng-diagram-port[data-port-id]').forEach((portElement: Element) => {
        const portId = portElement.getAttribute('data-port-id');
        if (!portId) return;
        const rect = portElement.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        ports[portId] = {
          x: Math.round(((rect.left + rect.width / 2 - origin.left) / scale) * 100) / 100,
          y: Math.round(((rect.top + rect.height / 2 - origin.top) / scale) * 100) / 100,
        };
      });
      boxes[id] = {
        left: Math.round((origin.left - left) / scale),
        top: Math.round((origin.top - top) / scale),
        width: Math.round((right - left) / scale),
        height: Math.round((bottom - top) / scale),
        ...(Object.keys(ports).length ? { ports } : {}),
      };
    }
    return boxes;
  }

  /** Collapses or expands the workflow inputs side panel. */
  toggleInputsPanel(): void {
    this.inputsPanelCollapsed.update((collapsed) => !collapsed);
  }

  /** Collapses or expands the workflow outputs side panel. */
  toggleOutputsPanel(): void {
    this.outputsPanelCollapsed.update((collapsed) => !collapsed);
  }

  /** Selects the workflow-scoped tab shown in the unified inspector dock. */
  setActiveDockTab(tab: GraphDockTab): void {
    this.activeDockTab.set(tab);
  }

  /**
   * Selects the workflow dock tab from the kit tab component's change event.
   * @param item - Activated tab item; its `value` is the tab identifier.
   * @return {void} Does not return a value.
   */
  protected onDockTabChange(item: { value?: string }): void {
    const value = item.value;
    if (value === 'parameters' || value === 'settings' || value === 'docs' || value === 'output') {
      this.setActiveDockTab(value);
    }
  }

  /** Toggles the inspector dock between its current width and the maximum width. */
  toggleDockExpand(): void {
    this.dockExpanded.update((expanded) => !expanded);
  }

  /** Opens or collapses the right inspector dock from the canvas rail. */
  handleDockPanelToggle(): void {
    this.dockOpen.update((open) => !open);
  }

  /**
   * Clears the node-view dialog state when the user closes it (X, Escape, mask).
   */
  closeNodeViewDialog(): void {
    this.inspection.closeDialog();
  }

  /**
   * Emits a workflow run request from the dock header, gated by edit/capability state.
   * @return {void} Does not return a value.
   */
  requestWorkflowRun(): void {
    if (!this.canRun() || this.isRunning()) return;
    this.runWorkflowEvent.emit();
  }

  /**
   * Semantic badge colour of the current graph validity status.
   * @return {'success' | 'error' | 'warning' | 'info' | 'light'} Badge colour matching the status.
   */
  protected graphValidityBadgeColor(): 'success' | 'error' | 'warning' | 'info' | 'light' {
    switch (this.graphValidityStatus()) {
      case 'valid':
        return 'success';
      case 'invalid':
        return 'error';
      case 'unavailable':
        return 'warning';
      case 'checking':
        return 'info';
      default:
        return 'light';
    }
  }

  /**
   * Tabler icon name paired with the current graph validity status.
   * @return {string} Icon name for the validity badge.
   */
  protected graphValidityBadgeIcon(): string {
    switch (this.graphValidityStatus()) {
      case 'valid':
        return 'check';
      case 'invalid':
        return 'alert-triangle';
      case 'unavailable':
        return 'alert-triangle';
      case 'checking':
        return 'loader-2';
      default:
        return 'circle-dot';
    }
  }

  /**
   * Human-readable summary of the current graph validity status.
   * @return {string} Status sentence rendered in the settings tab.
   */
  protected graphValidityDescription(): string {
    if (this.graphValidityStatus() === 'valid') return 'No graph validation issues.';
    if (this.graphValidityStatus() === 'unavailable') {
      return 'Validation backend unavailable; Run is gated on backend availability.';
    }
    if (this.graphValidityStatus() === 'checking') return 'Checking the graph against the backend…';
    if (this.graphValidityStatus() === 'idle') return 'Not validated yet.';
    return 'The graph cannot run until these issues are fixed.';
  }

  /**
   * Begins a pointer drag that resizes the inspector dock. The dock is on the
   * right edge, so dragging left widens it (full-height resizable dock, §4.3).
   */
  startDockResize(event: PointerEvent): void {
    if (typeof window === 'undefined') return;
    event.preventDefault();
    const startX = event.clientX;
    const startWidth = this.effectiveDockWidth();
    this.dockExpanded.set(false);
    const onMove = (moveEvent: PointerEvent) => {
      const next = Math.min(DOCK_MAX_WIDTH, Math.max(DOCK_MIN_WIDTH, startWidth - (moveEvent.clientX - startX)));
      this.dockWidth.set(Math.round(next));
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      this.scheduleFitToViewport();
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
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
   * The canonical command updates the document and the canvas node is moved
   * directly (the same path {@link arrangeWorkflow} uses), because the doc-driven
   * reconcile keeps the previous canvas position of an existing node.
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
    const nodeId = `input-${port.id}`;
    documentStore.dispatchCommand({
      type: 'boundary.moves',
      moves: [{ nodeId, position }],
    });
    if (this.diagramService?.isInitialized()) {
      void this.diagramModelService?.updateNodes([{ id: nodeId, position }]);
    }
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
    if (!this.viewportService || !this.diagramService?.isInitialized()) return null;
    try {
      const point = this.viewportService.clientToFlowPosition({ x: clientX, y: clientY });
      return { x: point.x, y: point.y };
    } catch {
      return null;
    }
  }

  /** Records the rendered width of the inspector dock (desktop only). */
  private measureDock(): void {
    if (typeof window !== 'undefined' && window.innerWidth <= 1100) return;
    const width = this.dockPanel?.nativeElement.getBoundingClientRect().width;
    if (width && Math.abs(width - this.dockWidth()) > 1) {
      this.dockWidth.set(Math.min(DOCK_MAX_WIDTH, Math.max(DOCK_MIN_WIDTH, Math.round(width))));
    }
  }

  /**
   * Debounces a fit-to-viewport pass after a layout change (panel toggles,
   * console open/close) so the canvas is measured before it is framed.
   */
  private scheduleFitToViewport(): void {
    if (typeof setTimeout === 'undefined') return;
    if (this.fitTimer) clearTimeout(this.fitTimer);
    this.fitTimer = setTimeout(() => {
      this.fitTimer = undefined;
      this.measureDock();
      void this.fitDiagramToViewport();
    }, 300);
  }

  /** Frames the whole workflow inside the canvas, honouring the fit padding. */
  private async fitDiagramToViewport(): Promise<void> {
    if (!this.viewportService || !this.diagramService?.isInitialized()) return;
    try {
      await this.viewportService.zoomToFit({ padding: this.canvasFitPadding() });
    } catch {
      // A detached or not-yet-measured canvas rejects the fit; the next
      // layout change retries.
    }
  }

  /**
   * Zooms the canvas in one explicit step (P4-10/UI7). Exposed for the toolbar
   * controls and the shortcut surface; the viewport clamps to its own bounds.
   */
  zoomCanvasIn(): Promise<void> {
    return this.zoomCanvasBy(GRAPH_CANVAS_ZOOM_STEP);
  }

  /**
   * Zooms the canvas out one explicit step (P4-10/UI7). Exposed for the toolbar
   * controls and the shortcut surface; the viewport clamps to its own bounds.
   */
  zoomCanvasOut(): Promise<void> {
    return this.zoomCanvasBy(1 / GRAPH_CANVAS_ZOOM_STEP);
  }

  /** Fits the workflow content to the canvas (P4-10/UI7 explicit fit control). */
  fitCanvasToContent(): Promise<void> {
    return this.fitDiagramToViewport();
  }

  /** Applies a bounded zoom factor to the connected viewport. */
  private async zoomCanvasBy(factor: number): Promise<void> {
    if (!this.viewportService || !this.diagramService?.isInitialized()) return;
    try {
      await this.viewportService.zoom(factor);
    } catch {
      // A detached or not-yet-measured canvas rejects the zoom; the next
      // gesture or layout pass retries.
    }
  }

  togglePalette(): void {
    if (this.paletteOpen()) {
      this.closePalette();
      return;
    }
    this.openPalette('nodes');
  }

  /**
   * Opens the palette offcanvas on the requested surface and picks the initial
   * view: the command surface for `commands`; for `nodes`, the first-run
   * `trigger` step on an empty workflow without a pending add request, else the
   * `next` category list.
   *
   * @param mode - `nodes` for the creation picker, `commands` for Cmd/Ctrl+K.
   */
  openPalette(mode: GraphPaletteMode): void {
    if (mode === 'nodes' && !this.canEditWorkflow()) return;
    const pendingAdd = ghostNodeStore.pendingAddSource() !== null || ghostNodeStore.pendingParentId() !== null;
    const firstRun = mode === 'nodes' && !pendingAdd && this.graphEmpty();
    this.paletteView.set(graphPaletteInitialView(mode, firstRun));
    this.firstTriggerSource = null;
    this.cancelPendingPaletteShortcuts();
    this.paletteShortcutsVisible.set(false);
    this.paletteQuery.set('');
    this.paletteOpen.set(true);
  }

  /**
   * Moves focus into the palette search field once the offcanvas open pass has
   * settled (the kit focuses the panel on the microtask after `openEvent`).
   * When `?` asked for the shortcuts while the palette was closed, the
   * dropdown opens only after the panel slide ends so it anchors to the final
   * header button position.
   */
  protected onPaletteOpened(): void {
    this.queuePaletteSearchFocus();
    if (this.pendingPaletteShortcuts) {
      this.revealPaletteShortcutsWhenSettled();
    }
  }

  /**
   * `/` shortcut and "Search nodes" command: focuses node search, opening the
   * picker if it is closed. From the command palette it advances to the node
   * view, remembering the command list as the back target.
   */
  focusNodeSearch(): void {
    if (!this.paletteOpen()) {
      this.openPalette('nodes');
      this.queuePaletteSearchFocus();
      return;
    }
    if (this.paletteSurface() === 'commands') {
      const pendingAdd = ghostNodeStore.pendingAddSource() !== null || ghostNodeStore.pendingParentId() !== null;
      const firstRun = !pendingAdd && this.graphEmpty();
      this.paletteQuery.set('');
      this.paletteView.set(
        graphPaletteViewFrom(graphPaletteInitialView('nodes', firstRun), this.paletteView())
      );
    }
    this.queuePaletteSearchFocus();
  }

  /**
   * `?` shortcut / command: opens the picker and reveals the shortcut list in
   * the header dropdown so a keyboard-first user can learn the surface in
   * place. When the picker was closed, the dropdown waits for the offcanvas
   * slide to settle so it anchors to the final header button position.
   */
  showShortcuts(): void {
    if (!this.paletteOpen()) {
      this.openPalette('commands');
      if (!this.paletteShortcutsButton?.nativeElement) {
        this.paletteShortcutsVisible.set(true);
        return;
      }
      this.pendingPaletteShortcuts = true;
      return;
    }
    if (this.pendingPaletteShortcuts) return;
    this.revealPaletteShortcuts();
  }

  /**
   * Closes the palette offcanvas and resets its navigation and search state;
   * clears any pending ghost add request so the next open starts clean.
   */
  closePalette(): void {
    this.cancelPendingPaletteShortcuts();
    ghostNodeStore.clear();
    this.firstTriggerSource = null;
    this.paletteQuery.set('');
    this.paletteView.set(graphPaletteInitialView('nodes', false));
    this.paletteShortcutsVisible.set(false);
    this.paletteOpen.set(false);
  }

  /**
   * Drills into an action category and moves focus to the search field of the
   * new view.
   *
   * @param categoryId - Category id chosen in the category list.
   */
  openPaletteCategory(categoryId: string): void {
    this.paletteView.set(graphPaletteCategoryView(this.paletteView(), categoryId));
    this.queuePaletteSearchFocus();
  }

  /**
   * Opens the "Other ways…" all-categories view (escape hatch for starting with
   * a non-trigger node), clearing the query and focusing the search field.
   */
  openPaletteOtherWays(): void {
    this.paletteQuery.set('');
    this.paletteView.set(graphPaletteOtherWaysView(this.paletteView()));
    this.queuePaletteSearchFocus();
  }

  /**
   * Returns to the previous palette view, clearing the query and focusing the
   * search field; a view without history stays put.
   */
  backPaletteView(): void {
    if (!this.paletteCanGoBack()) return;
    this.paletteQuery.set('');
    this.paletteView.set(graphPaletteBack(this.paletteView()));
    this.queuePaletteSearchFocus();
  }

  /**
   * Opens the trigger list to add another trigger without the first-run
   * trigger → action edge flow: drops any pending first trigger, clears the
   * query and focuses the search field.
   */
  addAnotherTrigger(): void {
    this.firstTriggerSource = null;
    this.paletteQuery.set('');
    this.paletteView.set(graphPaletteTriggerView(false));
    this.queuePaletteSearchFocus();
  }

  /**
   * Switches the command palette into the `next` node-creation surface,
   * remembering the command list as the back target.
   */
  private openPaletteNextView(): void {
    const from = this.paletteSurface() === 'commands' ? this.paletteView() : undefined;
    this.paletteQuery.set('');
    this.paletteView.set(graphPaletteNextView(false, from));
    this.queuePaletteSearchFocus();
  }

  /**
   * Toggles the keyboard shortcuts dropdown beside the palette header button.
   * Opening focuses the button first so the dropdown returns focus there on
   * close; a pending open-slide wait keeps the dropdown hidden until settled.
   */
  toggleShortcuts(): void {
    if (this.paletteShortcutsVisible()) {
      this.paletteShortcutsVisible.set(false);
      return;
    }
    if (this.pendingPaletteShortcuts) return;
    this.revealPaletteShortcuts();
  }

  /** Closes the shortcuts dropdown when the kit dropdown dismisses it. */
  closePaletteShortcuts(): void {
    this.paletteShortcutsVisible.set(false);
  }

  /** Focuses the palette header keyboard button and opens the shortcuts dropdown. */
  private revealPaletteShortcuts(): void {
    if (!this.paletteOpen()) return;
    this.paletteShortcutsAnchorSignal.set(this.paletteShortcutsButton?.nativeElement ?? null);
    this.focusPaletteShortcutsButton();
    this.paletteShortcutsVisible.set(true);
  }

  /**
   * Reveals the shortcuts dropdown after the palette panel open slide ends:
   * waits for the panel `translate`/`transform` transition, falling back to
   * {@link PALETTE_OPEN_SETTLE_MS} when the engine fires none.
   */
  private revealPaletteShortcutsWhenSettled(): void {
    this.cancelPaletteSettle?.();
    this.cancelPaletteSettle = undefined;
    const panel = this.paletteShortcutsButton?.nativeElement.closest<HTMLElement>('aside');
    if (!panel) {
      this.pendingPaletteShortcuts = false;
      this.revealPaletteShortcuts();
      return;
    }
    let settled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const teardown = (): void => {
      if (timer !== undefined) clearTimeout(timer);
      timer = undefined;
      panel.removeEventListener('transitionend', onTransitionEnd);
    };
    const finish = (): void => {
      if (settled) return;
      settled = true;
      teardown();
      this.cancelPaletteSettle = undefined;
      this.pendingPaletteShortcuts = false;
      this.revealPaletteShortcuts();
    };
    const onTransitionEnd = (event: TransitionEvent): void => {
      if (event.target !== panel) return;
      if (event.propertyName !== 'translate' && event.propertyName !== 'transform') return;
      finish();
    };
    panel.addEventListener('transitionend', onTransitionEnd);
    timer = setTimeout(finish, PALETTE_OPEN_SETTLE_MS);
    this.cancelPaletteSettle = teardown;
  }

  /** Clears a pending shortcuts reveal and its slide listener/timer. */
  private cancelPendingPaletteShortcuts(): void {
    this.pendingPaletteShortcuts = false;
    this.cancelPaletteSettle?.();
    this.cancelPaletteSettle = undefined;
  }

  /** Moves focus to the palette header keyboard shortcuts button. */
  private focusPaletteShortcutsButton(): void {
    this.paletteShortcutsButton?.nativeElement.focus({ preventScroll: true });
  }

  /** Anchor element of the shortcuts dropdown: the palette header keyboard button. */
  protected paletteShortcutsAnchor(): HTMLElement | null {
    return this.paletteShortcutsAnchorSignal();
  }

  /**
   * Selects a palette entry: a trigger placed on the first-run `trigger` view
   * is created without closing and advances the palette to `next`, remembering
   * the trigger as the source so the next action picked is auto-connected. Any
   * other selection adds the node, connects it to a pending trigger when
   * present, and closes the palette (the normal add flow).
   *
   * @param entry - The chosen catalogue entry.
   */
  selectPaletteEntry(entry: GraphPaletteEntry): void {
    const view = this.paletteView();
    const triggerFirst = view.surface === 'trigger' && view.firstRun && isTriggerPaletteEntry(entry);
    if (triggerFirst) {
      const created = this.addNode(entry, { close: false });
      if (created) {
        this.firstTriggerSource = {
          nodeId: created.id,
          portId: this.paletteOutputPortOf(entry),
        };
        this.paletteView.set(graphPaletteNextView(true));
        this.paletteQuery.set('');
        this.queuePaletteSearchFocus();
      }
      return;
    }

    const pendingTrigger = this.firstTriggerSource;
    const created = this.addNode(entry);
    if (created && pendingTrigger) {
      this.firstTriggerSource = null;
      this.connectTriggerToAction(pendingTrigger, entry, created.id);
    }
  }

  /**
   * Adds a node kind to (or removes it from) the favorites list and refreshes
   * the palette's favorite state.
   *
   * @param entry - The entry to favorite/unfavorite.
   * @param event - The originating click; stopped so it never adds the node.
   */
  toggleFavorite(entry: GraphPaletteEntry, event: Event): void {
    event.stopPropagation();
    event.preventDefault();
    this.paletteFavorites.set(toggleGraphPaletteFavorite(entry.kind));
  }

  /**
   * Whether a palette entry is favorited.
   *
   * @param entry - The entry to test.
   */
  isFavorite(entry: GraphPaletteEntry): boolean {
    return this.paletteFavorites().includes(entry.kind);
  }

  /**
   * Accessible name of the favorite toggle of one palette row: names the row and
   * the action, both translated.
   *
   * @param entry - The palette entry the toggle belongs to.
   * @returns The translated `aria-label`/`title` for the star button.
   */
  protected favoriteLabel(entry: GraphPaletteEntry): string {
    return this.isFavorite(entry)
      ? this.paletteTextWith('favorite_remove', 'Remove from favorites: {name}', { name: entry.title })
      : this.paletteTextWith('favorite_add', 'Add to favorites: {name}', { name: entry.title });
  }

  /**
   * Keyboard navigation from the search field: ArrowDown jumps into the list,
   * Escape closes, and Enter activates the single remaining row of the current
   * view (entry, category or command).
   *
   * @param event - The keydown event on the search input.
   */
  onPaletteSearchKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      if (!this.handlePaletteEscape()) this.closePalette();
      return;
    }
    if (event.key === 'ArrowDown') {
      const first = this.paletteItemButtons()[0];
      if (first) {
        event.preventDefault();
        first.focus();
      }
      return;
    }
    if (event.key !== 'Enter') return;
    const surface = this.paletteSurface();
    if (surface === 'commands') {
      const commands = this.filteredPaletteCommands();
      if (commands.length === 1) {
        event.preventDefault();
        commands[0].run();
      }
      return;
    }
    if (surface === 'next' || surface === 'other-ways') {
      const categories = this.paletteCategories();
      if (categories.length === 1) {
        event.preventDefault();
        this.openPaletteCategory(categories[0].id);
      }
      return;
    }
    const entries = surface === 'trigger' ? this.paletteTriggerEntries() : this.paletteCategoryEntries();
    if (entries.length === 1) {
      event.preventDefault();
      this.selectPaletteEntry(entries[0]);
    }
  }

  /**
   * Roving keyboard navigation inside the palette list: Arrow keys move focus
   * between the rendered rows and Escape closes the picker.
   *
   * @param event - The keydown event on a palette row.
   */
  onPaletteItemKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      if (!this.handlePaletteEscape()) this.closePalette();
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const items = this.paletteItemButtons();
    const target = event.target instanceof HTMLElement ? event.target : null;
    const row = target?.closest<HTMLElement>('.graph-renderer__palette-item') ?? target;
    const current = row ? items.indexOf(row) : -1;
    if (current < 0) return;
    const delta = event.key === 'ArrowDown' ? 1 : -1;
    const next = (current + delta + items.length) % items.length;
    items[next]?.focus();
  }

  /** The actionable palette rows currently rendered, in DOM order. */
  private paletteItemButtons(): HTMLElement[] {
    return Array.from(this.hostElement.nativeElement.querySelectorAll<HTMLElement>('.graph-renderer__palette-item'));
  }

  /**
   * Handles an Escape pressed inside palette content: when the shortcuts
   * dropdown is open, only the dropdown closes and focus returns to its header
   * button, so the next Escape closes the palette itself.
   *
   * @returns True when the Escape was consumed by the shortcuts dropdown.
   */
  private handlePaletteEscape(): boolean {
    if (!this.paletteShortcutsVisible()) return false;
    this.closePaletteShortcuts();
    this.focusPaletteShortcutsButton();
    return true;
  }

  /** Moves focus into the search field on the next microtask. */
  private queuePaletteSearchFocus(): void {
    if (typeof queueMicrotask !== 'function') return;
    queueMicrotask(() => this.focusPaletteSearch());
  }

  /**
   * Focuses the visible native input inside the palette searchbar host,
   * tolerating both the kit searchbar host element and a bare input in test
   * templates.
   */
  private focusPaletteSearch(): void {
    const element = this.paletteSearchEl?.nativeElement;
    if (!element) return;
    const target = element.matches('input, textarea')
      ? element
      : element.querySelector<HTMLElement>('input, textarea');
    target?.focus();
  }

  /** Runs a dock command from the command palette and closes the picker. */
  private runDockCommand(tab: GraphDockTab): void {
    if (this.inspection.openNodeId()) {
      graphInspection.close();
    }
    this.setActiveDockTab(tab);
    this.closePalette();
  }

  /** Fallback from an empty trigger step to the all-categories catalogue. */
  showAllNodes(): void {
    this.openPaletteOtherWays();
  }

  /**
   * Resolves one palette copy key (`graph.editor.palette.<key>`) through the
   * graph locale service with an English fallback.
   *
   * @param key - Key relative to `graph.editor.palette.`.
   * @param fallback - English fallback when the catalogue has no entry.
   * @returns The translated palette string.
   */
  protected paletteText(key: string, fallback: string): string {
    return this.i18n.key(`graph.editor.palette.${key}`, fallback);
  }

  /**
   * Resolves one pure picker text descriptor through the locale service.
   *
   * @param text - Locale key and English fallback returned by the picker helpers.
   * @returns The translated string.
   */
  private resolvePaletteText(text: GraphPaletteText): string {
    return this.paletteText(text.key, text.fallback);
  }

  /**
   * Resolves a palette string and substitutes its `{name}` placeholders with the
   * supplied values (single braces, matching the project's I18nParser convention).
   *
   * @param key - Key relative to `graph.editor.palette.`.
   * @param fallback - English fallback when the catalogue has no entry.
   * @param params - Placeholder values keyed by name.
   * @returns The translated string with placeholders replaced.
   */
  protected paletteTextWith(key: string, fallback: string, params: Record<string, string>): string {
    return this.paletteText(key, fallback).replace(/\{(\w+)\}/g, (match, name: string) => params[name] ?? match);
  }

  /**
   * Applies the palette search query (R6): the current palette view filters its
   * rows by title, kind, category or description.
   *
   * @param value - The new search query; `undefined` (cleared searchbar) becomes an empty query.
   */
  onPaletteQueryChange(value: string | undefined): void {
    this.paletteQuery.set(value ?? '');
  }

  /** Clears the palette search query (R6). */
  clearPaletteQuery(): void {
    this.paletteQuery.set('');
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
    const inputPort = this.paletteInputPortOf(entry);
    const outputPort = this.paletteOutputPortOf(entry);
    this.paletteRecents.set(recordGraphPaletteRecent(entry.kind));

    if (ghostParentId) {
      // A loop ghost only exists for an empty loop: the added node becomes the
      // first body node and the ghost is not persisted anywhere. The canonical
      // chain is `for-each:item → added → for-each:loop`.
      this.appendNodeToLoop(documentStore, ghostParentId, node.id, inputPort, outputPort);
    } else if (addSource) {
      const loopId = this.loopContainingNode(addSource.nodeId);
      if (loopId) {
        // A node-side add from inside a loop body splices the new node after
        // its source instead of creating a parallel edge, so the loop chain
        // stays a single ordered path.
        this.insertNodeAfter(documentStore, loopId, addSource.nodeId, node.id, inputPort, outputPort);
      } else if (this.isForeachLoop(addSource.nodeId) && addSource.portId === 'item') {
        this.prependNodeToLoop(documentStore, addSource.nodeId, node.id, inputPort, outputPort);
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
   * Resolves the input port an auto-created edge lands on for a palette entry.
   *
   * @param entry - The palette entry whose manifest declares the ports.
   * @returns The default input port id.
   */
  private paletteInputPortOf(entry: GraphPaletteEntry): string {
    const inputs = entry.manifest.inputs ?? [];
    return (
      (
        inputs.find((port) => port.metadata?.['defaultInput'] === true) ??
        inputs.find((port) => port.configurable !== true) ??
        inputs[0]
      )?.id ?? 'value'
    );
  }

  /**
   * Resolves the output port a trigger connects from into the next action.
   *
   * @param entry - The palette entry whose manifest declares the ports.
   * @returns The default output port id.
   */
  private paletteOutputPortOf(entry: GraphPaletteEntry): string {
    const outputs = entry.manifest.outputs ?? [];
    return (
      (
        outputs.find((port) => port.metadata?.['defaultOutput'] === true) ??
        outputs.find((port) => port.metadata?.['loopBody'] === undefined) ??
        outputs[0]
      )?.id ?? 'result'
    );
  }

  /**
   * Connects the trigger chosen in step 1 to the action chosen in step 2,
   * completing the two-step creation flow with one canonical `edge.add` path.
   *
   * @param source - The trigger node/output the edge starts from.
   * @param entry - The chosen action entry (resolves the input port).
   * @param targetNodeId - The freshly created action node id.
   */
  private connectTriggerToAction(
    source: { nodeId: string; portId: string },
    entry: GraphPaletteEntry,
    targetNodeId: string
  ): void {
    const documentStore = this.documentStore;
    if (!documentStore) return;
    const inputPort = this.paletteInputPortOf(entry);
    documentStore.addEdge({
      id: `${source.nodeId}:${source.portId}->${targetNodeId}:${inputPort}`,
      type: 'data',
      source: { scope: 'node', nodeId: source.nodeId, port: source.portId },
      target: { scope: 'node', nodeId: targetNodeId, port: inputPort },
      label: inputPort,
    });
  }

  /**
   * Whether the node is a foreach loop in the current document.
   *
   * @param nodeId - The node id to classify.
   * @returns `true` when the node is a canonical foreach loop.
   */
  private isForeachLoop(nodeId: string): boolean {
    const document = this.documentStore?.document();
    return !!document && graphForeachLoopIdsOf(document).includes(nodeId);
  }

  /**
   * Finds the foreach loop whose body currently contains a node.
   *
   * @param nodeId - The candidate body node id.
   * @returns The owning loop id, or `undefined` when the node is not in a loop body.
   */
  private loopContainingNode(nodeId: string): string | undefined {
    const document = this.documentStore?.document();
    if (!document) return undefined;
    for (const loopId of graphForeachLoopIdsOf(document)) {
      if (graphLoopBodyOrderOf(document, loopId).some((step) => step.nodeId === nodeId)) {
        return loopId;
      }
    }
    return undefined;
  }

  /**
   * Appends a node to the end of a loop's ordered body chain.
   *
   * @param documentStore - The store owning the workflow document.
   * @param loopId - The foreach loop to extend.
   * @param nodeId - The node entering the loop body.
   * @param inputPort - The body node's input port bound by the chain edge.
   * @param outputPort - The body node's output port bound by the chain edge.
   */
  private appendNodeToLoop(
    documentStore: GraphWorkflowDocumentStore,
    loopId: string,
    nodeId: string,
    inputPort: string,
    outputPort: string
  ): void {
    const document = documentStore.document();
    if (!document) return;
    const steps = [...graphLoopBodyOrderOf(document, loopId), { nodeId, inputPort, outputPort }];
    this.applyLoopBodyOrder(documentStore, loopId, steps);
  }

  /**
   * Prepends a node to the front of a loop's ordered body chain.
   *
   * @param documentStore - The store owning the workflow document.
   * @param loopId - The foreach loop to extend.
   * @param nodeId - The node entering the loop body.
   * @param inputPort - The body node's input port bound by the chain edge.
   * @param outputPort - The body node's output port bound by the chain edge.
   */
  private prependNodeToLoop(
    documentStore: GraphWorkflowDocumentStore,
    loopId: string,
    nodeId: string,
    inputPort: string,
    outputPort: string
  ): void {
    const document = documentStore.document();
    if (!document) return;
    const steps = [{ nodeId, inputPort, outputPort }, ...graphLoopBodyOrderOf(document, loopId)];
    this.applyLoopBodyOrder(documentStore, loopId, steps);
  }

  /**
   * Inserts a node into a loop's body chain directly after another body node.
   *
   * @param documentStore - The store owning the workflow document.
   * @param loopId - The foreach loop to extend.
   * @param afterNodeId - The body node the new node follows.
   * @param nodeId - The node entering the loop body.
   * @param inputPort - The body node's input port bound by the chain edge.
   * @param outputPort - The body node's output port bound by the chain edge.
   */
  private insertNodeAfter(
    documentStore: GraphWorkflowDocumentStore,
    loopId: string,
    afterNodeId: string,
    nodeId: string,
    inputPort: string,
    outputPort: string
  ): void {
    const document = documentStore.document();
    if (!document) return;
    const steps = [...graphLoopBodyOrderOf(document, loopId)];
    const index = steps.findIndex((step) => step.nodeId === afterNodeId);
    const step = { nodeId, inputPort, outputPort };
    if (index >= 0) steps.splice(index + 1, 0, step);
    else steps.push(step);
    this.applyLoopBodyOrder(documentStore, loopId, steps);
  }

  /**
   * Makes a loop's canvas chain match the supplied body order.
   *
   * @param documentStore - The store owning the workflow document.
   * @param loopId - The foreach loop to rewrite.
   * @param steps - The desired ordered body steps.
   */
  private applyLoopBodyOrder(
    documentStore: GraphWorkflowDocumentStore,
    loopId: string,
    steps: GraphLoopBodyStep[]
  ): void {
    const document = documentStore.document();
    if (!document) return;
    for (const command of graphLoopChainCommandsFor(document, new Map([[loopId, steps]]))) {
      documentStore.dispatchCommand(command);
    }
  }

  /**
   * Regenerates every loop's ordered chain from the body order captured before
   * the removal, so deleting a mid-loop node reconnects its surviving
   * neighbours (a loop can never be left broken). A no-op pass dispatches
   * nothing and cannot churn the document.
   */
  private repairLoopChains(beforeOrders: Map<string, GraphLoopBodyStep[]>): void {
    const documentStore = this.documentStore;
    const document = documentStore?.document();
    if (!documentStore || !document) return;
    const surviving = new Set(document.nodes.map((node) => node.id));
    const orders = new Map<string, GraphLoopBodyStep[]>();
    for (const [loopId, steps] of beforeOrders) {
      if (!surviving.has(loopId)) continue;
      orders.set(
        loopId,
        steps.filter((step) => surviving.has(step.nodeId))
      );
    }
    for (const loopId of graphForeachLoopIdsOf(document)) {
      if (!orders.has(loopId)) {
        orders.set(loopId, graphLoopBodyOrderOf(document, loopId));
      }
    }
    for (const command of graphLoopChainCommandsFor(document, orders)) {
      documentStore.dispatchCommand(command);
    }
  }

  controlFor(controlName: string): AbstractControl | null {
    return this.workflowInputForm().get(controlName);
  }

  /**
   * Resolves the reactive form control that drives a workflow input field's kit control.
   * @param field - Workflow input field definition.
   * @return {FormControl | undefined} The field's control, or `undefined` when it is not a FormControl.
   */
  fieldControl(field: WorkflowInputFieldDefinition): FormControl | undefined {
    const control = this.controlFor(field.controlName);
    return control instanceof FormControl ? control : undefined;
  }

  /**
   * Reads the current boolean value of a workflow checkbox field.
   * @param field - Workflow input field definition.
   * @return {boolean} True only when the control value is the boolean `true`.
   */
  checkboxChecked(field: WorkflowInputFieldDefinition): boolean {
    return this.controlFor(field.controlName)?.value === true;
  }

  /**
   * Applies a kit checkbox change onto the workflow input control.
   * @param field - Workflow input field definition.
   * @param event - Change detail emitted by `ngx-decaf-checkbox`; `value` is `'true'` when on.
   * @return {void} Does not return a value.
   */
  onCheckboxValueChange(field: WorkflowInputFieldDefinition, event: { value?: unknown }): void {
    const control = this.fieldControl(field);
    if (!control) return;
    control.setValue(event.value === true || event.value === 'true');
    control.markAsDirty();
    control.updateValueAndValidity();
  }

  fieldErrors(field: WorkflowInputFieldDefinition): string[] {
    const control = this.controlFor(field.controlName);
    if (!control || !control.errors || (!control.dirty && !control.touched)) return [];
    return this.controlErrorMessages(field);
  }

  /**
   * Validation messages for a field's control regardless of dirty/touched state
   * (used by the run gate so a pristine invalid form still reports why, G3-33).
   */
  private controlErrorMessages(field: WorkflowInputFieldDefinition): string[] {
    const control = this.controlFor(field.controlName);
    if (!control || !control.errors) return [];

    return Object.entries(control.errors).map(([key, value]) => {
      switch (key) {
        case 'required':
          return `${field.label} is required`;
        case 'minlength':
          return `${field.label} must be at least ${(value as { requiredLength?: number })?.requiredLength ?? 0} characters`;
        case 'maxlength':
          return `${field.label} must be at most ${(value as { requiredLength?: number })?.requiredLength ?? 0} characters`;
        case 'min':
          return `${field.label} must be greater than or equal to ${(value as { min?: unknown })?.min ?? 'the minimum value'}`;
        case 'max':
          return `${field.label} must be less than or equal to ${(value as { max?: unknown })?.max ?? 'the maximum value'}`;
        case 'pattern':
          return `${field.label} does not match the expected format`;
        case 'email':
          return `${field.label} must be a valid email address`;
        case 'enum':
          return `${field.label} must be one of the allowed values`;
        case 'step':
          return `${field.label} must use the configured step`;
        default:
          return `${field.label} is invalid`;
      }
    });
  }

  inputLabel(property: string) {
    return this.workflowInputFields().find((field) => field.path === property)?.label || property;
  }

  displayValue(value: unknown) {
    if (value === undefined || value === null || value === '') return 'empty';
    if (typeof value === 'string') return value;
    if (typeof value === 'number' || typeof value === 'boolean') return String(value);
    if (value instanceof Date) return value.toISOString();
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }

  workflowOutputValue(portProperty: string) {
    const outs = this.outputs();
    if (!outs) return 'pending run result';
    const value = outs[portProperty];
    return this.displayValue(graphIoWithoutBinaries(value));
  }

  /**
   * Whether a workflow output holds a real value (not a status label such as
   * "empty" or "pending run result"). Data renders as-is — status labels are
   * uppercased pills, which would misrepresent data.
   */
  workflowOutputHasValue(portProperty: string): boolean {
    const outs = this.outputs();
    if (!outs) return false;
    const value = outs[portProperty];
    return value !== undefined && value !== null && value !== '';
  }

  /**
   * Files a workflow output carries. A run never sends bytes to the editor;
   * each binary is a store reference, listed with links to the run binary
   * endpoint (same as the node I/O panels' binary tab).
   */
  workflowOutputBinaries(portProperty: string): GraphIoBinaryEntry[] {
    const outs = this.outputs();
    return outs ? graphIoBinariesOf(outs[portProperty]) : [];
  }

  /** Link to a workflow output binary on the last run, or `null`. */
  workflowOutputBinaryUrl(entry: GraphIoBinaryEntry, action: 'view' | 'download') {
    return graphIoBinaryUrl(this.backendUrl, graphRunState.runId(), entry, action);
  }

  saveSnapshot() {
    const snapshot = this.buildSnapshot();
    if (snapshot) {
      this.snapshotJson.set(stringifyGraphRendererSnapshot(snapshot));
    }
  }

  buildSnapshot(): GraphWorkflowSnapshot | null {
    const diagram = this.model();
    if (!diagram) return null;
    return buildGraphRendererSnapshot(
      this.workflowRootClass() as never,
      diagram,
      this.workflowInputValues(),
      this.duplicateCounts(),
      {},
      this.availableNodes()
    );
  }

  /**
   * Adds a sticky note near the canvas centre (P4-13 / UI12). The note is
   * written through the canonical document store, so it persists with the
   * workflow and is authorable through the builder/JSON path too.
   */
  addStickyNote(): void {
    const store = this.documentStore;
    if (!store || !this.canEditWorkflow()) return;
    const used = new Set(this.annotations().map((annotation) => annotation.id));
    const position = this.defaultAnnotationPosition(used.size);
    const annotation = graphCanvasAnnotationOf({ text: '', x: position.x, y: position.y }, used);
    store.addAnnotation(annotation);
  }

  /** Persists a sticky note's edited text. */
  updateAnnotationText(annotationId: string, event: Event): void {
    if (!this.canEditWorkflow()) return;
    const value = (event.target as HTMLTextAreaElement | null)?.value ?? '';
    this.documentStore?.updateAnnotation(annotationId, { text: value });
  }

  /** Deletes a sticky note through the document store. */
  removeAnnotation(annotationId: string, event?: Event): void {
    event?.stopPropagation();
    if (!this.canEditWorkflow()) return;
    this.documentStore?.removeAnnotation(annotationId);
  }

  /** Runs the chosen empty-canvas context menu row through the existing editor actions. */
  onCanvasMenuSelect(item: IContextMenuItem): void {
    switch (item.id) {
      case 'add-node':
        this.togglePalette();
        break;
      case 'add-note':
        this.addStickyNote();
        break;
      case 'search':
        this.openPalette('commands');
        break;
      case 'fit':
        this.canvasControls.fitToContent();
        break;
      case 'arrange':
        if (!this.isRunning()) void this.arrangeWorkflow();
        break;
      case 'expand':
        this.canvasControls.expandAllNodes();
        break;
      case 'collapse':
        this.canvasControls.collapseAllNodes();
        break;
    }
  }

  /**
   * Rows of a sticky note's context menu (right click on the note and its "..."
   * button): the colour presets plus custom colour submenu (existing palette
   * actions) and the destructive delete note row. Every row (and colour child)
   * is disabled when the workflow cannot be edited.
   */
  protected annotationMenuItems(annotation: GraphCanvasAnnotation): readonly IContextMenuItem[] {
    const disabled = !this.canEditWorkflow();
    const colors: IContextMenuItem[] = GRAPH_CANVAS_ANNOTATION_COLOR_PRESETS.map((preset) => ({
      id: `color:${preset.color}`,
      label: this.annotationColorLabelOf(preset),
      literal: true,
      radio: true,
      checked: this.isAnnotationColorSelected(annotation, preset.color),
      disabled,
    }));
    colors.push({
      id: 'color-custom',
      label: this.annotationCustomColorLabel(),
      literal: true,
      icon: 'palette',
      separatorBefore: true,
      disabled,
    });
    return [
      {
        id: 'color',
        label: this.annotationColorLabel(),
        literal: true,
        icon: 'palette',
        children: colors,
        disabled,
      },
      {
        id: 'delete',
        label: this.removeNoteLabel(),
        literal: true,
        icon: 'trash',
        danger: true,
        separatorBefore: true,
        disabled,
      },
    ];
  }

  /** DOM id of a note's actions menu panel, referenced by its "..." trigger `aria-controls`. */
  protected annotationMenuUid(annotationId: string): string {
    return `graph-annotation-menu-${this.annotationColorPickerUid}-${annotationId}`;
  }

  /** Opens or closes a sticky note's button-triggered context menu at its trigger. */
  toggleAnnotationMenu(annotationId: string, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.annotationMenuId() === annotationId) {
      this.closeAnnotationMenu();
      return;
    }
    this.annotationMenuAnchor.set((event.currentTarget ?? event.target) as HTMLElement);
    this.annotationMenuId.set(annotationId);
  }

  /** Closes the sticky-note actions context menu. */
  closeAnnotationMenu(): void {
    this.annotationMenuId.set(null);
  }

  /** Runs the chosen sticky-note context menu row through the existing note actions. */
  protected onAnnotationMenuSelect(annotationId: string, item: IContextMenuItem): void {
    this.annotationMenuId.set(null);
    if (item.id.startsWith('color:')) {
      this.updateAnnotationColor(annotationId, item.id.slice('color:'.length));
      return;
    }
    if (item.id === 'color-custom') {
      this.openCustomAnnotationColor(annotationId);
      return;
    }
    if (item.id === 'delete') {
      this.removeAnnotation(annotationId);
    }
  }

  /** Opens the native colour input behind the custom-colour context menu row. */
  protected openCustomAnnotationColor(annotationId: string): void {
    if (typeof document === 'undefined') return;
    const input = document.getElementById(this.customColorInputId(annotationId)) as HTMLInputElement | null;
    input?.click();
  }

  /** DOM id of a note's hidden native colour input, targeted by the custom-colour row. */
  protected customColorInputId(annotationId: string): string {
    return `graph-annotation-custom-color-${this.annotationColorPickerUid}-${annotationId}`;
  }

  /**
   * Persists a sticky note's fill colour (`annotation.color`) through one
   * `annotation.update` command and closes its swatch picker.
   */
  updateAnnotationColor(annotationId: string, color: string): void {
    if (!this.canEditWorkflow()) return;
    this.annotationColorPickerId.set(null);
    this.documentStore?.updateAnnotation(annotationId, { color });
  }

  /** Opens a note's colour swatch picker, closing any other open picker. */
  toggleAnnotationColorPicker(annotationId: string): void {
    if (!this.canEditWorkflow()) return;
    this.annotationColorPickerId.update((openId) => (openId === annotationId ? null : annotationId));
  }

  /** Closes the colour swatch picker when the kit dropdown dismisses it. */
  closeAnnotationColorPicker(): void {
    this.annotationColorPickerId.set(null);
  }

  /** Opens the native colour input behind the custom-swatch menu item. */
  openCustomColorPicker(input: HTMLInputElement): void {
    input.click();
  }

  /** Persists the native colour input value once the user confirms it in the OS picker. */
  onAnnotationCustomColorChange(annotationId: string, event: Event): void {
    const value = (event.target as HTMLInputElement | null)?.value ?? '';
    if (!value) return;
    this.updateAnnotationColor(annotationId, value.toLowerCase());
  }

  /** DOM id of a note's colour picker panel, referenced by the palette button `aria-controls`. */
  protected colorPickerId(annotationId: string): string {
    return `graph-annotation-color-${this.annotationColorPickerUid}-${annotationId}`;
  }

  /** Effective fill of a note: its stored colour or the default preset. */
  protected annotationColorOf(annotation: GraphCanvasAnnotation): string {
    return annotation.color || this.defaultAnnotationColor;
  }

  /** Whether `color` is the note's current fill (case-insensitive comparison). */
  protected isAnnotationColorSelected(annotation: GraphCanvasAnnotation, color: string): boolean {
    return this.annotationColorOf(annotation).toLowerCase() === color.toLowerCase();
  }

  /** Value bound to the native colour input: the current opaque `#rrggbb` fill, else the default preset. */
  protected annotationCustomColorInputValue(annotation: GraphCanvasAnnotation): string {
    const color = this.annotationColorOf(annotation);
    return /^#[0-9a-f]{6}$/iu.test(color) ? color : this.defaultAnnotationColor;
  }

  /** Localized name of a preset fill. */
  protected annotationColorLabelOf(preset: GraphCanvasAnnotationColorPreset): string {
    return this.i18n.key(preset.labelKey, GRAPH_ANNOTATION_COLOR_FALLBACKS[preset.labelKey] ?? preset.color);
  }

  /** Localized accessible name of a note resize handle. */
  protected resizeNoteLabel(direction: GraphAnnotationResizeDirection): string {
    return this.i18n.key(
      `graph.editor.annotations.resize.${direction}`,
      GRAPH_ANNOTATION_RESIZE_FALLBACKS[direction]
    );
  }

  /**
   * Drags a sticky note across the canvas. The note previews locally during the
   * gesture and commits one `annotation.move` on pointer-up, mirroring the
   * node drag-end commit path.
   */
  onAnnotationPointerDown(event: PointerEvent, annotation: GraphCanvasAnnotation): void {
    if (!this.canEditWorkflow() || event.button !== 0) return;
    if (typeof document === 'undefined') return;
    event.preventDefault();
    event.stopPropagation();
    const startClientX = event.clientX;
    const startClientY = event.clientY;
    const origin = { ...annotation.position };
    const scale = this.canvasViewportScale() || 1;
    const move = (moveEvent: PointerEvent) => {
      this.annotationPreview.set({
        id: annotation.id,
        position: {
          x: origin.x + (moveEvent.clientX - startClientX) / scale,
          y: origin.y + (moveEvent.clientY - startClientY) / scale,
        },
      });
    };
    const finish = () => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', finish);
      document.removeEventListener('pointercancel', finish);
      const preview = this.annotationPreview();
      this.annotationPreview.set(null);
      if (preview?.position) {
        this.documentStore?.moveAnnotation(annotation.id, preview.position);
      }
    };
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', finish);
    document.addEventListener('pointercancel', finish);
  }

  /**
   * Resizes a sticky note by dragging one of its eight handles. Deltas are
   * converted from client pixels to canvas units by the viewport scale, the
   * note previews locally while dragging, and one `annotation.update` command
   * commits the final size (plus the position for the north/west handles) on
   * pointer-up so the whole resize undoes as a single step.
   */
  onAnnotationResizePointerDown(
    event: PointerEvent,
    annotation: GraphCanvasAnnotation,
    direction: GraphAnnotationResizeDirection
  ): void {
    if (!this.canEditWorkflow() || event.button !== 0) return;
    if (typeof document === 'undefined') return;
    event.preventDefault();
    event.stopPropagation();
    const startClientX = event.clientX;
    const startClientY = event.clientY;
    const origin = { ...annotation.position };
    const originSize = { ...annotation.size };
    const scale = this.canvasViewportScale() || 1;
    const move = (moveEvent: PointerEvent) => {
      const geometry = graphCanvasAnnotationResizedOf(
        { ...annotation, position: origin, size: originSize },
        direction,
        (moveEvent.clientX - startClientX) / scale,
        (moveEvent.clientY - startClientY) / scale
      );
      this.annotationPreview.set({ id: annotation.id, ...geometry });
    };
    const finish = () => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', finish);
      document.removeEventListener('pointercancel', finish);
      const preview = this.annotationPreview();
      this.annotationPreview.set(null);
      if (!preview || preview.id !== annotation.id || !preview.size || !preview.position) return;
      const unchanged =
        preview.size.width === originSize.width &&
        preview.size.height === originSize.height &&
        preview.position.x === origin.x &&
        preview.position.y === origin.y;
      if (!unchanged) {
        this.documentStore?.updateAnnotation(annotation.id, {
          position: preview.position,
          size: preview.size,
        });
      }
    };
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', finish);
    document.addEventListener('pointercancel', finish);
  }

  /**
   * Resizes a sticky note from the keyboard: arrow keys move the focused
   * handle's edge (or corner) by `GRAPH_ANNOTATION_RESIZE_STEP` canvas units,
   * committing one `annotation.update` command per press.
   */
  onAnnotationResizeKeydown(
    event: KeyboardEvent,
    annotation: GraphCanvasAnnotation,
    direction: GraphAnnotationResizeDirection
  ): void {
    if (!this.canEditWorkflow()) return;
    const horizontal = direction.includes('e') || direction.includes('w');
    const vertical = direction.includes('n') || direction.includes('s');
    const step = GRAPH_ANNOTATION_RESIZE_STEP;
    const dx = horizontal && event.key === 'ArrowRight' ? step : horizontal && event.key === 'ArrowLeft' ? -step : 0;
    const dy = vertical && event.key === 'ArrowDown' ? step : vertical && event.key === 'ArrowUp' ? -step : 0;
    if (!dx && !dy) return;
    event.preventDefault();
    event.stopPropagation();
    const geometry = graphCanvasAnnotationResizedOf(annotation, direction, dx, dy);
    if (
      geometry.size.width === annotation.size.width &&
      geometry.size.height === annotation.size.height &&
      geometry.position.x === annotation.position.x &&
      geometry.position.y === annotation.position.y
    ) {
      return;
    }
    this.documentStore?.updateAnnotation(annotation.id, geometry);
  }

  /** Re-projects the annotation overlay whenever the viewport pans or zooms. */
  onCanvasViewportChanged(_event: ViewportChangedEvent): void {
    this.viewportRevision.update((revision) => revision + 1);
  }

  /** A fresh note position: canvas centre, offset so stacked notes stay visible. */
  private defaultAnnotationPosition(offset: number): GraphCanvasAnnotation['position'] {
    const rect = this.annotationCanvasRect();
    const centre = rect ? this.clientToFlowPosition(rect.left + rect.width / 2, rect.top + rect.height / 2) : null;
    const base = centre ?? { x: 80, y: 80 };
    return { x: base.x + offset * 16, y: base.y + offset * 16 };
  }

  /** Canvas background colour (`--dcf-background-color`), the backdrop translucent fills composite over. */
  private annotationBackgroundColor(): string {
    if (typeof document === 'undefined' || typeof getComputedStyle !== 'function') return '#ffffff';
    const value = getComputedStyle(document.documentElement).getPropertyValue('--dcf-background-color').trim();
    return value || '#ffffff';
  }

  /** Current canvas scale, or `1` before the diagram is initialised. */
  private canvasViewportScale(): number {
    return this.diagramService?.isInitialized() ? (this.viewportService?.scale() ?? 1) : 1;
  }

  /** Canvas element bounds, used to project flow coordinates into overlay pixels. */
  private annotationCanvasRect(): DOMRect | null {
    const element = this.canvasRoot?.nativeElement;
    if (!element || typeof element.getBoundingClientRect !== 'function') return null;
    const rect = element.getBoundingClientRect();
    return rect && (rect.width || rect.height) ? rect : null;
  }

  /** Converts a flow-space point into client pixels, or `null` before init. */
  private flowToClientPoint(point: { x: number; y: number }): { x: number; y: number } | null {
    if (!this.viewportService || !this.diagramService?.isInitialized()) return null;
    try {
      const client = this.viewportService.flowToClientPosition({ x: point.x, y: point.y });
      return { x: client.x, y: client.y };
    } catch {
      return null;
    }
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
    if (this.arrangedEdgeRoutes && this.arrangedEdgeRoutesVersion !== version) {
      // A document change after auto-arrange invalidates the manual routes so
      // the moved/edited graph returns to ng-diagram's automatic edge routing.
      this.arrangedEdgeRoutes = null;
      this.arrangedEdgeRoutesVersion = -1;
    }
    if (document && version <= this.reconciledVersion) return;
    if (!document || !documentStore) {
      const seedSnapshot = this.buildSnapshot();
      if (!seedSnapshot || !documentStore || documentStore.document()) return;
      this.arrangeOnNextLoad = true;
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
      ...(this.arrangedEdgeRoutes ? { edgeRoutes: this.arrangedEdgeRoutes } : {}),
    });
    this.restoreOptions = null;
    this.reconciledVersion = version;
    this.model.set(diagram as never);
    if (this.arrangeOnNextLoad) {
      // Opening a document (initial seed or loaded workflow) auto-arranges it
      // once the canvas has measured every projected node and at least one
      // port; the arrange itself frames the result, so the restored-diagram
      // fit below is not needed. The canvas stays hidden until that arrange
      // settles so the saved-position fit never paints before the arranged one.
      this.arrangeOnNextLoad = false;
      this.scheduleArrangeOnLoad(version);
    } else if (restoredOptions?.restore && !restoredOptions.applyViewport) {
      // A restored document without a persisted viewport (server fixtures, fresh
      // imports) uses its authored coordinates; frame them so the workflow is
      // visible instead of living below the initial pan offset. The diagram may
      // still be initializing when the document lands, so retry until measured.
      this.fitRestoredDiagramWhenReady().catch((error) => {
        console.warn('[GraphRendererComponent] restored-diagram fit failed', error);
      });
    }
  }

  /**
   * Schedules the one automatic arrange for a freshly opened document. A newer
   * load, a user edit (document version change), an active run (in flight or
   * with results on the canvas) or teardown supersedes it, so the load-time
   * arrange never fights later edits, runs or loops.
   */
  private scheduleArrangeOnLoad(version: number): void {
    const generation = ++this.loadArrangeGeneration;
    this.clearLoadArrangeWatchdog();
    this.loadArrangePromise = Promise.resolve();
    this.canvasRevealPending.set(false);
    if (this.runActiveForArrange()) return;
    this.loadArrangeVersion = version;
    this.canvasRevealPending.set(true);
    if (typeof setTimeout !== 'undefined') {
      // A load arrange whose promise never settles must not keep the canvas
      // hidden forever: reveal once the watchdog elapses, still respecting the
      // generation guard so a newer load owns its own reveal.
      this.loadArrangeWatchdog = setTimeout(() => {
        this.loadArrangeWatchdog = undefined;
        if (generation === this.loadArrangeGeneration) this.canvasRevealPending.set(false);
      }, LOAD_ARRANGE_WATCHDOG_MS);
    }
    this.loadArrangePromise = this.arrangeWhenCanvasMeasured(generation)
      .catch((error) => {
        console.warn('[GraphRendererComponent] load-time arrange failed', error);
      })
      .finally(() => {
        // A newer load owns the reveal of its own arrange; every other settle
        // (arranged, aborted, superseded, failed, unmeasured, no nodes) reveals.
        if (generation === this.loadArrangeGeneration) {
          this.clearLoadArrangeWatchdog();
          this.canvasRevealPending.set(false);
        }
      });
  }

  /** Cancels the load-time arrange watchdog; a no-op when none is pending. */
  private clearLoadArrangeWatchdog(): void {
    if (this.loadArrangeWatchdog === undefined) return;
    clearTimeout(this.loadArrangeWatchdog);
    this.loadArrangeWatchdog = undefined;
  }

  /**
   * Resolves once the load-time auto-arrange scheduled for the current document
   * settles (arranged, skipped or superseded). Hosts that start a run right
   * after restoring a document (`?autorun`) await this so the run starts from
   * the arranged document.
   * @returns {Promise<void>} Resolves when no load-time arrange is pending.
   */
  whenLoadArrangeSettled(): Promise<void> {
    return this.loadArrangePromise;
  }

  /**
   * Whether a run is in flight or its results are on the canvas; the load-time
   * auto-arrange must not run in either state.
   */
  private runActiveForArrange(): boolean {
    return this.isRunning() || this.executionActive();
  }

  /**
   * Waits (bounded) until ng-diagram is initialized and the rendered canvas
   * carries every projected node plus at least one measured port, then runs the
   * toolbar's {@link arrangeWorkflow} path and fits it. Aborts when a run is in
   * flight or its results are active, checked when waiting, right before
   * arranging, and again through the arrange abort predicate after the layout
   * resolves, so a run started while the layout computes never receives the
   * stale moves.
   */
  private async arrangeWhenCanvasMeasured(generation: number): Promise<void> {
    for (let attempt = 0; attempt < 20; attempt += 1) {
      if (generation !== this.loadArrangeGeneration) return;
      if (this.documentStore?.version() !== this.loadArrangeVersion) return;
      if (this.runActiveForArrange()) return;
      if (this.canvasMeasuredForArrange()) {
        if (typeof requestAnimationFrame !== 'undefined') {
          await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        }
        if (generation !== this.loadArrangeGeneration) return;
        if (this.documentStore?.version() !== this.loadArrangeVersion) return;
        if (this.runActiveForArrange()) return;
        await this.arrangeWorkflow(
          false,
          () => generation !== this.loadArrangeGeneration || this.runActiveForArrange()
        );
        return;
      }
      await new Promise<void>((resolve) => setTimeout(resolve, 150));
    }
  }

  /** Whether the canvas is initialized and every projected node plus at least one port has been measured. */
  private canvasMeasuredForArrange(): boolean {
    if (!this.diagramService?.isInitialized() || !this.viewportService) return false;
    const document = this.documentStore?.document();
    const catalogue = this.catalogService?.reader();
    if (!document || !catalogue) return false;
    const boxes = this.measureNodeBoxes();
    const boxIds = Object.keys(boxes);
    if (!boxIds.length) return false;
    const { nodes } = graphWorkflowDocumentCanvasModelOf(document, catalogue, {
      includeLoopGhosts: !this.executionActive(),
    });
    if (nodes.some((node) => !boxes[node.id])) return false;
    return boxIds.some((id) => Object.keys(boxes[id].ports ?? {}).length > 0);
  }

  /** Fits a restored document once ng-diagram has measured and initialized. */
  private async fitRestoredDiagramWhenReady(attempts = 20): Promise<void> {
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      if (this.viewportService && this.diagramService?.isInitialized()) {
        if (typeof requestAnimationFrame !== 'undefined') {
          await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        }
        await this.fitDiagramToViewport();
        return;
      }
      await new Promise<void>((resolve) => setTimeout(resolve, 150));
    }
  }

  /**
   * Reinstates a persisted canonical wrapper (`{ document, editor, metadata }`,
   * §4.10): the loaded document replaces the store's current one, and the next
   * reconcile applies the document positions/sizes/viewport verbatim (restore
   * mode; 12-step E2E steps 6–7). With `arrangeOnLoad` (the default) the opened
   * document is auto-arranged once the canvas is measured, whatever its saved
   * positions (forced layout, followed by fit-to-view), without dirtying the
   * store or recording a history step, unless a run is in flight or its results
   * are active.
   * @param saved - The persisted canonical wrapper/document snapshot to reinstate.
   * @param arrangeOnLoad - When `false` the restored positions are kept (history
   *   restores and replay restores).
   */
  restoreFromDocument(saved: GraphWorkflowSnapshot, arrangeOnLoad = true): void {
    // A loaded document starts a new workflow: close any node-view dialog left
    // pointing at a node of the previous document.
    graphInspection.closeDialog();
    this.restoreDocument(saved, arrangeOnLoad);
  }

  /**
   * Reinstates the document and schedules the load-time auto-arrange when the
   * caller opened a document (`arrangeOnLoad`), or keeps the restored positions
   * for history restores (undo/redo) and replay restores.
   */
  private restoreDocument(saved: GraphWorkflowSnapshot, arrangeOnLoad: boolean): void {
    const documentStore = this.documentStore;
    if (!documentStore || !saved?.document) return;
    documentStore.replace(saved.document);
    const duplicateCounts = saved.editor?.duplicateCounts;
    if (duplicateCounts) {
      this.duplicateCounts.set({ ...duplicateCounts });
    }
    this.arrangeOnNextLoad = arrangeOnLoad;
    this.restoreOptions = { restore: true, applyViewport: !!saved.document.ui?.viewport };
    this.settleCanvasFromDocument();
  }

  /**
   * Restores an undo/redo history entry (canonical snapshot; §4.11): every
   * entry is the document-first wrapper (`{ document, editor?, metadata? }`,
   * §4.26 R2-2), so it restores through the same document path as a load —
   * without the load-time auto-arrange, so undo returns the saved positions.
   */
  restoreFromSnapshot(snapshot: GraphWorkflowSnapshot): void {
    this.restoreDocument(snapshot, false);
  }

  private setUpCanvasViewport(viewport: { x: number; y: number; zoom: number }) {
    const diagram = this.model();
    if (!diagram) return;
    diagram.updateMetadata({
      ...diagram.getMetadata(),
      viewport: { x: viewport.x, y: viewport.y, scale: viewport.zoom },
    } as never);
  }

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

  snapshotValue() {
    return this.snapshotJson();
  }

  updateSnapshotValue(value: string) {
    this.snapshotJson.set(value);
  }

  private resolveGraphRoot(root: unknown): Constructor<Model> {
    if (typeof root === 'function') {
      return root as Constructor<Model>;
    }

    if (root instanceof Model) {
      return root.constructor as Constructor<Model>;
    }

    return ModelBuilder.builder<Model & Record<string, unknown>>().setName('GeneratedGraphRoot').build();
  }
}
