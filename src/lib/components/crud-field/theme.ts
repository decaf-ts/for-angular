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
 * @interface ICrudFieldTheme
 * @memberOf module:lib/components/crud-field/theme
 */
export interface ICrudFieldTheme {
  readonly field: string;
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
} as const satisfies ICrudFieldTheme;
