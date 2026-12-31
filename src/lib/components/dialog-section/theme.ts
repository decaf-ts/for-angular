/**
 * @module lib/components/dialog-section/theme
 * @description Tailwind class slots of the dialog section component.
 * @summary Holds the constants and interfaces that belong only to
 * {@link DcfDialogSectionComponent}. Layout only: colours come from the dialog around it.
 */

/**
 * @description Tailwind class slots rendered by the dialog section.
 * @property {string} section - Content block: wraps long lines and scrolls only vertically.
 * @interface IDialogSectionTheme
 * @memberOf module:lib/components/dialog-section/theme
 */
export interface IDialogSectionTheme {
  readonly section: string;
}

/**
 * @description Tailwind classes consumed by the dialog section template.
 * @const dialogSectionTheme
 * @type {IDialogSectionTheme}
 * @memberOf module:lib/components/dialog-section/theme
 */
export const dialogSectionTheme = {
  section: 'min-w-0 overflow-x-hidden overflow-y-auto text-sm wrap-anywhere',
} as const satisfies IDialogSectionTheme;
