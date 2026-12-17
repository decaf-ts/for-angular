/**
 * @module charts/components/echarts/echarts-theme
 * @description Theme resolution for ECharts options built from the app palette.
 * @summary Resolves the chart text and border colors through computed-style
 * token chains that end in the `--dcf-color-*` vocabulary, merges those
 * colors into an option as defaults that never override authored values, and
 * exports the entry's strict token-chain resolver (`resolveEChartColorToken`)
 * used by both ECharts canvas components.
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

/**
 * @description Converts stylesheet OKLCH values to hexadecimal colors ECharts accepts
 * @summary Values that are not a fully parsed `oklch(l c h[/ a])` expression are returned
 * unchanged, so plain hex and named colors pass through untouched.
 * @param {string} value Computed-style value.
 * @returns {string} A `#rrggbb` color, or the original value when it is not OKLCH.
 * @function
 * @memberOf module:charts/components/echarts/echarts-theme
 */
function toEChartsHex(value: string): string {
  const match = /^oklch\(\s*([\d.]+%?)\s+([\d.]+%?)\s+([\d.]+)(?:deg)?(?:\s*\/\s*[\d.]+%?)?\s*\)$/i.exec(value);
  if (!match) return value;
  const lightness = match[1].endsWith('%') ? Number.parseFloat(match[1]) / 100 : Number.parseFloat(match[1]);
  const chroma = match[2].endsWith('%') ? (Number.parseFloat(match[2]) / 100) * 0.4 : Number.parseFloat(match[2]);
  const hue = (Number.parseFloat(match[3]) * Math.PI) / 180;
  const a = chroma * Math.cos(hue);
  const b = chroma * Math.sin(hue);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const channels = linear.map((channel) => {
    const clamped = Math.min(1, Math.max(0, channel));
    const encoded = clamped <= 0.0031308 ? clamped * 12.92 : 1.055 * clamped ** (1 / 2.4) - 0.055;
    return Math.round(encoded * 255)
      .toString(16)
      .padStart(2, '0');
  });
  return `#${channels.join('')}`;
}

/**
 * @description Resolves one strict palette token chain to a colour ECharts can paint
 * @summary Walks the chain over the host computed style; the first non-empty member wins.
 * A member whose value is `var(--token)` is dereferenced (up to depth 8) against the same
 * style, and an `oklch(...)` result is converted to hex because ECharts canvases do not
 * evaluate CSS colour functions. When no member resolves, when a dereference comes back
 * empty, or when there is no style reader (SSR), the chain's terminal palette token is
 * returned as a `var(--dcf-color-…)` expression — never a literal. This is the single
 * strict colour policy of the charts entry: the chart base and the curve editor both
 * resolve their canvas colours through it.
 * @param {{ getPropertyValue(name: string): string } | null | undefined} style Host computed
 * style (a `CSSStyleDeclaration`); `null`/`undefined` in server rendering.
 * @param {readonly string[]} chain Ordered `--` token names; the last member is the terminal.
 * @returns {string} The resolved hex/colour, or `var(<terminal>)` when nothing resolves.
 * @function
 * @memberOf module:charts/components/echarts/echarts-theme
 */
export function resolveEChartColorToken(
  style: { getPropertyValue(name: string): string } | null | undefined,
  chain: readonly string[]
): string {
  const terminal = `var(${chain[chain.length - 1]})`;
  if (!style || chain.length === 0) return terminal;
  for (const name of chain) {
    let value = style.getPropertyValue(name).trim();
    if (!value) continue;
    for (let depth = 0; depth < 8; depth += 1) {
      const reference = /^var\(\s*(--[\w-]+)/.exec(value);
      if (!reference) break;
      value = style.getPropertyValue(reference[1]).trim();
      if (!value) return terminal;
    }
    return toEChartsHex(value);
  }
  return terminal;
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
