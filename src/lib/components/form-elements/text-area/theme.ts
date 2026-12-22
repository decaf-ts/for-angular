/**
 * @module lib/components/form-elements/text-area/theme
 * @description Theme of the text area component.
 * @summary Holds the template class slots consumed by {@link DcfTextAreaComponent}: the
 * read-only branch, the field group wrappers of each editable branch and the hint text with
 * its error/neutral palettes.
 */

/**
 * @description Class map describing the visual contract of the text area component.
 * @summary Every slot is a plain Tailwind class string or a state record; a class that changes
 * between palettes carries its `dark:` counterpart in the same string.
 * @property {string} readonlyGroup - Wrapper of the read-only rendering branch.
 * @property {string} readonlyText - Wrapper of the read-only value text (keeps line breaks).
 * @property {Readonly<Record<'form' | 'standalone', string>>} group - Positioning wrapper of
 * the editable field; both variants are block containers that stack the error/helper lines
 * BELOW the control: `form` wraps the FormGroup branch, `standalone` the branch without a
 * form group. Never a row flex — a flex container placed the messages beside the control.
 * @property {string} hint - Base helper/hint text classes; exactly one `hintState` entry is
 * appended by the template's error ternary.
 * @property {Readonly<Record<'error' | 'neutral', string>>} hintState - Hint text palette keyed
 * by the error state.
 * @interface ITextAreaTheme
 * @memberOf module:lib/components/form-elements/text-area/theme
 */
export interface ITextAreaTheme {
  readonly readonlyGroup: string;
  readonly readonlyText: string;
  readonly group: Readonly<Record<'form' | 'standalone', string>>;
  readonly hint: string;
}

/**
 * @description Theme of the text area component.
 * @summary Written with `as const satisfies`: the `group` map keys on a closed union, so the
 * compiler forces every member to be covered while the literal class strings survive.
 * @const textAreaTheme
 * @type {ITextAreaTheme}
 * @memberOf module:lib/components/form-elements/text-area/theme
 */
export const textAreaTheme = {
  readonlyGroup: 'space-y-1',
  readonlyText: 'text-sm text-gray-900 dark:text-gray-100 font-medium whitespace-pre-wrap',
  group: {
    form: 'relative',
    standalone: 'relative',
  },
  hint: 'mt-1 text-xs text-gray-500 dark:text-gray-400',
} as const satisfies ITextAreaTheme;
