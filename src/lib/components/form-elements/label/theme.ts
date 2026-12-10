/**
 * @module lib/components/form-elements/label/theme
 * @description Theme of the label component.
 * @summary Holds the template class slots consumed by {@link DcfLabelComponent}: the required
 * field asterisk appended to the label text.
 */

/**
 * @description Class map describing the visual contract of the label component.
 * @summary The label element itself keeps its composite `elementClass` getter; only the
 * required marker owns a class slot here.
 * @property {string} requiredMark - Required asterisk appended to the label text.
 * @interface ILabelTheme
 * @memberOf module:lib/components/form-elements/label/theme
 */
export interface ILabelTheme {
  readonly requiredMark: string;
}

/**
 * @description Theme of the label component.
 * @summary Written with `as const satisfies ILabelTheme` so the literal class strings survive
 * while the compiler checks the slot set against the interface.
 * @const labelTheme
 * @type {ILabelTheme}
 * @memberOf module:lib/components/form-elements/label/theme
 */
export const labelTheme = {
  requiredMark: 'text-error-600 dark:text-error-400 ml-0.5',
} as const satisfies ILabelTheme;
