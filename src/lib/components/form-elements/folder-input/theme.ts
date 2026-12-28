/**
 * @module lib/components/form-elements/folder-input/theme
 * @description Theme of the folder input component.
 * @summary Holds the class slots consumed by {@link DcfFolderInputComponent}: the field row
 * that draws the border and the focus, the inner text input, the in-row icon buttons, the
 * folder tree panel (path, rows, states, footer and inline create row), the message lines and
 * the read-only branch.
 */

/**
 * @description State of the folder input field row
 * @summary Drives the border, focus ring and surface applied to the row wrapping the text input
 * and its two icon buttons.
 * @typedef FolderInputRowState
 * @memberOf module:lib/components/form-elements/folder-input/theme
 */
export type FolderInputRowState = 'default' | 'success' | 'error' | 'disabled';

/**
 * @description Size of the icons rendered inside the field row and the tree panel
 * @summary Fraction of `--dcf-control-height`: 18px at the 36px control height.
 * @const FOLDER_INPUT_ICON_SIZE
 * @type {string}
 * @memberOf module:lib/components/form-elements/folder-input/theme
 */
export const FOLDER_INPUT_ICON_SIZE = 'calc(var(--dcf-control-height)*1/2)';

/**
 * @description Class map describing the visual contract of the folder input component
 * @summary Every slot is a plain Tailwind class string or a record keyed by a local union; a
 * class that changes between palettes carries its `dark:` counterpart in the same string.
 * @property {string} root - Column wrapper of the whole field.
 * @property {string} readonlyGroup - Wrapper of the read-only rendering branch.
 * @property {string} readonlyText - Static path text of the read-only branch.
 * @property {string} row - Row that draws the field border and the focus ring around the text input and its icon buttons.
 * @property {Readonly<Record<FolderInputRowState, string>>} rowState - Border, surface and focus classes per field state.
 * @property {string} input - Inner text input: no border and no focus indicator of its own (the row owns both).
 * @property {string} actions - Wrapper of the two in-row icon buttons at the end of the row.
 * @property {string} actionButton - In-row icon button (open folder and chevron), with a padded hit area.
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
 * @property {string} skeletonIcon - Pulsing icon placeholder of a loading row.
 * @property {string} skeletonBar - Pulsing name placeholder of a loading row.
 * @property {string} notice - Note shown under a truncated folder list.
 * @property {string} footer - Bottom area of the panel: the use action and the new folder row.
 * @property {string} createRow - Inline name field with create and cancel buttons.
 * @property {string} createInput - Name input of the inline new folder row.
 * @property {string} button - `normal-case!` for the standard buttons inside the panel.
 * @property {string} error - Handler failure line rendered under the field.
 * @property {string} hint - Helper/hint text below the field.
 * @interface IFolderInputTheme
 * @memberOf module:lib/components/form-elements/folder-input/theme
 */
export interface IFolderInputTheme {
  readonly root: string;
  readonly readonlyGroup: string;
  readonly readonlyText: string;
  readonly row: string;
  readonly rowState: Readonly<Record<FolderInputRowState, string>>;
  readonly input: string;
  readonly actions: string;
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
  readonly skeletonIcon: string;
  readonly skeletonBar: string;
  readonly notice: string;
  readonly footer: string;
  readonly createRow: string;
  readonly createInput: string;
  readonly button: string;
  readonly error: string;
  readonly hint: string;
}

/** Shared default palette of the row and its focus ring (default and success states). */
const ROW_DEFAULT =
  'border-gray-300 bg-transparent focus-within:border-primary-500 focus-within:ring-primary-500/20 dark:border-gray-700 dark:bg-gray-900 dark:focus-within:border-primary-300';

/**
 * @description Theme of the folder input component
 * @summary Written with `as const satisfies`, so the `rowState` map covers every
 * {@link FolderInputRowState} member while the literal class strings survive.
 * @const folderInputTheme
 * @type {IFolderInputTheme}
 * @memberOf module:lib/components/form-elements/folder-input/theme
 */
