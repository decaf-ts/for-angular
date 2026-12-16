/**
 * @module harness-ui/shell/harness-rail/theme
 * @description Theme of the harness primary navigation rail.
 * @summary Holds the Tailwind class slots rendered by {@link HarnessRailComponent}. Every slot
 * is a plain class string with its `dark:` counterpart in the same string; colors come from the
 * library palette only. There is no off-palette hex, no `color-mix` literal and no alias-variable
 * fallback. The narrow layout is expressed as `max-[769px]:` utilities.
 */

/**
 * @description Tailwind class slots rendered by the harness navigation rail.
 * @summary Colors come from the palette (`white`, `gray-*`, `primary-*`, `error-*`); the muted
 * text uses the AA-safe `text-gray-500 dark:text-gray-400` pairing, the surface is
 * `bg-white dark:bg-white/[0.03]`, the border `border-gray-200 dark:border-gray-700` and the
 * active item the brand pair `bg-primary-50 text-primary-500 dark:bg-primary-500/[0.12]
 * dark:text-primary-400`. The measured geometry stays exact: a 44px square hit area, a 0.625 rem
 * radius, a 1.125 rem uppercase glyph and the 0.625 rem/16px badge. `buttonActive` repeats every
 * base class it composes; a property it overrides (background, text colour and the hover pair) is
 * carried only by the modifier, never duplicated from its base, since same-variant utilities are
 * resolved by compiled CSS order (cascade rule: a variant slot never stacks a colour reset with a
 * colour state).
 * @property {string} root - Labelled navigation landmark: column layout, rail surface, right
 * border and the horizontal narrow layout.
 * @property {string} list - Vertical item list reset and layout; horizontal below 768px.
 * @property {string} item - One list entry block.
 * @property {string} button - Item button: 44px square, transparent reset, muted text, hover
 * surface, focus-visible ring and disabled mute.
 * @property {string} buttonActive - Active item variant of {@link IHarnessRailTheme.button} with
 * the brand pair and the active surface kept on hover.
 * @property {string} glyph - Icon or first-letter glyph, uppercase via CSS.
 * @property {string} badge - Count badge pinned to the button's top-end corner.
 * @interface IHarnessRailTheme
 * @memberOf module:harness-ui/shell/harness-rail/theme
 */
export interface IHarnessRailTheme {
  readonly root: string;
  readonly list: string;
  readonly item: string;
  readonly button: string;
  readonly buttonActive: string;
  readonly glyph: string;
  readonly badge: string;
}

/**
 * @description Theme of the harness navigation rail.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces
 * that every slot of {@link IHarnessRailTheme} is covered.
 * @const harnessRailTheme
 * @type {IHarnessRailTheme}
 * @memberOf module:harness-ui/shell/harness-rail/theme
 */
export const harnessRailTheme = {
  root: 'dcf-harness-rail flex h-full flex-col items-center gap-1 border-r border-gray-200 bg-white py-2 max-[769px]:flex-row max-[769px]:justify-around max-[769px]:border-r-0 max-[769px]:px-2 max-[769px]:py-0 dark:border-gray-700 dark:bg-white/[0.03]',
  list: 'dcf-harness-rail__list m-0 flex list-none flex-col items-center gap-1 p-0 max-[769px]:flex-row',
  item: 'dcf-harness-rail__item block',
  button:
    'dcf-harness-rail__button relative flex size-11 cursor-pointer items-center justify-center rounded-[0.625rem] border border-transparent bg-transparent p-0 font-[inherit] text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-45 dark:text-gray-400 dark:hover:bg-white/10 dark:hover:text-white dark:focus-visible:outline-primary-400',
  buttonActive:
    'dcf-harness-rail__button dcf-harness-rail__button--active relative flex size-11 cursor-pointer items-center justify-center rounded-[0.625rem] border border-transparent bg-primary-50 p-0 font-[inherit] text-primary-500 transition-colors hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-primary-500/[0.12] dark:text-primary-400 dark:hover:bg-primary-500/[0.12] dark:focus-visible:outline-primary-400',
  glyph: 'dcf-harness-rail__glyph text-[1.125rem] leading-none uppercase',
  badge:
    'dcf-harness-rail__badge absolute end-0.5 top-0.5 min-w-4 rounded-full bg-error-500 px-1 text-center text-[0.625rem] font-semibold leading-4 text-white',
} as const satisfies IHarnessRailTheme;
