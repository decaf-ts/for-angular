/**
 * @module lib/components/crud-form/theme
 * @description Theme of the crud form component.
 * @summary Holds the template class slots consumed by {@link DcfCrudFormComponent}: the button
 * bar grid of each rendering branch, keyed by its horizontal alignment.
 */

/**
 * @description Class map describing the visual contract of the crud form component.
 * @summary The `buttonsGrid` string carries the shared grid classes of the button bar, always
 * right-aligned across every rendering branch (create, update, read and delete).
 * @property {string} buttonsGrid - Button bar of the form, right-aligned in every branch.
 * @property {string} helperText - Helper text rendered under the form content.
 * @interface ICrudFormTheme
 * @memberOf module:lib/components/crud-form/theme
 */
export interface ICrudFormTheme {
  /** @description Button bar classes, right-aligned in every form branch. */
  readonly buttonsGrid: string;
  /** @description Text classes used for the helper message beneath the form content. */
  readonly helperText: string;
}

/**
 * @description Theme of the crud form component.
 * @summary Written with `as const satisfies`: the literal class strings survive while the
 * compiler holds the object to the interface shape.
 * @const crudFormTheme
 * @type {ICrudFormTheme}
 * @memberOf module:lib/components/crud-form/theme
 */
export const crudFormTheme = {
  buttonsGrid: 'dcf-buttons-grid dcf-grid dcf-grid-small dcf-flex dcf-flex-right',
  helperText: 'text-xs text-gray-500 dark:text-gray-400',
} as const satisfies ICrudFormTheme;
