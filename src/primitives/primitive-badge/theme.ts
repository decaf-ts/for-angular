/**
 * @module primitives/primitive-badge/theme
 * @description Theme of the decorated-model badge primitive.
 * @summary Holds the class map consumed by {@link PrimitiveBadgeComponent}. Every slot is a
 * palette-only Tailwind utility string; the `dcf-primitive-badge` and
 * `dcf-primitive-badge__label` hook classes are kept inside the slot strings for the shipped
 * selectors. Shared shapes such as {@link PrimitiveTone} are imported from the entry's
 * `types.ts`, never redeclared here.
 */
import type { PrimitiveTone } from '../types';

/**
 * @description Class map describing the visual contract of the badge primitive.
 * @summary Every slot is a plain Tailwind class string. A class that changes between palettes
 * carries its `dark:` counterpart in the same string, so light and dark never drift apart.
 * @property {string} root - Pill layout always applied to the badge root, with the
 * `dcf-primitive-badge` hook kept for existing selectors.
 * @property {string} label - Optional uppercase label rendered before the value, with the
 * `dcf-primitive-badge__label` hook kept.
 * @property {Readonly<Record<PrimitiveTone, string>>} tone - Fill and ink classes for each
 * primitive tone; a new member of {@link PrimitiveTone} must be added here.
 * @interface IPrimitiveBadgeTheme
 * @memberOf module:primitives/primitive-badge/theme
 */
export interface IPrimitiveBadgeTheme {
  readonly root: string;
  readonly label: string;
  readonly tone: Readonly<Record<PrimitiveTone, string>>;
}

/**
 * @description Theme of the badge primitive.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every {@link PrimitiveTone} is covered by `tone`.
 * @const primitiveBadgeTheme
 * @type {IPrimitiveBadgeTheme}
 * @memberOf module:primitives/primitive-badge/theme
 */
export const primitiveBadgeTheme = {
  root: 'dcf-primitive-badge inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold leading-snug whitespace-nowrap',
  label: 'dcf-primitive-badge__label font-medium uppercase tracking-wider opacity-75',
  tone: {
    neutral: 'bg-gray-100 text-gray-700 dark:bg-white/5 dark:text-gray-300',
    accent: 'bg-primary-50 text-primary-500 dark:bg-primary-500/15 dark:text-primary-300',
    success: 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500',
    warning: 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-400',
    danger: 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-400',
    muted: 'bg-gray-100 text-gray-500 dark:bg-white/5 dark:text-gray-400',
  },
} as const satisfies IPrimitiveBadgeTheme;
