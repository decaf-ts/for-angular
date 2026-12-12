/**
 * @module lib/components/crud-field/theme
 * @description Theme of the crud field component.
 * @summary Holds the template class slots consumed by {@link DcfCrudFieldComponent}: the field
 * wrapper consumed by the template.
 */

/**
 * @description Class map describing the visual contract of the crud field component.
 * @summary Every slot is a plain class string; the slot names mirror the element roles of the
 * template so a rendered field can be asserted token-complete through the DOM.
 * @property {string} field - Wrapper of the whole field, carrying the test hooks and the
 * delegated child field.
 * @property {string} [helper] - Helper text rendered below the field, styled like the
 * unwrapped form elements' hint (`dcf-input-helper` hook kept for the global
 * adjacent-sibling rules and the spec selectors). Optional: subclasses that override the
 * theme with their own interface and do not render a helper (the cron selector field)
 * omit the slot.
 * @interface ICrudFieldTheme
 * @memberOf module:lib/components/crud-field/theme
 */
export interface ICrudFieldTheme {
  readonly field: string;
  readonly helper?: string;
}

/**
 * @description Theme of the crud field component.
 * @summary Written with `as const satisfies`: the interface keys on closed slot names, so the
 * compiler forces every slot to be covered while the literal class strings survive.
 * @const crudFieldTheme
 * @type {ICrudFieldTheme}
 * @memberOf module:lib/components/crud-field/theme
 */
export const crudFieldTheme = {
  field: 'dcf-crud-field',
  // same classes as inputFieldTheme.hint; deliberately duplicated (no import of the
  // input theme) so the wrapped helper looks exactly like the unwrapped one.
  helper: 'dcf-input-helper mt-1 text-xs text-gray-500 dark:text-gray-400',
} as const satisfies ICrudFieldTheme;
