/**
 * @module charts/components/echarts/echarts-theme
 * @description Theme resolution for ECharts options built from the app palette.
 * @summary Resolves the chart text and border colors through computed-style
 * token chains that end in the `--dcf-color-*` vocabulary, and merges those
 * colors into an option as defaults that never override authored values.
 */

/**
 * @description Token chains used to resolve the chart channels
 * @summary Each chain is read from the host computed style in order; the first
 * non-empty member wins. Host design-system tokens come first so a consumer's
 * `--dsl-g-*` / `--dsw-alias-*` overrides still apply, and every chain ends in
 * the palette `--dcf-color-*` token that is returned as a `var(...)`
 * expression when nothing resolves.
 * @const ECHART_COLOR_CHAINS
 * @type {Readonly<Record<keyof EChartThemeColors, readonly string[]>>}
 * @memberOf module:charts/components/echarts/echarts-theme
 */
export const ECHART_COLOR_CHAINS = {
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

/**
 * @description Resolved chart colors
 * @property {string} primary Text color.
 * @property {string} secondary Muted text color.
 * @property {string} border Axis and split-line color.
 * @interface EChartThemeColors
 * @memberOf module:charts/components/echarts/echarts-theme
 */
export interface EChartThemeColors {
  primary: string;
  secondary: string;
  border: string;
}

/**
 * @description Minimal computed-style reader accepted by the resolver
 * @summary Narrowing to `getComputedStyle` keeps the resolver usable from
 * Angular's `DOCUMENT.defaultView` and from plain test stubs.
 * @interface EChartStyleReader
 * @memberOf module:charts/components/echarts/echarts-theme
 */
export interface EChartStyleReader {
  getComputedStyle(element: Element): { getPropertyValue(name: string): string };
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

/**
 * @description Read the chart colors from the host theme tokens
 * @summary Resolves each channel through its computed-style token chain
 * (`--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*`), ignoring
 * empty or oversized values, and returns the palette token expression when no
 * chain member resolves (or when there is no view, as in SSR).
 * @param {Element|null} element Host element used for computed styles.
 * @param {EChartStyleReader|null} [view] Computed-style reader; pass
 * `document.defaultView`, omitted or `null` in server rendering.
 * @returns {EChartThemeColors} Theme colors.
 * @function
 * @memberOf module:charts/components/echarts/echarts-theme
 */
export function resolveEChartThemeColors(
  element: Element | null,
  view: EChartStyleReader | null = null
): EChartThemeColors {
  const style = view === null || element === null ? null : view.getComputedStyle(element);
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
    primary: token(ECHART_COLOR_CHAINS.primary),
    secondary: token(ECHART_COLOR_CHAINS.secondary),
    border: token(ECHART_COLOR_CHAINS.border),
  };
}

/**
 * @description Build theme defaults, but only for keys the option already has
 * @summary Theme defaults fill what the preset or the author left unset, so
 * authored styles always win and a theme switch never replays data or
 * interaction state. The text color always applies; axis and legend defaults
 * only apply when the option carries those keys.
 * @param {Record<string, unknown>} option The resolved ECharts option.
 * @param {EChartThemeColors} colors Resolved chart colors.
 * @returns {Record<string, unknown>} The applicable theme defaults.
 * @function
 * @memberOf module:charts/components/echarts/echarts-theme
 */
export function buildEChartThemeDefaults(
  option: Record<string, unknown>,
  colors: EChartThemeColors
): Record<string, unknown> {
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
 * @function
 * @memberOf module:charts/components/echarts/echarts-theme
 */
export function withEChartThemeDefaults(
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
      result[key] = withEChartThemeDefaults(record, nested, patchOnly);
    } else if (Array.isArray(current)) {
      result[key] = current.map((item) => {
        const entry = asRecord(item);
        return entry === null ? item : withEChartThemeDefaults(entry, nested, patchOnly);
      });
    }
  }
  return result;
}
