/**
 * @module lib/components/form-elements/text-area/theme
 * @description Theme of the text area component.
 * @summary Holds the template class slots consumed by {@link DcfTextAreaComponent}: the
 * read-only branch, the field group wrappers of each editable branch, the clear button with
 * its glyph and the hint text with its error/neutral palettes.
 */

/**
 * @description Class map describing the visual contract of the text area component.
 * @summary Every slot is a plain Tailwind class string or a state record; a class that changes
 * between palettes carries its `dark:` counterpart in the same string.
 * @property {string} readonlyGroup - Wrapper of the read-only rendering branch.
 * @property {string} readonlyText - Wrapper of the read-only value text (keeps line breaks).
 * @property {Readonly<Record<'form' | 'standalone', string>>} group - Positioning wrapper of
 * the editable field; `form` is the flex variant used by the FormGroup branch, `standalone`
 * the plain variant of the branch without a form group.
 * @property {string} clearButton - Inline clear button overlaid on the textarea.
 * @property {string} clearIcon - Close glyph inside the clear button.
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
  readonly clearButton: string;
  readonly clearIcon: string;
  readonly hint: string;
  readonly hintState: Readonly<Record<'error' | 'neutral', string>>;
}

/**
 * @description Theme of the text area component.
 * @summary Written with `as const satisfies`: the `group` and `hintState` maps key on closed
 * unions, so the compiler forces every member to be covered while the literal class strings
 * survive.
 * @const textAreaTheme
 * @type {ITextAreaTheme}
 * @memberOf module:lib/components/form-elements/text-area/theme
 */
export const textAreaTheme = {
  readonlyGroup: 'space-y-1',
  readonlyText: 'text-sm text-gray-900 dark:text-gray-100 font-medium whitespace-pre-wrap',
  group: {
    form: 'relative flex',
    standalone: 'relative',
  },
  clearButton:
    'absolute right-3 top-3 text-primary-shade hover:text-primary dark:text-primary-tint dark:hover:text-primary-tint cursor-pointer p-1 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-shade dark:focus-visible:outline-primary-tint',
  clearIcon: 'ti ti-x text-sm leading-none',
  hint: 'mt-1 text-xs',
  hintState: {
    error: 'text-error-500',
    neutral: 'text-gray-500 dark:text-gray-400',
  },
} as const satisfies ITextAreaTheme;
