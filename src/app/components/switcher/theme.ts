/**
 * @module app/components/switcher/theme
 * @description Switcher options and class hooks.
 */
import type { ITabItem } from '../../../lib/components/tab/theme';

/** @description Display types supported by the app switcher. */
export type AppSwitcherType = 'switcher' | 'tabs' | 'column';

/**
 * @description Tab entry enriched with child presentation metadata.
 * @interface IAppSwitcherItem
 * @property {string} [description] - Optional child description.
 * @property {number} [index] - Child position represented by the item.
 * @property {boolean} [showTitle] - Whether a column child title is shown.
 */
export interface IAppSwitcherItem extends ITabItem {
  description?: string;
  index?: number;
  showTitle?: boolean;
}

/**
 * @description Component-owned visual hooks.
 * @interface IAppSwitcherTheme
 * @property {string} root - Switcher root classes.
 * @property {string} content - Active renderer wrapper classes.
 * @property {string} column - Stacked child container classes.
 * @property {string} columnItem - Individual stacked child classes.
 * @property {string} title - Child title classes.
 */
export interface IAppSwitcherTheme {
  readonly root: string;
  readonly content: string;
  readonly column: string;
  readonly columnItem: string;
  readonly title: string;
}

/** @description Tailwind and component hook classes used by the switcher. */
export const appSwitcherTheme = {
  root: 'dcf-app-switcher min-w-0 w-full',
  content:
    'dcf-app-switcher__content min-w-0 flex-1 mb-2 [&.dcf-app-switcher__content--read]:max-h-[18.75rem] [&.dcf-app-switcher__content--read]:overflow-y-auto',
  column: 'dcf-app-switcher__column divide-y divide-gray-200 dark:divide-gray-700',
  columnItem: 'dcf-app-switcher__column-item pt-2 pb-2 first:pt-0 last:pb-0',
  title: 'dcf-app-switcher__title m-0 text-base leading-6 font-semibold text-gray-900 dark:text-white',
} as const satisfies IAppSwitcherTheme;
