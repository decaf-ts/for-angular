/**
 * @module for-angular/feature-flags/components/feature-flag-loading/theme
 * @description Theme types and default Tailwind classes for the feature-flag loading component.
 * @summary Exposes {@link FeatureFlagLoadState}, {@link IFeatureFlagLoadingTheme} and
 * {@link featureFlagLoadingTheme} consumed by {@link FeatureFlagLoadingComponent} and gate loading
 * overrides.
 */

/**
 * @description Pending states represented by the loading component.
 * @summary `loading` while flags initialize, `unknown` when an evaluation cannot determine a
 * value, and `error` when evaluation or the adapter failed.
 */
export type FeatureFlagLoadState = 'loading' | 'unknown' | 'error';

/**
 * @description Tailwind class slots rendered by the feature-flag loading component.
 * @interface IFeatureFlagLoadingTheme
 * @memberOf module:for-angular/feature-flags/components/feature-flag-loading/theme
 */
export interface IFeatureFlagLoadingTheme {
  /** Host layout and alignment classes. */
  readonly host: string;
  /** Optional spinner sizing or color classes. */
  readonly spinner: string;
  /** Message typography and color classes. */
  readonly message: string;
}

/**
 * @description Default Tailwind classes for the feature-flag loading component.
 * @type {IFeatureFlagLoadingTheme}
 * @const featureFlagLoadingTheme
 * @memberOf module:for-angular/feature-flags/components/feature-flag-loading/theme
 */
export const featureFlagLoadingTheme = {
  host: 'inline-flex items-center gap-2',
  spinner: '',
  message: 'text-current',
} as const satisfies IFeatureFlagLoadingTheme;
