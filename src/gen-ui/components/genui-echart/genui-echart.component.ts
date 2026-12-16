import { DOCUMENT } from '@angular/common';
import {
  Component,
  ElementRef,
  type OnDestroy,
  type OnInit,
  computed,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { GenuiAssetLoaderService } from '../../genui-asset-loader.service';
import { GenuiI18nService } from '../../i18n/genui-i18n';
import type { GenuiBlockState } from '../../render-context';
import { sanitizeEChartOption } from '../../sanitize';
import type { GenuiChartDatum, GenuiNode } from '../../types';
import type { IGenuiEchartTheme } from './theme';
import { genuiEchartTheme } from './theme';

interface EChartsInstance {
  setOption(option: Record<string, unknown>, notMerge?: boolean): void;
  resize(): void;
  dispose(): void;
}

interface EChartsApi {
  init(element: HTMLElement): EChartsInstance;
}

/**
 * Computed-style token chains the chart colors resolve through, ending in the
 * palette `--dcf-color-*` vocabulary. Host tokens come first, so a consumer's
 * `--dsl-g-*` / `--dsw-alias-*` overrides still win.
 */
const COLOR_CHAINS = {
  primary: ['--dsl-g-font', '--dsw-alias-label-primary', '--decaf-text-color', '--dcf-color-gray-9'],
  secondary: [
    '--dsl-g-font-meta',
    '--dsl-g-font-data',
    '--dsw-alias-label-secondary',
    '--decaf-muted-color',
    '--dcf-color-gray-6',
  ],
  border: ['--dsl-g-border-strong', '--dsl-g-border', '--decaf-border-color', '--dcf-color-gray-3'],
} as const;

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

/**
 * @description Renders charts through the lazily loaded ECharts engine
 * @summary Expands a named preset (or accepts a raw `option`) into an ECharts
 * option, sanitizes it with {@link sanitizeEChartOption}, and re-renders when
 * the node changes. Theme-aware defaults only fill the tokens a preset or the
 * author left unset, so authored styles always win. On a theme change the
 * component replays an appearance-only patch (never the data or interaction
 * state), keeping the live instance's zoom and legend selection. The instance
 * and theme observer are disposed on destroy. Failures render a localized
 * message.
 *
 * The component renders through an external template and stylesheet, takes its
 * class hooks from {@link genuiEchartTheme}, implements {@link IDecafComponent},
 * carries `@Dynamic()` so the engine registry can render it by tag, and follows
 * the media service's dark palette through
 * {@link AngularEngineKeys.DARK_PALETTE_CLASS}. The stylesheet compiles the
 * `_genui-palette.scss` dark mixin, so the published package carries the dark
 * `--decaf-*` vocabulary with no extra consumer `styles` entry.
 * @class GenuiEchartComponent
 * @example
 * ```html
 * <ngx-decaf-genui-echart [node]="node" [state]="state" />
 * ```
 * @mermaid
 * sequenceDiagram
 *   autonumber
 *   participant C as GenuiEchartComponent
 *   participant I as ECharts instance
 *   participant D as document root
 *   activate C
 *   C->>I: render / setOption(option, true)
 *   I-->>C: chart mounted
 *   C->>D: observe class/style/theme attributes
 *   D-->>C: theme mutation
 *   C->>C: buildOption + themeDefaults (authored styles win)
 *   C->>I: setOption(appearance patch, false)
 *   I-->>C: styles updated, data/interaction preserved
 *   deactivate C
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-genui-echart',
  templateUrl: './genui-echart.component.html',
  styleUrl: './genui-echart.component.scss',
  standalone: true,
})
export class GenuiEchartComponent implements IDecafComponent, OnInit, OnDestroy {
  /** Theme slots (published class hooks) of the chart renderer. */
  protected readonly theme: IGenuiEchartTheme = genuiEchartTheme;
  private readonly doc = inject(DOCUMENT);
  private readonly assets = inject(GenuiAssetLoaderService);
  private readonly i18n = inject(GenuiI18nService);
  private readonly mediaService = inject(NgxMediaService);
  private readonly hostRef = inject<ElementRef<HTMLElement>>(ElementRef);

  /** @description Chart node with a preset or raw option. */
  readonly node = input.required<GenuiNode>();
  /** @description Block state used to resolve computed data values. */
  readonly state = input<GenuiBlockState | null>(null);
  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-genui-echart-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** @description Host element that receives the chart canvas. */
  readonly host = viewChild<ElementRef<HTMLDivElement>>('host');
  /** @description Whether the last render attempt failed. */
  readonly failed = signal(false);
  /** @description Localized failure message. */
  readonly failureText = this.i18n.t('chart.failed');

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  /** @description Optional chart title from the node, rendered above the chart. */
  readonly title = computed(() => (this.node() as unknown as { title?: string }).title);
  /** @description Optional chart height in pixels from the node. */
  readonly height = computed(() => (this.node() as unknown as { height?: number }).height);

  private instance: EChartsInstance | null = null;
  private lastNode: GenuiNode | null = null;
  private observer: MutationObserver | null = null;

  constructor() {
    effect(() => {
      const element = this.host()?.nativeElement;
      const node = this.node();
      this.state();
      if (element === undefined) return;
      void this.render(element, node);
    });

    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.hostRef, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /**
   * @description Watch document theme attributes to replay appearance defaults
   * @summary Observes the body and root `class`/`style`/`data-theme`/dark-theme
   * attributes and patches the live instance when they change.
   * @returns {void}
   */
  ngOnInit(): void {
    const view = this.doc.defaultView;
    const body = this.doc.body;
    const root = this.doc.documentElement;
    if (view === null || body === null || root === null) return;
    const options: MutationObserverInit = {
      attributes: true,
      attributeFilter: ['class', 'style', 'data-theme', 'data-ds-dark-theme'],
    };
    this.observer = new view.MutationObserver(() => this.applyTheme());
    this.observer.observe(body, options);
    this.observer.observe(root, options);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.observer = null;
    this.instance?.dispose();
    this.instance = null;
  }

  private data(node: GenuiNode): GenuiChartDatum[] {
    return ((node as unknown as { data?: GenuiChartDatum[] }).data ?? []).filter(
      (datum) => datum !== null && typeof datum === 'object'
    );
  }

  private buildOption(node: GenuiNode): Record<string, unknown> {
    const raw = node as unknown as {
      option?: Record<string, unknown>;
      preset?: string;
      series?: { label: string; data: GenuiChartDatum[] }[];
      links?: { from: string; to: string; value?: number }[];
    };
    if (raw.option !== undefined) return sanitizeEChartOption(raw.option);
    const preset = raw.preset ?? 'bar';
    const data = this.data(node);
    const labels = data.map((datum) => datum.label);
    const values = data.map((datum) => (typeof datum.value === 'number' ? datum.value : 0));
    const tooltip = { renderMode: 'richText' };
    switch (preset) {
      case 'pie':
        return {
          tooltip,
          series: [
            { type: 'pie', radius: '62%', data: data.map((datum) => ({ name: datum.label, value: datum.value })) },
          ],
        };
      case 'funnel':
        return {
          tooltip,
          series: [{ type: 'funnel', data: data.map((datum) => ({ name: datum.label, value: datum.value })) }],
        };
      case 'gauge':
        return {
          tooltip,
          series: [
            { type: 'gauge', max: Math.max(100, ...values), data: [{ value: values[0] ?? 0, name: labels[0] ?? '' }] },
          ],
        };
      case 'radar': {
        const series = raw.series ?? [];
        return {
          tooltip,
          radar: { indicator: labels.map((name) => ({ name, max: Math.max(1, ...values) })) },
          series: [
            {
              type: 'radar',
              data: (series.length > 0 ? series : [{ label: 'Series', data }]).map((entry) => ({
                name: entry.label,
                value: entry.data.map((datum) => datum.value),
              })),
            },
          ],
        };
      }
      case 'scatter':
        return {
          tooltip,
          xAxis: { type: 'category', data: labels },
          yAxis: { type: 'value' },
          series: [{ type: 'scatter', data: values }],
        };
      case 'sankey':
        return {
          tooltip,
          series: [{ type: 'sankey', data: labels.map((name) => ({ name })), links: raw.links ?? [] }],
        };
      case 'graph':
        return {
          tooltip,
          series: [{ type: 'graph', layout: 'force', data: labels.map((name) => ({ name })), links: raw.links ?? [] }],
        };
      case 'heatmap':
      case 'treemap':
      case 'wordCloud':
        return {
          tooltip,
          series: [
            {
              type: preset === 'treemap' ? 'treemap' : 'bar',
              data: data.map((datum) => ({ name: datum.label, value: datum.value })),
            },
          ],
        };
      case 'bigline':
      case 'area':
      case 'line':
        return {
          tooltip,
          xAxis: { type: 'category', data: labels },
          yAxis: { type: 'value' },
          series: [{ type: 'line', smooth: true, ...(preset === 'area' ? { areaStyle: {} } : {}), data: values }],
        };
      case 'bar':
      default:
        return {
          tooltip,
          xAxis: { type: 'category', data: labels },
          yAxis: { type: 'value' },
          series: [{ type: 'bar', data: values }],
        };
    }
  }

  /**
   * @description Read the chart text/border colors from the host theme tokens
   * @summary Resolves each channel through its computed-style token chain
   * (`--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*`), ignoring
   * empty or oversized values, and returns the palette token expression when no
   * chain member resolves (or when there is no view, as in SSR).
   * @param {HTMLElement} element Host element used for computed styles.
   * @returns {{primary: string, secondary: string, border: string}} Theme colors.
   */
  private themeColors(element: HTMLElement): { primary: string; secondary: string; border: string } {
    const view = this.doc.defaultView;
    const style = view === null ? null : view.getComputedStyle(element);
    const token = (chain: readonly string[]): string => {
      if (style !== null) {
        for (const name of chain) {
          const value = style.getPropertyValue(name).trim();
          if (value.length > 0 && value.length <= 256) return value;
        }
      }
      return `var(${chain[chain.length - 1]})`;
    };
    return {
      primary: token(COLOR_CHAINS.primary),
      secondary: token(COLOR_CHAINS.secondary),
      border: token(COLOR_CHAINS.border),
    };
  }

  /**
   * @description Build theme defaults, but only for keys the option already has
   * @summary Theme defaults fill what the preset/author left unset, so authored
   * styles always win and a theme switch never replays data or interaction
   * state.
   * @param {Record<string, unknown>} option The resolved ECharts option.
   * @param {HTMLElement} element Host element used for computed styles.
   * @returns {Record<string, unknown>} The applicable theme defaults.
   */
  private themeDefaults(option: Record<string, unknown>, element: HTMLElement): Record<string, unknown> {
    const colors = this.themeColors(element);
    const axis = {
      axisLabel: { color: colors.secondary },
      axisLine: { lineStyle: { color: colors.border } },
      splitLine: { lineStyle: { color: colors.border } },
    };
    const defaults: Record<string, unknown> = { textStyle: { color: colors.primary } };
    if ('xAxis' in option) defaults['xAxis'] = axis;
    if ('yAxis' in option) defaults['yAxis'] = axis;
    if ('legend' in option) defaults['legend'] = { textStyle: { color: colors.secondary } };
    return defaults;
  }

  /**
   * @description Merge theme defaults under authored values, recursively
   * @summary In patch mode only the missing theme keys are returned, so the
   * caller can apply an appearance-only update that preserves current data and
   * interaction state.
   * @param {Record<string, unknown>} option The resolved ECharts option.
   * @param {Record<string, unknown>} defaults Theme defaults to fill in.
   * @param {boolean} patchOnly When `true`, return only the missing keys.
   * @returns {Record<string, unknown>} The merged option, or the patch.
   */
  private withThemeDefaults(
    option: Record<string, unknown>,
    defaults: Record<string, unknown>,
    patchOnly: boolean
  ): Record<string, unknown> {
    const result: Record<string, unknown> = patchOnly ? {} : { ...option };
    for (const [key, fallback] of Object.entries(defaults)) {
      const current = option[key];
      if (current === undefined) {
        result[key] = fallback;
        continue;
      }
      const nested = asRecord(fallback);
      if (nested === null) continue;
      const record = asRecord(current);
      if (record !== null) {
        result[key] = this.withThemeDefaults(record, nested, patchOnly);
      } else if (Array.isArray(current)) {
        result[key] = current.map((item) => {
          const entry = asRecord(item);
          return entry === null ? item : this.withThemeDefaults(entry, nested, patchOnly);
        });
      }
    }
    return result;
  }

  /**
   * @description Replay an appearance-only theme patch on the live instance
   * @summary Rebuilds the option, keeps only the missing theme keys, and applies
   * them without merging data (`notMerge: false`), so zoom, legend selection,
   * and authored styles survive a theme change.
   * @returns {void}
   */
  private applyTheme(): void {
    const element = this.host()?.nativeElement;
    const node = this.lastNode;
    if (element === undefined || this.instance === null || node === null) return;
    const option = this.buildOption(node);
    const patch = this.withThemeDefaults(option, this.themeDefaults(option, element), true);
    if (Object.keys(patch).length === 0) return;
    try {
      this.instance.setOption(patch, false);
    } catch {
      this.failed.set(true);
    }
  }

  /**
   * @description Build the option, apply theme defaults, and render the chart
   * @param {HTMLElement} element Host element that receives the canvas.
   * @param {GenuiNode} node Chart node with a preset or raw option.
   * @returns {Promise<void>} Resolves after the instance is updated.
   */
  private async render(element: HTMLElement, node: GenuiNode): Promise<void> {
    this.lastNode = node;
    try {
      const echarts = (await this.assets.load('echarts')) as EChartsApi;
      if (this.instance === null) this.instance = echarts.init(element);
      const option = this.buildOption(node);
      this.instance.setOption(this.withThemeDefaults(option, this.themeDefaults(option, element), false), true);
      this.instance.resize();
      this.failed.set(false);
    } catch {
      this.failed.set(true);
    }
  }
}
