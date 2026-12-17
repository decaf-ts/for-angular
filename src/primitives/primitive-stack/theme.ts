/**
 * @module primitives/primitive-stack/theme
 * @description Theme of the decorated-model stack primitive.
 * @summary Holds the class map consumed by {@link PrimitiveStackComponent}. The single slot is a
 * palette-only Tailwind utility string; the `dcf-primitive-stack` hook class is kept inside it for
 * the shipped selectors. The layout values themselves (`direction`, `gap`, `align`, `justify`,
 * `wrap`) are free caller CSS values bound as inline styles, so they never live here.
 */

/**
 * @description Class map describing the visual contract of the stack primitive.
 * @summary Every slot is a plain Tailwind class string. The stack has no colour, so no slot
 * carries a `dark:` counterpart.
 * @property {string} root - Flex layout always applied to the stack root, with the
 * `dcf-primitive-stack` hook kept for existing selectors.
 * @interface IPrimitiveStackTheme
 * @memberOf module:primitives/primitive-stack/theme
 */
export interface IPrimitiveStackTheme {
  readonly root: string;
}

/**
 * @description Theme of the stack primitive.
 * @summary `as const satisfies` keeps the class string literal while the compiler enforces the
 * {@link IPrimitiveStackTheme} slot.
 * @const primitiveStackTheme
 * @type {IPrimitiveStackTheme}
 * @memberOf module:primitives/primitive-stack/theme
 */
export const primitiveStackTheme = {
  root: 'dcf-primitive-stack flex min-w-0',
} as const satisfies IPrimitiveStackTheme;
