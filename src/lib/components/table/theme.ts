/**
 * @module lib/components/table/theme
 * @description Theme of the table component.
 * @summary Holds the template class slots consumed by {@link DcfTableComponent}: the searchbar
 * actions row with its filter container and filter select, the table container, the table
 * element, the actions column, the empty-state host and the pagination wrapper.
 */

/**
 * @description Class map describing the visual contract of the table component.
 * @summary Every slot is a plain class string; the slot names mirror the element roles of the
 * template so a rendered table can be asserted token-complete through the DOM.
 * @property {string} gridActions - Wrapper row holding the searchbar and the filter controls.
 * @property {string} filterContainer - Wrapper of the filter select and its clear button.
 * @property {string} filterSelect - Filter select rendered on the `ngx-decaf-select` host.
 * @property {string} tableContainer - Scrollable wrapper of the table and empty-state branches.
 * @property {string} table - The `<table>` element carrying the data rows.
 * @property {string} colActions - Actions cell of each row holding the row operation icons.
 * @property {string} emptyState - Class applied to the `ngx-decaf-empty-state` host of both
 * empty branches (no records and no search results).
 * @property {string} pagination - Wrapper of the pagination / infinite-scroll controls.
 * @interface ITableTheme
 * @memberOf module:lib/components/table/theme
 */
export interface ITableTheme {
  readonly gridActions: string;
  readonly filterContainer: string;
  readonly filterSelect: string;
  readonly tableContainer: string;
  readonly table: string;
  readonly colActions: string;
  readonly emptyState: string;
  readonly pagination: string;
}

/**
 * @description Theme of the table component.
 * @summary Written with `as const satisfies`: the interface keys on closed slot names, so the
 * compiler forces every slot to be covered while the literal class strings survive.
 * @const tableTheme
 * @type {ITableTheme}
 * @memberOf module:lib/components/table/theme
 */
export const tableTheme = {
  gridActions: 'dcf-grid-actions',
  filterContainer: 'dcf-select-filter-container',
  filterSelect: 'dcf-filter-select',
  tableContainer: 'dcf-table-container',
  table: 'dcf-table',
  colActions: 'dcf-col-actions',
  emptyState: 'dcf-empty',
  pagination: 'dcf-table-pagination',
} as const satisfies ITableTheme;
