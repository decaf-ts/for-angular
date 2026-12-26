/**
 * @module charts/components/apex/apex-chart/apex-chart.component
 * @description ApexCharts-backed chart components for the charts entry point.
 * @summary `DcfApexChartComponent` mirrors the ECharts base (`DcfChartComponent`): it owns data
 * loading, configuration editing, the accessible data table and palette-aware rendering. It owns
 * its template, stylesheet and theme (`./theme`, byte-identical copies of the ECharts chart
 * presentation at the port) and shares the configuration models and dataset layer with the ECharts
 * family. Only the rendering engine differs, so a consumer installs `apexcharts` and never needs
 * `echarts` for these components. Family wrappers only select the chart type.
 */

import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  OnInit,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { OperationKeys } from '@decaf-ts/db-decorators';
import {
  AngularEngineKeys,
  DcfCrudFieldComponent,
  DcfCrudFormComponent,
  DcfEmptyStateComponent,
  DcfFormDirective,
  DcfRendererComponent,
  DcfTranslatePipe,
  Dynamic,
} from '@decaf-ts/for-angular';
import type { IBaseCustomEvent, ICrudFormEvent } from '@decaf-ts/for-angular';
import { ComponentEventNames } from '@decaf-ts/ui-decorators';
import type { UIFunctionLike } from '@decaf-ts/ui-decorators';
import { TranslateService } from '@ngx-translate/core';
import type ApexCharts from 'apexcharts';
import type { ApexOptions } from 'apexcharts';
import { toPlainChartConfig } from '../../echarts/chart-config.models';
import type { ChartConfig, ChartConfigInput, ChartRow, IChartTheme } from '../../echarts/chart/theme';
import { CHART_DARK_SERIES_TOKENS, CHART_LIGHT_SERIES_TOKENS, CHART_TABLE_ROW_LIMIT } from '../../echarts/chart/theme';
import { isChartDatasetSource, toChartRows } from '../../echarts/virtual-dataset';
import type { ChartDatasetBinding, VirtualDatasetQuery } from '../../echarts/virtual-dataset';
import { APEX_DEFAULT_TYPE, buildApexConfigModel, normalizeApexConfig } from '../apex-config';
import type { ApexRadialChartConfig } from '../apex-config';
import { APEX_FONT_SIZE_FALLBACKS, buildApexOptions } from '../apex-options';
import type { ApexChartType, IApexAccessibilityLabels, IApexPalette } from '../apex-options';
import { APEX_GRID_FALLBACK, APEX_TEXT_FALLBACK_DARK, APEX_TEXT_FALLBACK_LIGHT, apexChartTheme } from './theme';

