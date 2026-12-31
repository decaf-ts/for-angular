/**
 * @module lib/components/form-elements/folder-input/theme
 * @description Theme of the folder input component.
 * @summary Holds the class slots consumed by {@link DcfFolderInputComponent}: the wrapper of the
 * kit input and its overlaid actions, the end padding reserved for those actions, the folder tree
 * panel (path, rows, states, footer and inline create row), the message lines and the read-only
 * branch. The field itself is a kit `ngx-decaf-input`, so its height, padding, text size, border,
 * focus, disabled and error look come from the input field theme; the panel values follow the
 * select and dropdown panels.
 */

/**
 * @description Size of the icons rendered inside the field actions and the tree panel
 * @summary Fraction of `--dcf-control-height`: 18px at the 36px control height.
 * @const FOLDER_INPUT_ICON_SIZE
 * @type {string}
 * @memberOf module:lib/components/form-elements/folder-input/theme
 */
export const FOLDER_INPUT_ICON_SIZE = 'calc(var(--dcf-control-height)*1/2)';

/**
 * @description Class map describing the visual contract of the folder input component
 * @summary Every slot is a plain Tailwind class string; a class that changes between palettes
 * carries its `dark:` counterpart in the same string.
 * @property {string} root - Column wrapper of the whole field.
 * @property {string} readonlyGroup - Wrapper of the read-only rendering branch.
 * @property {string} readonlyText - Static path text of the read-only branch.
 * @property {string} inputWrap - Positioning wrapper of the kit input and its overlaid actions.
 * @property {string} pickHost - Host of the folder chooser strip at the start of the field: the clear-button position and width formula.
 * @property {string} pickButton - Folder chooser strip look (same as the kit clear button: divider on its right, rounded left corners, colours, hover and focus).
 * @property {string} controlPick - Start padding appended to the kit input while the folder chooser strip shows (exact kit clear-button padding).
 * @property {string} controlOneAction - End padding appended to the kit input while the tree chevron shows, so the value never runs under it.
 * @property {string} actions - Absolutely positioned wrapper of the tree chevron at the end of the field, centred on the field.
 * @property {string} actionHost - Host layout of the tree chevron action button (flex, so the inner button has no line-height gap).
 * @property {string} actionButton - Tree chevron icon action at the end of the field, with a padded hit area.
 * @property {string} chevron - Always-applied chevron classes (rotation transition).
 * @property {string} chevronOpen - Rotation applied to the chevron while the folder tree is open.
 * @property {string} panel - Folder tree panel rendered in the flow of the page under the field.
 * @property {string} path - Clickable path bar on top of the panel.
 * @property {string} crumb - Clickable earlier step of the path.
 * @property {string} crumbLast - Current folder step of the path.
 * @property {string} crumbSeparator - Separator drawn between two path steps.
 * @property {string} listWrap - Wrapper of the tree states and the folder list, carrying `aria-busy` while loading.
 * @property {string} upHost - Full-width host of the row that goes up one folder.
 * @property {string} upRow - Row that goes up one folder.
 * @property {string} list - Scrollable list of folder rows.
 * @property {string} folderRow - Row wrapper of one folder: the name button and its enter chevron.
 * @property {string} folderHost - Layout classes of the host of the folder name button.
 * @property {string} folderName - Folder name button: the name chooses the folder.
 * @property {string} folderNameText - Text of the folder name button.
 * @property {string} folderIcon - Icon cell of a folder row.
 * @property {string} folderBadge - Small badge shown beside a folder name.
 * @property {string} enterButton - Chevron button at the end of a folder row that enters the folder.
 * @property {string} state - Centred loading, empty or error state inside the panel.
 * @property {string} skeletonRow - Decorative placeholder row shown while listing.
 * @property {string} [skeletonIcon] - Deprecated override applied to the loading icon placeholder.
 * @property {string} [skeletonBar] - Deprecated override applied to the loading name placeholder.
 * @property {string} notice - Note shown under a truncated folder list.
 * @property {string} footer - Bottom area of the panel: the actions row and the inline create row.
 * @property {string} footerActions - One-line row, aligned to the right, holding "Use this folder" and "New folder".
 * @property {string} createRow - Inline name field with create and cancel buttons.
 * @property {string} createHost - Flex layout classes of the host of the kit input used for the new folder name.
 * @property {string} button - `normal-case!` for the standard kit buttons inside the panel.
 * @property {string} error - Handler failure line rendered under the field.
 * @property {string} hint - Helper/hint text below the field.
 * @interface IFolderInputTheme
 * @memberOf module:lib/components/form-elements/folder-input/theme
 */
export interface IFolderInputTheme {
  readonly root: string;
  readonly readonlyGroup: string;
  readonly readonlyText: string;
  readonly inputWrap: string;
  readonly pickHost: string;
  readonly pickButton: string;
  readonly controlPick: string;
  readonly controlOneAction: string;
  readonly actions: string;
  readonly actionHost: string;
  readonly actionButton: string;
  readonly chevron: string;
  readonly chevronOpen: string;
  readonly panel: string;
  readonly path: string;
  readonly crumb: string;
  readonly crumbLast: string;
  readonly crumbSeparator: string;
  readonly listWrap: string;
  readonly upHost: string;
  readonly upRow: string;
  readonly list: string;
  readonly folderRow: string;
  readonly folderHost: string;
  readonly folderName: string;
  readonly folderNameText: string;
  readonly folderIcon: string;
  readonly folderBadge: string;
  readonly enterButton: string;
  readonly state: string;
  readonly skeletonRow: string;
  /**
   * @deprecated Override applied to the loading icon placeholder (`ngx-decaf-skeleton`). Prefer
   * theming `ngx-decaf-skeleton` or this component's `skeletonRow` slot.
   */
  readonly skeletonIcon?: string;
  /**
   * @deprecated Override applied to the loading name placeholder (`ngx-decaf-skeleton`). Prefer
   * theming `ngx-decaf-skeleton` or this component's `skeletonRow` slot.
   */
  readonly skeletonBar?: string;
  readonly notice: string;
  readonly footer: string;
  readonly footerActions: string;
  readonly createRow: string;
  readonly createHost: string;
  readonly button: string;
  readonly error: string;
  readonly hint: string;
}

