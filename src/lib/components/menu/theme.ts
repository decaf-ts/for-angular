/**
 * @module lib/components/menu/theme
 * @description Theme of the menu component.
 * @summary Holds the template class slots consumed by {@link DcfMenuComponent}: the sidebar
 * panel, the header/collapse row, separators, dropdown buttons, leaf links, the child-group
 * grid animation and the icon/chevron state palettes, following the TailAdmin sidebar
 * reference (text-theme-sm items, 24px item icons, 20px arrows).
 */

/**
 * @description Class map describing the visual contract of the menu component.
 * @summary Every slot is a plain Tailwind class string or a state record; a class that changes
 * between palettes carries its `dark:` counterpart in the same string.
 * @property {string} panel - Sidebar surface (width/transition state classes stay in template).
 * @property {string} header - Header row holding the brand slot and the collapse control.
 * @property {string} headerBrand - Brand wrapper projected through the `menuHeader` slot.
 * @property {string} collapseButton - Fixed/collapse toggle button in the header.
 * @property {string} collapseLabel - Text label revealed next to the collapse icon.
 * @property {string} nav - Scrollable primary navigation container.
 * @property {string} footer - Sticky footer container pinned below the primary navigation container.
 * @property {string} list - Item list of each nesting level (the depth indent stays in template).
 * @property {string} separatorSection - Wrapper of one separator entry.
 * @property {string} separatorCollapsedMarker - "..." dots marker rendered for depth-0 groups
 * instead of their name while the menu is collapsed.
 * @property {string} separatorButton - Interactive separator heading (has children).
 * @property {string} separatorLabel - Uppercase label of an interactive separator.
 * @property {string} separatorHeading - Non-interactive separator heading (no children).
 * @property {string} dropdownSection - Wrapper of one dropdown entry.
 * @property {string} dropdownButton - Expandable dropdown button.
 * @property {string} dropdownLabel - Text label inside the dropdown button.
 * @property {string} leafLabel - Text label inside a leaf link.
 * @property {string} leafLink - Leaf navigation link.
 * @property {string} childGroup - Animated expand/collapse grid of a dropdown's children.
 * @property {string} itemIcon - Leading item icon (24px per the TailAdmin reference).
 * @property {string} chevron - Dropdown arrow (20px per the TailAdmin reference).
 * @property {string} separatorChevron - Separator arrow (16px, rendered before the label).
 * @property {Readonly<Record<'active' | 'inactive', string>>} iconState - Icon palette keyed by
 * the active state of its item.
 * @property {Readonly<Record<'active' | 'inactive', string>>} chevronState - Chevron palette
 * keyed by the expanded state of its dropdown.
 * @interface IMenuTheme
 * @memberOf module:lib/components/menu/theme
 */
export interface IMenuTheme {
  readonly panel: string;
  readonly header: string;
  readonly headerBrand: string;
  readonly collapseButton: string;
  readonly collapseLabel: string;
  readonly nav: string;
  readonly footer: string;
  readonly list: string;
  readonly separatorSection: string;
  readonly separatorCollapsedMarker: string;
  readonly separatorButton: string;
  readonly separatorLabel: string;
  readonly separatorHeading: string;
  readonly dropdownSection: string;
  readonly dropdownButton: string;
  readonly dropdownLabel: string;
  readonly leafLabel: string;
  readonly leafLink: string;
  readonly childGroup: string;
  readonly itemIcon: string;
  readonly chevron: string;
  readonly separatorChevron: string;
  readonly iconState: Readonly<Record<'active' | 'inactive', string>>;
  readonly chevronState: Readonly<Record<'active' | 'inactive', string>>;
}

/**
 * @description Theme of the menu component.
 * @summary Annotated with `IMenuTheme` (no slot needs literal key enforcement).
 * @const menuTheme
 * @type {IMenuTheme}
 * @memberOf module:lib/components/menu/theme
 */
export const menuTheme: IMenuTheme = {
  panel:
    'dcf-menu-panel relative flex flex-col h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100 transition-all duration-300 ease-in-out motion-reduce:transition-none',
  header: 'dcf-menu-header flex shrink-0 w-full border-b border-gray-200 px-3 py-4 dark:border-gray-800',
  headerBrand: 'dcf-menu-header-brand flex-1 min-w-0 flex p-1 justify-center',
  collapseButton:
    'dcf-menu-collapse-button relative flex items-center gap-3 shrink-0 rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500',
  collapseLabel: 'dcf-menu-collapse-label truncate text-theme-sm font-medium',
  nav: 'dcf-menu-nav flex-1 min-h-0 overflow-y-auto overflow-x-hidden pt-3 pb-3',
  footer:
    'dcf-menu-footer shrink-0 max-h-[50%] overflow-y-auto overflow-x-hidden border-t border-gray-200 dark:border-gray-800 py-3',
  list: 'flex flex-col gap-1 relative',
  separatorSection: 'dcf-menu-separator-section mt-4 first:mt-0',
  separatorCollapsedMarker:
    'dcf-menu-separator-collapsed flex w-full items-center justify-center py-2 text-gray-400 dark:text-gray-500',
  separatorButton:
    'dcf-menu-separator-button flex w-full items-center gap-2 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500',
  separatorLabel: 'dcf-menu-separator-label uppercase text-xs truncate',
  separatorHeading:
    'dcf-menu-separator-heading px-3 py-2 text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 truncate',
  dropdownSection: 'dcf-menu-dropdown-section',
  dropdownButton:
    'dcf-menu-dropdown-button menu-item relative flex w-full items-center gap-3 rounded-lg px-3 py-2 text-theme-sm font-medium transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500',
  dropdownLabel: 'dcf-menu-dropdown-label truncate',
  leafLabel: 'dcf-menu-leaf-label truncate',
  leafLink:
    'dcf-menu-leaf-link menu-item relative flex w-full items-center gap-3 rounded-lg px-3 py-2 text-theme-sm font-medium transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500',
  childGroup:
    'dcf-menu-child-group grid transition-[grid-template-rows] duration-300 ease-in-out motion-reduce:transition-none',
  itemIcon: 'size-6 transition-colors motion-reduce:transition-none',
  chevron: 'dcf-menu-chevron ml-auto size-5 transition-transform duration-200 motion-reduce:transition-none',
  separatorChevron: 'size-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none',
  iconState: {
    active: 'text-primary-500 dark:text-primary-400',
    inactive: 'text-gray-500 group-hover:text-gray-700 dark:text-gray-400 dark:group-hover:text-gray-300',
  },
  chevronState: {
    active: 'text-primary-500 dark:text-primary-400',
    inactive: 'text-gray-500 group-hover:text-gray-700 dark:text-gray-400',
  },
};

/**
 * @description Icon of an item without one, shown only in the collapsed rail.
 * @const MENU_FALLBACK_ICON
 * @type {string}
 * @memberOf module:lib/components/menu/theme
 */
export const MENU_FALLBACK_ICON = 'ti-file';