export const folderInputTheme = {
  root: 'flex min-w-0 flex-col',
  readonlyGroup: 'space-y-1',
  readonlyText: 'text-[length:calc(var(--dcf-control-height)*7/18)] font-medium text-gray-900 dark:text-gray-100',
  row: 'flex min-h-(--dcf-control-height) w-full items-center gap-0.5 rounded-lg border px-1 shadow-theme-xs focus-within:outline-hidden focus-within:ring-3',
  rowState: {
    default: ROW_DEFAULT,
    success: ROW_DEFAULT,
    error:
      'border-error-500 bg-transparent focus-within:border-error-500 focus-within:ring-error-500/20 dark:border-error-500 dark:bg-gray-900 dark:focus-within:border-error-400',
    disabled: 'border-gray-300 bg-gray-100 opacity-40 dark:border-gray-700 dark:bg-gray-800',
  },
  input:
    'min-h-[calc(var(--dcf-control-height)-2px)] min-w-0 flex-1 border-0 bg-transparent px-2 py-0 text-[length:calc(var(--dcf-control-height)*7/18)] text-gray-800 outline-none placeholder:text-gray-500 dark:text-white/90 dark:placeholder:text-white/50',
  actions: 'flex shrink-0 items-center gap-0.5',
  actionButton:
    'dcf-touch-target-hit inline-flex size-[calc(var(--dcf-control-height)*5/9)] cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-gray-500 hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-shade disabled:cursor-not-allowed disabled:opacity-40 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white dark:focus-visible:outline-primary-tint',
  chevron: 'transition-transform motion-reduce:transition-none',
  chevronOpen: 'rotate-180',
  panel:
    'mt-1 flex min-w-0 flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-theme-sm dark:border-gray-700 dark:bg-gray-900',
  path: 'flex flex-wrap items-center gap-x-1 gap-y-0.5 border-b border-gray-200 px-2 py-2 text-xs dark:border-gray-700',
  crumb:
    'inline-flex cursor-pointer items-center rounded-sm border-0 bg-transparent px-1 py-0.5 text-xs text-gray-500 hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-shade dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white dark:focus-visible:outline-primary-tint',
  crumbLast: 'inline-flex items-center px-1 py-0.5 text-xs font-medium text-gray-900 dark:text-white',
  crumbSeparator: 'select-none text-xs text-gray-500 dark:text-gray-400',
  listWrap: 'flex min-w-0 flex-col',
  upHost: 'flex w-full min-w-0 [&>div]:flex [&>div]:min-w-0 [&>div]:flex-1',
  upRow:
    'flex min-h-(--dcf-control-height) w-full cursor-pointer items-center gap-2 border-0 bg-transparent px-3 text-left text-[length:calc(var(--dcf-control-height)*7/18)] text-gray-700 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-shade disabled:cursor-not-allowed disabled:opacity-40 dark:text-gray-300 dark:hover:bg-gray-800 dark:focus-visible:outline-primary-tint',
  list: 'm-0 flex max-h-72 list-none flex-col py-1',
  folderRow: 'flex w-full min-w-0 items-center gap-0.5 px-1',
  folderHost: 'flex min-w-0 flex-1 [&>div]:flex [&>div]:min-w-0 [&>div]:flex-1',
  folderName:
    'flex min-h-(--dcf-control-height) w-full min-w-0 cursor-pointer items-center gap-2 rounded-md border-0 bg-transparent px-2 text-left text-[length:calc(var(--dcf-control-height)*7/18)] text-gray-800 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-shade dark:text-white/90 dark:hover:bg-gray-800 dark:focus-visible:outline-primary-tint',
  folderNameText: 'min-w-0 flex-1 truncate',
  folderIcon: 'flex shrink-0 items-center justify-center text-gray-500 dark:text-gray-400',
  folderBadge:
    'inline-flex shrink-0 items-center rounded-full border border-gray-200 px-2 text-xs text-gray-500 dark:border-gray-700 dark:text-gray-400',
  enterButton:
    'inline-flex min-h-(--dcf-control-height) shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent px-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-shade dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white dark:focus-visible:outline-primary-tint',
  state:
    'flex flex-col items-center justify-center gap-2 px-3 py-3 text-center text-xs text-gray-500 dark:text-gray-400',
  skeletonRow: 'flex min-h-(--dcf-control-height) items-center gap-2 px-3',
  skeletonIcon:
    'size-[calc(var(--dcf-control-height)*4/9)] shrink-0 animate-pulse rounded bg-gray-200 motion-reduce:animate-none dark:bg-gray-700',
  skeletonBar: 'h-3 w-32 max-w-[60%] animate-pulse rounded bg-gray-200 motion-reduce:animate-none dark:bg-gray-700',
  notice: 'm-0 px-3 py-1 text-xs text-gray-500 dark:text-gray-400',
  footer: 'flex flex-col items-start gap-2 border-t border-gray-200 p-2 dark:border-gray-700',
  createRow: 'flex w-full min-w-0 flex-wrap items-center gap-2',
  createInput:
    'min-h-[calc(var(--dcf-control-height)*8/9)] min-w-24 flex-1 rounded-md border border-gray-300 bg-transparent px-2.5 text-[length:calc(var(--dcf-control-height)*7/18)] text-gray-800 placeholder:text-gray-500 focus:outline-hidden focus:border-primary-500 focus:ring-3 focus:ring-primary-500/20 dark:border-gray-700 dark:text-white/90 dark:placeholder:text-white/50 dark:focus:border-primary-300',
  button: 'normal-case!',
  error: 'm-0 mt-1 text-xs font-semibold break-words text-error-600 dark:text-error-400',
  hint: 'mt-1 text-xs text-gray-500 dark:text-gray-400',
} as const satisfies IFolderInputTheme;
