/**
 * @module charts/components/echarts/curve-editor/curve-editor.component
 * @description Curve editor component.
 * @summary Standalone Angular component that renders an Apache ECharts line series
 * with draggable control points, supporting linear and monotone cubic
 * (Fritsch-Carlson) interpolation and a bidirectional formula/points flow. The
 * component talks to ECharts directly (no `ngx-echarts`), loading it on demand,
 * running chart work
 * outside the Angular zone, resizing with a `ResizeObserver` and disposing the
 * chart on destroy. No MathLive or ECharts types are exposed through the public
 * component API.
 *
 * @link {@link DcfCurveEditorComponent}
 */

import { CommonModule } from '@angular/common';
import type { ECharts, EChartsOption } from 'echarts';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  PendingTasks,
  effect,
  inject,
  input,
  model,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import type { ComputeEngine } from '@cortex-js/compute-engine';
import {
  AngularEngineKeys,
  DcfTranslatePipe,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { UIFunctionLike } from '@decaf-ts/ui-decorators';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import {
  CurveInterpolation,
  CurvePixelPoint,
  CurvePlotRect,
  CurvePoint,
  curveToLatex,
  dataToPixel,
  pixelToData,
  sampleCurve,
  sortCurvePoints,
} from './curve-interpolation';
import { resolveEChartColorToken } from '../echarts-theme';
import type { CurveEditorPalette, ICurveEditorTheme } from './theme';
import {
  CURVE_EDITOR_CURVE_SAMPLE_COUNT,
  CURVE_EDITOR_DEFAULT_PLOT_RECT,
  CURVE_EDITOR_FORMULA_SAMPLE_COUNT,
  curveEditorTheme,
} from './theme';

/**
 * @description Payload emitted when a control point is moved.
 * @summary Carries the sorted-array index together with the new and previous
 * data-space coordinates of the dragged point.
 * @interface CurveEditorPointEvent
 * @memberOf module:charts/components/echarts/curve-editor/curve-editor.component
 */
export interface CurveEditorPointEvent {
  /** Index of the moved point in the x-sorted control points array. */
  index: number;
  /** New coordinates of the point, clamped to the configured ranges. */
  point: CurvePoint;
  /** Coordinates the point had before the move. */
  previous: CurvePoint;
}

/**
 * @description Palette colours resolved for one render.
 * @summary Concrete values (hex or terminal `var(--dcf-…)`) computed from the
 * `curveEditorTheme` token chains; shared by the series and the draggable handles of the
 * same render so both paint with one resolution.
 * @interface CurveEditorColors
 * @memberOf module:charts/components/echarts/curve-editor/curve-editor.component
 */
interface CurveEditorColors {
  /** Curve series colour. */
  curve: string;
  /** Handle fill colour. */
  fill: string;
  /** Handle stroke colour. */
  stroke: string;
}

/**
 * @description Interactive curve editor backed by Apache ECharts.
 * @summary Renders an ECharts line series over the configured x/y ranges with
 * draggable graphic control points. Points are the source of truth for the
 * curve; editing the two-way `formula` model samples the formula over `xRange`
 * and replaces the points. All ECharts work runs outside the Angular zone, a
 * `ResizeObserver` keeps the canvas fitted to its host, and the chart is
 * disposed on destroy. The public API only exposes plain `CurvePoint` data —
 * no ECharts, MathLive or compute-engine types leak through it.
 *
 * @mermaid
 * classDiagram
 *   class DcfCurveEditorComponent {
 *     +CurvePoint[] points
 *     +string formula
 *     +CurveInterpolation interpolation
 *     +[number, number] xRange
 *     +[number, number] yRange
 *     +boolean lockEndpoints
 *     +number height
 *     +pointAddedEvent(point)
 *     +pointRemovedEvent(point)
 *     +pointMovedEvent(event)
 *     +curveChangedEvent(sampled)
 *     +formulaChangedEvent(latex)
 *     +resize()
 *     +setPoints(points, options)
 *     +addPoint(x, y)
 *     +removePoint(index)
 *     +movePoint(index, x, y)
 *     +applyFormula(latex, options)
 *     +formulaToPoints(latex)
 *     +generateFormula()
 *     +onPointDragEnd(index, pixelX, pixelY)
 *   }
 *   DcfCurveEditorComponent --|> AfterViewInit
 *   DcfCurveEditorComponent --|> OnDestroy
 *
 * @implements {AfterViewInit}
 * @implements {OnDestroy}
 * @implements {IDecafComponent}
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-curve-editor',
  standalone: true,
  imports: [CommonModule, DcfTranslatePipe],
  templateUrl: './curve-editor.component.html',
  styleUrl: './curve-editor.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfCurveEditorComponent implements IDecafComponent, AfterViewInit, OnDestroy {
  /**
   * @description Two-way bound control points.
   * @summary Source of truth for the rendered curve unless the user edits the
   * `formula` model. Written back sorted by ascending `x`.
   *
   * @type {ModelSignal<CurvePoint[]>}
   * @default []
   * @memberOf DcfCurveEditorComponent
   */
  readonly points = model<CurvePoint[]>([]);

  /**
   * @description Two-way bound LaTeX formula that describes the curve.
   * @summary Evaluated with the compute engine and sampled over `xRange` when
   * changed externally; regenerated from the points after every point edit and
   * whenever the interpolation changes, as long as the formula was generated
   * here. A formula supplied by the caller is kept as it is.
   *
   * @type {ModelSignal<string>}
   * @default ''
   * @memberOf DcfCurveEditorComponent
   */
  readonly formula = model<string>('');

  /**
   * @description Interpolation strategy applied to the control points.
   * @summary `monotonic` uses Fritsch-Carlson monotone cubic Hermite
   * interpolation (no overshoot); `linear` connects points with straight
   * segments.
   *
   * @type {ModelSignal<CurveInterpolation>}
   * @default 'monotonic'
   * @memberOf DcfCurveEditorComponent
   */
  readonly interpolation = model<CurveInterpolation>('monotonic');

  /**
   * @description Inclusive `[min, max]` abscissa domain.
   * @summary Also bounds dragging and formula sampling.
   *
   * @type {InputSignal<Array.<number>>}
   * @default [0, 1]
   * @memberOf DcfCurveEditorComponent
   */
  readonly xRange = input<[number, number]>([0, 1]);

  /**
   * @description Inclusive `[min, max]` ordinate domain.
   * @summary Also clamps added and dragged points.
   *
   * @type {InputSignal<Array.<number>>}
   * @default [0, 1]
   * @memberOf DcfCurveEditorComponent
   */
  readonly yRange = input<[number, number]>([0, 1]);

  /**
   * @description When `true`, the first and last points are pinned to the x range
   * bounds and cannot be removed.
   * @summary Locked endpoints keep their `y` free but their `x` fixed.
   *
   * @type {InputSignal<boolean>}
   * @default false
   * @memberOf DcfCurveEditorComponent
   */
  readonly lockEndpoints = input<boolean>(false);

  /**
   * @description Rendered chart height in pixels.
   * @summary Consumed by the component template as the host height.
   *
   * @type {InputSignal<number>}
   * @default 320
   * @memberOf DcfCurveEditorComponent
   */
  readonly height = input<number>(320);

  /**
   * @description Additional classes appended to the component wrapper.
   * @summary Lets callers extend the generated utility classes without replacing them.
   *
   * @type {InputSignal<string>}
   * @default ''
   * @memberOf DcfCurveEditorComponent
   */
  readonly className = input<string>('');

  /**
   * @description Stable identifier for the component instance.
   * @summary Base for per-instance generated ids; supplied by callers who need stable markup.
   *
   * @type {InputSignal<string>}
   * @memberOf DcfCurveEditorComponent
   */
  readonly uid = input<string>(generateRandomValue(8, true));

  /**
   * @description Current locale identifier for the component.
   * @summary Mirrors the shared component contract; the editor resolves its user-visible
   * strings through the global i18n catalogs.
   *
   * @type {ModelSignal<string>}
   * @default 'en'
   * @memberOf DcfCurveEditorComponent
   */
  readonly locale = model<string>('en');

  /**
   * @description Whether the component is refreshing its data.
   * @summary Mirrors the shared component contract; kept `false` because the editor renders
   * caller-held state synchronously.
   *
   * @type {ModelSignal<boolean>}
   * @default false
   * @memberOf DcfCurveEditorComponent
   */
  readonly refreshing = model<boolean>(false);

  /**
   * @description Controls whether the editor follows the color scheme applied by the media service.
   * @summary Enables or disables the effect that syncs the dark palette class onto the host
   * and re-renders the chart with the dark palette.
   *
   * @type {InputSignal<boolean>}
   * @default true
   * @memberOf DcfCurveEditorComponent
   */
  readonly enableDarkMode = input<boolean>(true);

  /**
   * @description Emitted when a control point is added.
   * @summary Carries the clamped point in data-space coordinates.
   *
   * @type {OutputEmitterRef<CurvePoint>}
   * @memberOf DcfCurveEditorComponent
   */
  readonly pointAddedEvent = output<CurvePoint>();

  /**
   * @description Emitted when a control point is removed.
   * @summary Carries the removed point; never emitted for locked endpoints.
   *
   * @type {OutputEmitterRef<CurvePoint>}
   * @memberOf DcfCurveEditorComponent
   */
  readonly pointRemovedEvent = output<CurvePoint>();

  /**
   * @description Emitted when a control point is moved.
   * @summary Carries the sorted index plus the previous and new coordinates.
   *
   * @type {OutputEmitterRef<CurveEditorPointEvent>}
   * @memberOf DcfCurveEditorComponent
   */
  readonly pointMovedEvent = output<CurveEditorPointEvent>();

  /**
   * @description Emitted with the sampled curve whenever it is re-rendered.
   * @summary The payload contains `sampleCount` interpolated points across the
   * full x range, not just the control points.
   *
   * @type {OutputEmitterRef<CurvePoint[]>}
   * @memberOf DcfCurveEditorComponent
   */
  readonly curveChangedEvent = output<CurvePoint[]>();

  /**
   * @description Emitted whenever the formula changes.
   * @summary Fired both on external formula application and on regeneration
   * from the points.
   *
   * @type {OutputEmitterRef<string>}
   * @memberOf DcfCurveEditorComponent
   */
  readonly formulaChangedEvent = output<string>();

  /** Handler registry required by model-route render hooks. */
  readonly handlers = model<Record<string, UIFunctionLike>>({});

  /** Event registry required by model-route render hooks. */
  readonly events = model<Record<string, UIFunctionLike>>({});

  /**
   * @description Template class slots and chart palette of the component.
   * @summary Carries the theme map consumed by the template (wrapper and canvas host
   * classes) and the per-palette ECharts colors.
   *
   * @type {ICurveEditorTheme}
   * @memberOf DcfCurveEditorComponent
   */
  readonly theme: ICurveEditorTheme = curveEditorTheme;

  /**
   * @description Composite class string applied to the component wrapper.
   * @summary Joins the theme root slot with the caller-supplied `className` so a single
   * binding carries both (two `[class]` bindings on one element overwrite each other).
   *
   * @type {string}
   * @memberOf DcfCurveEditorComponent
   */
  get elementClass(): string {
    return `${curveEditorTheme.root} ${this.className()}`.trim();
  }

  /** Canvas host element the ECharts instance is initialized on. */
  private readonly chartHost = viewChild<ElementRef<HTMLElement>>('chartHost');

  /** Outer host element observed for size changes. */
  private readonly host = viewChild<ElementRef<HTMLElement>>('host');

  /** Angular zone used to keep chart work outside change detection. */
  private readonly zone = inject(NgZone);

  /** Host element reference used for dark palette class synchronization. */
  private readonly elementRef = inject(ElementRef<HTMLElement>);

  /** Media service used to observe the active color scheme. */
  private readonly mediaService = inject(NgxMediaService);

  /** Tracks in-flight lazy engine loads so Angular stability waits for formula application. */
  private readonly pendingTasks = inject(PendingTasks);

  /** The live ECharts instance, or `null` before init / after dispose. */
  private chart: ECharts | null = null;
  /** The `echarts` module, set once loaded and before {@link createChart} runs. */
  private echarts?: typeof import('echarts');
  /** Observer that resizes the chart when its host changes size. */
  private resizeObserver: ResizeObserver | null = null;
  /** Cached promise for the lazily imported and constructed compute engine. */
  private enginePromise: Promise<ComputeEngine> | null = null;
  /** Whether the component has been destroyed, guarding async writes after await. */
  private destroyed = false;
  /** Monotonic counter incremented per `applyFormula` call so newer calls win. */
  private applyFormulaSeq = 0;
  /** Last points value written by the component itself, to break effect loops. */
  private pointsSource: CurvePoint[];
  /** Last formula value written by the component itself, to break effect loops. */
  private formulaSource: string;
  /** Whether the current formula was generated from the points; false once the caller supplies one. */
  private formulaGenerated = true;

  constructor() {
    this.pointsSource = this.points();
    this.formulaSource = this.formula();

    effect(() => {
      const points = this.points();
      if (points === this.pointsSource) {
        return;
      }
      untracked(() => this.setPoints(points, { regenerateFormula: true }));
    });

    effect(() => {
      const latex = this.formula();
      if (latex === this.formulaSource) {
        return;
      }
      untracked(() => {
        void this.applyFormula(latex, { emit: false });
      });
    });

    effect(() => {
      this.xRange();
      this.yRange();
      this.interpolation();
      untracked(() => {
        this.renderCurve(this.points());
        // A formula generated from the points follows the new interpolation; a formula the caller
        // typed is kept as it is (BUG-23-11-2026-11). DIVERGENCE vs upstream, which only re-renders.
        if (this.formulaGenerated && this.points().length && this.generateFormula() !== this.formula()) {
          this.regenerateFormula(this.points());
        }
      });
    });

    effect(() => {
      if (!this.enableDarkMode()) return;
      const isDark = this.mediaService.isDarkModeSignal();
      untracked(() => {
        this.mediaService.toggleClass(this.elementRef, AngularEngineKeys.DARK_PALETTE_CLASS, isDark);
        this.renderCurve(this.points());
      });
    });
  }

  /**
   * @description Starts resize observation and the on-demand chart creation.
   * @summary The chart is created and first rendered once `echarts` has loaded.
   * @return {void} Nothing.
   */
  ngAfterViewInit(): void {
    if (typeof ResizeObserver !== 'undefined' && this.host()?.nativeElement) {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.host()!.nativeElement);
    }

    const host = this.chartHost()?.nativeElement;
    if (host) {
      void this.loadChart(host);
    }
  }

  /**
   * @description Loads `echarts`, creates the chart and renders the points current at that moment.
   * @summary Chart creation runs outside the Angular zone and Angular stability waits for the load.
   * A component destroyed meanwhile creates nothing; a failed load or chart init leaves the
   * component inert.
   * @param {HTMLElement} host - Element the canvas is mounted on.
   * @return {Promise<void>} Resolves after the first render or the failure.
   */
  private async loadChart(host: HTMLElement): Promise<void> {
    const done = this.pendingTasks.add();
    try {
      this.echarts = await this.importEcharts();
      if (this.destroyed) {
        return;
      }
      this.zone.runOutsideAngular(() => {
        this.chart = this.createChart(host);
      });
    } catch {
      this.chart = null;
      return;
    } finally {
      done();
    }
    this.renderCurve(this.points());
  }

  /**
   * @description Imports the ECharts module on demand.
   * @summary `echarts` is an optional peer, so it is never imported statically: an application that
   * only uses the Apex components builds without it. The `import()` stays inside a `try` so a
   * consumer's bundler tolerates the missing package. Kept in its own method so test doubles can
   * control the load without module-level mocking.
   * @return {Promise<object>} The loaded module namespace.
   * @throws {Error} When the module cannot be loaded; the loader failure is the `cause`.
   */
  protected async importEcharts(): Promise<typeof import('echarts')> {
    try {
      return await import('echarts');
    } catch (error: unknown) {
      throw new Error('ECharts could not be loaded', { cause: error });
    }
  }

  /**
   * @description Creates the ECharts instance for the given host element.
   * @summary Kept in its own method so test doubles can stub chart creation
   * without module-level mocking.
   * @param {HTMLElement} host - Element the canvas is mounted on.
   * @return {ECharts} The fresh ECharts instance.
   */
  protected createChart(host: HTMLElement): ECharts {
    return this.echarts!.init(host, undefined, { renderer: 'canvas' });
  }

  /**
   * @description Disposes the chart and stops resize observation.
   * @summary Idempotent: both handles are nulled after teardown.
   * @return {void} Nothing.
   */
  ngOnDestroy(): void {
    this.destroyed = true;
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.chart?.dispose();
    this.chart = null;
  }

  /**
   * @description Resizes the underlying chart to fit its container.
   * @summary Invoked by the `ResizeObserver`; runs outside the Angular zone.
   * @return {void} Nothing.
   */
  resize(): void {
    this.zone.runOutsideAngular(() => {
      if (this.chart) {
        this.chart.resize();
        this.renderCurve(this.points(), false);
      }
    });
  }

  /**
   * @description Replaces the control points.
   * @param {Array.<CurvePoint>} points - The new control points.
   * @param {Object} [options] - Set
   * `regenerateFormula` to also regenerate the LaTeX formula.
   * @return {void} Nothing.
   */
  setPoints(points: readonly CurvePoint[], options: { regenerateFormula?: boolean } = {}): void {
    const sorted = this.normalizePoints(points);
    this.pointsSource = sorted;
    this.points.set(sorted);
    this.renderCurve(sorted);
    if (options.regenerateFormula) {
      this.regenerateFormula(sorted);
    }
  }

  /**
   * @description Adds a control point, clamped to the configured ranges.
   * @param {number} x - Abscissa.
   * @param {number} y - Ordinate.
   * @return {void} Nothing.
   */
  addPoint(x: number, y: number): void {
    const current = sortCurvePoints(this.points());
    const point = this.clampPoint({ x, y }, -1, current);
    const updated = sortCurvePoints([...current, point]);
    this.pointsSource = updated;
    this.points.set(updated);
    this.pointAddedEvent.emit(point);
    this.renderCurve(updated);
    this.regenerateFormula(updated);
  }

  /**
   * @description Removes a control point by index. Endpoints are preserved when
   * `lockEndpoints` is enabled.
   * @param {number} index - Index of the point to remove.
   * @return {void} Nothing.
   */
  removePoint(index: number): void {
    const current = sortCurvePoints(this.points());
    if (index < 0 || index >= current.length) {
      return;
    }
    if (this.lockEndpoints() && (index === 0 || index === current.length - 1)) {
      return;
    }
    const [removed] = current.splice(index, 1);
    this.pointsSource = current;
    this.points.set(current);
    this.pointRemovedEvent.emit(removed);
    this.renderCurve(current);
    this.regenerateFormula(current);
  }

  /**
   * @description Moves a control point, clamped to the configured ranges.
   * @param {number} index - Index of the point to move.
   * @param {number} x - New abscissa.
   * @param {number} y - New ordinate.
   * @return {void} Nothing.
   */
  movePoint(index: number, x: number, y: number): void {
    const current = sortCurvePoints(this.points());
    if (index < 0 || index >= current.length) {
      return;
    }
    const previous = current[index];
    const point = this.clampPoint({ x, y }, index, current);
    const updated = current.map((item, itemIndex) => (itemIndex === index ? point : { ...item }));
    this.pointsSource = updated;
    this.points.set(updated);
    this.pointMovedEvent.emit({ index, point, previous });
    this.renderCurve(updated);
    this.regenerateFormula(updated);
  }

  /**
   * @description Applies a LaTeX formula, lazily loading the compute engine and
   * sampling the formula over the x range into control points.
   * @summary Marks the formula as caller-supplied synchronously before awaiting
   * the engine so effects stay consistent, and drops the sampled result if a
   * newer formula/drag supersedes it or if the component is destroyed.
   * @param {string} latex - The LaTeX formula.
   * @param {Object} [options] - Set `emit` to `false` to avoid
   * writing back to the `formula` model.
   * @return {Promise<void>} Resolves once evaluation and rendering complete.
   */
  async applyFormula(latex: string, options: { emit?: boolean } = {}): Promise<void> {
    if (this.destroyed) {
      return;
    }
    const emit = options.emit !== false;
    const seq = ++this.applyFormulaSeq;
    this.formulaSource = latex;
    this.formulaGenerated = false;
    if (emit) {
      this.formula.set(latex);
    }
    const done = this.pendingTasks.add();
    try {
      const sampled = await this.formulaToPoints(latex);
      if (this.destroyed || seq !== this.applyFormulaSeq || this.formulaSource !== latex) {
        return;
      }
      if (!sampled.length) {
        return;
      }
      const normalized = this.normalizePoints(sampled);
      this.pointsSource = normalized;
      this.points.set(normalized);
      this.renderCurve(normalized);
      if (emit) {
        this.formulaChangedEvent.emit(latex);
      }
    } finally {
      done();
    }
  }

  /**
   * @description Samples a LaTeX formula over the configured x range.
   * @summary Lazily imports `@cortex-js/compute-engine` on first non-empty
   * formula evaluation and returns an empty array on invalid syntax or load failure.
   * @param {string} latex - The LaTeX formula.
   * @return {Promise<CurvePoint[]>} Resolves with the sampled control points, or
   * an empty array when the formula cannot be evaluated.
   */
  async formulaToPoints(latex: string): Promise<CurvePoint[]> {
    const trimmed = latex?.trim() ?? '';
    if (!trimmed) {
      return [];
    }

    const [min, max] = this.xRange();
    const points: CurvePoint[] = [];
    try {
      const engine = await this.getEngine();
      const expression = engine.parse(trimmed);
      for (let index = 0; index < CURVE_EDITOR_FORMULA_SAMPLE_COUNT; index += 1) {
        const x = min + ((max - min) * index) / (CURVE_EDITOR_FORMULA_SAMPLE_COUNT - 1);
        const value = expression.subs({ x }).N().valueOf();
        if (typeof value === 'number' && Number.isFinite(value)) {
          points.push({ x, y: this.clampY(value) });
        }
      }
    } catch {
      return [];
    }
    return points;
  }

  /**
   * @description Regenerates the LaTeX formula that matches the current curve.
   * @return {string} The generated LaTeX formula.
   */
  generateFormula(): string {
    return curveToLatex(this.points(), this.interpolation());
  }

  /**
   * @description Handles the end of a control point drag in pixel space.
   * @param {number} index - Index of the dragged point.
   * @param {number} pixelX - Pixel abscissa.
   * @param {number} pixelY - Pixel ordinate.
   * @return {void} Nothing.
   */
  onPointDragEnd(index: number, pixelX: number, pixelY: number): void {
    const current = sortCurvePoints(this.points());
    if (index < 0 || index >= current.length) {
      return;
    }
    const point = this.pixelToDataPoint(pixelX, pixelY);
    this.movePoint(index, point.x, point.y);
  }

  /**
   * @description Regenerates the LaTeX formula from the given points and writes
   * it to the `formula` model.
   * @summary The written formula counts as generated from the points.
   * @param {Array.<CurvePoint>} points - Current control points.
   * @return {void} Nothing.
   */
  private regenerateFormula(points: readonly CurvePoint[]): void {
    const latex = curveToLatex(points, this.interpolation());
    this.formulaSource = latex;
    this.formulaGenerated = true;
    this.formula.set(latex);
    this.formulaChangedEvent.emit(latex);
  }

  /**
   * @description Sorts the given points and pins locked endpoints to the x range.
   * @summary With `lockEndpoints` enabled the first and last points keep their
   * `y` but are forced onto the `xRange` bounds.
   * @param {Array.<CurvePoint>} points - Points to normalize.
   * @return {CurvePoint[]} A new sorted (and endpoint-pinned) array.
   */
  private normalizePoints(points: readonly CurvePoint[]): CurvePoint[] {
    const sorted = sortCurvePoints(points);
    if (!this.lockEndpoints() || sorted.length < 2) {
      return sorted;
    }
    const [min, max] = this.xRange();
    return sorted.map((point, index) => {
      if (index === 0) {
        return { x: min, y: point.y };
      }
      if (index === sorted.length - 1) {
        return { x: max, y: point.y };
      }
      return point;
    });
  }

  /**
   * @description Clamps a point to the configured ranges and neighbour order.
   * @summary Locked endpoints are forced onto the range bounds; interior points
   * are additionally clamped between their neighbours' `x` values.
   * @param {CurvePoint} point - Desired point.
   * @param {number} index - Target index in the current (sorted) array.
   * @param {Array.<CurvePoint>} current - Current sorted control points.
   * @return {CurvePoint} The clamped point.
   */
  private clampPoint(point: CurvePoint, index: number, current: readonly CurvePoint[]): CurvePoint {
    const [min, max] = this.xRange();
    let x = Math.min(Math.max(point.x, min), max);
    const y = this.clampY(point.y);

    if (this.lockEndpoints() && index === 0) {
      return { x: min, y };
    }
    if (this.lockEndpoints() && index === current.length - 1 && index > 0) {
      return { x: max, y };
    }

    if (index > 0) {
      x = Math.max(x, current[index - 1].x);
    }
    if (index >= 0 && index < current.length - 1) {
      x = Math.min(x, current[index + 1].x);
    }
    return { x, y };
  }

  /**
   * @description Clamps a value to the configured y range.
   * @param {number} value - Value to clamp.
   * @return {number} The value bounded by `yRange`.
   */
  private clampY(value: number): number {
    const [min, max] = this.yRange();
    return Math.min(Math.max(value, min), max);
  }

  /**
   * @description Converts pixel coordinates to data-space using the live chart.
   * @summary Falls back to the pure `pixelToData` mapping over the default plot
   * rectangle when the chart cannot convert (e.g. before init or on failure).
   * @param {number} pixelX - Pixel abscissa.
   * @param {number} pixelY - Pixel ordinate.
   * @return {CurvePoint} The corresponding data-space point.
   */
  private pixelToDataPoint(pixelX: number, pixelY: number): CurvePoint {
    if (this.chart) {
      try {
        const data = this.chart.convertFromPixel({ xAxisIndex: 0, yAxisIndex: 0 }, [pixelX, pixelY]);
        if (Array.isArray(data) && data.length === 2) {
          const [x, y] = data;
          if (typeof x === 'number' && typeof y === 'number') {
            return { x, y };
          }
        }
      } catch {
        // Fall back to the pure mapping when the chart cannot convert.
      }
    }
    return pixelToData(pixelX, pixelY, this.xRange(), this.yRange(), CURVE_EDITOR_DEFAULT_PLOT_RECT);
  }

  /**
   * @description Converts a data-space point to pixel coordinates using the live chart.
   * @summary Falls back to the pure `dataToPixel` mapping over the default plot
   * rectangle when the chart cannot convert (e.g. before init or on failure).
   * @param {CurvePoint} point - Data-space point.
   * @return {CurvePixelPoint} The corresponding pixel coordinates.
   */
  private dataToPixelPoint(point: CurvePoint): CurvePixelPoint {
    if (this.chart) {
      try {
        const pixel = this.chart.convertToPixel({ xAxisIndex: 0, yAxisIndex: 0 }, [point.x, point.y]);
        if (Array.isArray(pixel) && pixel.length === 2) {
          const [x, y] = pixel;
          if (typeof x === 'number' && typeof y === 'number') {
            return { x, y };
          }
        }
      } catch {
        // Fall back to the pure mapping when the chart cannot convert.
      }
    }
    return dataToPixel(point, this.xRange(), this.yRange(), CURVE_EDITOR_DEFAULT_PLOT_RECT);
  }

  /**
   * @description Imports the compute engine module on demand.
   * @summary Kept in its own method so test doubles can stub dynamic import
   * without module-level mocking.
   * @return {Promise<object>} The loaded module namespace.
   */
  protected importComputeEngine(): Promise<typeof import('@cortex-js/compute-engine')> {
    return import('@cortex-js/compute-engine');
  }

  /**
   * @description Returns the lazily created LaTeX compute engine.
   * @summary Caches the import-and-instantiation promise on first evaluation so
   * concurrent callers share one load, and clears the cache on failure so the
   * next evaluation can retry.
   * @return {Promise<ComputeEngine>} The shared engine instance.
   */
  private getEngine(): Promise<ComputeEngine> {
    if (!this.enginePromise) {
      this.enginePromise = this.importComputeEngine()
        .then(({ ComputeEngine }) => new ComputeEngine())
        .catch((error) => {
          this.enginePromise = null;
          throw error;
        });
    }
    return this.enginePromise;
  }

  /**
   * @description Resolves the active ECharts palette.
   * @summary Reads the media service dark-mode signal — never `matchMedia` — so the
   * chart colors follow the same class-based scheme as the rest of the library.
   * @return {CurveEditorPalette} The palette matching the active color scheme.
   */
  private palette(): CurveEditorPalette {
    return this.mediaService.isDarkModeSignal() ? 'dark' : 'light';
  }

  /**
   * @description Resolves the three canvas colour channels for the active palette.
   * @summary Reads the host computed style once per render and walks each
   * `curveEditorTheme` chain through the entry's shared `resolveEChartColorToken`, so the
   * series and the handles receive concrete colours (or the terminal `var(--dcf-…)`
   * expression when nothing resolves) and never an unresolved token chain.
   * @param {CurveEditorPalette} palette - Palette whose chains are resolved.
   * @return {CurveEditorColors} The resolved curve, fill and stroke colours.
   */
  private resolvePaletteColors(palette: CurveEditorPalette): CurveEditorColors {
    const style = typeof getComputedStyle === 'function' ? getComputedStyle(this.elementRef.nativeElement) : null;
    return {
      curve: resolveEChartColorToken(style, curveEditorTheme.curveColor[palette]),
      fill: resolveEChartColorToken(style, curveEditorTheme.handleFill[palette]),
      stroke: resolveEChartColorToken(style, curveEditorTheme.handleStroke[palette]),
    };
  }

  /**
   * @description Renders the curve and draggable handles into the chart.
   * @summary Samples the interpolated curve (`CURVE_EDITOR_CURVE_SAMPLE_COUNT` points),
   * applies the axes and sampled series before converting handle coordinates,
   * then adds one draggable circle graphic per control point. This ensures
   * ECharts has a current plot rectangle on first render and after resize. It
   * then emits `curveChangedEvent` with the sampled series unless it only repositions
   * handles. No-op before chart init.
   * @param {Array.<CurvePoint>} points - Control points to render.
   * @param {boolean} [emit=true] - Whether to emit the sampled curve.
   * @return {void} Nothing.
   */
  private renderCurve(points: readonly CurvePoint[], emit = true): void {
    if (!this.chart) {
      return;
    }
    const sorted = sortCurvePoints(points);
    const [xMin, xMax] = this.xRange();
    const [yMin, yMax] = this.yRange();
    const sampled = sampleCurve(sorted, this.xRange(), this.interpolation(), CURVE_EDITOR_CURVE_SAMPLE_COUNT);
    const colors = this.resolvePaletteColors(this.palette());

    const option = {
      animation: false,
      grid: { left: 44, right: 20, top: 20, bottom: 32 },
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'value', min: xMin, max: xMax, name: 'x' },
      yAxis: { type: 'value', min: yMin, max: yMax, name: 'y' },
      series: [
        {
          type: 'line',
          name: 'curve',
          showSymbol: false,
          smooth: false,
          data: sampled.map((point) => [point.x, point.y]),
          lineStyle: { width: 2, color: colors.curve },
          itemStyle: { color: colors.curve },
        },
      ],
    } as unknown as EChartsOption;

    this.chart.setOption(option, { notMerge: true });
    this.chart.setOption(
      { ...option, graphic: sorted.map((point, index) => this.buildHandle(index, point, colors)) },
      { notMerge: true }
    );
    if (emit) {
      this.curveChangedEvent.emit(sampled);
    }
  }

  /**
   * @description Builds the draggable ECharts graphic handle for one point.
   * @summary The handle is a positioned circle whose `ondragend` reports the
   * dragged element position back to `onPointDragEnd`.
   * @param {number} index - Index of the control point.
   * @param {CurvePoint} point - Control point in data space.
   * @param {CurveEditorColors} colors - Resolved palette colours for this render.
   * @return {Record<string, unknown>} The ECharts graphic option object.
   */
  private buildHandle(index: number, point: CurvePoint, colors: CurveEditorColors): Record<string, unknown> {
    const pixel = this.dataToPixelPoint(point);
    return {
      id: `curve-point-${index}`,
      type: 'circle',
      draggable: true,
      z: 100,
      position: [pixel.x, pixel.y],
      shape: { cx: 0, cy: 0, r: 7 },
      style: {
        fill: colors.fill,
        stroke: colors.stroke,
        lineWidth: 2,
      },
      ondragend: (event: { target?: { x?: number; y?: number } }): void => {
        const target = event.target;
        if (target && typeof target.x === 'number' && typeof target.y === 'number') {
          this.onPointDragEnd(index, target.x, target.y);
        }
      },
    };
  }
}
