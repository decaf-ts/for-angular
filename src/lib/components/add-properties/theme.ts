/**
 * @module lib/components/add-properties/theme
 * @description Theme of the add-properties component.
 * @summary Holds the layout Tailwind class slots consumed by {@link DcfAddPropertiesComponent}
 * at `lib/components/add-properties`. Control styling (fields and round actions) lives in the
 * composed `ngx-decaf-input` and `ngx-decaf-button` themes. Shared shapes are imported from
 * `src/lib/shared/`, never redeclared here.
 */

/**
 * @description Class map describing the layout contract of the add-properties component.
 * @summary Every slot is a plain Tailwind class string. A class that changes between palettes
 * carries its `dark:` counterpart in the same string, so light and dark never drift apart.
 * The control-owned slots of the previous theme (`label`, `input`, `saveButton`,
 * `removeButton`) were removed: the fields and round actions are `ngx-decaf-input` and
 * `ngx-decaf-button` instances that own their appearance.
 * @property {string} root - Root wrapper of the properties editor.
 * @property {string} row - Wrapper of one existing property row.
 * @property {string} field - Column wrapper of one library field control.
 * @property {string} actions - Action button group of a row.
 * @property {string} addRow - Wrapper of the new-property row.
 * @interface IAddPropertiesTheme
 * @memberOf module:lib/components/add-properties/theme
 */
export interface IAddPropertiesTheme {
  readonly root: string;
  readonly row: string;
  readonly field: string;
  readonly actions: string;
  readonly addRow: string;
}

/**
 * @description Row view model exposed to the add-properties template.
 * @summary Normalizes one visible property at the component boundary: the key, the displayed
 * value (the row draft when present, otherwise the committed value as a string) and whether the
 * row is read-only.
 * @property {string} key - Property key; also the row identity and `@for` track key.
 * @property {string} value - Displayed value of the row (draft entry or committed value).
 * @property {boolean} readonly - True when the key is listed in `readonlyProperties`.
 * @interface IAddPropertiesRow
 * @memberOf module:lib/components/add-properties/theme
 */
export interface IAddPropertiesRow {
  readonly key: string;
  readonly value: string;
  readonly readonly: boolean;
}

/**
 * @description Focus request produced by an add or delete operation.
 * @summary Resolved after change detection against the keyed row markers: the new row's value
 * input after add, the next or previous row's delete action after delete, or the add-row name
 * input when no row remains.
 * @memberOf module:lib/components/add-properties/theme
 */
export type AddPropertiesFocusTarget =
  | { readonly kind: 'row-value'; readonly key: string }
  | { readonly kind: 'row-delete'; readonly key: string }
  | { readonly kind: 'new-name' };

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
  row: 'dcf-add-properties-row flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-3 sm:flex-row sm:items-end dark:border-gray-700 dark:bg-white/[0.03]',
  field: 'flex min-w-0 flex-1 flex-col gap-1',
  actions: 'dcf-add-properties-actions flex shrink-0 items-center gap-1',
  addRow:
    'dcf-add-properties-add flex flex-col gap-3 rounded-lg border border-dashed border-gray-300 bg-gray-50 p-3 sm:flex-row sm:items-end dark:border-gray-700 dark:bg-white/[0.03]',
} as const satisfies IAddPropertiesTheme;
