/**
 * @module diagrams/components/graph/components/graph-io-viewer/theme
 * @description Theme class map and types of the graph I/O viewer.
 */

/**
 * @description Class map of the graph I/O viewer.
 * @summary Every slot is a Tailwind utility string or a `--dcf-control-height` fraction. Light and
 * dark palettes are expressed through `dark:` utilities driven by `html.dcf-palette-dark`; the
 * component carries no stylesheet. The viewer follows the n8n run-data panel: a compact header
 * with underline mode tabs and a download action, tinted status banners, a bordered result
 * surface with a sticky-header table and a pagination footer.
 * @property {string} root - Viewer root column filling the inspection pane.
 * @property {string} panel - Body column below the header (active representation, banners and footer).
 * @property {string} header - Header row holding the title and the actions/mode tabs.
 * @property {string} title - Pane title caption.
 * @property {string} headerActions - Right-aligned group with the download action and mode tabs.
 * @property {string} modes - Underline mode tab strip (wraps inside narrow docks instead of overflowing).
 * @property {string} mode - Shared mode tab geometry and focus ring.
 * @property {string} modeActive - Selected mode tab (primary underline).
 * @property {string} modeInactive - Idle mode tab (muted text).
 * @property {string} toolbar - Search toolbar above the table/schema body.
 * @property {string} search - Search field group (field plus clear action).
 * @property {string} searchField - Width host of the kit search field.
 * @property {string} matchCount - Match counter beside the search field.
 * @property {string} downloadError - Error-tinted banner for a failed download.
 * @property {string} downloadErrorMessage - Message line inside the download error banner.
 * @property {string} downloadFallback - Warning-tinted banner for the on-screen download fallback.
 * @property {string} downloadFallbackMessage - Message line inside the fallback banner.
 * @property {string} truncated - Warning-tinted banner announcing a capped payload.
 * @property {string} truncatedMessage - Message line inside the truncated banner.
 * @property {string} empty - Empty-state placeholder line.
 * @property {string} emptySearch - Empty-state placeholder when a search matched no rows.
 * @property {string} body - Bordered scroll surface hosting the active representation.
 * @property {string} json - Pretty-printed JSON output block.
 * @property {string} raw - Raw text output block.
 * @property {string} table - Key/value and schema table.
 * @property {string} tableHead - Sticky table header row.
 * @property {string} tableHeadCell - Table header cell.
 * @property {string} tableCell - Table body cell.
 * @property {string} tableKey - Table key column cell.
 * @property {string} tableEmpty - Empty-value placeholder cell colour.
 * @property {string} tableTruncated - Truncation ellipsis chip in a table cell.
 * @property {string} tableCellTruncated - "truncated" caption chip in a table cell.
 * @property {string} schemaPath - Schema path cell (monospaced accent text).
 * @property {string} schemaType - Schema type cell.
 * @property {string} schemaPreview - Schema preview cell.
 * @property {string} schemaTruncated - Schema truncation marker.
 * @property {string} errorStack - Preformatted error stack block projected into the kit alert that replaces the value rendering.
 * @property {string} files - Binary files list.
 * @property {string} file - One binary file row.
 * @property {string} fileHeader - File name, metadata and action row.
 * @property {string} fileName - File name text.
 * @property {string} fileMeta - Media type and size text.
 * @property {string} filePath - Value path inside the payload.
 * @property {string} filePreview - Inline image/audio/video preview.
 * @property {string} pagination - Pagination footer row.
 * @property {string} paginationSummary - "Showing a-b of N" summary text.
 * @property {string} paginationControls - Previous/page/next control group.
 * @property {string} pageStatus - Current page / total pages text.
 * @property {string} pageSize - Rows-per-page selector row.
 * @property {string} pageSizeSelect - Width host of the page-size select.
 * @property {string} iconSize - Glyph size inside round icon buttons.
 * @interface IGraphIoViewerTheme
 * @memberOf module:diagrams/components/graph/components/graph-io-viewer/theme
 */
