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
import {
  buildEChartPresetOption,
  buildEChartThemeDefaults,
  resolveEChartRuntime,
  resolveEChartThemeColors,
  withEChartThemeDefaults,
} from '@decaf-ts/for-angular/charts';
import type { EChartPresetInput, EChartsInstance } from '@decaf-ts/for-angular/charts';
import { GenuiAssetLoaderService } from '../../genui-asset-loader.service';
import { GenuiI18nService } from '../../i18n/genui-i18n';
import type { GenuiBlockState } from '../../render-context';
import type { GenuiNode } from '../../types';
import type { IGenuiEchartTheme } from './theme';
import { genuiEchartTheme } from './theme';

/**
 * @description Renders charts through the lazily loaded ECharts engine
 * @summary Expands a named preset (or accepts a raw `option`) into an ECharts
 * option through `buildEChartPresetOption` from `@decaf-ts/for-angular/charts`,
 * which also sanitizes raw options, and re-renders when the node changes.
 * Theme-aware defaults only fill the tokens a preset or the author left unset,
 * so authored styles always win. On a theme change the component replays an
 * appearance-only patch (never the data or interaction state), keeping the live
 * instance's zoom and legend selection. The instance and theme observer are
 * disposed on destroy. Failures render a localized message.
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
 *   C->>C: buildEChartPresetOption + buildEChartThemeDefaults (authored styles win)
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

  /** Stable loader source; the charts runtime resolves it once per instance. */
  private readonly runtimeSource = (): Promise<unknown> => this.assets.load('echarts');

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

  /**
   * @description Replay an appearance-only theme patch on the live instance
   * @summary Rebuilds the option through the charts preset builder, keeps only
   * the missing theme keys, and applies them without merging data
   * (`notMerge: false`), so zoom, legend selection, and authored styles survive
   * a theme change.
   * @returns {void}
   */
  private applyTheme(): void {
    const element = this.host()?.nativeElement;
    const node = this.lastNode;
    if (element === undefined || this.instance === null || node === null) return;
    const option = buildEChartPresetOption(node as unknown as EChartPresetInput);
    const colors = resolveEChartThemeColors(element, this.doc.defaultView);
    const patch = withEChartThemeDefaults(option, buildEChartThemeDefaults(option, colors), true);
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
      const echarts = await resolveEChartRuntime(this.runtimeSource);
      if (this.instance === null) this.instance = echarts.init(element);
      const option = buildEChartPresetOption(node as unknown as EChartPresetInput);
      const colors = resolveEChartThemeColors(element, this.doc.defaultView);
      this.instance.setOption(withEChartThemeDefaults(option, buildEChartThemeDefaults(option, colors), false), true);
      this.instance.resize();
      this.failed.set(false);
    } catch {
      this.failed.set(true);
    }
  }
}
