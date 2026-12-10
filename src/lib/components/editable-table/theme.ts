/**
 * @module lib/components/editable-table/theme
 * @description Theme, column definitions, and event contracts for the editable table component.
 * @summary Holds the template class slots consumed by {@link DcfEditableTableComponent},
 * extending {@link ITableTheme} with slots for editable cells, row removal, and the add-row action,
 * plus the component's column configuration and output event interfaces.
 */
import type { PossibleInputTypes } from '../../shared/types';
import type { ITableTheme } from '../table/theme';
import { tableTheme } from '../table/theme';

/**
 * @description Supported input types for editable table columns.
 * @summary Alias over {@link PossibleInputTypes} used by {@link IEditableTableColumn} to type cell inputs.
 * @typeDef EditableTableColumnType
 * @memberOf module:lib/components/editable-table/theme
 */
export type EditableTableColumnType = PossibleInputTypes;

/**
 * @description Column definition consumed by {@link DcfEditableTableComponent}.
 * @summary Declares the property key, translated header/cell label key, input type, and optional
 * cell input constraints for one editable column.
 * @property {string} key - Property name read from and written to each row record.
 * @property {string} [labelKey] - Translation key for the column header and cell accessible label;
 * defaults to `${locale}.${key}.label` when omitted.
 * @property {EditableTableColumnType} [type] - Native HTML input type rendered in each cell (defaults to `'text'`).
 * @property {string} [placeholder] - Optional placeholder translation key forwarded to cell inputs.
 * @property {boolean} [required] - Overrides the component-level `required` flag for this column's inputs.
 * @property {boolean} [readonly] - Marks inputs in this column read-only.
 * @property {boolean} [disabled] - Disables inputs in this column.
 * @property {string} [min] - Minimum value attribute forwarded to numeric/date cell inputs.
 * @property {string} [max] - Maximum value attribute forwarded to numeric/date cell inputs.
 * @property {number} [step] - Step attribute forwarded to numeric cell inputs.
 * @property {string} [className] - Extra CSS classes appended to the column's cell input host.
 * @interface IEditableTableColumn
 * @memberOf module:lib/components/editable-table/theme
 */
export interface IEditableTableColumn {
  readonly key: string;
  readonly labelKey?: string;
  readonly type?: EditableTableColumnType;
  readonly placeholder?: string;
  readonly required?: boolean;
  readonly readonly?: boolean;
  readonly disabled?: boolean;
  readonly min?: string;
  readonly max?: string;
  readonly step?: number;
  readonly className?: string;
}

/**
 * @description Event payload emitted when an editable cell value changes.
 * @summary Carries the target row index, column metadata, raw string value, coerced value, and
 * updated row snapshot.
 * @property {number} rowIndex - Zero-based index of the edited row.
 * @property {IEditableTableColumn} column - Column definition of the edited cell.
 * @property {string} rawValue - Raw string emitted by the cell input control.
 * @property {string | number} value - Coerced value written into the row (`number` for numeric columns, string otherwise).
 * @property {Record<string, unknown>} row - Updated row object after applying the cell edit.
 * @interface IEditableTableCellEditEvent
 * @memberOf module:lib/components/editable-table/theme
 */
export interface IEditableTableCellEditEvent {
  readonly rowIndex: number;
  readonly column: IEditableTableColumn;
  readonly rawValue: string;
  readonly value: string | number;
  readonly row: Record<string, unknown>;
}

/**
 * @description Event payload emitted when a row is added to or removed from the editable table.
 * @summary Carries the affected row index, the row record itself, and the updated rows array.
 * @property {number} rowIndex - Zero-based index of the added or removed row.
 * @property {Record<string, unknown>} row - Row object that was added or removed.
 * @property {Array<Record<string, unknown>>} rows - Full rows array after the mutation.
 * @interface IEditableTableRowEvent
 * @memberOf module:lib/components/editable-table/theme
 */
export interface IEditableTableRowEvent {
  readonly rowIndex: number;
  readonly row: Record<string, unknown>;
  readonly rows: Record<string, unknown>[];
}

/**
 * @description Class map describing the visual contract of the editable table component.
 * @summary Extends {@link ITableTheme} with slots for the inline-editable table rows, cells,
 * cell input hosts, row removal action, add-row footer container, and screen-reader utility.
 * @property {string} headerRow - Classes applied to the header `<tr>`.
 * @property {string} headerCell - Classes applied to each data `<th>`.
 * @property {string} headerActionCell - Classes applied to the trailing remove-action `<th>`.
 * @property {string} bodyRow - Classes applied to each body `<tr>`.
 * @property {string} bodyCell - Classes applied to each editable `<td>`.
 * @property {string} cellInput - Classes applied to each `ngx-decaf-input` host inside a cell.
 * @property {string} actionCell - Classes applied to the trailing remove-action `<td>`.
 * @property {string} removeIcon - Classes applied to the row remove `ngx-decaf-icon`.
 * @property {string} addRowContainer - Wrapper classes around the "add row" button below the table.
 * @property {string} srOnly - Visually hidden screen-reader utility class.
 * @interface IEditableTableTheme
 * @memberOf module:lib/components/editable-table/theme
 */
export interface IEditableTableTheme extends ITableTheme {
  readonly headerRow: string;
  readonly headerCell: string;
  readonly headerActionCell: string;
  readonly bodyRow: string;
  readonly bodyCell: string;
  readonly cellInput: string;
  readonly actionCell: string;
  readonly removeIcon: string;
  readonly addRowContainer: string;
  readonly srOnly: string;
}

/**
 * @description Theme of the editable table component.
 * @summary Extends {@link tableTheme} with the exact Tailwind classes used for inline-editable
 * cells, borders, paddings, dark-mode surfaces, and add/remove actions.
 * @const editableTableTheme
 * @type {IEditableTableTheme}
 * @memberOf module:lib/components/editable-table/theme
 */
export const editableTableTheme = {
  ...tableTheme,
  tableContainer: 'dcf-table-container overflow-x-auto',
  table: 'dcf-table w-full text-sm',
  headerRow: 'border-b border-gray-200 text-left text-gray-500 dark:border-gray-700 dark:text-gray-400',
  headerCell: 'px-2 py-2 font-medium whitespace-nowrap',
  headerActionCell: 'px-2 py-2',
  bodyRow: 'border-b border-gray-200 dark:border-gray-700',
  bodyCell: 'px-2 py-1.5',
  cellInput: 'block w-32',
  actionCell: 'px-2 py-1.5 whitespace-nowrap',
  removeIcon: 'dcf-touch-target-hit',
  addRowContainer: 'mt-4',
  srOnly: 'sr-only',
} as const satisfies IEditableTableTheme;
