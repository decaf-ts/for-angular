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
 * @property {string} clearButton - Inline clear button overlaid on the input.
 * @property {string} controlClearable - Right padding appended to the input while the clear button shows: 1rem at the base control height, growing only with the button's growth beyond its 28px base.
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
    'absolute right-3 top-1/2 inline-flex size-[max(1.5rem,calc(var(--dcf-control-height)*7/9))] -translate-y-1/2 items-center justify-center p-0 text-primary-shade hover:text-primary dark:text-primary-tint dark:hover:text-primary-tint cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-shade dark:focus-visible:outline-primary-tint',
  controlClearable: 'pr-[calc(1rem+max(0px,calc(var(--dcf-control-height)*7/9)-1.75rem))]',
  clearIcon: 'leading-none',
  hint: 'mt-1 text-xs text-gray-500 dark:text-gray-400',
} as const satisfies IInputFieldTheme;
