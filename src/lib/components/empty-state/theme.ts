/**
 * @module lib/components/empty-state/theme
 * @description Theme of the empty state component.
 * @summary Holds the template class slots consumed by {@link DcfEmptyStateComponent}: the
 * spinner container shown while the underlying data refreshes.
 */

/**
 * @description Class map describing the visual contract of the empty state component.
 * @summary The remaining visuals of the component come from the card primitives it projects
 * into; only the spinner wrapper owns a class slot here.
 * @property {string} spinnerContainer - Wrapper of the refresh spinner rendered above the card.
 * @interface IEmptyStateTheme
 * @memberOf module:lib/components/empty-state/theme
 */
export interface IEmptyStateTheme {
  readonly spinnerContainer: string;
}

/**
 * @description Theme of the empty state component.
 * @summary Written with `as const satisfies IEmptyStateTheme` so the literal class strings
 * survive while the compiler checks the slot set against the interface.
 * @const emptyStateTheme
 * @type {IEmptyStateTheme}
 * @memberOf module:lib/components/empty-state/theme
 */
export const emptyStateTheme = {
  spinnerContainer: 'dcf-spinner-container',
} as const satisfies IEmptyStateTheme;
