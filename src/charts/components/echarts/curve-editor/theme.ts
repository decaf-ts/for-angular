/**
 * @module charts/components/echarts/curve-editor/theme
 * @description Theme and component constants of the curve editor.
 * @summary Holds the class strings, the ECharts palette token chains per color
 * scheme and the sampling/plot constants that belong only to the curve editor. Pure-math types
 * (`CurvePoint`, `CurveInterpolation`, `CurvePlotRect`, …) live in
 * `curve-interpolation.ts` beside this file because they are part of the public
 * data contract, not the visual one.
 */
import type { CurvePlotRect } from './curve-interpolation';

/**
 * @description Color schemes the ECharts palette is keyed on.
 * @summary Mirrors the class-based dark palette (`dcf-palette-dark`) toggled by
 * `NgxMediaService`; the component reads `isDarkModeSignal()` to pick the entry.
 * @typedef {'light' | 'dark'} CurveEditorPalette
 * @memberOf module:charts/components/echarts/curve-editor/theme
 */
export type CurveEditorPalette = 'light' | 'dark';

/**
 * @description Ordered `--dcf-*` token chain painted by one ECharts colour channel.
 * @summary The component walks the chain over the host computed style through
 * `resolveEChartColorToken`; the first member that resolves wins and the last member is the
 * terminal `var(...)` fallback. Light and dark chains reorder the same palette tokens.
 * @typedef {readonly string[]} CurveEditorColorChain
 * @memberOf module:charts/components/echarts/curve-editor/theme
 */
export type CurveEditorColorChain = readonly string[];

/**
 * @description Theme contract of the curve editor.
 * @summary Every slot is either a Tailwind class string or the ECharts color chains
 * for one palette. Class strings carry their `dark:` counterparts inline so light
 * and dark never drift apart; the ECharts colors cannot use `dark:` utilities
 * (canvas rendering) and are therefore keyed by {@link CurveEditorPalette}. Colour
 * values are palette token chains, never hex literals: treating them as values
 * would let an unapproved colour reach the canvas.
 * @property {string} root - Classes always applied to the component host wrapper.
 * @property {string} chart - Classes applied to the canvas host element inside the wrapper.
 * @property {Readonly<Record<CurveEditorPalette, CurveEditorColorChain>>} curveColor - Line/series
 * colour chain for each color scheme.
 * @property {Readonly<Record<CurveEditorPalette, CurveEditorColorChain>>} handleFill - Draggable
 * handle circle fill chain for each color scheme.
 * @property {Readonly<Record<CurveEditorPalette, CurveEditorColorChain>>} handleStroke - Draggable
 * handle circle stroke chain for each color scheme.
 * @interface ICurveEditorTheme
 * @memberOf module:charts/components/echarts/curve-editor/theme
 */
export interface ICurveEditorTheme {
  readonly root: string;
  readonly chart: string;
  readonly curveColor: Readonly<Record<CurveEditorPalette, CurveEditorColorChain>>;
  readonly handleFill: Readonly<Record<CurveEditorPalette, CurveEditorColorChain>>;
  readonly handleStroke: Readonly<Record<CurveEditorPalette, CurveEditorColorChain>>;
}

/**
 * @description Theme of the curve editor component.
 * @summary `as const` keeps every value literal; `satisfies` forces the palette
 * records to cover both members of {@link CurveEditorPalette}.
 * @const curveEditorTheme
 * @type {ICurveEditorTheme}
 * @memberOf module:charts/components/echarts/curve-editor/theme
 */
export const curveEditorTheme = {
  root: 'dcf-curve-editor block relative w-full min-h-[200px]',
  chart: 'dcf-curve-editor__chart h-full w-full',
  curveColor: {
    light: ['--dcf-color-primary-shade', '--dcf-color-primary'],
    dark: ['--dcf-color-primary', '--dcf-color-primary-shade'],
  },
  handleFill: {
    light: ['--dcf-background-color', '--dcf-color-gray-1'],
    dark: ['--dcf-background-color', '--dcf-color-gray-9'],
  },
  handleStroke: {
    light: ['--dcf-color-primary-shade', '--dcf-color-primary'],
    dark: ['--dcf-color-primary', '--dcf-color-primary-shade'],
  },
} as const satisfies ICurveEditorTheme;

/**
 * @description Number of samples taken across the x range when a formula drives the points.
 * @const CURVE_EDITOR_FORMULA_SAMPLE_COUNT
 * @type {number}
 * @memberOf module:charts/components/echarts/curve-editor/theme
 */
export const CURVE_EDITOR_FORMULA_SAMPLE_COUNT = 21;

/**
 * @description Number of samples rendered for the curve series.
 * @const CURVE_EDITOR_CURVE_SAMPLE_COUNT
 * @type {number}
 * @memberOf module:charts/components/echarts/curve-editor/theme
 */
export const CURVE_EDITOR_CURVE_SAMPLE_COUNT = 121;

/**
 * @description Fallback plot rectangle used when the chart cannot convert pixel/data coordinates.
 * @const CURVE_EDITOR_DEFAULT_PLOT_RECT
 * @type {CurvePlotRect}
 * @memberOf module:charts/components/echarts/curve-editor/theme
 */
export const CURVE_EDITOR_DEFAULT_PLOT_RECT: CurvePlotRect = {
  x: 44,
  y: 20,
  width: 420,
  height: 260,
};
