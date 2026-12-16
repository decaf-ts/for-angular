import { Component, ElementRef, computed, effect, inject, input, model, untracked } from '@angular/core';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { GenuiI18nService } from '../../i18n/genui-i18n';
import { sampleExpr } from '../../safe-math';
import type { GenuiNode } from '../../types';
import type { IGenuiPlotTheme } from './theme';
import { genuiPlotTheme } from './theme';

interface PlotSeries {
  expr: string;
  label?: string;
  color?: string;
  kind?: 'line' | 'area' | 'scatter';
  params?: { name: string; value: number }[];
}

interface RenderedSeries {
  label: string;
  color: string;
  kind: string;
  path: string;
  points: [number, number][];
}

/**
 * Default series colours: surface-aware entry token chains
 * (`--dsl-g-*` → `--dsw-alias-*` → `--dcf-color-*`), so a host theme override
 * still wins and the palette stays literal-free. Each fallback ink clears the
 * WCAG 2.2 SC 1.4.11 3:1 non-text floor on the light `#fff` surface; the
 * stylesheet's `.dcf-palette-dark` override lifts index 3 for the dark
 * gray-8/gray-9 surfaces. An explicit `entry.color` always takes precedence
 * over this cycle.
 */
const PALETTE = [
  'var(--dsl-g-chart-1, var(--dsw-alias-chart-1, var(--decaf-accent-color, var(--dcf-color-secondary))))',
  'var(--dsl-g-chart-2, var(--dsw-alias-chart-2, var(--dcf-color-success-shade)))',
  'var(--dsl-g-chart-3, var(--dsw-alias-chart-3, color-mix(in srgb, var(--dcf-color-warning-shade) 85%, var(--dcf-color-contrast-black))))',
  'var(--dsl-g-chart-4, var(--dsw-alias-chart-4, var(--genui-plot-chart-4, var(--dcf-color-primary))))',
  'var(--dsl-g-chart-5, var(--dsw-alias-chart-5, var(--dcf-color-tertiary)))',
  'var(--dsl-g-chart-6, var(--dsw-alias-chart-6, var(--dcf-color-danger)))',
];

/**
 * @description Renders sampled function plots with {@link sampleExpr}
 * @summary Computes each series' points in normalized SVG space, supports line,
 * area, and scatter kinds, and falls back to a localized message when no series
 * can be sampled. No external engine is required.
 *
 * The component renders through an external template and stylesheet, takes its
 * class hooks from {@link genuiPlotTheme}, implements {@link IDecafComponent},
 * carries `@Dynamic()` so the engine registry can render it by tag, and follows
 * the media service's dark palette through
 * {@link AngularEngineKeys.DARK_PALETTE_CLASS}. The stylesheet compiles the
 * `_genui-palette.scss` dark mixin, so the published package carries the dark
 * `--decaf-*` vocabulary with no extra consumer `styles` entry.
 * @class GenuiPlotComponent
 * @example
 * ```html
 * <ngx-decaf-genui-plot [node]="node" />
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-genui-plot',
  templateUrl: './genui-plot.component.html',
  styleUrl: './genui-plot.component.scss',
  standalone: true,
})
export class GenuiPlotComponent implements IDecafComponent {
  /** Theme slots (published class hooks) of the plot renderer. */
  protected readonly theme: IGenuiPlotTheme = genuiPlotTheme;
  private readonly i18n = inject(GenuiI18nService);
  private readonly mediaService = inject(NgxMediaService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** @description Plot node with expressions and bounds. */
  readonly node = input.required<GenuiNode>();
  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-genui-plot-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** @description Localized fallback when no series can be sampled. */
  readonly fallback = this.i18n.t('plot.failed');

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  /** @description Plot title, if declared. */
  readonly title = computed(() => (this.node() as unknown as { title?: string }).title);

  /** @description Sampled series projected into SVG space. */
  readonly series = computed<RenderedSeries[]>(() => {
    const node = this.node() as unknown as {
      series?: PlotSeries[];
      xMin?: number;
      xMax?: number;
      yMin?: number;
      yMax?: number;
    };
    const rawSeries = node.series ?? [];
    const xMin = node.xMin ?? -2 * Math.PI;
    const xMax = node.xMax ?? 2 * Math.PI;
    const samples = rawSeries.map((entry) => {
      const params = Object.fromEntries((entry.params ?? []).map((param) => [param.name, param.value]));
      return sampleExpr(entry.expr, xMin, xMax, 160, params);
    });
    const all = samples.flat();
    if (all.length === 0) return [];
    const ys = all.map(([, y]) => y);
    const yMin = node.yMin ?? Math.min(...ys);
    const yMax = node.yMax ?? Math.max(...ys);
    const span = yMax - yMin || 1;
    return rawSeries.map((entry, index) => {
      const points: [number, number][] = samples[index]!.map(([x, y]) => [
        ((x - xMin) / (xMax - xMin || 1)) * 100,
        58 - ((y - yMin) / span) * 56,
      ]);
      const path = points
        .map(([x, y], pointIndex) => `${pointIndex === 0 ? 'M' : 'L'} ${x.toFixed(2)},${y.toFixed(2)}`)
        .join(' ');
      return {
        label: entry.label ?? entry.expr,
        color: entry.color ?? PALETTE[index % PALETTE.length]!,
        kind: entry.kind ?? 'line',
        path,
        points,
      };
    });
  });

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }
}
