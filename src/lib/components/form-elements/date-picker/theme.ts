/**
 * @module lib/components/form-elements/date-picker/theme
 * @description Theme of the date picker component.
 * @summary Holds the template class slots consumed by {@link DcfDatePickerComponent}: the
 * read-only branch, the field group wrappers of each editable branch, the clear button with
 * its glyph, the calendar icon and the hint text.
 */

/**
 * @description Class map describing the visual contract of the date picker component.
 * @summary Every slot is a plain Tailwind class string or a state record; a class that changes
 * between palettes carries its `dark:` counterpart in the same string.
 * @property {string} readonlyGroup - Wrapper of the read-only rendering branch.
 * @property {string} readonlyText - Wrapper of the read-only selected date text.
 * @property {Readonly<Record<'form' | 'standalone', string>>} group - Positioning wrapper of
 * the editable field; `form` is the flex variant used by the FormGroup branch, `standalone`
 * the plain variant of the branch without a form group.
 * @property {string} inputWrap - Wrapper of the control and its overlaid affordances: the
 * overlay anchors to the control box only, so an error/hint line below never shifts the icons.
 * @property {string} control - Height classes appended to the input on both editable branches,
 * following `--dcf-control-height` (the visible Flatpickr alt input inherits them).
 * @property {string} clearButton - Inline clear button: a full-height strip at the START of the control, separated from the value by a 1px divider (field border color, light and dark); its width is a fraction of `--dcf-control-height` with a 2rem floor.
 * @property {string} controlClearable - Start padding appended to the control while the clear button shows: the strip width plus 0.75rem, so the value never overlaps the button.
 * @property {string} clearIcon - Class string of the clear icon (`className` input).
 * @property {string} iconWrap - Absolutely positioned wrapper of the calendar icon.
 * @property {string} icon - Class string of the calendar icon (`className` input).
 * @property {string} hint - Helper/hint text below the field.
 * @interface IDatePickerTheme
 * @memberOf module:lib/components/form-elements/date-picker/theme
 */
export interface IDatePickerTheme {
  readonly readonlyGroup: string;
  readonly readonlyText: string;
  readonly group: Readonly<Record<'form' | 'standalone', string>>;
  readonly inputWrap: string;
  readonly control: string;
  readonly clearButton: string;
  readonly controlClearable: string;
  readonly clearIcon: string;
  readonly iconWrap: string;
  readonly icon: string;
  readonly hint: string;
}

/**
 * @description Theme of the date picker component.
 * @summary Written with `as const satisfies`: the `group` map keys on a closed union, so the
 * compiler forces every member to be covered while the literal class strings survive.
 * @const datePickerTheme
 * @type {IDatePickerTheme}
 * @memberOf module:lib/components/form-elements/date-picker/theme
 */
export const datePickerTheme = {
  readonlyGroup: 'space-y-1',
  readonlyText: 'text-sm text-gray-900 dark:text-gray-100 font-medium',
  group: {
    form: 'relative flex flex-col',
    standalone: 'relative',
  },
  inputWrap: 'relative flex w-full',
  control: 'h-(--dcf-control-height) py-0!',
  clearButton:
    'absolute inset-y-px left-px z-10 inline-flex w-[max(2rem,calc(var(--dcf-control-height)*8/9))] cursor-pointer items-center justify-center rounded-l-[calc(0.5rem-1px)] border-r border-gray-300 p-0 text-primary-shade hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-shade dark:border-gray-700 dark:text-primary-tint dark:hover:text-primary-tint dark:focus-visible:outline-primary-tint',
  controlClearable: 'pl-[calc(max(2rem,calc(var(--dcf-control-height)*8/9))+0.75rem)]',
  clearIcon: 'leading-none',
  iconWrap:
    'absolute inline-flex items-center text-gray-500 -translate-y-1/2 pointer-events-none right-3 top-1/2 dark:text-gray-400',
  icon: 'text-lg leading-none',
  hint: 'mt-1 text-xs text-gray-500 dark:text-gray-400',
} as const satisfies IDatePickerTheme;
