/**
 * @module harness-ui/workflow/harness-block-palette/theme
 * @description Tailwind class slots of the harness block palette.
 * @summary Holds the class strings rendered by {@link HarnessBlockPalette}.
 * Every slot is a plain Tailwind class string; a class that changes between
 * palettes carries its `dark:` counterpart in the same string, and every colour
 * comes from the library palette. There is no off-palette hex and no
 * `color-mix` literal. The `itemClass` record is keyed by every `BlockClass`,
 * so each block class paints its own left border and a new `BlockClass` member
 * fails the build until handled.
 */
import type { BlockClass } from '../../api/types';

/**
 * @description Tailwind class slots rendered by the block palette.
 * @summary Colours come from the palette (`gray-*`, `white`, `primary-*`,
 * `success-*`); muted text uses the AA-safe `text-gray-500 dark:text-gray-400`
 * pairing, surfaces `bg-white dark:bg-white/[0.03]` and borders
 * `border-gray-200 dark:border-gray-700`. Each `itemClass` entry repeats the
 * base item classes it composes, so one class binding renders every item.
 * @property {string} root - Root layout column and its `dcf-` hook class.
 * @property {string} title - Section title (`h2`) typography.
 * @property {string} hint - Muted section hint.
 * @property {string} list - Item list reset, column layout and item gap.
 * @property {string} label - Item label row holding the `+` and the label text.
 * @property {string} plus - The decorative `+` affordance, primary colour.
 * @property {string} description - Muted per-item description.
 * @property {string} blockClass - Uppercase block-class tag.
 * @property {Readonly<Record<BlockClass, string>>} itemClass - Full item classes
 * (base surface, border, hover, focus-visible and the block-class left border)
 * for each block class.
 * @interface IHarnessBlockPaletteTheme
 * @memberOf module:harness-ui/workflow/harness-block-palette/theme
 */
export interface IHarnessBlockPaletteTheme {
  readonly root: string;
  readonly title: string;
  readonly hint: string;
  readonly list: string;
  readonly label: string;
  readonly plus: string;
  readonly description: string;
  readonly blockClass: string;
  readonly itemClass: Readonly<Record<BlockClass, string>>;
}

/** @description Tailwind classes consumed by the block palette template. @const harnessBlockPaletteTheme @type {IHarnessBlockPaletteTheme} */
export const harnessBlockPaletteTheme = {
  root: 'dcf-harness-block-palette flex flex-col gap-2',
  title: 'dcf-harness-block-palette__title m-0 text-[15px] font-[650] text-gray-900 dark:text-white',
  hint: 'dcf-harness-block-palette__hint m-0 text-[11px] text-gray-500 dark:text-gray-400',
  list: 'dcf-harness-block-palette__list m-0 flex list-none flex-col gap-1.5 p-0',
  label: 'dcf-harness-block-palette__label inline-flex items-center gap-1 text-[13px] font-semibold',
  plus: 'dcf-harness-block-palette__plus font-extrabold text-primary-500 dark:text-primary-400',
  description: 'dcf-harness-block-palette__description text-[11px] text-gray-500 dark:text-gray-400',
  blockClass:
    'dcf-harness-block-palette__class text-[10px] tracking-[0.04em] text-gray-500 uppercase dark:text-gray-400',
  itemClass: {
    control:
      'dcf-harness-block-palette__item flex w-full cursor-pointer flex-col items-start gap-0.5 rounded-[0.625rem] border border-gray-200 bg-white px-2.5 py-2 text-left text-gray-900 hover:border-primary-500 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:border-gray-700 dark:bg-white/[0.03] dark:text-white dark:hover:border-primary-400 dark:focus-visible:outline-primary-400',
    llm: 'dcf-harness-block-palette__item flex w-full cursor-pointer flex-col items-start gap-0.5 rounded-[0.625rem] border border-l-[3px] border-gray-200 border-l-primary-500 bg-white px-2.5 py-2 text-left text-gray-900 hover:border-primary-500 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:border-gray-700 dark:border-l-primary-400 dark:bg-white/[0.03] dark:text-white dark:hover:border-primary-400 dark:focus-visible:outline-primary-400',
    deterministic:
      'dcf-harness-block-palette__item flex w-full cursor-pointer flex-col items-start gap-0.5 rounded-[0.625rem] border border-l-[3px] border-gray-200 border-l-success-500 bg-white px-2.5 py-2 text-left text-gray-900 hover:border-primary-500 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:border-gray-700 dark:border-l-success-400 dark:bg-white/[0.03] dark:text-white dark:hover:border-primary-400 dark:focus-visible:outline-primary-400',
  },
} as const satisfies IHarnessBlockPaletteTheme;
