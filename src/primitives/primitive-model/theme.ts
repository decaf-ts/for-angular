/**
 * @module primitives/primitive-model/theme
 * @description Theme of the decorated-model primitive renderer.
 * @summary Holds the class map consumed by {@link PrimitiveModelComponent}. Both slots are
 * palette-only Tailwind utility strings; the `dcf-primitive-divider` hook stays inside the
 * `divider` slot for the shipped selector. The surface, text and badge appearance belongs to
 * their sibling primitives' themes, never to this file.
 */

/**
 * @description Class map describing the visual contract of the model renderer.
 * @summary Every slot is a plain Tailwind class string. A class that changes between palettes
 * carries its `dark:` counterpart in the same string, so light and dark never drift apart.
 * @property {string} root - Host classes applied to the surface element, joined with the caller
 * `className` through `elementClass`.
 * @property {string} divider - Rule rendered for a `divider`-kind field, with the
 * `dcf-primitive-divider` hook kept for existing selectors.
 * @interface IPrimitiveModelTheme
 * @memberOf module:primitives/primitive-model/theme
 */
export interface IPrimitiveModelTheme {
  readonly root: string;
  readonly divider: string;
}

/**
 * @description Theme of the model renderer.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces the
 * {@link IPrimitiveModelTheme} slots.
 * @const primitiveModelTheme
 * @type {IPrimitiveModelTheme}
 * @memberOf module:primitives/primitive-model/theme
 */
export const primitiveModelTheme = {
  root: 'block',
  divider: 'dcf-primitive-divider my-1 h-0 w-full border-0 border-t border-gray-200 dark:border-gray-700',
} as const satisfies IPrimitiveModelTheme;
