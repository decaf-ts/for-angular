/**
 * @module math/components/math-input/theme
 * @description Theme of the math input component.
 * @summary Holds the template class slots consumed by {@link DcfMathInputComponent}. The field
 * look (border, radius, padding, focus ring, error/success/disabled states) comes from the input
 * field's `elementClass`; this theme only adds what a MathLive `<math-field>` needs on top.
 */

import type { InputFieldSize } from '@decaf-ts/for-angular';

/**
 * @description Class map describing the visual contract of the math input component.
 * @summary Every slot is a plain Tailwind class string; a class that changes between palettes
 * carries its `dark:` counterpart in the same string.
 * @property {string} field - Extra utility classes for `<math-field>`; component SCSS supplies MathLive styling.
 * @property {Readonly<Record<InputFieldSize, string>>} [size] - Content-sized typography and token
 * min-height floor per field size. The field grows with MathLive's content instead of using the
 * input field's fixed `h-*` heights.
 * @interface IMathInputTheme
 * @memberOf module:math/components/math-input/theme
 */
export interface IMathInputTheme {
  readonly field: string;
  readonly size?: Readonly<Record<InputFieldSize, string>>;
}

/**
 * @description Structural subset of the MathLive `<math-field>` custom element.
 * @summary Keeps the component typed without importing MathLive types, so no
 * MathLive symbol leaks through the public component API.
 * @interface MathfieldElementLike
 * @memberOf module:math/components/math-input/math-input.component
 */
export interface IMathfieldElementLike {
  /** Current field content as a LaTeX string. */
  value: string;
  /** Placeholder shown when the field is empty. */
  placeholder: string;
  /** Whether the field rejects user edits. */
  readOnly: boolean;
  /** Keyboard policy; the component always pins it to `manual`. */
  mathVirtualKeyboardPolicy?: string;
}
/**
 * @description Theme of the math input component.
 * @summary Written with `as const satisfies`: literal class strings, checked against
 * {@link IMathInputTheme}.
 * @const mathInputTheme
 * @type {IMathInputTheme}
 * @memberOf module:math/components/math-input/theme
 */
export const mathInputTheme = {
  field: 'block',
  size: {
    small: 'min-h-[calc(var(--dcf-control-height)-0.5rem)] text-sm leading-5',
    default: 'min-h-(--dcf-control-height) text-sm leading-5',
    large: 'min-h-[calc(var(--dcf-control-height)+0.75rem)] text-base leading-6',
  },
} as const satisfies IMathInputTheme;
