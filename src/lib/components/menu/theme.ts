/**
 * @module lib/components/menu/theme
 * @description Theme of the menu component.
 * @summary Holds the template class slots consumed by {@link DcfMenuComponent}: the sidebar
 * panel, the header/collapse row, separators, dropdown buttons, leaf links, the child-group
 * grid animation and the icon/chevron state palettes, following the TailAdmin sidebar
 * reference. Sizes are fractions of `--dcf-control-height` (36px: 32px rows, 14px row icons and
 * arrows, 16px header and rail icons); colours come from the `--dcf-menu-*` tokens. Separator
 * group titles sit one step down the type scale (`text-xs`) and take `mt-3` above every group
 * except the first entry of its list.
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
 * @property {string} top - Wrapper of the `menuTop` slot inside the navigation container; `contents`
 * makes the projected content participate directly in the nav layout.
 * @property {string} footer - Sticky footer container pinned below the primary navigation container.
 * @property {string} list - Item list of each nesting level (the depth indent stays in template).
 * @property {string} separatorSection - Wrapper of one separator entry; carries no own spacing
 * so the collapsed rail marker keeps its layout.
 * @property {string} separatorCollapsedMarker - "..." dots marker rendered for depth-0 groups
 * instead of their name while the menu is collapsed.
 * @property {string} separatorButton - Interactive separator heading (has children); one type
 * size below the item labels, with a top margin unless its list entry is the first child.
 * @property {string} separatorLabel - Uppercase label of an interactive separator.
 * @property {string} separatorHeading - Non-interactive separator heading (no children); one
 * type size below the item labels, with a top margin unless its list entry is the first child.
 * @property {string} dropdownSection - Wrapper of one dropdown entry.
 * @property {string} dropdownButton - Expandable dropdown button.
 * @property {string} dropdownLabel - Text label inside the dropdown button.
 * @property {string} leafLabel - Text label inside a leaf link.
 * @property {string} leafLink - Leaf navigation link.
 * @property {string} itemsInset - Inline inset of the main and footer item lists while the menu is open.
 * @property {string} nestedList - Inset of a nested list while the menu is open (no guide line).
 * @property {string} railItem - Square, centred row of the collapsed rail.
 * @property {string} childGroup - Animated expand/collapse grid of a dropdown's children.
 * @property {string} itemIcon - Leading item icon; the class sets the font size the `1em` glyph follows.
 * @property {string} railIcon - Item icon and group dots in the collapsed rail.
 * @property {string} topIcon - Icon of the header collapse button.
 * @property {string} chevron - Dropdown arrow.
 * @property {string} separatorChevron - Separator arrow (rendered before the label).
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
  readonly top: string;
  readonly footer: string;
  readonly list: string;
  readonly itemsInset: string;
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
  readonly nestedList: string;
  readonly railItem: string;
  readonly childGroup: string;
  readonly itemIcon: string;
  readonly railIcon: string;
  readonly topIcon: string;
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
    'dcf-menu-panel relative flex flex-col h-full bg-menu text-menu-text border-r border-gray-200 dark:border-gray-800 transition-[width] duration-300 ease-in-out motion-reduce:transition-none',
  header: 'dcf-menu-header flex shrink-0 w-full border-b border-gray-200 px-3 py-2 dark:border-gray-800',
  headerBrand:
    'dcf-menu-header-brand flex-1 min-w-0 flex px-0.5 justify-center [&_.dcf-logo-title]:text-menu-text [&_.dcf-logo-subtitle]:text-menu-muted',
  collapseButton:
    'dcf-menu-collapse-button relative flex items-center gap-2 shrink-0 rounded-lg h-(--dcf-control-height) min-w-(--dcf-control-height) px-2.5 text-menu-muted hover:bg-menu-hover hover:text-menu-text transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-menu-text',
  collapseLabel: 'dcf-menu-collapse-label truncate text-sm font-medium',
  nav: 'dcf-menu-nav flex-1 min-h-0 overflow-y-auto overflow-x-hidden pt-3 pb-3',
  top: 'contents',
  footer:
    'dcf-menu-footer shrink-0 max-h-[50%] overflow-y-auto overflow-x-hidden border-t border-gray-200 dark:border-gray-800 py-2 [&_.menu-item]:min-h-(--dcf-control-height)',
  list: 'flex flex-col gap-0.5 relative',
  itemsInset: 'px-2',
  nestedList: 'pl-[11px]',
  separatorSection: 'dcf-menu-separator-section',
  separatorCollapsedMarker: 'dcf-menu-separator-collapsed flex w-full items-center justify-center py-2 text-menu-muted',
  separatorButton:
    'dcf-menu-separator-button flex w-full items-center gap-2 px-2.5 h-[calc(var(--dcf-control-height)*8/9)] rounded-lg text-xs font-medium text-menu-muted hover:bg-menu-hover hover:text-menu-text transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-menu-text [li:not(:first-child)>div>&]:mt-3',
  separatorLabel: 'dcf-menu-separator-label truncate',
  separatorHeading:
    'dcf-menu-separator-heading px-2.5 text-xs leading-[calc(var(--dcf-control-height)*8/9)] font-medium text-menu-muted truncate [li:not(:first-child)>div>&]:mt-3',
  dropdownSection: 'dcf-menu-dropdown-section',
  dropdownButton:
    'dcf-menu-dropdown-button menu-item transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-menu-text',
  dropdownLabel: 'dcf-menu-dropdown-label truncate',
  leafLabel: 'dcf-menu-leaf-label truncate',
  leafLink:
    'dcf-menu-leaf-link menu-item transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-menu-text',
  railItem:
    'mx-auto min-h-(--dcf-control-height) max-w-(--dcf-control-height) group-hover:mx-0 group-hover:min-h-0 group-hover:max-w-none group-focus-within:mx-0 group-focus-within:min-h-0 group-focus-within:max-w-none',
  childGroup:
    'dcf-menu-child-group grid transition-[grid-template-rows] duration-300 ease-in-out motion-reduce:transition-none',
  itemIcon:
    'shrink-0 text-[length:calc(var(--dcf-control-height)*7/18)] transition-colors motion-reduce:transition-none',
  railIcon:
    'shrink-0 text-[length:calc(var(--dcf-control-height)*4/9)] group-hover:text-[length:calc(var(--dcf-control-height)*7/18)] group-focus-within:text-[length:calc(var(--dcf-control-height)*7/18)] transition-colors motion-reduce:transition-none',
  topIcon: 'shrink-0 text-[length:calc(var(--dcf-control-height)*4/9)]',
  chevron:
    'dcf-menu-chevron ml-auto shrink-0 text-[length:calc(var(--dcf-control-height)*7/18)] transition-transform duration-200 motion-reduce:transition-none',
  separatorChevron:
    'shrink-0 text-[length:calc(var(--dcf-control-height)*7/18)] transition-transform duration-200 motion-reduce:transition-none',
  iconState: {
    active: 'text-menu-text',
    inactive: 'text-current',
  },
  chevronState: {
    active: 'text-menu-text',
    inactive: 'text-current',
  },
};

/**
 * @description Icon of an item without one, shown only in the collapsed rail.
 * @const MENU_FALLBACK_ICON
 * @type {string}
 * @memberOf module:lib/components/menu/theme
 */
export const MENU_FALLBACK_ICON = 'ti-file';
