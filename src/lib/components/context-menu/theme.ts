/**
 * @module lib/components/context-menu/theme
 * @description Types and Tailwind class map of the context menu component.
 * @summary Holds the menu item, action, row-state and theme contracts consumed by
 * {@link DcfContextMenuComponent} and its consumers. Every color in the class map reads a library
 * token (`--dcf-border-color`, `--dcf-color-surface`, `--dcf-text-color`,
 * `--dcf-color-text-muted`, `--dcf-color-surface-hover`, `--dcf-color-danger-text`), so an
 * application re-themes the menu by overriding the token and never the `theme`.
 */

/**
 * @description Attribute that keeps the browser context menu on an element inside the area.
 * @summary Put it on an element (a form field, a text selection container) inside the projected
 * area; a right click on it or on its descendants leaves the native browser menu untouched.
 * @const CONTEXT_MENU_NATIVE_ATTRIBUTE
 * @type {string}
 * @memberOf module:lib/components/context-menu/theme
 */
export const CONTEXT_MENU_NATIVE_ATTRIBUTE = 'data-dcf-native-context-menu';

/**
 * @description A point of the window, in CSS pixels.
 * @interface IContextMenuPoint
 * @memberOf module:lib/components/context-menu/theme
 */
export interface IContextMenuPoint {
  /** Horizontal coordinate from the left edge of the viewport. */
  readonly x: number;
  /** Vertical coordinate from the top edge of the viewport. */
  readonly y: number;
}

/**
 * @description Preferred side of the first box of the menu.
 * @typedef ContextMenuPlacement
 * @memberOf module:lib/components/context-menu/theme
 */
export type ContextMenuPlacement = 'bottom' | 'top';

/**
 * @description Second action at the end of a row.
 * @interface IContextMenuAction
 * @memberOf module:lib/components/context-menu/theme
 */
export interface IContextMenuAction {
  /** Icon name. */
  readonly icon: string;
  /** Translation key of its name. */
  readonly label: string;
  /** Values of the translation. */
  readonly params?: Readonly<Record<string, string>>;
  /** Given, the action is a switch: `label` then stays the same on and off. */
  readonly pressed?: boolean;
}

/**
 * @description One row of the menu.
 * @summary Date-driven row: every field is read on each change detection, so the list may change
 * while the menu is open.
 * @interface IContextMenuItem
 * @memberOf module:lib/components/context-menu/theme
 */
export interface IContextMenuItem {
  /** Unique in the whole menu; ends the `data-context-menu-row` attribute of the row. */
  readonly id: string;
  /** Translation key, or the text itself with `literal`. */
  readonly label: string;
  /** `label` is a name of the user or of the machine: shown as it is. */
  readonly literal?: boolean;
  /** Icon name, or an image address (`data:`, `blob:`, `http(s):` or a path). */
  readonly icon?: string;
  /** Tooltip of the row; by default the literal label. */
  readonly title?: string;
  /** Danger text and icon colour. */
  readonly danger?: boolean;
  /** Draws a divider above this row. */
  readonly separatorBefore?: boolean;
  /** Disables the row and skips it in the keyboard and pointer handling. */
  readonly disabled?: boolean;
  /** Given, the row is a choice of a selector: a checkbox (`menuitemcheckbox`) or a radio (`menuitemradio` with `radio`). */
  readonly checked?: boolean;
  /** With `checked`, the row is a radio choice of a group (`menuitemradio`). */
  readonly radio?: boolean;
  /** Rows of the box that opens beside this one. */
  readonly children?: readonly IContextMenuItem[];
  /** Second action drawn at the end of the row. */
  readonly action?: IContextMenuAction;
  /** One letter that runs this row while the menu is open, without Ctrl, Alt or Meta. */
  readonly key?: string;
}

/**
 * @description State of one row, handed to a projected row template.
 * @interface IContextMenuRowState
 * @memberOf module:lib/components/context-menu/theme
 */
export interface IContextMenuRowState {
  /** The row is the current one: pointed by the search field or with its submenu box open. */
  readonly active: boolean;
  /** The row is disabled. */
  readonly disabled: boolean;
  /** The checked state when the row is a choice; `undefined` for a plain action. */
  readonly checked?: boolean;
  /** The row opens a submenu box. */
  readonly hasChildren: boolean;
  /** Depth of the box that holds the row: `0` is the first box. */
  readonly level: number;
}

