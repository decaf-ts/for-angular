/**
 * @module harness-ui/recovery/harness-recoverable-group/theme
 * @description Tailwind class slots of the sidebar Recoverable group.
 * @summary Holds the class strings rendered by
 * {@link HarnessRecoverableGroupComponent}. Every slot is a plain Tailwind class
 * string; a class that changes between palettes carries its `dark:` counterpart
 * in the same string, and every color comes from the library palette.
 */

/**
 * @description Tailwind class slots rendered by the recoverable group.
 * @summary Colors come from the palette (`gray-*`, `white`, `warning-*`,
 * `primary-*`); there is no off-palette hex. The item keeps the native button
 * focus ring, and the badge paints the interrupted state in the warning scale.
 * @property {string} root - Group column flow.
 * @property {string} label - Uppercase group label.
 * @property {string} list - Item list reset.
 * @property {string} item - One native item button surface and focus ring.
 * @property {string} itemTitle - Ellipsized item title.
 * @property {string} badge - Interrupted state badge.
 * @interface IHarnessRecoverableGroupTheme
 * @memberOf module:harness-ui/recovery/harness-recoverable-group/theme
 */
export interface IHarnessRecoverableGroupTheme {
  readonly root: string;
  readonly label: string;
  readonly list: string;
  readonly item: string;
  readonly itemTitle: string;
  readonly badge: string;
}

/**
 * @description Theme of the recoverable group.
 * @summary `as const satisfies` keeps the class strings literal while the
 * compiler enforces that every slot of {@link IHarnessRecoverableGroupTheme} is
 * covered. The `rcg-*` hook classes ride along with the slots as stable
 * selectors for consumers and existing specs.
 * @const harnessRecoverableGroupTheme
 * @type {IHarnessRecoverableGroupTheme}
 * @memberOf module:harness-ui/recovery/harness-recoverable-group/theme
 */
export const harnessRecoverableGroupTheme = {
  root: 'rcg flex flex-col gap-1',
  label: 'rcg-label m-0 mb-0.5 text-[10px] font-semibold tracking-[0.06em] text-gray-500 uppercase dark:text-gray-400',
  list: 'rcg-list m-0 flex list-none flex-col gap-0.5 p-0',
  item:
    'rcg-item flex w-full cursor-pointer items-center gap-1.5 rounded-md border-0 bg-transparent px-2.5 py-[7px] text-left text-[13px] leading-[19px] text-gray-900 transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-primary-500 dark:text-white dark:hover:bg-white/[0.06] dark:focus-visible:outline-primary-400',
  itemTitle: 'rcg-item__title flex-1 overflow-hidden text-ellipsis whitespace-nowrap',
  badge:
    'rcg-badge flex-none rounded-full border border-warning-300 bg-warning-50 px-1.5 text-[10px] leading-4 font-semibold text-warning-700 dark:border-warning-500/40 dark:bg-warning-500/10 dark:text-warning-400',
} as const satisfies IHarnessRecoverableGroupTheme;