export interface IGraphIoViewerTheme {
  readonly root: string;
  readonly panel: string;
  readonly header: string;
  readonly title: string;
  readonly headerActions: string;
  readonly modes: string;
  readonly mode: string;
  readonly modeActive: string;
  readonly modeInactive: string;
  readonly toolbar: string;
  readonly search: string;
  readonly searchField: string;
  readonly matchCount: string;
  readonly downloadError: string;
  readonly downloadErrorMessage: string;
  readonly downloadFallback: string;
  readonly downloadFallbackMessage: string;
  readonly truncated: string;
  readonly truncatedMessage: string;
  readonly empty: string;
  readonly emptySearch: string;
  readonly body: string;
  readonly json: string;
  readonly raw: string;
  readonly table: string;
  readonly tableHead: string;
  readonly tableHeadCell: string;
  readonly tableCell: string;
  readonly tableKey: string;
  readonly tableEmpty: string;
  readonly tableTruncated: string;
  readonly tableCellTruncated: string;
  readonly schemaPath: string;
  readonly schemaType: string;
  readonly schemaPreview: string;
  readonly schemaTruncated: string;
  readonly errorStack: string;
  readonly files: string;
  readonly file: string;
  readonly fileHeader: string;
  readonly fileName: string;
  readonly fileMeta: string;
  readonly filePath: string;
  readonly filePreview: string;
  readonly pagination: string;
  readonly paginationSummary: string;
  readonly paginationControls: string;
  readonly pageStatus: string;
  readonly pageSize: string;
  readonly pageSizeSelect: string;
  readonly iconSize: string;
}

/**
 * @description Tailwind class strings used by the graph I/O viewer.
 * @const graphIoViewerTheme
 * @type {IGraphIoViewerTheme}
 * @memberOf module:diagrams/components/graph/components/graph-io-viewer/theme
 */