/**
 * @description Template context of a projected row (`<ng-template #row let-item let-state="state">`).
 * @interface IContextMenuRowContext
 * @memberOf module:lib/components/context-menu/theme
 */
export interface IContextMenuRowContext {
  /** The row item. */
  readonly $implicit: IContextMenuItem;
  /** The state of the row. */
  readonly state: IContextMenuRowState;
}

/**
 * @description Class map describing the visual contract of the context menu component.
 * @summary Every slot is a plain Tailwind class string or a state record; colors read the
 * `--dcf-*` tokens, so a consumer re-themes through the token. Strings never contain double spaces.
 * @property {string} mark - Zero-size anchor the library dropdown is placed against.
 * @property {string} panel - First box surface, layout and scroll cap.
 * @property {string} panelTop - First box when `placement` is `"top"`: the same box above the trigger.
 * @property {string} submenu - Box opened beside a row with `children`.
 * @property {string} side - Added to `submenu` on a first box beside an anchor: the popover defaults off, the text of `panel`.
 * @property {string} row - Wrapper of one row and its optional action.
 * @property {string} item - The row button.
 * @property {string} text - Colour of the text of a row; `danger` takes its place.
 * @property {string} danger - Colour of a danger row.
 * @property {string} idle - Background of a row at rest.
 * @property {string} active - Background of the row the search field points at.
 * @property {string} icon - Leading icon slot.
 * @property {string} image - Leading image inside the icon slot.
 * @property {string} label - Row label; wraps and is never cut.
 * @property {string} trail - Trailing check and chevron colour.
 * @property {string} key - Shortcut key badge.
 * @property {string} action - Second action button at the end of a row.
 * @property {string} actionSpace - Space kept at the end of a row when another row has an action.
 * @property {string} divider - Separator line.
 * @property {string} searchWrap - Wrapper of the search field and its magnifier.
 * @property {string} searchGlyph - Magnifier glyph of the search field.
 * @property {string} search - Search field.
 * @property {string} list - Scrollable listbox under the search field.
 * @property {string} empty - Empty-result message.
 * @interface IContextMenuTheme
 * @memberOf module:lib/components/context-menu/theme
 */
export interface IContextMenuTheme {
  readonly mark: string;
  readonly panel: string;
  /** The first box when `placement` is `"top"`: the same box above the trigger. */
  readonly panelTop: string;
  readonly submenu: string;
  /** Added to `submenu` on a first box beside an anchor: the popover defaults off, the text of `panel`. */
  readonly side: string;
  readonly row: string;
  readonly item: string;
  /** Colour of the text of a row; `danger` takes its place. */
  readonly text: string;
  readonly danger: string;
  /** Background of a row; `active` takes its place on the row the search field points at. */
  readonly idle: string;
  readonly active: string;
  readonly icon: string;
  readonly image: string;
  readonly label: string;
  readonly trail: string;
  readonly key: string;
  readonly action: string;
  readonly actionSpace: string;
  readonly divider: string;
  /** Wrapper of the search field and its magnifier. */
  readonly searchWrap: string;
  readonly searchGlyph: string;
  readonly search: string;
  readonly list: string;
  readonly empty: string;
}

/**
 * @description Default class map of the context menu: library tokens only.
 * @const contextMenuTheme
 * @type {IContextMenuTheme}
 * @memberOf module:lib/components/context-menu/theme
 */
