/**
 * @module charts/components/echarts/curve-editor/theme
 * @description Theme and component constants of the curve editor.
 * @summary Holds the class strings, the ECharts palette per color scheme and the
 * sampling/plot constants that belong only to the curve editor. Pure-math types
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
 * @description Theme contract of the curve editor.
 * @summary Every slot is either a Tailwind class string or the ECharts color set
 * for one palette. Class strings carry their `dark:` counterparts inline so light
 * and dark never drift apart; the ECharts colors cannot use `dark:` utilities
 * (canvas rendering) and are therefore keyed by {@link CurveEditorPalette}.
 * @property {string} root - Classes always applied to the component host wrapper.
 * @property {string} chart - Classes applied to the canvas host element inside the wrapper.
 * @property {Readonly<Record<CurveEditorPalette, string>>} curveColor - Line/series color passed
 * to the ECharts option for each color scheme.
 * @property {Readonly<Record<CurveEditorPalette, string>>} handleFill - Draggable handle circle
 * fill color for each color scheme.
 * @property {Readonly<Record<CurveEditorPalette, string>>} handleStroke - Draggable handle circle
 * stroke color for each color scheme.
 * @interface ICurveEditorTheme
 * @memberOf module:charts/components/echarts/curve-editor/theme
 */
export interface ICurveEditorTheme {
  readonly root: string;
  readonly chart: string;
  readonly curveColor: Readonly<Record<CurveEditorPalette, string>>;
  readonly handleFill: Readonly<Record<CurveEditorPalette, string>>;
  readonly handleStroke: Readonly<Record<CurveEditorPalette, string>>;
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
    light: '#3880ff',
    dark: '#5f9cff',
  },
  handleFill: {
    light: '#ffffff',
    dark: '#1f2937',
  },
  handleStroke: {
    light: '#3880ff',
    dark: '#5f9cff',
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
