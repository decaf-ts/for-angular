/**
 * @module lib/components/form-elements/password-field/theme
 * @description Theme of the password field component.
 * @summary Holds the template class slots consumed by {@link DcfPasswordFieldComponent}: the
 * read-only branch, the field group wrappers of each editable branch, the inline actions
 * wrapper, the clear and toggle icon palettes and the hint text.
 */

/**
 * @description Class map describing the visual contract of the password field component.
 * @summary Every slot is a plain Tailwind class string; a class that changes between palettes
 * carries its `dark:` counterpart in the same string.
 * @property {string} readonlyGroup - Wrapper of the read-only rendering branch.
 * @property {string} readonlyText - Wrapper of the read-only masked value text.
 * @property {Readonly<Record<'form' | 'standalone', string>>} group - Positioning wrapper of
 * the editable field; both variants are block containers that stack the error/helper lines
 * BELOW the control: `form` wraps the FormGroup branch, `standalone` the branch without a
 * form group. Never a row flex — a flex container placed the messages beside the input.
 * @property {string} inputWrap - Wrapper of the control and its overlaid affordances: the
 * overlay anchors to the control box only, so an error/hint line below never shifts the icon.
 * @property {string} actionsWrap - Overlay wrapper holding the clear and toggle icons.
 * @property {string} clearIcon - Class string forwarded to the clear icon (`className` input).
 * @property {string} toggleIcon - Class string forwarded to the show/hide toggle icon
 * (`className` input), including its disabled state.
 * @property {string} hint - Helper/hint text classes below the field.
 * @interface IPasswordFieldTheme
 * @memberOf module:lib/components/form-elements/password-field/theme
 */
export interface IPasswordFieldTheme {
  readonly readonlyGroup: string;
  readonly readonlyText: string;
  readonly group: Readonly<Record<'form' | 'standalone', string>>;
  readonly inputWrap: string;
  readonly actionsWrap: string;
  readonly clearIcon: string;
  readonly toggleIcon: string;
  readonly hint: string;
}

/**
 * @description Theme of the password field component.
 * @summary Written with `as const satisfies`: the `group` map keys on a closed union, so the
 * compiler forces every member to be covered while the literal class strings survive.
 * @const passwordFieldTheme
 * @type {IPasswordFieldTheme}
 * @memberOf module:lib/components/form-elements/password-field/theme
 */
export const passwordFieldTheme = {
  readonlyGroup: 'space-y-1',
  readonlyText: 'text-sm text-gray-900 dark:text-gray-100 font-medium tracking-wider',
  group: {
    form: 'relative',
    standalone: 'relative',
  },
  inputWrap: 'relative flex w-full',
  actionsWrap: 'absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1',
  clearIcon:
    'text-primary-shade hover:text-primary dark:text-primary-tint dark:hover:text-primary-tint cursor-pointer p-1 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-shade dark:focus-visible:outline-primary-tint',
  toggleIcon:
    'text-primary-shade hover:text-primary dark:text-primary-tint dark:hover:text-primary-tint cursor-pointer p-1 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-shade dark:focus-visible:outline-primary-tint disabled:opacity-40',
  hint: 'mt-1 text-xs text-gray-500 dark:text-gray-400',
} as const satisfies IPasswordFieldTheme;