export const contextMenuTheme = {
  // Where the menu opens from: it takes no click, the box inside it does.
  mark: 'pointer-events-none fixed z-50 m-0 border-0 bg-transparent p-0',
  panel:
    'pointer-events-auto absolute top-full z-50 mt-1 flex max-h-[min(20rem,calc(100dvh-1rem))] w-64 max-w-[calc(100vw-1rem)] flex-col gap-0.5 overflow-x-hidden overflow-y-auto overscroll-contain rounded-[10px] border border-[var(--dcf-border-color)] bg-[var(--dcf-color-surface)] p-1.5 text-[length:calc(var(--dcf-control-height)*7/18)] text-[var(--dcf-text-color)] shadow-lg',
  panelTop:
    'pointer-events-auto absolute bottom-full z-50 mb-1 flex max-h-[min(20rem,calc(100dvh-1rem))] w-64 max-w-[calc(100vw-1rem)] flex-col gap-0.5 overflow-x-hidden overflow-y-auto overscroll-contain rounded-[10px] border border-[var(--dcf-border-color)] bg-[var(--dcf-color-surface)] p-1.5 text-[length:calc(var(--dcf-control-height)*7/18)] text-[var(--dcf-text-color)] shadow-lg',
  submenu:
    'fixed z-50 flex max-h-[calc(100dvh-0.5rem)] w-64 max-w-[calc(100vw-0.5rem)] flex-col gap-0.5 overflow-x-hidden overflow-y-auto overscroll-contain rounded-[10px] border border-[var(--dcf-border-color)] bg-[var(--dcf-color-surface)] p-1.5 text-[length:calc(var(--dcf-control-height)*7/18)] text-[var(--dcf-text-color)] shadow-lg',
  side: 'inset-auto m-0 text-[length:calc(var(--dcf-control-height)*7/18)]',
  row: 'flex w-full min-w-0 shrink-0 items-center gap-0.5',
  item: 'flex min-h-(--dcf-control-height) min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-md border-0 px-2 py-1.5 text-left outline-hidden hover:bg-[var(--dcf-color-surface-hover)] focus-visible:bg-[var(--dcf-color-surface-hover)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--dcf-color-primary)] aria-expanded:bg-[var(--dcf-color-surface-hover)] disabled:cursor-not-allowed disabled:opacity-50',
  text: 'text-[var(--dcf-text-color)]',
  danger: 'text-[var(--dcf-color-danger-text)]',
  idle: 'bg-transparent',
  active: 'bg-[var(--dcf-color-surface-hover)]',
  icon: 'inline-flex size-[calc(var(--dcf-control-height)*4/9)] shrink-0 items-center justify-center overflow-hidden',
  image: 'size-[calc(var(--dcf-control-height)*4/9)] object-contain',
  label: 'min-w-0 flex-1 whitespace-normal break-words',
  trail: 'inline-flex shrink-0 text-[var(--dcf-color-text-muted)]',
  key: 'inline-flex min-w-[calc(var(--dcf-control-height)*4/9)] shrink-0 items-center justify-center rounded border border-[var(--dcf-border-color)] px-1 text-[length:calc(var(--dcf-control-height)*5/18)] leading-none text-[var(--dcf-color-text-muted)] uppercase',
  action:
    'inline-flex size-[calc(var(--dcf-control-height)*2/3)] shrink-0 cursor-pointer items-center justify-center rounded border-0 bg-transparent text-[var(--dcf-color-text-muted)] outline-hidden hover:bg-[var(--dcf-color-surface-hover)] hover:text-[var(--dcf-text-color)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--dcf-color-primary)]',
  actionSpace: 'size-[calc(var(--dcf-control-height)*2/3)] shrink-0',
  divider: 'my-1 h-px shrink-0 bg-[var(--dcf-border-color)]',
  searchWrap: 'relative mb-1 flex w-full shrink-0 items-center',
  searchGlyph:
    'pointer-events-none absolute left-2.5 top-1/2 z-10 inline-flex -translate-y-1/2 text-[length:calc(var(--dcf-control-height)*7/18)] text-[var(--dcf-color-text-muted)]',
  search:
    'h-(--dcf-control-height) w-full min-w-0 shrink-0 rounded-lg border border-transparent bg-[var(--dcf-color-surface-hover)] pl-[calc(var(--dcf-control-height)*8/9)] pr-3 text-[length:calc(var(--dcf-control-height)*7/18)] text-[var(--dcf-text-color)] outline-hidden placeholder:text-[var(--dcf-color-text-muted)] focus:border-primary-500 focus:ring-3 focus:ring-primary-500/20 focus:outline-hidden dark:focus:border-primary-300',
  list: 'flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto overscroll-contain',
  empty: 'm-0 shrink-0 px-2 py-1.5 text-[var(--dcf-color-text-muted)]',
} as const satisfies IContextMenuTheme;
