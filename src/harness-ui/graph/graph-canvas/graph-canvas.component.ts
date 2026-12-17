/**
 * @module harness-ui/graph/graph-canvas/graph-canvas.component
 * @description Task-graph canvas (`ngx-decaf-graph-canvas`).
 * @summary Renders the task DAG produced by {@link layoutGraph} as directed,
 * layered nodes and arrowed edges and drives its keyboard navigation. Renders
 * through the external template and the `harnessGraphCanvasTheme` slots of
 * `theme.ts`; every visual class comes from the theme, the host palette follows
 * {@link NgxMediaService}, and the component implements `IDecafComponent` and
 * carries `@Dynamic()`. The `graph-canvas*` data-testids and the
 * `data-graph-*` attributes are the verification contract.
 */
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';
import {
  AngularEngineKeys,
  DcfTranslatePipe,
  Dynamic,
  NgxMediaService,
  generateRandomValue,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { HarnessUiApi } from '../../api/harness-api.service';
import { harnessErrorMessage } from '../../api/errors';
import { layoutGraph, subtreeOf, type GraphLayoutNode } from '../graph-layout';
import type { CycleReport, TaskGraphView } from '../../api/types';
import type { IHarnessGraphCanvasTheme } from './theme';
import { harnessGraphCanvasTheme } from './theme';

const ARROW_MARKER_ID = 'dcf-harness-graph-arrow';

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.5;
const ZOOM_STEP = 0.25;
const MAX_AUTO_SCALE = 1.5;
const MAX_SCALE = 3;

/**
 * @description Task-graph canvas (`ngx-decaf-graph-canvas`).
 * @summary Renders the task DAG produced by {@link layoutGraph} as directed,
 * layered nodes and arrowed edges, validates it for cycles through
 * {@link HarnessUiApi}, and exposes keyboard navigation: arrow keys move focus
 * between nodes and layers, space picks a node, and arrow up/down reorders
 * within a layer. The canvas fills its declared viewport height, centers and
 * scales a small graph up to a capped fit, scrolls a large one, and never
 * shrinks node text below its legible floor. Node titles wrap to two lines with
 * the full title available on hover (`<title>`), keyboard focus, and the
 * accessible name. Accepts either a supplied `graph` input or loads one for a
 * `projectId`.
 *
 * Every visual class comes from {@link harnessGraphCanvasTheme}; the host
 * palette follows {@link NgxMediaService} through `enableDarkMode`. The
 * `graph-canvas*` data-testids, the kept `data-graph-*` attributes and the
 * `dcf-harness-graph-*` ids are the verification contract.
 * @class GraphCanvas
 * @category Harness UI
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-graph-canvas',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, DcfTranslatePipe],
  templateUrl: './graph-canvas.component.html',
  styleUrl: './graph-canvas.component.scss',
})
// eslint-disable-next-line @angular-eslint/component-class-suffix -- catalog-registered component id is GraphCanvas
export class GraphCanvas implements IDecafComponent {
  /** Theme slots of the task-graph canvas. */
  protected readonly theme: IHarnessGraphCanvasTheme = harnessGraphCanvasTheme;
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translate = inject(TranslateService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly viewportRef = viewChild<ElementRef<HTMLElement>>('viewport');

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-harness-graph-canvas-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  /** Marker reference of the edge arrowhead, assembled so the fragment never reads as a colour literal. */
  protected readonly arrowMarkerRef = `url(#${ARROW_MARKER_ID})`;

  private resizeObserver: ResizeObserver | null = null;
  private observedElement: HTMLElement | null = null;

  /** Project whose task graph is loaded when no `graph` is supplied. */
  readonly projectId = input<string | null>(null);
  /** Optional subtree root; restricts the canvas to that task's decomposition. */
  readonly rootTaskId = input<string | null>(null);
  /** Pre-supplied task graph; takes precedence over loading by `projectId`. */
  readonly graph = input<TaskGraphView | null>(null);
  /** Declared viewport height of the scrollable canvas, in pixels. */
  readonly height = input(420);
  /** Select the first laid-out node on load so the inspector opens immediately. */
  readonly autoSelect = input(false);

  readonly view = signal<TaskGraphView | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly cycle = signal<CycleReport | null>(null);
  readonly orderOverride = signal<string[] | null>(null);
  readonly focusedId = signal<string | null>(null);
  readonly pickedId = signal<string | null>(null);
  readonly announcement = signal('');
  readonly zoom = signal(1);
  readonly helpOpen = signal(false);
  readonly viewportWidth = signal(0);

  readonly effectiveView = computed<TaskGraphView | null>(() => {
    const source = this.graph() ?? this.view();
    if (!source) return null;
    return subtreeOf(source, this.rootTaskId());
  });

  readonly layout = computed(() => {
    const view = this.effectiveView();
    if (!view) return null;
    const order = this.orderOverride();
    return layoutGraph(order ? { ...view, order } : view);
  });

  readonly focusedNode = computed<GraphLayoutNode | null>(
    () => this.layout()?.nodes.find((node) => node.id === this.focusedId()) ?? null
  );

  readonly pickedNode = computed<GraphLayoutNode | null>(
    () => this.layout()?.nodes.find((node) => node.id === this.pickedId()) ?? null
  );

  readonly relations = computed<{
    parent: GraphLayoutNode | null;
    children: GraphLayoutNode[];
    dependsOn: GraphLayoutNode[];
    dependents: GraphLayoutNode[];
  }>(() => {
    const picked = this.pickedNode();
    const layout = this.layout();
    const view = this.effectiveView();
    if (!picked || !layout || !view) {
      return { parent: null, children: [], dependsOn: [], dependents: [] };
    }
    const byId = new Map(layout.nodes.map((node) => [node.id, node]));
    const children: GraphLayoutNode[] = [];
    const dependsOn: GraphLayoutNode[] = [];
    const dependents: GraphLayoutNode[] = [];
    for (const edge of view.edges) {
      if (edge.kind === 'decomposes' && edge.from === picked.id) {
        const child = byId.get(edge.to);
        if (child) children.push(child);
      }
      if (edge.kind === 'depends') {
        if (edge.from === picked.id) {
          const target = byId.get(edge.to);
          if (target) dependsOn.push(target);
        }
        if (edge.to === picked.id) {
          const source = byId.get(edge.from);
          if (source) dependents.push(source);
        }
      }
    }
    const parentId = view.nodes.find((node) => node.id === picked.id)?.parentId;
    return {
      parent: parentId ? (byId.get(parentId) ?? null) : null,
      children,
      dependsOn,
      dependents,
    };
  });

  readonly autoScale = computed(() => {
    const canvas = this.layout();
    if (!canvas || !canvas.nodes.length) return 1;
    const width = this.viewportWidth();
    const height = this.height();
    const fitW = width > 0 ? width / canvas.width : Number.POSITIVE_INFINITY;
    const fitH = height > 0 ? height / canvas.height : Number.POSITIVE_INFINITY;
    const fit = Math.min(fitW, fitH);
    if (!Number.isFinite(fit)) return 1;
    return fit >= 1 ? Math.min(fit, MAX_AUTO_SCALE) : 1;
  });

  readonly scale = computed(() => Math.min(MAX_SCALE, Math.max(MIN_ZOOM, this.autoScale() * this.zoom())));

  readonly scaledWidth = computed(() => Math.round((this.layout()?.width ?? 0) * this.scale()));

  readonly scaledHeight = computed(() => Math.round((this.layout()?.height ?? 0) * this.scale()));

  readonly zoomLabel = computed(() => `${Math.round(this.scale() * 100)}%`);

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
    this.destroyRef.onDestroy(() => this.resizeObserver?.disconnect());
    effect(() => {
      const element = this.viewportRef()?.nativeElement ?? null;
      untracked(() => this.observeViewport(element));
    });
    effect(() => {
      const autoSelect = this.autoSelect();
      const layout = this.layout();
      if (!autoSelect || !layout || !layout.nodes.length) return;
      untracked(() => {
        const current = this.pickedId();
        if (current && layout.nodes.some((node) => node.id === current)) return;
        this.pickedId.set(layout.nodes[0].id);
      });
    });
    effect(() => {
      const supplied = this.graph();
      if (supplied) {
        untracked(() => {
          this.view.set(supplied);
          this.orderOverride.set(null);
          this.validate(supplied);
        });
        return;
      }
      const projectId = this.projectId();
      untracked(() => this.load(projectId ?? undefined));
    });
  }

  reload(): void {
    if (this.graph()) {
      this.validate(this.graph() ?? undefined);
      return;
    }
    this.load(this.projectId() ?? undefined);
  }

  load(projectId?: string): void {
    this.loading.set(true);
    this.error.set(null);
    this.api
      .graph(projectId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (view) => {
          this.view.set(view);
          this.orderOverride.set(null);
          this.loading.set(false);
          this.validate(view);
        },
        error: (error: unknown) => {
          this.error.set(harnessErrorMessage(error));
          this.loading.set(false);
        },
      });
  }

  validate(view?: TaskGraphView | null): void {
    const current = view ?? this.effectiveView();
    if (!current) return;
    if (!current.edges.length) {
      this.cycle.set({ hasCycle: false, cycle: [] });
      return;
    }
    this.api
      .validateGraph(current.edges)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (report) => this.cycle.set(report),
        error: () => this.cycle.set(null),
      });
  }

  /**
   * @description Increase the manual zoom by one step, capped at the maximum.
   * @returns {void}
   */
  zoomIn(): void {
    this.zoom.update((value) => Math.min(MAX_ZOOM, round(value + ZOOM_STEP)));
  }

  /**
   * @description Decrease the manual zoom by one step, floored at 100%.
   * @returns {void}
   */
  zoomOut(): void {
    this.zoom.update((value) => Math.max(MIN_ZOOM, round(value - ZOOM_STEP)));
  }

  /**
   * @description Reset the manual zoom factor back to 100%.
   * @returns {void}
   */
  resetZoom(): void {
    this.zoom.set(1);
  }

  /**
   * @description Whether the zoom can be increased further.
   * @returns {boolean} `true` when below the maximum zoom.
   */
  canZoomIn(): boolean {
    return this.zoom() < MAX_ZOOM;
  }

  /**
   * @description Whether the zoom can be decreased further.
   * @returns {boolean} `true` when above the minimum zoom.
   */
  canZoomOut(): boolean {
    return this.zoom() > MIN_ZOOM;
  }

  /**
   * @description Toggle the inline keyboard/help hint visibility.
   * @returns {void}
   */
  toggleHelp(): void {
    this.helpOpen.update((value) => !value);
  }

  /**
   * @description Handle viewport-level keyboard scrolling and zoom shortcuts.
   * @summary Ignores events that did not originate on the viewport itself,
   * then scrolls by a fixed step on the arrow keys and zooms on `+`/`-`.
   * @param {KeyboardEvent} event - the keydown event on the viewport.
   * @returns {void}
   */
  onViewportKey(event: KeyboardEvent): void {
    const element = this.viewportRef()?.nativeElement;
    if (!element || event.target !== element) return;
    const step = 48;
    switch (event.key) {
      case 'ArrowUp':
        event.preventDefault();
        element.scrollTop -= step;
        return;
      case 'ArrowDown':
        event.preventDefault();
        element.scrollTop += step;
        return;
      case 'ArrowLeft':
        event.preventDefault();
        element.scrollLeft -= step;
        return;
      case 'ArrowRight':
        event.preventDefault();
        element.scrollLeft += step;
        return;
      case '+':
      case '=':
        event.preventDefault();
        this.zoomIn();
        return;
      case '-':
      case '_':
        event.preventDefault();
        this.zoomOut();
        return;
      default:
        return;
    }
  }

  nodeAriaLabel(node: GraphLayoutNode): string {
    return this.translate.instant('harness.graph.nodeLabel', {
      title: node.title,
      status: this.translate.instant(`harness.graph.status.${node.status}`),
    });
  }

  /**
   * @description Clear the selected node and close the inspector.
   * @returns {void}
   */
  release(): void {
    this.pickedId.set(null);
    this.announcement.set('');
  }

  /**
   * @description Move keyboard focus to a related node by id.
   * @param {string} id - the target node id.
   * @returns {void}
   */
  focusById(id: string): void {
    this.focusNode(id);
  }

  togglePick(node: GraphLayoutNode): void {
    this.focusedId.set(node.id);
    if (this.pickedId() === node.id) {
      this.pickedId.set(null);
      this.announce('harness.graph.announce.released', { title: node.title });
      return;
    }
    this.pickedId.set(node.id);
    this.announce('harness.graph.announce.picked', { title: node.title });
  }

  onKey(event: KeyboardEvent, node: GraphLayoutNode): void {
    switch (event.key) {
      case ' ':
      case 'Spacebar':
        event.preventDefault();
        this.togglePick(node);
        return;
      case 'Enter':
        event.preventDefault();
        if (this.pickedId()) {
          this.pickedId.set(null);
          this.announce('harness.graph.announce.dropped', { title: node.title });
        }
        return;
      case 'ArrowUp':
      case 'ArrowDown': {
        event.preventDefault();
        const delta = event.key === 'ArrowUp' ? -1 : 1;
        if (this.pickedId() === node.id) {
          this.reorder(node, delta);
        } else {
          this.moveFocusSibling(node, delta);
        }
        return;
      }
      case 'ArrowLeft':
      case 'ArrowRight': {
        event.preventDefault();
        this.moveFocusLayer(node, event.key === 'ArrowLeft' ? -1 : 1);
        return;
      }
      default:
        return;
    }
  }

  private observeViewport(element: HTMLElement | null): void {
    if (!element) {
      this.resizeObserver?.disconnect();
      this.resizeObserver = null;
      this.observedElement = null;
      return;
    }
    if (this.observedElement === element) {
      this.measureViewport(element);
      return;
    }
    this.resizeObserver?.disconnect();
    this.observedElement = element;
    this.measureViewport(element);
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.measureViewport(element));
      this.resizeObserver.observe(element);
    }
  }

  private measureViewport(element: HTMLElement): void {
    const width = Math.max(0, Math.round(element.clientWidth));
    if (width !== this.viewportWidth()) this.viewportWidth.set(width);
  }

  private reorder(node: GraphLayoutNode, delta: number): void {
    const layout = this.layout();
    if (!layout) return;
    const layer = layout.layers[node.layer] ?? [];
    const index = layer.indexOf(node.id);
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= layer.length) {
      this.announce('harness.graph.announce.edge', { title: node.title });
      return;
    }
    const neighborId = layer[targetIndex];
    const currentOrder = this.orderOverride() ?? this.effectiveView()?.order ?? [];
    const order = [...currentOrder];
    const from = order.indexOf(node.id);
    const to = order.indexOf(neighborId);
    if (from < 0 || to < 0) return;
    [order[from], order[to]] = [order[to], order[from]];
    this.orderOverride.set(order);
    this.focusedId.set(node.id);
    this.announce(delta < 0 ? 'harness.graph.announce.movedUp' : 'harness.graph.announce.movedDown', {
      title: node.title,
    });
    setTimeout(() => this.focusNode(node.id), 0);
  }

  private moveFocusSibling(node: GraphLayoutNode, delta: number): void {
    const layout = this.layout();
    if (!layout) return;
    const layer = layout.layers[node.layer] ?? [];
    const index = layer.indexOf(node.id);
    const target = layer[index + delta];
    if (target) this.focusNode(target);
  }

  private moveFocusLayer(node: GraphLayoutNode, delta: number): void {
    const layout = this.layout();
    if (!layout) return;
    const targetLayerIndex = node.layer + delta;
    const layer = layout.layers[targetLayerIndex];
    if (!layer || !layer.length) return;
    const byId = new Map(layout.nodes.map((item) => [item.id, item]));
    const current = byId.get(node.id);
    const currentY = current?.y ?? 0;
    let best = layer[0];
    let bestDelta = Number.POSITIVE_INFINITY;
    for (const id of layer) {
      const candidate = byId.get(id);
      const distance = Math.abs((candidate?.y ?? 0) - currentY);
      if (distance < bestDelta) {
        best = id;
        bestDelta = distance;
      }
    }
    this.focusNode(best);
  }

  private focusNode(id: string): void {
    const elements = Array.from(this.host.nativeElement.querySelectorAll<HTMLElement>('[data-graph-node]'));
    const element = elements.find((item) => item.getAttribute('data-graph-node') === id);
    this.focusedId.set(id);
    element?.focus();
  }

  private announce(key: string, params: Record<string, string> = {}): void {
    this.announcement.set(this.translate.instant(key, params));
  }
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
