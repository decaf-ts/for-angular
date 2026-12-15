/**
 * @module lib/components/add-properties/theme
 * @description Theme of the add-properties component.
 * @summary Holds the Tailwind class slots consumed by {@link DcfAddPropertiesComponent} at
 * `lib/components/add-properties`. Shared shapes are imported from `src/lib/shared/`, never
 * redeclared here.
 */

/**
 * @description Class map describing the visual contract of the add-properties component.
 * @summary Every slot is a plain Tailwind class string. A class that changes between palettes
 * carries its `dark:` counterpart in the same string, so light and dark never drift apart.
 * @property {string} root - Root wrapper of the properties editor.
 * @property {string} row - Wrapper of one existing property row.
 * @property {string} field - Label and input column of one property field.
 * @property {string} label - Field caption text.
 * @property {string} input - Text input control with the shared focus indicator.
 * @property {string} actions - Action button group of a row.
 * @property {string} saveButton - Icon-only save/add action button.
 * @property {string} removeButton - Icon-only delete/discard action button.
 * @property {string} addRow - Wrapper of the new-property row.
 * @interface IAddPropertiesTheme
 * @memberOf module:lib/components/add-properties/theme
 */
export interface IAddPropertiesTheme {
  readonly root: string;
  readonly row: string;
  readonly field: string;
  readonly label: string;
  readonly input: string;
  readonly actions: string;
  readonly saveButton: string;
  readonly removeButton: string;
  readonly addRow: string;
}

/**
 * @description Theme of the add-properties component.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces the
 * {@link IAddPropertiesTheme} shape.
 * @const addPropertiesTheme
 * @type {IAddPropertiesTheme}
 * @memberOf module:lib/components/add-properties/theme
 */
export const addPropertiesTheme = {
  root: 'dcf-add-properties flex flex-col gap-3',
  row:
    'dcf-add-properties-row flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-3 sm:flex-row sm:items-end dark:border-gray-700 dark:bg-white/[0.03]',
  field: 'flex min-w-0 flex-1 flex-col gap-1',
  label: 'text-theme-xs font-medium text-gray-500 dark:text-gray-400',
  input:
    'w-full rounded-lg border appearance-none bg-transparent px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-500 focus:outline-hidden focus:ring-3 focus:border-primary-500 focus:ring-primary-500/20 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-gray-900 dark:border-gray-700 dark:text-white/90 dark:placeholder:text-white/50 dark:focus:border-primary-300',
  actions: 'dcf-add-properties-actions flex shrink-0 items-center gap-1',
  saveButton:
    'dcf-touch-target inline-flex items-center justify-center rounded-lg p-2 text-success-600 hover:bg-success-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-shade disabled:cursor-not-allowed disabled:opacity-40 dark:text-success-400 dark:hover:bg-success-500/10 dark:focus-visible:outline-primary-tint',
  removeButton:
    'dcf-touch-target inline-flex items-center justify-center rounded-lg p-2 text-error-600 hover:bg-error-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-shade disabled:cursor-not-allowed disabled:opacity-40 dark:text-error-400 dark:hover:bg-error-500/10 dark:focus-visible:outline-primary-tint',
  addRow:
    'dcf-add-properties-add flex flex-col gap-3 rounded-lg border border-dashed border-gray-300 bg-gray-50 p-3 sm:flex-row sm:items-end dark:border-gray-700 dark:bg-white/[0.03]',
} as const satisfies IAddPropertiesTheme;
