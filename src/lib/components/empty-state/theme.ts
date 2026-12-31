/**
 * @module lib/components/empty-state/theme
 * @description Theme of the empty state component.
 * @summary Holds the template class slots consumed by {@link DcfEmptyStateComponent}: the
 * loading placeholder container shown while the underlying data refreshes and the action button that must
 * grow with its label.
 */
import type { ButtonSize } from '../button/theme';

/**
 * @description Class map describing the visual contract of the empty state component.
 * @summary The remaining visuals of the component come from the card primitives it projects
 * into and from the button size preset the caller selects.
 * @property {string} spinnerContainer - Wrapper of the loading placeholder (`ngx-decaf-skeleton`) rendered above the card.
 * @property {Readonly<Record<ButtonSize, string>>} actionButton - Applied to the action button
 * after the size preset, one entry per preset. A narrow container (agent history rail, kanban
 * column) wraps the label, and the size presets pin a height from `--dcf-control-height`:
 * without `h-auto` the wrapped lines paint outside the pill (BUG-10-12-2026-01).
 * The `min-h-*` token formula keeps each preset's height for a single-line label
 * (`--dcf-control-height` for default, 0.5rem less for small, 0.75rem more for large), so only
 * a wrapping label makes the pill grow.
 * @interface IEmptyStateTheme
 * @memberOf module:lib/components/empty-state/theme
 */
export interface IEmptyStateTheme {
  readonly spinnerContainer: string;
  readonly actionButton: Readonly<Record<ButtonSize, string>>;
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
  actionButton: {
    small: 'h-auto min-h-[calc(var(--dcf-control-height)-0.5rem)]',
    default: 'h-auto min-h-(--dcf-control-height)',
    large: 'h-auto min-h-[calc(var(--dcf-control-height)+0.75rem)]',
  },
} as const satisfies IEmptyStateTheme;