/**
 * @description Theme of the folder input component
 * @summary Written with `as const satisfies IFolderInputTheme`, so the literal class strings
 * survive while the compiler checks the slot set.
 * @const folderInputTheme
 * @type {IFolderInputTheme}
 * @memberOf module:lib/components/form-elements/folder-input/theme
 */
export const folderInputTheme = {
  root: 'flex min-w-0 flex-col',
  readonlyGroup: 'space-y-1',
  readonlyText: 'text-sm text-gray-900 dark:text-gray-100 font-medium',
  inputWrap: 'relative flex w-full',
  pickHost:
    'absolute inset-y-px left-px z-10 flex w-[max(2rem,calc(var(--dcf-control-height)*8/9))] [&>div]:flex [&>div]:w-full',
  pickButton:
    'flex h-full w-full cursor-pointer items-center justify-center rounded-l-[calc(0.5rem-1px)] border-r border-gray-300 bg-transparent p-0 text-primary-shade hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-shade dark:border-gray-700 dark:text-primary-tint dark:hover:text-primary-tint dark:focus-visible:outline-primary-tint',
  controlPick: 'pl-[calc(max(2rem,calc(var(--dcf-control-height)*8/9))+0.75rem)]',
  controlOneAction: 'pr-[calc(var(--dcf-control-height)*5/9+1.25rem)]',
  actions: 'pointer-events-none absolute right-3 top-1/2 z-10 inline-flex -translate-y-1/2 items-center gap-0.5',
  actionHost: 'flex shrink-0 items-center',
  actionButton:
    'dcf-touch-target-hit pointer-events-auto flex size-[calc(var(--dcf-control-height)*5/9)] cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-shade disabled:cursor-not-allowed disabled:opacity-40 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white dark:focus-visible:outline-primary-tint',
  chevron: 'transition-transform motion-reduce:transition-none',
  chevronOpen: 'rotate-180',
  panel:
    'mt-1 flex min-w-0 flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg forced-colors:border-[CanvasText] dark:border-gray-700 dark:bg-gray-900',
  path: 'flex flex-wrap items-center gap-x-1 gap-y-0.5 border-b border-gray-200 px-3 py-2 text-sm dark:border-gray-700',
  crumb:
    'inline-flex cursor-pointer items-center rounded-sm border-0 bg-transparent px-1 py-0.5 text-sm text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-shade dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white dark:focus-visible:outline-primary-tint',
  crumbLast: 'inline-flex items-center px-1 py-0.5 text-sm font-medium text-gray-900 dark:text-white',
  crumbSeparator: 'select-none text-sm text-gray-500 dark:text-gray-400',
  listWrap: 'flex min-w-0 flex-col',
  upHost: 'flex w-full min-w-0 [&>div]:flex [&>div]:min-w-0 [&>div]:flex-1',
  upRow:
    'flex min-h-(--dcf-control-height) w-full cursor-pointer items-center gap-2 border-0 bg-transparent px-3 py-2 text-left text-sm text-gray-800 transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-shade disabled:cursor-not-allowed disabled:opacity-50 dark:text-white/90 dark:hover:bg-gray-800 dark:focus-visible:outline-primary-tint',
  list: 'm-0 flex max-h-60 list-none flex-col overflow-y-auto py-1',
  folderRow: 'flex w-full min-w-0 items-center gap-0.5',
  folderHost: 'flex min-w-0 flex-1 [&>div]:flex [&>div]:min-w-0 [&>div]:flex-1',
  folderName:
    'flex min-h-(--dcf-control-height) w-full min-w-0 cursor-pointer items-center gap-2 rounded-md border-0 bg-transparent px-3 py-2 text-left text-sm text-gray-800 transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-shade dark:text-white/90 dark:hover:bg-gray-800 dark:focus-visible:outline-primary-tint',
  folderNameText: 'min-w-0 flex-1 truncate',
  folderIcon: 'flex shrink-0 items-center justify-center text-gray-500 dark:text-gray-400',
  folderBadge:
    'inline-flex shrink-0 items-center rounded-full border border-gray-200 px-2 py-0.5 text-xs font-medium text-gray-500 dark:border-gray-700 dark:text-gray-400',
  enterButton:
    'inline-flex min-h-(--dcf-control-height) shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent px-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-shade dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white dark:focus-visible:outline-primary-tint',
  state:
    'flex flex-col items-center justify-center gap-2 px-3 py-3 text-center text-sm text-gray-500 dark:text-gray-400',
  skeletonRow: 'flex min-h-(--dcf-control-height) items-center gap-2 px-3',
  notice: 'm-0 px-3 py-1 text-xs text-gray-500 dark:text-gray-400',
  footer: 'flex flex-col gap-2 border-t border-gray-200 p-2 dark:border-gray-700',
  footerActions: 'flex flex-wrap items-center justify-end gap-2',
  createRow: 'flex w-full min-w-0 items-center gap-2',
  createHost: 'flex min-w-24 flex-1',
  button: 'normal-case!',
  error: 'm-0 mt-1 text-xs font-semibold break-words text-error-600 dark:text-error-400',
  hint: 'mt-1 text-xs text-gray-500 dark:text-gray-400',
} as const satisfies IFolderInputTheme;
