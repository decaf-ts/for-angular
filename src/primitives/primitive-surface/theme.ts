/**
 * @module primitives/primitive-surface/theme
 * @description Theme of the decorated-model surface primitive.
 * @summary Holds the class map consumed by {@link PrimitiveSurfaceComponent}. Every slot is a
 * palette-only Tailwind utility string carrying its `dark:` counterpart; the shipped
 * `dcf-primitive-surface`, `dcf-primitive-surface__header`, `dcf-primitive-surface__title` and
 * `dcf-primitive-surface__subtitle` hook classes are kept inside the slot strings for the existing
 * selectors. The `PrimitiveTone` shape is imported from the entry's `types.ts`, never redeclared.
 */
import type { PrimitiveTone } from '../types';

/**
 * @description Class map describing the visual contract of the surface primitive.
 * @summary Every slot is a plain Tailwind class string. A class that changes between palettes
 * carries its `dark:` counterpart in the same string, so light and dark never drift apart.
 * @property {string} root - Base surface look always applied to the surface element, with the
 * `dcf-primitive-surface` hook kept for existing selectors.
 * @property {Readonly<Record<PrimitiveTone, string>>} tone - Fill and border classes for each
 * primitive tone; a new member of {@link PrimitiveTone} must be added here. `neutral` is the base
 * look and adds nothing.
 * @property {string} header - Optional header wrapper rendered when a title or subtitle exists,
 * with the `dcf-primitive-surface__header` hook kept.
 * @property {string} title - Optional title text, with the `dcf-primitive-surface__title` hook
 * kept.
 * @property {string} subtitle - Optional subtitle text, with the `dcf-primitive-surface__subtitle`
 * hook kept.
 * @interface IPrimitiveSurfaceTheme
 * @memberOf module:primitives/primitive-surface/theme
 */
export interface IPrimitiveSurfaceTheme {
  readonly root: string;
  readonly tone: Readonly<Record<PrimitiveTone, string>>;
  readonly header: string;
  readonly title: string;
  readonly subtitle: string;
}

/**
 * @description Theme of the surface primitive.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every {@link PrimitiveTone} is covered by `tone`.
 * @const primitiveSurfaceTheme
 * @type {IPrimitiveSurfaceTheme}
 * @memberOf module:primitives/primitive-surface/theme
 */
export const primitiveSurfaceTheme = {
  root: 'dcf-primitive-surface block rounded-xl border border-gray-200 bg-white px-3.5 py-3 text-gray-900 dark:border-gray-700 dark:bg-white/[0.03] dark:text-white',
  tone: {
    neutral: '',
    accent: 'border-primary-200 bg-primary-50 dark:border-primary-500/30 dark:bg-primary-500/[0.08]',
    success: 'border-success-200 bg-success-50 dark:border-success-500/30 dark:bg-success-500/[0.08]',
    warning: 'border-warning-200 bg-warning-50 dark:border-warning-500/30 dark:bg-warning-500/[0.08]',
    danger: 'border-error-200 bg-error-50 dark:border-error-500/30 dark:bg-error-500/[0.08]',
    muted: 'border-gray-100 bg-gray-50 dark:border-gray-700 dark:bg-white/[0.05]',
  },
  header: 'dcf-primitive-surface__header mb-2 flex flex-col gap-0.5',
  title: 'dcf-primitive-surface__title m-0 text-sm font-semibold',
  subtitle: 'dcf-primitive-surface__subtitle m-0 text-xs text-gray-500 dark:text-gray-400',
} as const satisfies IPrimitiveSurfaceTheme;
