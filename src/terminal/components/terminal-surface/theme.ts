/**
 * @module terminal/components/terminal-surface/theme
 * @description Theme of the terminal interaction surface.
 * @summary Holds the class slots rendered by {@link TerminalSurfaceComponent}; every slot is a
 * plain Tailwind class string with its `dark:` counterparts in the same string, so light and dark
 * never drift apart. The legacy `terminal-surface*` hook classes ride along the slots as stable
 * selectors for existing consumers and specs.
 */

/**
 * @description Tailwind class slots rendered by the terminal interaction surface.
 * @summary Each slot keeps the hook class the surface rendered before the theme extraction and
 * adds only palette utilities, so the surface follows the dark palette through `dark:` variants.
 * The composite slots repeat the base classes they build on and replace only the members their
 * state overrides: `countValue` repeats the count row and replaces its muted colour with the
 * secondary one, `itemActive` repeats the rail item and replaces its transparent border and
 * surface with the selected primary pair, and `itemKind`/`itemLabel` repeat the item's text
 * baseline (inherited font and palette) with their own typography.
 * @property {string} root - Surface root: hook class, column layout, gap and the base text palette.
 * @property {string} header - Header row holding the heading block, space-between aligned.
 * @property {string} heading - Title/count row, baseline aligned and allowed to shrink.
 * @property {string} title - Surface title with the strong text palette and the base type scale.
 * @property {string} count - Pending-count line with the small muted palette and a live status.
 * @property {string} countValue - Number inside the count line, secondary palette and semibold.
 * @property {string} body - Rail/detail grid: fixed sidebar column, the >=720px stack and the gap.
 * @property {string} rail - Pending rail card: surface, border, rounding, padding and the
 * 720px height cap with its own scroll.
 * @property {string} list - Pending list column with the small row gap and no marker or padding.
 * @property {string} listItem - One list row wrapper that may shrink.
 * @property {string} item - Rail item button: geometry, transparent border and surface, text-left
 * layout, colour transition, hover tint and the outline focus indicator.
 * @property {string} itemActive - Selected rail item: the item contract with the primary selected
 * border and surface, keeping the selected surface on hover.
 * @property {string} itemKind - Approval/question kind chip with the small uppercase muted palette.
 * @property {string} itemLabel - Truncating interaction label with the strong text palette.
 * @property {string} empty - Empty state block with its own padding.
 * @property {string} emptyTitle - Empty state title with the secondary text palette.
 * @property {string} emptyHint - Empty state hint with the small muted palette.
 * @property {string} detail - Detail region column that may shrink.
 * @property {string} selectPrompt - Dashed placeholder shown while no interaction is active.
 * @interface ITerminalSurfaceTheme
 * @memberOf module:terminal/components/terminal-surface/theme
 */
export interface ITerminalSurfaceTheme {
  readonly root: string;
  readonly header: string;
  readonly heading: string;
  readonly title: string;
  readonly count: string;
  readonly countValue: string;
  readonly body: string;
  readonly rail: string;
  readonly list: string;
  readonly listItem: string;
  readonly item: string;
  readonly itemActive: string;
  readonly itemKind: string;
  readonly itemLabel: string;
  readonly empty: string;
  readonly emptyTitle: string;
  readonly emptyHint: string;
  readonly detail: string;
  readonly selectPrompt: string;
}

/**
 * @description Theme of the terminal interaction surface.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every slot of {@link ITerminalSurfaceTheme} is covered.
 * @const terminalSurfaceTheme
 * @type {ITerminalSurfaceTheme}
 * @memberOf module:terminal/components/terminal-surface/theme
 */
export const terminalSurfaceTheme = {
  root: 'terminal-surface flex flex-col gap-3.5 text-gray-900 dark:text-white',
  header: 'terminal-surface__header flex items-center justify-between gap-3',
  heading: 'terminal-surface__heading flex min-w-0 items-baseline gap-2.5',
  title: 'terminal-surface__title m-0 text-base font-semibold leading-6 text-gray-900 dark:text-white',
  count: 'terminal-surface__count m-0 inline-flex items-baseline gap-1 text-[12px] leading-[18px] text-gray-500 dark:text-gray-400',
  countValue:
    'terminal-surface__count-value m-0 inline-flex items-baseline gap-1 text-[12px] font-semibold leading-[18px] text-gray-700 dark:text-gray-300',
  body: 'terminal-surface__body grid grid-cols-[minmax(200px,260px)_minmax(0,1fr)] items-start gap-3.5 max-[720px]:grid-cols-1',
  rail: 'terminal-surface__rail flex min-w-0 flex-col gap-2 rounded-md border border-gray-200 bg-white p-2 max-[720px]:max-h-60 max-[720px]:overflow-y-auto dark:border-gray-700 dark:bg-white/[0.03]',
  list: 'terminal-surface__list m-0 flex list-none flex-col gap-1 p-0',
  listItem: 'terminal-surface__list-item min-w-0',
  item: 'terminal-surface__item flex w-full min-w-0 cursor-pointer flex-col gap-0.5 rounded-sm border border-transparent bg-transparent px-2.5 py-2 text-left font-[inherit] text-[13px] leading-[19px] text-gray-900 transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 motion-reduce:transition-none dark:text-white dark:hover:bg-white/[0.05] dark:focus-visible:outline-primary-400',
  itemActive:
    'terminal-surface__item terminal-surface__item--active flex w-full min-w-0 cursor-pointer flex-col gap-0.5 rounded-sm border border-primary-500 bg-primary-50 px-2.5 py-2 text-left font-[inherit] text-[13px] leading-[19px] text-gray-900 transition-colors hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 motion-reduce:transition-none dark:border-primary-400 dark:bg-primary-500/10 dark:text-white dark:hover:bg-primary-500/10 dark:focus-visible:outline-primary-400',
  itemKind:
    'terminal-surface__item-kind font-[inherit] text-[11px] uppercase leading-4 tracking-[0.04em] text-gray-500 dark:text-gray-400',
  itemLabel:
    'terminal-surface__item-label min-w-0 overflow-hidden text-ellipsis whitespace-nowrap font-[inherit] text-[13px] leading-[19px] text-gray-900 dark:text-white',
  empty: 'terminal-surface__empty flex flex-col gap-1 px-2 py-2.5',
  emptyTitle: 'terminal-surface__empty-title m-0 text-[13px] font-medium leading-[19px] text-gray-700 dark:text-gray-300',
  emptyHint: 'terminal-surface__empty-hint m-0 text-[12px] leading-[18px] text-gray-500 dark:text-gray-400',
  detail: 'terminal-surface__detail flex min-w-0 flex-col',
  selectPrompt:
    'terminal-surface__select-prompt m-0 rounded-md border border-dashed border-gray-300 px-[18px] py-6 text-[13px] leading-5 text-gray-500 dark:border-gray-700 dark:text-gray-400',
} as const satisfies ITerminalSurfaceTheme;
