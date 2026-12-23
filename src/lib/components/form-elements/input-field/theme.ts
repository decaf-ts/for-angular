/**
 * @module lib/components/form-elements/input-field/theme
 * @description Theme of the input field component.
 * @summary Holds the template class slots consumed by {@link DcfInputFieldComponent}: the
 * read-only branch, the field group wrappers of each editable branch, the clear button of
 * the browser date and time picker types with its glyph and the hint text.
 */

import { InputFieldSize } from '../../../shared/types';

/**
 * @description Class map describing the visual contract of the input field component.
 * @summary Every slot is a plain Tailwind class string; a class that changes between palettes
 * carries its `dark:` counterpart in the same string.
 * @property {string} readonlyGroup - Wrapper of the read-only rendering branch.
 * @property {string} readonlyText - Wrapper of the read-only value text (masks password types).
 * @property {Readonly<Record<'form' | 'standalone', string>>} group - Positioning wrapper of
 * the editable field; both variants are block containers that stack the error/hint lines
 * BELOW the control: `form` wraps the FormGroup branch, `standalone` the branch without a
 * form group. Never a row flex — a flex container placed the error beside the input and
 * the squeezed side column read as an unstyled message.
 * @property {string} inputWrap - Wrapper of the control and its overlaid affordances: the
 * overlay anchors to the control box only, so an error/hint line below never shifts the icon.
 * @property {Readonly<Record<InputFieldSize, string>>} size - Height, font size and line-height classes per field size.
 * @property {string} clearButton - Inline clear button: a full-height strip at the START of the control, separated from the value by a 1px divider (field border color, light and dark); its width is a fraction of `--dcf-control-height` with a 2rem floor.
 * @property {string} controlClearable - Start padding appended to the control while the clear button shows: the strip width plus 0.75rem, so the value never overlaps the button.
 * @property {string} clearIcon - Class string of the clear icon (`className` input).
 * @property {string} hint - Helper/hint text classes below the field.
 * @interface IInputFieldTheme
 * @memberOf module:lib/components/form-elements/input-field/theme
 */
export interface IInputFieldTheme {
  readonly readonlyGroup: string;
  readonly readonlyText: string;
  readonly group: Readonly<Record<'form' | 'standalone', string>>;
  readonly inputWrap: string;
  readonly size: Readonly<Record<InputFieldSize, string>>;
  readonly clearButton: string;
  readonly controlClearable: string;
  readonly clearIcon: string;
  readonly hint: string;
}

/**
 * @description Input types that keep the inline clear button.
 * @summary Browser date and time pickers are unreliable to clear by hand, so `input-field`
 * keeps the clear button for these five types only; every other type never renders it. The
 * component compares the configured type in lower case against this list.
 * @const INPUT_FIELD_CLEAR_BUTTON_TYPES
 * @type {readonly string[]}
 * @memberOf module:lib/components/form-elements/input-field/theme
 */
export const INPUT_FIELD_CLEAR_BUTTON_TYPES = ['date', 'time', 'datetime-local', 'month', 'week'] as const;

/**
 * @description Theme of the input field component.
 * @summary Written with `as const satisfies`: the `group` map keys on a closed union, so the
 * compiler forces every member to be covered while the literal class strings survive.
 * @const inputFieldTheme
 * @type {IInputFieldTheme}
 * @memberOf module:lib/components/form-elements/input-field/theme
 */
export const inputFieldTheme = {
  readonlyGroup: 'space-y-1',
  readonlyText: 'text-sm text-gray-900 dark:text-gray-100 font-medium',
  group: {
    form: 'relative',
    standalone: 'relative',
  },
  inputWrap: 'relative flex w-full',
  size: {
    small: 'h-[calc(var(--dcf-control-height)-0.5rem)] text-sm leading-5',
    default: 'h-(--dcf-control-height) text-sm leading-5',
    large: 'h-[calc(var(--dcf-control-height)+0.75rem)] text-base leading-6',
  },
  clearButton:
    'absolute inset-y-px left-px z-10 inline-flex w-[max(2rem,calc(var(--dcf-control-height)*8/9))] cursor-pointer items-center justify-center rounded-l-[calc(0.5rem-1px)] border-r border-gray-300 p-0 text-primary-shade hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-shade dark:border-gray-700 dark:text-primary-tint dark:hover:text-primary-tint dark:focus-visible:outline-primary-tint',
  controlClearable: 'pl-[calc(max(2rem,calc(var(--dcf-control-height)*8/9))+0.75rem)]',
  clearIcon: 'leading-none',
  hint: 'mt-1 text-xs text-gray-500 dark:text-gray-400',
} as const satisfies IInputFieldTheme;