export const graphIoViewerTheme = {
  root: 'flex h-full min-h-0 w-full min-w-0 flex-col gap-2',
  panel: 'flex min-h-0 min-w-0 flex-1 flex-col gap-2',
  header: 'flex min-w-0 flex-wrap items-center justify-between gap-2',
  title: 'm-0 text-xs font-semibold uppercase tracking-[0.08em] text-gray-500 dark:text-gray-400',
  headerActions: 'ml-auto flex min-w-0 max-w-full flex-wrap items-center gap-2',
  modes:
    'flex min-w-0 max-w-full flex-wrap items-center gap-1 border-b border-gray-200 dark:border-gray-700',
  mode:
    'inline-flex min-h-(--dcf-control-height) items-center border-b-2 px-2 text-[length:calc(var(--dcf-control-height)*7/18)] ' +
    'font-medium uppercase tracking-[0.04em] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ' +
    'focus-visible:outline-primary-500 dark:focus-visible:outline-primary-300',
  modeActive: 'border-primary-500 text-primary-700 dark:border-primary-400 dark:text-primary-300',
  modeInactive: 'border-transparent text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white',
  toolbar: 'flex flex-wrap items-center justify-between gap-2',
  search: 'flex min-w-0 flex-1 flex-wrap items-center gap-2',
  searchField: 'min-w-32 max-w-64 flex-1 basis-40',
  matchCount: 'text-xs text-gray-500 tabular-nums whitespace-nowrap dark:text-gray-400',
  downloadError:
    'flex items-center gap-2 rounded-lg border border-error-300 bg-error-50 px-3 py-2 ' +
    'dark:border-error-500/40 dark:bg-error-500/15',
  downloadErrorMessage: 'text-xs text-error-700 dark:text-error-400',
  downloadFallback:
    'flex items-center gap-2 rounded-lg border border-warning-300 bg-warning-50 px-3 py-2 ' +
    'dark:border-warning-500/40 dark:bg-warning-500/15',
  downloadFallbackMessage: 'text-xs text-warning-800 dark:text-warning-300',
  truncated:
    'flex flex-wrap items-center justify-between gap-2 rounded-lg border border-warning-300 bg-warning-50 ' +
    'px-3 py-2 dark:border-warning-500/40 dark:bg-warning-500/15',
  truncatedMessage: 'text-xs text-warning-800 dark:text-warning-300',
  empty: 'm-0 px-3 py-3 text-xs text-gray-500 dark:text-gray-400',
  emptySearch: 'text-center',
  body:
    'min-h-0 flex-1 overflow-auto rounded-lg border border-gray-200 bg-white ' +
    'dark:border-gray-700 dark:bg-gray-900',
  json:
    'm-0 p-3 font-mono text-xs leading-5 text-gray-800 break-words whitespace-pre-wrap ' +
    'dark:text-gray-100',
  raw:
    'm-0 p-3 font-mono text-xs leading-5 text-gray-800 break-words whitespace-pre-wrap ' +
    'dark:text-gray-100',
  table: 'w-full border-collapse text-xs',
  tableHead: 'sticky top-0 z-10 bg-gray-50 dark:bg-gray-800',
  tableHeadCell:
    'border-b border-gray-200 px-3 py-2 text-left text-xs font-semibold uppercase tracking-[0.08em] ' +
    'text-gray-500 dark:border-gray-700 dark:text-gray-400',
  tableCell:
    'border-b border-gray-100 px-3 py-2 align-top text-gray-700 break-words dark:border-gray-800 ' +
    'dark:text-gray-300',
  tableKey:
    'max-w-40 overflow-hidden text-ellipsis whitespace-nowrap font-semibold text-primary-700 ' +
    'dark:text-primary-300',
  tableEmpty: 'text-gray-500 dark:text-gray-400',
  tableTruncated:
    'ml-1 inline-block rounded bg-warning-100 px-1 text-xs font-semibold text-warning-800 ' +
    'dark:bg-warning-500/20 dark:text-warning-300',
  tableCellTruncated:
    'ml-1 inline-block rounded bg-warning-100 px-1 text-xs font-semibold uppercase text-warning-800 ' +
    'dark:bg-warning-500/20 dark:text-warning-300',
  schemaPath: 'font-mono text-xs text-primary-700 break-words dark:text-primary-300',
  schemaType:
    'text-xs uppercase tracking-[0.04em] whitespace-nowrap text-gray-500 dark:text-gray-400',
  schemaPreview: 'text-xs text-gray-700 break-words dark:text-gray-300',
  schemaTruncated: 'ml-1 font-semibold text-warning-800 dark:text-warning-300',
  errorStack:
    'm-0 max-h-96 overflow-auto font-mono text-xs break-words whitespace-pre-wrap select-text ' +
    'text-error-700 dark:text-error-400',
  files: 'm-0 flex list-none flex-col gap-2 overflow-auto p-3',
  file:
    'flex flex-col gap-1 border-b border-dashed border-gray-200 pb-2 text-xs ' +
    'last:border-b-0 last:pb-0 dark:border-gray-700',
  fileHeader: 'flex flex-wrap items-baseline gap-x-2 gap-y-1',
  fileName: 'min-w-32 basis-auto font-semibold break-words text-gray-900 dark:text-gray-100',
  fileMeta:
    'min-w-0 flex-1 basis-40 break-words text-gray-500 tabular-nums dark:text-gray-400',
  filePath: 'font-mono text-xs text-gray-500 break-words dark:text-gray-400',
  filePreview: 'max-h-56 max-w-full self-start rounded object-contain',
  pagination:
    'flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 pt-2 dark:border-gray-700',
  paginationSummary: 'text-xs text-gray-500 tabular-nums dark:text-gray-400',
  paginationControls: 'flex items-center gap-1',
  pageStatus: 'text-xs text-gray-700 tabular-nums whitespace-nowrap dark:text-gray-300',
  pageSize: 'inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400',
  pageSizeSelect: 'w-24',
  iconSize: 'calc(var(--dcf-control-height)*5/9)',
} as const satisfies IGraphIoViewerTheme;

/**
 * @description Consumer `theme` override applied to the kit `ngx-decaf-alert` that renders run
 * errors, shared by the I/O viewer error pane and the node-view debug failure alert.
 * @summary The alert keeps its icon badge, colors and dark palette; only the surface loses its
 * border and shadow, the baseline row aligns the icon to the top and the content drops the
 * vertical divider line. Merged one level deep into the alert theme through the alert `theme`
 * input.
 * @const graphIoErrorAlertTheme
 * @memberOf module:diagrams/components/graph/components/graph-io-viewer/theme
 */
export const graphIoErrorAlertTheme = {
  base: 'dcf-alert flex w-full p-4 text-gray-500 bg-white rounded-lg dark:text-gray-400 dark:bg-gray-800',
  border: {
    neutral: 'border-0',
  },
  layout: {
    baseline: 'flex-row items-start',
    stacked: 'relative flex-col items-start',
  },
  content: {
    divider: 'alert-content ms-2.5 text-sm flex-1 min-w-0 ps-3.5',
    plain: 'alert-content ms-3 text-sm flex-1 min-w-0',
    stacked: 'alert-content text-sm flex-1 min-w-0',
  },
} as const;
