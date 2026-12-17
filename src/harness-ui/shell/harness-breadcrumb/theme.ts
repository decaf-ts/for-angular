/**
 * @module harness-ui/shell/harness-breadcrumb/theme
 * @description Theme of the harness breadcrumb trail.
 * @summary Holds the Tailwind class slots rendered by
 * {@link HarnessBreadcrumbComponent}. Every slot is a plain class string with its `dark:`
 * counterpart in the same string; colors come from the library palette only. There is no
 * off-palette hex, no `color-mix` literal and no alias-variable fallback.
 */

/**
 * @description Tailwind class slots rendered by the harness breadcrumb.
 * @summary Colors come from the palette (`gray-*`, `white`, `primary-*`); muted text uses
 * `text-gray-500 dark:text-gray-400`, the hover pair uses `hover:bg-gray-100
 * hover:text-gray-900 dark:hover:bg-white/10 dark:hover:text-white`, the current item uses
 * `text-gray-900 dark:text-white` and the link carries the shared `focus-visible` outline.
 * The measured geometry stays exact: a 0.8125 rem trail, 18ch/32ch truncation widths, a
 * 0.375 rem radius, 0.25 rem gaps and 2px/4px link padding. The `link` slot serves both the
 * anchor and the button branch (borderless, transparent, inherited font).
 * @property {string} root - Navigation landmark root hook and minimum width.
 * @property {string} list - Ordered trail layout, reset margins and padding, and base size.
 * @property {string} item - Trail entry layout and gap.
 * @property {string} link - Link/button entry (truncation, radius, muted text, hover, focus ring).
 * @property {string} current - Current page entry (truncation, semibold primary text).
 * @property {string} separator - Decorative separator between entries.
 * @interface IHarnessBreadcrumbTheme
 * @memberOf module:harness-ui/shell/harness-breadcrumb/theme
 */
export interface IHarnessBreadcrumbTheme {
  readonly root: string;
  readonly list: string;
  readonly item: string;
  readonly link: string;
  readonly current: string;
  readonly separator: string;
}

/**
 * @description Theme of the harness breadcrumb trail.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces
 * that every slot of {@link IHarnessBreadcrumbTheme} is covered.
 * @const harnessBreadcrumbTheme
 * @type {IHarnessBreadcrumbTheme}
 * @memberOf module:harness-ui/shell/harness-breadcrumb/theme
 */
export const harnessBreadcrumbTheme = {
  root: 'dcf-harness-breadcrumb min-w-0',
  list: 'dcf-harness-breadcrumb__list m-0 flex list-none flex-wrap items-center gap-1 p-0 text-[0.8125rem]',
  item: 'dcf-harness-breadcrumb__item inline-flex min-w-0 items-center gap-1',
  link: 'dcf-harness-breadcrumb__link inline-flex max-w-[18ch] cursor-pointer items-center overflow-hidden text-ellipsis whitespace-nowrap rounded-[0.375rem] border-0 bg-transparent px-1 py-0.5 font-[inherit] text-gray-500 no-underline hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:text-gray-400 dark:hover:bg-white/10 dark:hover:text-white dark:focus-visible:outline-primary-400',
  current:
    'dcf-harness-breadcrumb__current max-w-[32ch] overflow-hidden text-ellipsis whitespace-nowrap font-semibold text-gray-900 dark:text-white',
  separator: 'dcf-harness-breadcrumb__separator text-gray-500 dark:text-gray-400',
} as const satisfies IHarnessBreadcrumbTheme;
