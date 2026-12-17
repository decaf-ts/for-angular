/**
 * @module primitives/primitive-text/theme
 * @description Theme of the decorated-model text primitive.
 * @summary Holds the class map consumed by {@link PrimitiveTextComponent}. Every slot is a
 * palette-only Tailwind utility string; the `dcf-primitive-text`, `dcf-primitive-text__label`,
 * `dcf-primitive-text__value` and `dcf-primitive-text__value--strong` hook classes are kept
 * inside the slot strings for the shipped selectors. Shared shapes such as
 * {@link PrimitiveTone} are imported from the entry's `types.ts`, never redeclared here.
 */
import type { PrimitiveTone } from '../types';

/**
 * @description Rendering style of the text value.
 * @typedef {('text'|'code'|'strong')} PrimitiveTextVariant
 * @memberOf module:primitives/primitive-text/theme
 */
export type PrimitiveTextVariant = 'text' | 'code' | 'strong';

/**
 * @description Class map describing the visual contract of the text primitive.
 * @summary Every slot is a plain Tailwind class string. A class that changes between palettes
 * carries its `dark:` counterpart in the same string, so light and dark never drift apart.
 * @property {string} root - Column layout always applied to the text root, with the
 * `dcf-primitive-text` hook kept for existing selectors.
 * @property {string} label - Uppercase muted label rendered before the value, with the
 * `dcf-primitive-text__label` hook kept.
 * @property {string} value - Value line; long words wrap, with the `dcf-primitive-text__value`
 * hook kept for existing selectors.
 * @property {string} strong - Emphasis added to the value line by the `strong` variant, with the
 * `dcf-primitive-text__value--strong` hook kept.
 * @property {Readonly<Record<PrimitiveTone, string>>} tone - Ink colour for each primitive tone;
 * `neutral` is the base look (an empty string). A new member of {@link PrimitiveTone} must be
 * added here.
 * @interface IPrimitiveTextTheme
 * @memberOf module:primitives/primitive-text/theme
 */
export interface IPrimitiveTextTheme {
  readonly root: string;
  readonly label: string;
  readonly value: string;
  readonly strong: string;
  readonly tone: Readonly<Record<PrimitiveTone, string>>;
}

/**
 * @description Theme of the text primitive.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every {@link PrimitiveTone} is covered by `tone`.
 * @const primitiveTextTheme
 * @type {IPrimitiveTextTheme}
 * @memberOf module:primitives/primitive-text/theme
 */
export const primitiveTextTheme = {
  root: 'dcf-primitive-text flex flex-col gap-0.5 text-sm',
  label: 'dcf-primitive-text__label text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400',
  value: 'dcf-primitive-text__value wrap-anywhere',
  strong: 'dcf-primitive-text__value--strong font-semibold',
  tone: {
    neutral: '',
    accent: 'text-primary-500 dark:text-primary-400',
    success: 'text-success-600 dark:text-success-400',
    warning: 'text-warning-600 dark:text-warning-400',
    danger: 'text-error-600 dark:text-error-400',
    muted: 'text-gray-500 dark:text-gray-400',
  },
} as const satisfies IPrimitiveTextTheme;
