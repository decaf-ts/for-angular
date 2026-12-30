/**
 * @module charts/components/echarts/chart/chart.component
 * @description ECharts-backed chart components for the charts entry point.
 * @summary `DcfChartComponent` owns data loading, configuration editing,
 * accessible data alternatives and palette-aware rendering. Family wrappers
 * only select the chart type and inherit this folder's template, stylesheet
 * and theme. `echarts` is loaded on demand.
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
  PendingTasks,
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
import { OperationKeys } from '@decaf-ts/db-decorators';
import { Model } from '@decaf-ts/decorator-validation';
import { ComponentEventNames } from '@decaf-ts/ui-decorators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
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
import { TranslateService } from '@ngx-translate/core';
import type { ECharts, EChartsOption } from 'echarts';
import { buildChartConfigModel, toPlainChartConfig } from '../chart-config.models';
import { buildChartOption, normalizeChartConfig } from '../chart-options';
import { resolveEChartColorToken } from '../echarts-theme';
import type { ChartConfig, ChartConfigInput, ChartRow, ChartType, IChartTheme } from './theme';
import {
  CHART_BACKGROUND_TOKEN_CHAIN,
  CHART_DARK_SERIES_TOKENS,
  CHART_DEFAULT_TYPE,
  CHART_GRID_TOKEN_CHAIN,
  CHART_LIGHT_SERIES_TOKENS,
  CHART_SERIES_SYMBOLS,
  CHART_TABLE_ROW_LIMIT,
  CHART_TEXT_TOKEN_CHAIN,
  chartTheme,
} from './theme';
import { isChartDatasetSource, toChartRows } from '../virtual-dataset';
import type { ChartDatasetBinding, VirtualDatasetQuery } from '../virtual-dataset';

/**
 * @description Base class for the chart layout components.
 * @summary A CRUD-aware, ECharts-backed chart component. In `READ` mode it
 * renders the chart from its dataset; in `CREATE`/`UPDATE` mode it additionally
 * renders the family's decorated configuration model and applies submitted
 * configuration. The `echarts` module is loaded on the first render, so the
 * instance is created asynchronously with the inputs current at that moment; a
 * failed load shows the load-error state and is retried by the next render.
 * Chart work runs outside Angular's zone and the ECharts instance is disposed
 * on destroy.
 * @class DcfChartComponent
 * @memberOf module:charts/components/echarts/chart/chart.component
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chart',
  standalone: true,
  imports: [CommonModule, DcfRendererComponent, DcfEmptyStateComponent, DcfTranslatePipe],
  providers: [DcfCrudFormComponent, DcfCrudFieldComponent],
  templateUrl: './chart.component.html',
  styleUrl: './chart.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChartComponent extends DcfFormDirective implements OnInit, AfterViewInit, OnDestroy {
  /** @description Effective theme map (secondary entry: wraps its class map). */
  protected readonly resolvedTheme = computed<object>(() => this.theme);

  /** Current chart configuration (plain object or decorated model instance). */
  readonly config = model<ChartConfigInput>(undefined);
  /** Dataset binding: a query source to sub-query or an already narrowed view. */
  readonly dataset = input<ChartDatasetBinding>();
  /** Sub-query applied when `dataset` is a query source. */
  readonly datasetQuery = input<VirtualDatasetQuery>({});
  /** Direct rows; when supplied they take precedence over `dataset`. */
  readonly data = input<readonly unknown[]>();
  /** Canvas height; numbers are treated as pixels. */
  readonly height = input<number | string>(320);
  /** Emits the effective configuration after a create/update submission. */
  readonly configChangedEvent = output<ChartConfig>();
  /** Emits dataset loading or chart rendering failures. */
  readonly chartErrorEvent = output<unknown>();

  /** Chart family implemented by this component or its concrete wrapper. */
  protected get chartType(): ChartType {
    return CHART_DEFAULT_TYPE;
  }

  /** Theme slots shared by the base and family wrappers. */
  override get theme(): IChartTheme {
    return chartTheme;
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
  private readonly chart = signal<ECharts | undefined>(undefined);
  /** The `echarts` module, once {@link loadEcharts} has resolved it. */
  private echarts?: typeof import('echarts');
  /** Whether an `echarts` load is in flight; renders requested meanwhile are covered by it. */
  private echartsLoading = false;
  /** Whether the last `echarts` load failed. */
  private readonly engineFailed = signal(false);
  private readonly pendingTasks = inject(PendingTasks);
  private readonly chartDestroyed = signal(false);
  private readonly lastDataInputs = signal<
    | { data: readonly unknown[] | undefined; dataset: ChartDatasetBinding | undefined; query: VirtualDatasetQuery }
    | undefined
  >(undefined);
  private readonly lastConfig = signal<ChartConfigInput>(undefined);
  private readonly lastOperation = signal<string | undefined>(undefined);
  private resizeObserver?: ResizeObserver;
  private motionQuery?: MediaQueryList;
  private forcedColorsQuery?: MediaQueryList;
  private loadToken = 0;

  /** Root theme classes joined with caller classes. */
  override get elementClass(): string {
    return `${chartTheme.root} ${this.className()}`.trim();
  }

  /** Whether the current operation includes the configuration form. */
  readonly isEditing = computed(
    () => this.operation() === OperationKeys.CREATE || this.operation() === OperationKeys.UPDATE
  );
  /** Normalised configuration with the chart family's defaults. */
  readonly resolvedConfig = computed(() => normalizeChartConfig(this.chartType, this.config()));
  /** Decorated configuration model rendered by the nested renderer. */
  protected readonly configModel = computed<Model>(() => buildChartConfigModel(this.chartType, this.config()));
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
    const config = this.resolvedConfig();
    const fields =
      this.chartType === 'pie'
        ? [
            (config as { nameField?: string }).nameField || 'name',
            (config as { valueField?: string }).valueField || 'value',
          ]
        : [
            (config as { xField?: string }).xField || 'x',
            (config as { yField?: string }).yField || 'y',
            (config as { seriesField?: string }).seriesField,
          ].filter((field): field is string => !!field);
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
    () =>
      !this.refreshing() &&
      (this.loadFailed() || this.engineFailed() || (this.loaded() && this.chartRows().length === 0))
  );
  /** Empty-state title for a completed empty result or a failed load. */
  readonly emptyStateTitle = computed(() =>
    this.loadFailed() || this.engineFailed() ? 'component.chart.load_error' : 'component.chart.empty'
  );
  /** Live-region key for loading, completed empty results and failed loads. */
  readonly statusKey = computed(() =>
    this.refreshing()
      ? 'component.chart.loading'
      : this.loadFailed() || this.engineFailed()
        ? 'component.chart.load_error'
        : this.showEmptyState()
          ? 'component.chart.empty'
          : ''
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
        if (this.started()) this.renderChart();
      });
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
        untracked(() => this.renderChart());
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

  /** Starts resize observation and renders the chart after the view exists. */
  override async ngAfterViewInit(): Promise<void> {
    const canvas = this.canvas()?.nativeElement;
    if (typeof window !== 'undefined' && window.matchMedia) {
      this.motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.forcedColorsQuery = window.matchMedia('(forced-colors: active)');
      this.motionQuery.addEventListener('change', this.handleMediaPreferenceChange);
      this.forcedColorsQuery.addEventListener('change', this.handleMediaPreferenceChange);
    }
    if (canvas && typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.chart()?.resize());
      this.resizeObserver.observe(canvas);
    }
    this.renderChart();
    await super.ngAfterViewInit();
  }

  /** Disposes chart resources before inherited form cleanup. */
  override async ngOnDestroy(): Promise<void> {
    this.chartDestroyed.set(true);
    this.loadToken += 1;
    this.motionQuery?.removeEventListener('change', this.handleMediaPreferenceChange);
    this.forcedColorsQuery?.removeEventListener('change', this.handleMediaPreferenceChange);
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    this.chart()?.dispose();
    this.chart.set(undefined);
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

  /** Re-renders when motion or forced-colors preferences change. */
  private readonly handleMediaPreferenceChange = (): void => this.renderChart();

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
      this.renderChart();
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
    this.renderChart();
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
   * @description Loads `echarts` and renders with whatever inputs are current once it arrives.
   * @summary A single load runs at a time and Angular stability waits for it. A component destroyed
   * meanwhile creates nothing. A failure sets the load-error state and emits `chartErrorEvent`.
   * @return {Promise<void>} Resolves after the first render, or after the failure is reported.
   */
  private async loadEcharts(): Promise<void> {
    if (this.echartsLoading) return;
    this.echartsLoading = true;
    const done = this.pendingTasks.add();
    try {
      this.echarts = await this.importEcharts();
      this.engineFailed.set(false);
      this.renderChart();
    } catch (error: unknown) {
      if (this.chartDestroyed()) return;
      this.engineFailed.set(true);
      this.chartErrorEvent.emit(error);
    } finally {
      this.echartsLoading = false;
      done();
    }
  }

  /** Renders the current rows and configuration into ECharts, loading the library first. */
  private renderChart(): void {
    const canvas = this.canvas()?.nativeElement;
    if (!canvas || this.chartDestroyed()) return;
    const echarts = this.echarts;
    if (!echarts) {
      void this.loadEcharts();
      return;
    }
    this.zone.runOutsideAngular(() => {
      try {
        const instance = this.chart() ?? echarts.init(canvas);
        this.chart.set(instance);
        instance.setOption(this.paletteOption(buildChartOption(this.chartType, this.config(), this.chartRows())), true);
        instance.resize();
      } catch (error: unknown) {
        this.chartErrorEvent.emit(error);
      }
    });
  }

  /**
   * Adds palette tokens and reduced-motion behavior to the pure chart option.
   * @summary Every colour channel walks its `--dcf-color-*` token chain through the entry's
   * shared `resolveEChartColorToken`: the first token of the chain that resolves in the computed
   * style wins, and a chain that resolves nothing renders its terminal palette token as a
   * `var(--dcf-color-…)` expression - never a literal hex. The dark palette class and the dark
   * series table follow `enableDarkMode`; colour resolution itself always walks the chains.
   * Forced-colors keeps the system colour keywords.
   * @param option The pure option built from the configuration and rows.
   * @return {EChartsOption} The option with the palette channels applied.
   */
  private paletteOption(option: EChartsOption): EChartsOption {
    const style = getComputedStyle(this.host.nativeElement);
    const enabled = this.enableDarkMode();
    const dark = enabled && this.mediaService.isDarkModeSignal();
    const token = (chain: readonly string[]): string => resolveEChartColorToken(style, chain);
    const forcedColors = typeof window !== 'undefined' && window.matchMedia?.('(forced-colors: active)').matches;
    const text = forcedColors ? 'CanvasText' : token(CHART_TEXT_TOKEN_CHAIN);
    const background = forcedColors ? 'Canvas' : token(CHART_BACKGROUND_TOKEN_CHAIN);
    const grid = forcedColors ? 'GrayText' : token(CHART_GRID_TOKEN_CHAIN);
    const axis = {
      axisLabel: { color: text },
      axisLine: { lineStyle: { color: text } },
      splitLine: { lineStyle: { color: grid } },
    };
    const base = option as Record<string, unknown>;
    for (const axisName of ['xAxis', 'yAxis']) {
      const current = base[axisName];
      if (current && !Array.isArray(current)) base[axisName] = { ...(current as object), ...axis };
    }
    const colors = forcedColors
      ? Array.from({ length: 5 }, () => 'CanvasText')
      : (dark ? CHART_DARK_SERIES_TOKENS : CHART_LIGHT_SERIES_TOKENS).map((chain) => {
          const color = token(chain);
          return dark ? this.ensureContrast(color, background, 3) : color;
        });
    const motionReduced =
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const series = Array.isArray(base['series']) ? (base['series'] as Record<string, unknown>[]) : [];
    const patternedSeries = series.map((item, index) => {
      if (!dark && !forcedColors) return item;
      const symbol = CHART_SERIES_SYMBOLS[index % CHART_SERIES_SYMBOLS.length];
      const dash = [8, 2, index + 1, 2];
      return {
        ...item,
        lineStyle: { ...((item['lineStyle'] as object | undefined) ?? {}), type: dash },
        symbol,
        showSymbol: true,
        itemStyle: {
          ...((item['itemStyle'] as object | undefined) ?? {}),
          decal: {
            color: forcedColors ? 'Canvas' : background,
            symbol,
            dashArrayX: [8, index + 1],
            dashArrayY: [index + 1, 2],
            rotation: Math.PI / 4,
          },
        },
        ...(item['type'] === 'pie' && Array.isArray(item['data'])
          ? {
              data: (item['data'] as Record<string, unknown>[]).map((point, pointIndex) => {
                const sliceSymbol = CHART_SERIES_SYMBOLS[pointIndex % CHART_SERIES_SYMBOLS.length];
                return {
                  ...point,
                  itemStyle: {
                    ...((point['itemStyle'] as object | undefined) ?? {}),
                    color: colors[pointIndex % colors.length],
                    decal: {
                      color: forcedColors ? 'Canvas' : background,
                      symbol: sliceSymbol,
                      dashArrayX: [8, pointIndex + 1],
                      dashArrayY: [pointIndex + 1, 2],
                      rotation: Math.PI / 4,
                    },
                  },
                };
              }),
            }
          : {}),
      };
    });
    return {
      ...base,
      animation: !motionReduced,
      backgroundColor: background,
      color: colors,
      series: patternedSeries,
      aria: forcedColors ? { ...((base['aria'] as object | undefined) ?? {}), decal: { show: true } } : base['aria'],
      legend: base['legend'] ? { ...(base['legend'] as object), textStyle: { color: text } } : undefined,
      textStyle: { ...((base['textStyle'] as object | undefined) ?? {}), color: text },
      title: base['title'] ? { ...(base['title'] as object), textStyle: { color: text } } : undefined,
    } as EChartsOption;
  }

  /** Lightens a palette color only as much as needed to meet the chart contrast target. */
  private ensureContrast(color: string, background: string, minimum: number): string {
    const parse = (value: string): number[] | undefined => {
      const match = /^#([\da-f]{6})$/i.exec(value);
      return match ? [0, 2, 4].map((index) => Number.parseInt(match[1].slice(index, index + 2), 16)) : undefined;
    };
    const foreground = parse(color);
    const backdrop = parse(background);
    if (!foreground || !backdrop) return color;
    const luminance = (rgb: number[]): number => {
      const [red, green, blue] = rgb.map((value) => {
        const channel = value / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    };
    const contrast = (rgb: number[]): number => {
      const values = [luminance(rgb), luminance(backdrop)].sort((left, right) => right - left);
      return ((values[0] ?? 0) + 0.05) / ((values[1] ?? 0) + 0.05);
    };
    if (contrast(foreground) >= minimum) return color;
    let low = 0;
    let high = 1;
    for (let attempt = 0; attempt < 12; attempt += 1) {
      const amount = (low + high) / 2;
      const candidate = foreground.map((channel) => Math.round(channel + (255 - channel) * amount));
      if (contrast(candidate) >= minimum) high = amount;
      else low = amount;
    }
    return `#${foreground
      .map((channel) =>
        Math.round(channel + (255 - channel) * high)
          .toString(16)
          .padStart(2, '0')
      )
      .join('')}`;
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
