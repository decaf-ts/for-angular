/**
 * @module app/components/chart-curve-controls/theme
 * @description Class hooks and interpolation options for curve controls.
 */

/** @description Curve control theme classes. */
export const appChartCurveControlsTheme = {
  row: 'flex flex-wrap items-end gap-3 rounded-md border border-gray-200 p-3 dark:border-gray-700',
  interpolation: 'w-56',
  formula: 'block min-w-56 flex-1',
  pointsCount: 'pb-2.5',
} as const;

/** @description Supported interpolation choices rendered by the curve control. */
export const INTERPOLATION_OPTIONS = [
  { value: 'monotonic', text: 'chartsPage.interpolation_monotonic' },
  { value: 'linear', text: 'chartsPage.interpolation_linear' },
] as const;