/**
 * @description Base class for the ApexCharts layout components.
 * @summary A CRUD-aware, ApexCharts-backed chart component. In `READ` mode it renders the chart
 * from its dataset; in `CREATE`/`UPDATE` mode it additionally renders the family's decorated
 * configuration model and applies the submitted configuration. `apexcharts` is loaded lazily on
 * the first render, chart work runs outside Angular's zone and the instance is destroyed with
 * the component.
 * @class DcfApexChartComponent
 * @memberOf module:charts/components/apex/apex-chart/apex-chart.component
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-apex-chart',
  standalone: true,
  imports: [CommonModule, DcfRendererComponent, DcfEmptyStateComponent, DcfTranslatePipe],
  providers: [DcfCrudFormComponent, DcfCrudFieldComponent],
  templateUrl: './apex-chart.component.html',
  styleUrl: './apex-chart.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfApexChartComponent extends DcfFormDirective implements OnInit, AfterViewInit, OnDestroy {
  /** @description Effective theme map (secondary entry: wraps its class map). */
  protected readonly resolvedTheme = computed<object>(() => this.theme);

  /** Current chart configuration (plain object or decorated model instance). */
  /** Handler callbacks populated by the rendering engine for model routes. */
  override readonly handlers = model<Record<string, UIFunctionLike>>({});
  /** Event callbacks populated by the rendering engine for model routes. */
  override readonly events = model<Record<string, UIFunctionLike>>({});

  /** Current chart configuration: plain (radial fields included) or decorated model instance. */
  readonly config = model<ChartConfigInput | ApexRadialChartConfig>(undefined);
  /** Dataset binding: a query source to sub-query or an already narrowed view. */
  readonly dataset = input<ChartDatasetBinding>();
  /** Sub-query applied when `dataset` is a query source. */
  readonly datasetQuery = input<VirtualDatasetQuery>({});
  /** Direct rows; when supplied they take precedence over `dataset`. */
  readonly data = model<readonly unknown[] | undefined>(undefined);
  /**
   * Series colors, in order. Any CSS color string is accepted, `var(--token)` included. Unset (the
   * default) uses the design tokens (`CHART_*_SERIES_TOKENS`) of the active mode.
   */
  readonly colors = input<readonly string[] | undefined>();
  /** Canvas height; numbers are treated as pixels. */
  readonly height = input<number | string>(320);
  /** Emits the effective configuration after a create/update submission. */
  readonly configChangedEvent = output<ChartConfig>();
  /** Emits dataset loading or chart rendering failures. */
  readonly chartErrorEvent = output<unknown>();

  /** Chart family implemented by this component or its concrete wrapper. */
  protected get chartType(): ApexChartType {
    return APEX_DEFAULT_TYPE;
  }

  /** Theme slots owned by the Apex family. */
  override get theme(): IChartTheme {
    return apexChartTheme;
  }
  /** Chart element queried as an Angular signal. */
  private readonly canvas = viewChild<ElementRef<HTMLElement>>('canvas');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  private readonly ngxTranslateService = inject(TranslateService);
  private readonly appLanguage = signal(this.ngxTranslateService.currentLang || 'en');
  private readonly started = signal(false);
  private readonly loaded = signal(false);
  private readonly loadFailed = signal(false);
  protected readonly chartRows = signal<ChartRow[]>([]);
  private chart?: ApexCharts;
  /** Apex locale the live chart instance was rendered with; a change rebuilds the instance. */
  private renderedLocale?: string;
  /** Whether the live instance was rendered with fixed x-axis bounds (scatter over categories). */
  private renderedBoundedAxis?: boolean;
  private readonly chartDestroyed = signal(false);
  /** Observer that re-applies the options when the host width changes. */
  private resizeObserver: ResizeObserver | null = null;
  /** Content width of the host in pixels at the last applied options; `undefined` until measured. */
  private containerWidth?: number;
  private readonly lastDataInputs = signal<
    | { data: readonly unknown[] | undefined; dataset: ChartDatasetBinding | undefined; query: VirtualDatasetQuery }
    | undefined
  >(undefined);
  private readonly lastConfig = signal<ChartConfigInput>(undefined);
  private readonly lastOperation = signal<string | undefined>(undefined);
  private loadToken = 0;
  private renderToken = 0;

  /** Empty-state title for a completed empty result or a failed load. */
  readonly emptyStateTitle = computed(() =>
    this.loadFailed() ? 'component.chart.load_error' : 'component.chart.empty'
  );
  /** Live-region key for loading, completed empty results and failed loads. */
  readonly statusKey = computed(() =>
    this.refreshing()
      ? 'component.chart.loading'
      : this.loadFailed()
        ? 'component.chart.load_error'
        : this.showEmptyState()
          ? 'component.chart.empty'
          : ''
  );

  /** Root theme classes joined with caller classes. */
  override get elementClass(): string {
    return `${apexChartTheme.root} ${this.className()}`.trim();
  }

  /** Whether the current operation includes the configuration form. */
  readonly isEditing = computed(
    () => this.operation() === OperationKeys.CREATE || this.operation() === OperationKeys.UPDATE
  );
  /** Normalised configuration with the chart family's defaults. */
  readonly resolvedConfig = computed(() => normalizeApexConfig(this.chartType, this.config()));
  /** Decorated configuration model rendered by the nested renderer. */
  protected readonly configModel = computed(() => buildApexConfigModel(this.chartType, this.config()));
  /** Renderer globals follow the current CRUD operation. */
  protected readonly rendererGlobals = computed(() => ({ operation: this.operation() }));
  /** Chart's accessible name from its title or translated chart family. */
  readonly ariaLabel = computed(() => {
    this.appLanguage();
    const title = this.resolvedConfig().title;
    if (title) return title;
    const type = this.ngxTranslateService.instant(`component.chart.type.${this.chartType}`) as string;
    return this.ngxTranslateService.instant('component.chart.aria_label', { type }) as string;
  });
  /** Id used to associate the canvas with its screen-reader data table. */
  readonly tableId = computed(() => `${this.uid()}-data`);
  /** Mapped fields displayed as table columns in configuration order. */
  readonly tableFields = computed(() => {
    const config = this.resolvedConfig() as {
      xField?: string;
      yField?: string;
      seriesField?: string;
      nameField?: string;
      valueField?: string;
    };
    const fields = ['pie', 'radial', 'funnel', 'treemap'].includes(this.chartType)
      ? [config.nameField || 'name', config.valueField || 'value']
      : [config.xField || 'x', config.yField || 'y', config.seriesField].filter((field): field is string => !!field);
    return [...new Set(fields)];
  });
  /** Up to two hundred rows rendered in the accessible alternative. */
  readonly tableRows = computed(() => this.chartRows().slice(0, CHART_TABLE_ROW_LIMIT));
  /** Whether the table is truncated to keep very large data sets usable. */
  readonly tableIsTruncated = computed(() => this.chartRows().length > CHART_TABLE_ROW_LIMIT);
  /**
   * @description Limit announced by the truncated-table caption.
   * @summary Kept as a getter on purpose: as a class field it captured an undefined value in the
   * unit-test build once the Apex wrapper was also imported directly (BUG-24-11-2026-04, guarded by
   * `src/charts/direct-apex-wrapper-import.spec.ts`). Do not turn it back into a field.
   * @return {number} The maximum number of table rows rendered.
   */
  get tableRowLimit(): number {
    return CHART_TABLE_ROW_LIMIT;
  }
  /** Pixel-safe height binding for CSS and numeric input values. */
  readonly chartHeight = computed(() => {
    const height = this.height();
    return typeof height === 'number' ? `${height}px` : height;
  });
  /** Whether the visible empty state is valid after a completed load. */
  readonly showEmptyState = computed(
    () => !this.refreshing() && (this.loadFailed() || (this.loaded() && this.chartRows().length === 0))
  );

  constructor() {
    super();
    this.ngxTranslateService.onLangChange
      .pipe(takeUntilDestroyed())
      .subscribe(({ lang }) => this.appLanguage.set(lang || 'en'));

    effect(() => {
      const enabled = this.enableDarkMode();
      const dark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => {
        this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, dark);
        if (this.started()) void this.renderChart();
      });
    });

    effect(() => {
      this.colors();
      if (this.started()) untracked(() => void this.renderChart());
    });

    effect(() => {
      this.appLanguage();
      if (this.started()) untracked(() => void this.renderChart());
    });

    effect(() => {
      const current = { data: this.data(), dataset: this.dataset(), query: this.datasetQuery() };
      const previous = this.lastDataInputs();
      if (!this.started() || !previous || this.sameDataInputs(current, previous)) return;
      this.lastDataInputs.set(current);
      untracked(() => void this.loadData());
    });

    effect(() => {
      const config = this.config();
      const operation = this.operation();
      const previousConfig = this.lastConfig();
      const previousOperation = this.lastOperation();
      if (!this.started()) return;
      this.lastConfig.set(config);
      this.lastOperation.set(operation);
      if (config !== previousConfig || operation !== previousOperation) {
        untracked(() => void this.renderChart());
      }
    });
  }

  /** Initializes inherited form state and loads the initial rows. */
  async ngOnInit(): Promise<void> {
    await super.initialize();
    if (this.chartDestroyed()) return;
    this.lastDataInputs.set({ data: this.data(), dataset: this.dataset(), query: this.datasetQuery() });
    this.lastConfig.set(this.config());
    this.lastOperation.set(this.operation());
    this.started.set(true);
    await this.loadData();
  }

  /** Renders the chart after the view exists and keeps it fitted to the host width. */
  override async ngAfterViewInit(): Promise<void> {
    this.measureWidth();
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        if (this.measureWidth() && this.started()) void this.renderChart();
      });
      this.resizeObserver.observe(this.host.nativeElement);
    }
    void this.renderChart();
    await super.ngAfterViewInit();
  }

  /** Destroys the chart before inherited form cleanup. */
  override async ngOnDestroy(): Promise<void> {
    this.chartDestroyed.set(true);
    this.loadToken += 1;
    this.renderToken += 1;
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.chart?.destroy();
    this.chart = undefined;
    this.renderedLocale = undefined;
    await super.ngOnDestroy();
  }

  /** Routes configuration submit events and forwards all other renderer events. */
  override async handleEvent(event: IBaseCustomEvent | ICrudFormEvent): Promise<void> {
    if (event.name === ComponentEventNames.Submit) {
      this.applyConfig(event.data as unknown);
      return;
    }
    this.listenEvent.emit(event);
  }

  /** Formats a data cell for the accessible table. */
  formatCellValue(value: unknown): string {
    if (value === null || value === undefined) return '';
    return typeof value === 'object' ? JSON.stringify(value) : String(value);
  }

  /** Loads current input data and discards results superseded by a newer load. */
  private async loadData(): Promise<void> {
    const token = ++this.loadToken;
    this.loadFailed.set(false);
    this.refreshing.set(true);
    try {
      const rows = await this.resolveRows();
      if (token !== this.loadToken || this.chartDestroyed()) return;
      this.chartRows.set(toChartRows(rows));
      this.loaded.set(true);
      void this.renderChart();
    } catch (error: unknown) {
      if (token !== this.loadToken || this.chartDestroyed()) return;
      this.loadFailed.set(true);
      this.chartErrorEvent.emit(error);
    } finally {
      if (token === this.loadToken && !this.chartDestroyed()) this.refreshing.set(false);
    }
  }

  /** Resolves direct rows, an already narrowed view, or a source sub-query. */
  private async resolveRows(): Promise<readonly unknown[]> {
    if (this.data() !== undefined) return this.data() ?? [];
    const dataset = this.dataset();
    if (!dataset) return [];
    if (isChartDatasetSource(dataset)) return await dataset.subQuery(this.datasetQuery()).execute();
    return await dataset.execute();
  }

  /** Applies a submitted configuration, writes it to the model and emits both events. */
  private applyConfig(data: unknown): void {
    const next = { ...this.resolvedConfig(), ...toPlainChartConfig(data as ChartConfigInput) };
    this.config.set(next);
    this.configChangedEvent.emit(next);
    this.submitEventEmit(next, this.componentName);
    this.changeDetectorRef.markForCheck();
    void this.renderChart();
  }

  /**
   * @description Resolves the translated accessibility labels handed to the Apex option builders.
   * @summary The chart description reuses {@link ariaLabel}; the locale name follows the active
   * app language, and the `a11y` strings come from the `component.chart.a11y` catalog keys
   * (English fallback through the translate service). `legend_item` keeps the `{name}`/`{state}`
   * placeholders ApexCharts replaces itself.
   * @return {IApexAccessibilityLabels} The accessibility localization input.
   * @private
   */
  private accessibilityLabels(): IApexAccessibilityLabels {
    const instant = (key: string): string => this.ngxTranslateService.instant(key) as string;
    return {
      description: this.ariaLabel(),
      localeName: this.appLanguage(),
      a11y: {
        legendItem: instant('component.chart.a11y.legend_item'),
        visible: instant('component.chart.a11y.visible'),
        hidden: instant('component.chart.a11y.hidden'),
        zoomedIn: instant('component.chart.a11y.zoomed_in'),
        zoomedOut: instant('component.chart.a11y.zoomed_out'),
        zoomReset: instant('component.chart.a11y.zoom_reset'),
        pannedLeft: instant('component.chart.a11y.panned_left'),
        pannedRight: instant('component.chart.a11y.panned_right'),
      },
    };
  }

  /**
   * @description Renders the current rows and configuration; the first call creates the ApexCharts instance.
   * @summary A change of the active language destroys and recreates the instance because ApexCharts
   * loads the chart locale once when it renders. So does a scatter chart that changes between a category and
   * a numeric x axis, because `updateOptions` merges and would keep the bounds and label formatters of the
   * categories. Every other change updates the options in place.
   * @return {Promise<void>} Resolves after the chart is created or updated.
   * @private
   */
  private async renderChart(): Promise<void> {
    const canvas = this.canvas()?.nativeElement;
    if (!canvas || this.chartDestroyed()) return;
    const token = ++this.renderToken;
    try {
      const { default: Apex } = await import('apexcharts');
      if (token !== this.renderToken || this.chartDestroyed()) return;
      const height = this.height();
      const accessibility = this.accessibilityLabels();
      const options = buildApexOptions(
        this.chartType,
        this.resolvedConfig(),
        this.chartRows(),
        this.palette(),
        typeof height === 'number' ? height : height.endsWith('px') ? Number.parseFloat(height) : '100%',
        this.containerWidth,
        this.ngxTranslateService.instant('component.chart.total') as string,
        accessibility
      );
      await this.zone.runOutsideAngular(async () => {
        const boundedAxis = this.hasBoundedAxis(options);
        if (
          this.chart &&
          (this.renderedLocale !== accessibility.localeName || this.renderedBoundedAxis !== boundedAxis)
        ) {
          const previous = this.chart;
          this.chart = undefined;
          this.renderedLocale = undefined;
          this.renderedBoundedAxis = undefined;
          await previous.destroy();
          // a newer render that started meanwhile creates the instance
          if (token !== this.renderToken || this.chartDestroyed()) return;
        }
        if (this.chart) {
          await this.chart.updateOptions(options, true);
          return;
        }
        this.chart = new Apex(canvas, options);
        await this.chart.render();
        this.renderedLocale = accessibility.localeName;
        this.renderedBoundedAxis = boundedAxis;
      });
    } catch (error: unknown) {
      this.chartErrorEvent.emit(error);
    }
  }

  /** Whether the options fix the bounds of the x axis, as the scatter family does for categories. */
  private hasBoundedAxis(options: ApexOptions): boolean {
    return options.xaxis?.max !== undefined;
  }

  /**
   * @description Reads the content width of the host.
   * @summary The x-axis label settings and the layout of the chart depend on it, so the chart is
   * rendered again whenever it changes (BUG-23-11-2026-09). A host that is not laid out yet
   * measures zero and keeps the previous width.
   * @return {boolean} Whether the width changed.
   * @private
   */
  private measureWidth(): boolean {
    const width = Math.round(this.host.nativeElement.getBoundingClientRect().width);
    if (!width || width === this.containerWidth) return false;
    this.containerWidth = width;
    return true;
  }

  /**
   * @description Resolves series, text and grid colors plus the type scale from the active palette tokens.
   * @summary Series colors come from the shared `CHART_*_SERIES_TOKENS` chains; the chain's
   * terminal palette token is passed to the color resolver as a `var(…)` expression, never a hex.
   * Text and grid fall back to the Apex family's system-colour constants when the token does not
   * resolve or dark mode is disabled. The `fontSizes` steps are read from the host's computed
   * `--text-xs`..`--text-xl` values, falling back to the desktop reference sizes.
   * @return {IApexPalette} The resolved palette.
   * @private
   */
  private palette(): IApexPalette {
    const enabled = this.enableDarkMode();
    const dark = enabled && this.mediaService.isDarkModeSignal();
    const token = (name: string, fallback: string): string => (enabled ? this.cssColor(name, fallback) : fallback);
    return {
      colors: this.colors()?.length
        ? this.colors()!.map((color) => this.resolveColor(color, color))
        : (dark ? CHART_DARK_SERIES_TOKENS : CHART_LIGHT_SERIES_TOKENS).map(([name, terminal]) =>
            token(name, `var(${terminal})`)
          ),
      text: token('--dcf-text-color', dark ? APEX_TEXT_FALLBACK_DARK : APEX_TEXT_FALLBACK_LIGHT),
      grid: token('--dcf-border-color', APEX_GRID_FALLBACK),
      mode: dark ? 'dark' : 'light',
      fontFamily: getComputedStyle(this.host.nativeElement).fontFamily,
      fontSizes: {
        xs: this.cssFontSize('--text-xs', APEX_FONT_SIZE_FALLBACKS.xs),
        sm: this.cssFontSize('--text-sm', APEX_FONT_SIZE_FALLBACKS.sm),
        base: this.cssFontSize('--text-base', APEX_FONT_SIZE_FALLBACKS.base),
        lg: this.cssFontSize('--text-lg', APEX_FONT_SIZE_FALLBACKS.lg),
        xl: this.cssFontSize('--text-xl', APEX_FONT_SIZE_FALLBACKS.xl),
      },
    };
  }

  /**
   * Resolves a CSS custom property holding a font size to its computed value.
   * A probe element resolves the `var()` chain against the host's ancestors; `fallback` when the
   * computed value is empty or a browser cannot resolve it.
   */
  private cssFontSize(name: string, fallback: string): string {
    const probe = document.createElement('span');
    probe.style.fontSize = `var(${name}, ${fallback})`;
    this.host.nativeElement.appendChild(probe);
    const resolved = getComputedStyle(probe).fontSize;
    probe.remove();
    // environments without CSS custom-property resolution return the literal `var(...)` expression
    return resolved && !resolved.startsWith('var(') ? resolved : fallback;
  }

  /**
   * Resolves a CSS custom property to an `rgb()` color ApexCharts can parse.
   * A probe element resolves `var()` chains; a 1px canvas converts any color syntax the
   * stylesheet uses (oklch included) to sRGB.
   */
  private cssColor(name: string, fallback: string): string {
    return this.resolveColor(`var(${name}, ${fallback})`, fallback);
  }

  /** Resolves any CSS color (hex, `rgb()`, `oklch()`, `var()` chain) to `rgb()`; `fallback` when no canvas exists. */
  private resolveColor(value: string, fallback: string): string {
    const probe = document.createElement('span');
    probe.style.color = value;
    this.host.nativeElement.appendChild(probe);
    const resolved = getComputedStyle(probe).color;
    probe.remove();
    const context = document.createElement('canvas').getContext('2d');
    if (!context) return fallback;
    context.canvas.width = context.canvas.height = 1;
    context.fillStyle = fallback;
    context.fillStyle = resolved;
    context.fillRect(0, 0, 1, 1);
    const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
    return `rgb(${red}, ${green}, ${blue})`;
  }

  private sameDataInputs(
    left: {
      data: readonly unknown[] | undefined;
      dataset: ChartDatasetBinding | undefined;
      query: VirtualDatasetQuery;
    },
    right: {
      data: readonly unknown[] | undefined;
      dataset: ChartDatasetBinding | undefined;
      query: VirtualDatasetQuery;
    }
  ): boolean {
    return left.data === right.data && left.dataset === right.dataset && left.query === right.query;
  }
}
