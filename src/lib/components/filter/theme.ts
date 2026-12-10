/**
 * @module lib/components/filter/theme
 * @description Theme of the filter component.
 * @summary Holds the template class hooks consumed by {@link DcfFilterComponent}: the grid
 * shell, the filter box with chip/input rows, the suggestion dropdown, the clear/search icon
 * columns and the sort select area. The visual rules live in `filter.component.scss`; the
 * theme centralizes the class strings the template applies.
 */

/**
 * @description Class map describing the structural contract of the filter component.
 * @summary Every slot is a component-scoped hook string styled by the filter SCSS.
 * @property {string} componentWrap - Outer grid wrapper of the whole filter.
 * @property {string} expandColumn - Expanding column holding the filter box.
 * @property {string} filterBox - The filter box row (chips + input + icons).
 * @property {string} inputRow - Chip/input area of the filter box.
 * @property {string} valueChip - Applied filter value chip.
 * @property {string} draftChip - In-progress (draft) filter chip.
 * @property {string} inputWrap - Full-width wrapper of the text input and dropdown.
 * @property {string} toggle - The text input acting as the dropdown toggle.
 * @property {string} dropdown - Suggestion panel; `dcf-active` is toggled separately.
 * @property {string} item - Selectable suggestion row.
 * @property {string} empty - Empty-suggestions row.
 * @property {string} clearIcon - Clear-all icon column.
 * @property {string} searchIcon - Submit icon column.
 * @property {string} sortContainer - Responsive column wrapping the sort select.
 * @property {string} sortGrid - Inner grid of the sort area.
 * @property {string} sortAuto - Fixed column holding the sort direction icon.
 * @property {string} sortSelect - Sort select element class.
 * @interface IFilterTheme
 * @memberOf module:lib/components/filter/theme
 */
export interface IFilterTheme {
  readonly componentWrap: string;
  readonly expandColumn: string;
  readonly filterBox: string;
  readonly inputRow: string;
  readonly valueChip: string;
  readonly draftChip: string;
  readonly inputWrap: string;
  readonly toggle: string;
  readonly dropdown: string;
  readonly item: string;
  readonly empty: string;
  readonly clearIcon: string;
  readonly searchIcon: string;
  readonly sortContainer: string;
  readonly sortGrid: string;
  readonly sortAuto: string;
  readonly sortSelect: string;
}

/**
 * @description Theme of the filter component.
 * @summary Annotated with `IFilterTheme` (no slot needs literal key enforcement).
 * @const filterTheme
 * @type {IFilterTheme}
 * @memberOf module:lib/components/filter/theme
 */
export const filterTheme: IFilterTheme = {
  componentWrap: 'dcf-grid dcf-grid-small dcf-grid-match dcf-filter-component',
  expandColumn: 'dcf-width-expand',
  filterBox: 'dcf-filter',
  inputRow: 'dcf-input',
  valueChip: 'dcf-filter-value',
  draftChip: 'dcf-filter-draft',
  inputWrap: 'dcf-width-1-1',
  toggle: 'dropdown-toggle',
  dropdown: 'dcf-dropdown',
  item: 'dcf-item cursor-pointer',
  empty: 'dcf-empty cursor-pointer',
  clearIcon: 'dcf-icon-clear',
  searchIcon: 'dcf-icon-search',
  sortContainer: 'dcf-width-1-5@m dcf-width-1-1 dcf-sort-container',
  sortGrid: 'dcf-grid dcf-grid-collapse dcf-flex dcf-flex-middle dcf-grid-match',
  sortAuto: 'dcf-width-auto',
  sortSelect: 'dcf-sort-select',
};
