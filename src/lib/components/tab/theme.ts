/**
 * @module lib/components/tab/theme
 * @description Tab component types, identifiers and Tailwind theme slots.
 * @summary Keeps component-specific variants and token-based classes outside component logic.
 */

/** Position of the tab list relative to its panels. */
export type TabPosition = 'top' | 'left';

/** Visual treatment for the tab buttons. */
export type TabMode = 'default' | 'toggle' | 'button';

/** One selectable tab entry; `title` is a direct translation key. */
export interface ITabItem {
  title: string;
  icon?: string;
  value?: string;
  url?: string;
  disabled?: boolean;
}

/** Context provided to the optional projected tab panel template. */
export interface ITabPanelContext {
  $implicit: ITabItem;
  index: number;
}

/** Tailwind classes used by the tab template. */
export interface ITabTheme {
  root: (position: TabPosition) => string;
  tabList: (position: TabPosition, mode: TabMode) => string;
  /**
   * Classes of one tab button. Focus indicator per mode: `default` (top and left) changes the
   * colour of its existing one-sided border and draws no ring; `toggle` and `button` draw an
   * inset ring inside the button, which the tab list's overflow clip cannot cut.
   */
  tab: (position: TabPosition, mode: TabMode) => string;
  active: (position: TabPosition, mode: TabMode) => string;
  inactive: (position: TabPosition, mode: TabMode) => string;
  disabled: string;
  panel: string;
}

/** Token-based classes for every tab layout and visual mode. */
export const tabTheme: ITabTheme = {
  root: (position) => (position === 'left' ? 'flex flex-row gap-4' : 'flex flex-col'),
  tabList: (position, mode) => {
    const direction = position === 'left' ? 'flex-col items-stretch border-r' : 'flex-row items-center border-b';
    const treatment = mode === 'toggle' ? 'gap-1 rounded-lg bg-gray-100 p-1 dark:bg-white/[0.06]' : 'gap-2';
    return `flex overflow-x-auto overflow-y-clip border-gray-200 text-center dark:border-gray-700 ${direction} ${treatment}`;
  },
  tab: (position, mode) => {
    const shape =
      mode === 'toggle'
        ? 'min-h-(--dcf-control-height) rounded-md px-4 py-2'
        : mode === 'button'
          ? 'min-h-(--dcf-control-height) rounded-lg border px-4 py-2'
          : position === 'left'
            ? 'border-r-2 px-4 py-3'
            : 'border-b-2 px-4 py-3';
    const focus =
      mode === 'default'
        ? 'focus-visible:border-gray-900 dark:focus-visible:border-white'
        : 'focus-visible:inset-ring-2 focus-visible:inset-ring-primary-500';
    return `inline-flex shrink-0 items-center justify-center gap-2 text-sm font-medium transition-colors focus-visible:outline-none ${focus} ${shape}`;
  },
  active: (_position, mode) => {
    if (mode === 'toggle') return 'bg-white text-gray-900 shadow-theme-xs dark:bg-gray-800 dark:text-white';
    if (mode === 'button')
      return 'border-primary-500 bg-primary-50 text-primary-700 dark:border-primary-400 dark:bg-primary-500/[0.12] dark:text-primary-300';
    return 'border-primary-500 text-primary-700 dark:border-primary-400 dark:text-primary-300';
  },
  inactive: (_position, mode) => {
    const border = mode === 'default' ? 'border-transparent' : 'border-gray-200 dark:border-gray-700';
    return `${border} text-gray-500 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-white/[0.04] dark:hover:text-white`;
  },
  disabled: 'cursor-not-allowed opacity-50',
  panel: 'min-w-0 flex-1 py-4 text-gray-900 empty:hidden dark:text-gray-100',
} as const satisfies ITabTheme;
