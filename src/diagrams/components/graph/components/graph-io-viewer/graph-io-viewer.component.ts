/**
 * @module for-angular/graph/components/graph-io-viewer
 * @summary Reusable JSON / table / raw viewer for node I/O inspection.
 * @description Renders an arbitrary value with three toggleable representations
 * (JSON tree, key/value table, raw text). Used for both inputs (right pane)
 * and outputs/error (left pane) of the node inspection split view.
 *
 * SAA-722: the rendered payload is capped at a configurable byte/line limit
 * (default 256 KB / 2000 lines, {@link GRAPH_IO_PANEL_LIMIT}) so a large run
 * payload can never overflow the browser, and a download action fetches the entire
 * untruncated payload from the server run detail endpoint.
 */
import { Component, computed, inject, input, signal } from '@angular/core';
import {
  DcfAlertComponent,
  DcfButtonComponent,
  DcfIconComponent,
  DcfInputFieldComponent,
  DcfSelectComponent,
} from '@decaf-ts/for-angular';
import type { SelectOption } from '@decaf-ts/for-angular';
import {
  GRAPH_IO_PANEL_LIMIT,
  GRAPH_IO_PANEL_LIMIT_DEFAULT,
  type GraphIoPanelLimit,
} from '../../tokens/graph-configuration.tokens';
import { GraphRunClient } from '../../runs/GraphRunClient';
import { isGraphBinaryPayload, isGraphBinaryReference } from '@decaf-ts/as-graph/shared';
import { GRAPH_BACKEND_URL } from '../../execution/GraphExecutionService';
import { GraphTranslateService } from '../../i18n/graph-translate.service';
import type { IGraphIoViewerTheme } from './theme';
import { graphIoErrorAlertTheme, graphIoViewerTheme } from './theme';

/**
 * View representation selected in the I/O viewer, rendered as toggle buttons
 * in the panel header. `json` (default) is pretty-printed JSON; `table` renders
 * a key/value row grid for records and arrays; `schema` renders the value's
 * structure as a path/type/value tree (n8n NDV parity, UI4); `raw` is the
 * untouched text form; `binary` lists store-backed files.
 *
 * SAA-2601: `schema` was added alongside search and pagination for the run-data
 * viewer modes acceptance (plan item P1-12).
 */
export type GraphIoViewMode = 'json' | 'table' | 'schema' | 'raw' | 'binary';

/** Modes rendered as toggle buttons, in display order. */
export const GRAPH_IO_VIEW_MODES: readonly GraphIoViewMode[] = ['json', 'table', 'schema', 'raw', 'binary'];

/** Row sizes offered by the run-data pagination control (n8n NDV parity). */
export const GRAPH_IO_PAGE_SIZES: readonly number[] = [10, 25, 50, 100];

/** Default table/schema page size; small enough to bound a large payload's DOM. */
export const GRAPH_IO_PAGE_SIZE_DEFAULT = 25;

/** Maximum schema nodes flattened for the schema view before it stops. */
export const GRAPH_IO_SCHEMA_NODE_LIMIT = 2000;

/** Maximum nesting depth flattened for the schema view. */
export const GRAPH_IO_SCHEMA_MAX_DEPTH = 8;

/** Node run payload field the viewer renders and downloads. */
export type GraphIoViewerField = 'inputs' | 'outputs';

/** Result of applying the byte/line cap to a rendered payload string. */
export interface GraphIoCapResult {
  /** The capped text safe to render. */
  text: string;
  /** Whether any content was dropped by the cap. */
  truncated: boolean;
  /** UTF-8 byte length of the capped text (aggregate table budget accounting). */
  bytes: number;
}

/**
 * Narrowing guard for plain object payloads (excludes `null` and arrays).
 *
 * @param value - The value to test.
 * @returns `true` when the value is a non-array object.
 */
function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Renders an arbitrary payload value as display text: primitives keep their
 * string form, objects/arrays are pretty-printed JSON, and circular or otherwise
 * unserializable values degrade to {@link String} instead of throwing.
 *
 * @param value - The value to render.
 * @returns The printable text form of the value.
 */
function printable(value: unknown): string {
  if (value === undefined) return 'undefined';
  if (value === null) return 'null';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  try {
    return JSON.stringify(value, null, 2) ?? String(value);
  } catch {
    return String(value);
  }
}

/**
 * Caps a rendered payload string to the configured byte and line limits
 * (SAA-722). The byte cap is applied first (so a single huge line cannot
 * overflow the DOM), then the line cap on the byte-capped text. Never mutates the
 * source; the full payload stays available for download.
 *
 * SAA-1432: the result also reports the capped text's UTF-8 byte length so table
 * mode can enforce one aggregate byte budget across all visible rows without
 * re-encoding each cell.
 *
 * @param text - The full printable payload.
 * @param limit - The configured byte/line cap.
 * @returns {GraphIoCapResult} The capped text, whether anything was dropped, and its byte length.
 */
export function graphIoCapText(text: string, limit: GraphIoPanelLimit): GraphIoCapResult {
  let capped = text;
  let truncated = false;
  let bytes = text.length;
  if (typeof TextEncoder !== 'undefined' && limit.bytes > 0) {
    const encoded = new TextEncoder().encode(capped);
    if (encoded.length > limit.bytes) {
      capped = new TextDecoder().decode(encoded.slice(0, limit.bytes));
      truncated = true;
      bytes = new TextEncoder().encode(capped).length;
    } else {
      bytes = encoded.length;
    }
  }
  if (limit.lines > 0) {
    const lines = capped.split('\n');
    if (lines.length > limit.lines) {
      capped = lines.slice(0, limit.lines).join('\n');
      truncated = true;
      bytes = typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(capped).length : capped.length;
    }
  }
  return { text: capped, truncated, bytes };
}
/**
 * Key stamped on payload objects whose content was capped for display, so
 * consumers can tell truncated views apart from full payloads.
 *
 * SAA-1432 R3: the marker is namespaced so it cannot collide with a real
 * payload key of the same name in a fallback export.
 * @category Graph
 */
export const GRAPH_IO_TRUNCATED_MARKER = '__graphIoTruncated';
/**
 * Substrings that identify a `TypeError` thrown by a failed fetch/transport
 * rather than by a client-side programming bug (SAA-1432 R4).
 */
const NETWORK_TYPE_ERROR_PATTERNS = [
  'failed to fetch',
  'fetch failed',
  'networkerror',
  'network error',
  'network request failed',
  'load failed',
  'connection refused',
  'connection reset',
  'connection closed',
  'socket hang up',
  'net::err_',
  'econnrefused',
  'econnreset',
  'econnaborted',
  'enotfound',
  'eai_again',
  'etimedout',
  'enetunreach',
  'err_network',
];
/**
 * Whether a `TypeError` carries a fetch/transport message, so a client-side
 * programming bug that also happens to be a `TypeError` is not misclassified as
 * a network failure (SAA-1432 R4).
 *
 * @param error - The `TypeError` to inspect.
 * @returns `true` when the message matches a known transport failure shape.
 */
function isNetworkTypeError(error: Error): boolean {
  if (error.name !== 'TypeError') return false;
  const message = (error.message ?? '').toLowerCase();
  return NETWORK_TYPE_ERROR_PATTERNS.some((pattern) => message.includes(pattern));
}
/**
 * Classifies an error as transport/backend-unavailability (name-, message-, or
 * errno-based) rather than a data problem, so the viewer treats it as a
 * recoverable fallback instead of surfacing a hard failure. `TypeError`s are
 * narrowed to fetch/transport messages (SAA-1432 R4) so a client bug falls
 * through to the announced `downloadError` path instead.
 *
 * @param error - The thrown value to classify.
 * @returns `true` when the error looks like a network/backend availability problem.
 * @category Graph
 */
export function isNetworkClassError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  if (
    error.name === 'GraphBackendUnavailableError' ||
    error.name === 'NetworkError' ||
    error.name === 'AbortError' ||
    error.name === 'TimeoutError' ||
    isNetworkTypeError(error)
  ) {
    return true;
  }
  const code = (error as { code?: unknown }).code;
  return typeof code === 'string' && /^(ECONN|ENOTFOUND|EAI_AGAIN|ETIMEDOUT|ENETUNREACH|ERR_NETWORK)/.test(code);
}
/**
 * Stamps a payload with {@link GRAPH_IO_TRUNCATED_MARKER} so downstream
 * consumers know the rendered value was capped and the full content must be
 * downloaded instead.
 *
 * @param payload - The truncated payload (any shape).
 * @returns A shallow copy carrying the truncation marker.
 * @category Graph
 */
export function markDownloadFallback(payload: unknown): unknown {
  if (isRecord(payload)) {
    return { ...payload, [GRAPH_IO_TRUNCATED_MARKER]: true };
  }
  return { [GRAPH_IO_TRUNCATED_MARKER]: true, value: payload };
}
/**
 * Sanitizes a string for safe use as a download filename segment.
 *
 * @param segment - Raw filename fragment (e.g. a node id).
 * @returns A filesystem-safe fragment, never empty.
 * @category Graph
 */
export function sanitizeFilenameSegment(segment: string): string {
  const sanitized = segment.replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^\.+/, '_');
  return sanitized || '_';
}

/**
 * One fully capped key/value row rendered in table mode.
 *
 * SAA-1432: both the key and the cell text are capped, each row reports its
 * rendered UTF-8 byte size, and `id` provides a render identity that stays
 * unique even when capped keys collide.
 */
interface GraphIoTableRow {
  /** Stable render identity for the `@for` track expression. */
  id: number;
  /** Capped display key. */
  key: string;
  /** Raw cell value, kept for empty-value checks. */
  value: unknown;
  /** Capped display text of the cell. */
  text: string;
  /** Whether the key was capped. */
  keyTruncated: boolean;
  /** Whether the cell text was capped. */
  textTruncated: boolean;
  /** Whether the key or the cell text was capped. */
  truncated: boolean;
  /** UTF-8 byte size of the rendered key and cell text. */
  bytes: number;
}

/**
 * One flattened entry rendered in the schema view: the value's structure as a
 * path/type/value row. Containers are included as their own row and then
 * descended into (SAA-2601, n8n NDV "Schema" parity).
 */
export interface GraphIoSchemaRow {
  /** Stable render identity for the `@for` track expression. */
  id: number;
  /** Dot/bracket path from the root (`(root)`, `user.name`, `items[0].id`). */
  path: string;
  /** Last path segment (`value` for the root). */
  key: string;
  /** Display type, with a size for containers (`object(3)`, `array(2)`). */
  type: string;
  /** Short value preview (`[3 items]`, `{2 keys}`, the clipped scalar, or a binary placeholder). */
  preview: string;
  /** Nesting depth from the root (0-based). */
  depth: number;
  /** Whether the entry is an object or array with children. */
  container: boolean;
  /** Whether children were skipped by the depth or node limit. */
  truncated: boolean;
}

/** Bounds applied while flattening a value into schema rows. */
export interface GraphIoSchemaOptions {
  /** Maximum nesting depth to descend (default {@link GRAPH_IO_SCHEMA_MAX_DEPTH}). */
  maxDepth?: number;
  /** Maximum rows to emit (default {@link GRAPH_IO_SCHEMA_NODE_LIMIT}). */
  maxNodes?: number;
}

/** Display type of a schema value, with a child count for containers. */
function graphIoSchemaTypeOf(value: unknown): string {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  if (isGraphBinaryReference(value) || isGraphBinaryPayload(value)) return 'binary';
  if (Array.isArray(value)) return `array(${value.length})`;
  if (isRecord(value)) return `object(${Object.keys(value).length})`;
  return typeof value;
}

/** Clips a schema preview so a large scalar cannot dominate the row. */
function clipSchemaPreview(text: string, max = 80): string {
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

/** Short, non-recursive preview of a schema value. */
function graphIoSchemaPreviewOf(value: unknown): string {
  if (Array.isArray(value)) return value.length ? `[${value.length} items]` : '[empty]';
  if (isGraphBinaryReference(value) || isGraphBinaryPayload(value)) {
    const size = formatGraphIoBytes(value.byteLength);
    return `[binary] ${value.fileName || 'file'} · ${value.mimeType}${size ? ` · ${size}` : ''}`;
  }
  if (isRecord(value)) {
    const keys = Object.keys(value).length;
    return keys ? `{${keys} keys}` : '{empty}';
  }
  return clipSchemaPreview(printable(value));
}

/**
 * Flattens a value into path/type/value schema rows, descending into objects
 * and arrays up to a depth and node budget so a large run payload cannot
 * produce an unbounded schema DOM (SAA-2601, UI4 large-payload risk). A row
 * whose children were skipped is flagged `truncated`.
 *
 * @param value - The value to describe.
 * @param options - Optional depth/node bounds.
 * @returns The flattened schema rows, root first.
 */
export function graphIoSchemaRowsOf(value: unknown, options: GraphIoSchemaOptions = {}): GraphIoSchemaRow[] {
  const maxDepth = options.maxDepth ?? GRAPH_IO_SCHEMA_MAX_DEPTH;
  const maxNodes = options.maxNodes ?? GRAPH_IO_SCHEMA_NODE_LIMIT;
  const rows: GraphIoSchemaRow[] = [];
  let nextId = 0;
  let stopped = false;

  const push = (path: string, key: string, current: unknown, depth: number, truncated: boolean): void => {
    if (rows.length >= maxNodes) {
      stopped = true;
      return;
    }
    rows.push({
      id: nextId++,
      path: path || '(root)',
      key,
      type: graphIoSchemaTypeOf(current),
      preview: graphIoSchemaPreviewOf(current),
      depth,
      container: Array.isArray(current) || isRecord(current),
      truncated,
    });
  };

  const walk = (current: unknown, path: string, key: string, depth: number): void => {
    if (stopped) return;
    const container = Array.isArray(current) || isRecord(current);
    const atDepthLimit = container && depth >= maxDepth;
    push(path, key, current, depth, atDepthLimit);
    if (!container || atDepthLimit) return;
    if (Array.isArray(current)) {
      for (let index = 0; index < current.length && !stopped; index += 1) {
        walk(current[index], `${path}[${index}]`, `[${index}]`, depth + 1);
      }
      return;
    }
    for (const [childKey, entry] of Object.entries(current as Record<string, unknown>)) {
      if (stopped) return;
      walk(entry, path ? `${path}.${childKey}` : childKey, childKey, depth + 1);
    }
  };

  walk(value, '', 'value', 0);
  if (stopped && rows.length) {
    rows[rows.length - 1] = { ...rows[rows.length - 1], truncated: true };
  }
  return rows;
}

/** One binary value found in a node's inputs or outputs. */
export interface GraphIoBinaryEntry {
  /** Binary store id (`graph-binary:<digest>`). */
  id: string;
  /** Where the binary sits inside the rendered value. */
  path: string;
  fileName: string;
  mimeType: string;
  /** Human-readable size. */
  size: string;
  /** How the Binary tab previews the file inline. */
  preview: GraphIoBinaryPreview;
}

/** Inline preview kind of a binary in the Binary tab. */
export type GraphIoBinaryPreview = 'image' | 'audio' | 'video' | 'document' | 'none';

/**
 * Picks the inline preview for a media type. Only types the run binary
 * endpoint serves inline get a preview; everything else is download-only.
 */
export function graphIoBinaryPreviewOf(mimeType: string): GraphIoBinaryPreview {
  const type = (mimeType || '').toLowerCase().split(';')[0].trim();
  if (type.startsWith('image/')) return 'image';
  if (type.startsWith('audio/')) return 'audio';
  if (type.startsWith('video/')) return 'video';
  if (type === 'application/pdf' || type === 'application/json' || type.startsWith('text/')) {
    return 'document';
  }
  return 'none';
}

/**
 * Collects the store-backed binary references inside a value, once per
 * stored file, with the path each one sits at.
 *
 * @param value - Node inputs/outputs or a workflow output value.
 * @returns One entry per distinct binary id.
 */
export function graphIoBinariesOf(value: unknown): GraphIoBinaryEntry[] {
  const found: GraphIoBinaryEntry[] = [];
  const seen = new Set<string>();
  const visit = (entry: unknown, path: string, depth: number): void => {
    if (isGraphBinaryReference(entry)) {
      if (!seen.has(entry.id)) {
        seen.add(entry.id);
        found.push({
          id: entry.id,
          path,
          fileName: entry.fileName || 'file',
          mimeType: entry.mimeType,
          size: formatGraphIoBytes(entry.byteLength),
          preview: graphIoBinaryPreviewOf(entry.mimeType),
        });
      }
      return;
    }
    if (depth > 8 || entry === null || typeof entry !== 'object') return;
    if (Array.isArray(entry)) {
      entry.forEach((item, index) => visit(item, `${path}[${index}]`, depth + 1));
      return;
    }
    for (const [key, item] of Object.entries(entry as Record<string, unknown>)) {
      visit(item, path ? `${path}.${key}` : key, depth + 1);
    }
  };
  visit(value, '', 0);
  return found;
}

/**
 * URL of a binary on the run binary endpoint
 * (`GET /graph/runs/:runId/binary/:binaryId`), or `null` without a run.
 */
export function graphIoBinaryUrl(
  backendUrl: string,
  runId: string | null | undefined,
  entry: Pick<GraphIoBinaryEntry, 'id'>,
  action: 'view' | 'download'
): string | null {
  if (!runId) return null;
  return `${backendUrl}/graph/runs/${encodeURIComponent(runId)}/binary/${encodeURIComponent(entry.id)}?action=${action}`;
}

/**
 * Replaces binary values with a one-line placeholder for the JSON and table
 * views (n8n keeps files out of the JSON view and shows them on a Binary tab).
 * A reference collapses to `[binary] name · type · size`; an inline base64
 * payload never reaches the DOM. The raw view keeps the untouched value.
 *
 * @param value - The value to render.
 * @param depth - Recursion guard.
 * @returns The value with binaries replaced, or the same value when it has none.
 */
export function graphIoWithoutBinaries(value: unknown, depth = 0): unknown {
  if (isGraphBinaryReference(value) || isGraphBinaryPayload(value)) {
    const size = formatGraphIoBytes(value.byteLength);
    return `[binary] ${value.fileName || 'file'} · ${value.mimeType}${size ? ` · ${size}` : ''}`;
  }
  if (depth > 8 || value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) {
    let changed = false;
    const next = value.map((entry) => {
      const mapped = graphIoWithoutBinaries(entry, depth + 1);
      if (mapped !== entry) changed = true;
      return mapped;
    });
    return changed ? next : value;
  }
  let changed = false;
  const next: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
    const mapped = graphIoWithoutBinaries(entry, depth + 1);
    if (mapped !== entry) changed = true;
    next[key] = mapped;
  }
  return changed ? next : value;
}

/** Formats a byte count for the binary list. */
export function formatGraphIoBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

let graphIoViewerCounter = 0;

/**
 * Reusable read-only viewer for the node I/O inspection split view (DECAF-48
 * §4.6 / Req-9). Renders one arbitrary value with JSON (default), table or raw
 * representations, or the node error when the run failed. Both inspection
 * panes (right = inputs, left = outputs or error) share this component. Built
 * on the kit standard: kit buttons, icon, input and select, Tailwind class map
 * in `theme.ts` and no component stylesheet.
 *
 * SAA-722: rendering is capped ({@link GRAPH_IO_PANEL_LIMIT}) and a download
 * action fetches the entire untruncated payload from the server run detail
 * endpoint (`GET /graph/runs/:runId`).
 */
@Component({
  selector: 'ngx-decaf-graph-io-viewer',
  standalone: true,
  imports: [DcfAlertComponent, DcfButtonComponent, DcfIconComponent, DcfInputFieldComponent, DcfSelectComponent],
  templateUrl: './graph-io-viewer.component.html',
})
export class GraphIoViewerComponent {
  /** Tailwind class map of the component (`theme.ts`). */
  protected readonly theme: IGraphIoViewerTheme = graphIoViewerTheme;
  /** Alert theme override: top-aligned icon, no border, no shadow and no vertical divider. */
  protected readonly errorAlertTheme = graphIoErrorAlertTheme;

  /** Per-instance id prefix for the mode tab and panel ids. */
  protected readonly viewerId = `graph-io-${(graphIoViewerCounter += 1)}`;

  /** Pane label, e.g. "Inputs" or "Outputs". */
  readonly title = input<string>('');
  /** Value to render in the selected mode. */
  readonly value = input<unknown>(undefined);
  /** Optional error payload; when present it replaces the value rendering. */
  readonly error = input<{ name?: string; message?: string; stack?: string } | null | undefined>(null);
  /** Run id the value belongs to (enables the full-payload download). */
  readonly runId = input<string>('');
  /** Node id the value belongs to (enables the full-payload download). */
  readonly nodeId = input<string>('');
  /** Node payload field this pane renders (`inputs` / `outputs`). */
  readonly field = input<GraphIoViewerField>('inputs');
  /** Currently selected representation (`json` by default). */
  readonly mode = signal<GraphIoViewMode>('json');
  /** Namespaced marker key shown in the download-fallback notice (SAA-1432 R3). */
  readonly truncatedMarker = GRAPH_IO_TRUNCATED_MARKER;
  /**
   * Whether the last download had to fall back to the on-screen (capped) value
   * because the full payload could not be fetched; the saved payload then carries
   * {@link GRAPH_IO_TRUNCATED_MARKER}.
   */
  readonly downloadFallback = signal(false);
  /**
   * Message of a non-recoverable download failure (a data/API error rather than a
   * network-class one), surfaced in the panel; `null` when there is no failure.
   */
  readonly downloadError = signal<string | null>(null);

  private readonly limit = inject(GRAPH_IO_PANEL_LIMIT, { optional: true }) ?? GRAPH_IO_PANEL_LIMIT_DEFAULT;
  private readonly runClient = inject(GraphRunClient, { optional: true });

  private readonly backendUrl = inject(GRAPH_BACKEND_URL, { optional: true }) ?? '';
  private readonly i18n = inject(GraphTranslateService);

  /** Locale label for the search field (falls back to English without i18n). */
  readonly searchLabel = this.i18n.key('graph.editor.io.search', 'Search rows');
  /** Locale label for the clear-search action. */
  readonly clearSearchLabel = this.i18n.key('graph.editor.io.search.clear', 'Clear search');
  /** Locale header for the table key column. */
  readonly tableKeyLabel = this.i18n.key('graph.editor.io.table.key', 'Key');
  /** Locale header for the table value column. */
  readonly tableValueLabel = this.i18n.key('graph.editor.io.table.value', 'Value');
  /** Locale empty-state message when a search matches no rows. */
  readonly searchEmptyLabel = this.i18n.key('graph.editor.io.search.empty', 'No rows match your search.');
  /** Locale header for the schema path column. */
  readonly schemaPathLabel = this.i18n.key('graph.editor.io.schema.path', 'Path');
  /** Locale header for the schema type column. */
  readonly schemaTypeLabel = this.i18n.key('graph.editor.io.schema.type', 'Type');
  /** Locale header for the schema value column. */
  readonly schemaValueLabel = this.i18n.key('graph.editor.io.schema.value', 'Value');
  /** Locale label for the previous-page action. */
  readonly previousPageLabel = this.i18n.key('graph.editor.io.page.previous', 'Previous page');
  /** Locale label for the next-page action. */
  readonly nextPageLabel = this.i18n.key('graph.editor.io.page.next', 'Next page');
  /** Locale label for the page-size selector. */
  readonly pageSizeLabel = this.i18n.key('graph.editor.io.page.size', 'Rows per page');

  /**
   * Binary values inside the rendered value. A run never carries bytes: each
   * binary is a reference (`{ id, fileName, mimeType, byteLength }`), listed
   * here as a file with view/download links to the run binary endpoint instead
   * of being dumped into the JSON view.
   */
  readonly binaries = computed<GraphIoBinaryEntry[]>(() => graphIoBinariesOf(this.value()));

  /** URL of a binary on the run binary endpoint, or `null` without a run. */
  binaryUrl(entry: GraphIoBinaryEntry, action: 'view' | 'download'): string | null {
    return graphIoBinaryUrl(this.backendUrl, this.runId(), entry, action);
  }

  /** Modes rendered as toggle buttons. */
  readonly modes = GRAPH_IO_VIEW_MODES;

  /** The value as the JSON and table views show it (binaries collapsed). */
  readonly displayValue = computed(() => graphIoWithoutBinaries(this.value()));

  /**
   * Case-insensitive query filtering table/schema rows (SAA-2601). Independent
   * per pane, since each `ngx-decaf-graph-io-viewer` owns its own instance.
   */
  readonly searchQuery = signal('');
  /** Current 1-based page of table/schema rows (SAA-2601). */
  readonly page = signal(1);
  /** Rows per page for table/schema (SAA-2601); options are {@link GRAPH_IO_PAGE_SIZES}. */
  readonly pageSize = signal(GRAPH_IO_PAGE_SIZE_DEFAULT);
  /** Page sizes offered by the pagination control. */
  readonly pageSizeOptions = GRAPH_IO_PAGE_SIZES;
  /** Page sizes shaped for `ngx-decaf-select`. */
  readonly pageSizeSelectOptions: SelectOption[] = GRAPH_IO_PAGE_SIZES.map((size) => ({
    value: size,
    text: String(size),
  }));

  /**
   * Whether the search toolbar applies to the current mode. JSON, raw and
   * binary views are not row grids, so search is only offered for table and
   * schema (SAA-2601).
   */
  readonly showSearch = computed(() => this.mode() === 'table' || this.mode() === 'schema');

  /** Normalized (trimmed, lower-cased) search query used by row matching. */
  private readonly normalizedQuery = computed(() => this.searchQuery().trim().toLowerCase());

  /** Whether a non-empty search is active. */
  readonly hasActiveSearch = computed(() => this.normalizedQuery().length > 0);

  /**
   * The value flattened into path/type/value rows for the schema view
   * (SAA-2601). Bounds scale with the configured line cap so a large payload
   * stays bounded.
   */
  readonly schemaRows = computed<GraphIoSchemaRow[]>(() =>
    graphIoSchemaRowsOf(this.displayValue(), {
      maxDepth: GRAPH_IO_SCHEMA_MAX_DEPTH,
      maxNodes:
        this.limit.lines > 0 ? Math.min(this.limit.lines, GRAPH_IO_SCHEMA_NODE_LIMIT) : GRAPH_IO_SCHEMA_NODE_LIMIT,
    })
  );

  /** Whether the schema view hit its depth/node bound (SAA-2601). */
  readonly schemaTruncated = computed(() => this.schemaRows().some((row) => row.truncated));

  /** Toggle label of a mode; the Binary tab carries its file count. */
  modeLabel(mode: GraphIoViewMode): string {
    if (mode !== 'binary') return mode;
    const count = this.binaries().length;
    return count ? `binary (${count})` : 'binary';
  }

  /** Whether an error payload is present (renders the error UI instead). */
  readonly hasError = computed(() => !!this.error());
  /** Single-line error description (message, falling back to name / object). */
  readonly errorMessage = computed(() => {
    const err = this.error();
    if (!err) return '';
    return err.message || err.name || String(err);
  });

  /** Number of rows the table mode would render for the current value. */
  readonly entryCount = computed(() => {
    const value = this.displayValue();
    if (Array.isArray(value)) return value.length;
    if (isRecord(value)) return Object.keys(value).length;
    return 1;
  });

  /** Key/value rows for table mode (array entries keyed `[index]`). */
  readonly tableRows = computed<GraphIoTableRow[]>(() => {
    const value = this.displayValue();
    if (Array.isArray(value)) {
      return value.map((entry, index) => this.toTableRow(index, `[${index}]`, entry));
    }
    if (isRecord(value)) {
      return Object.entries(value).map(([key, entry], index) => this.toTableRow(index, key, entry));
    }
    return [this.toTableRow(0, this.title(), value)];
  });

  /**
   * Builds a single table row, capping both the key (SAA-1432 R1) and the cell
   * text to the configured limit and recording their rendered byte size.
   *
   * @param id - Stable render identity for the `@for` track expression.
   * @param key - Row key (object key, `[index]`, or the pane title).
   * @param value - The raw cell value, kept for empty-value checks.
   * @returns The row identity, capped key/text, truncation flags, and byte size.
   */
  private toTableRow(id: number, key: string, value: unknown): GraphIoTableRow {
    const cappedKey = graphIoCapText(key, this.limit);
    const cappedValue = this.capCell(value);
    return {
      id,
      key: cappedKey.text,
      value,
      text: cappedValue.text,
      keyTruncated: cappedKey.truncated,
      textTruncated: cappedValue.truncated,
      truncated: cappedKey.truncated || cappedValue.truncated,
      bytes: cappedKey.bytes + cappedValue.bytes,
    };
  }

  /** Table rows matching the active search query (all rows when idle). */
  readonly filteredTableRows = computed<GraphIoTableRow[]>(() => {
    const query = this.normalizedQuery();
    if (!query) return this.tableRows();
    return this.tableRows().filter((row) => this.tableRowMatches(row, query));
  });

  /**
   * Table rows that fit the configured line limit and one shared aggregate byte
   * budget over their keys and cells (SAA-1432 R1/R2). The first row that would
   * overflow the budget is trimmed to the remaining budget rather than dropped,
   * so a single oversized key still renders its truncated content. The budget
   * applies to the search-filtered rows so a search can reach past the cap.
   */
  readonly visibleTableRows = computed(() => this.selectVisibleTableRows(this.filteredTableRows()));

  /** Schema rows matching the active search query (all rows when idle). */
  readonly filteredSchemaRows = computed<GraphIoSchemaRow[]>(() => {
    const query = this.normalizedQuery();
    if (!query) return this.schemaRows();
    return this.schemaRows().filter((row) => this.schemaRowMatches(row, query));
  });

  /** The current page of visible table rows (SAA-2601). */
  readonly pagedTableRows = computed<GraphIoTableRow[]>(() => this.slicePage(this.visibleTableRows()));

  /** The current page of filtered schema rows (SAA-2601). */
  readonly pagedSchemaRows = computed<GraphIoSchemaRow[]>(() => this.slicePage(this.filteredSchemaRows()));

  /** Whether the active view has any row to show (table/schema only). */
  readonly activeRowCount = computed(() =>
    this.mode() === 'schema' ? this.filteredSchemaRows().length : this.visibleTableRows().length
  );

  /** Total number of pages for the active view (at least 1). */
  readonly pageCount = computed(() => {
    const size = this.pageSize();
    if (!(size > 0)) return 1;
    return Math.max(1, Math.ceil(this.activeRowCount() / size));
  });

  /** Clamped, 1-based current page for the active view. */
  readonly currentPage = computed(() => Math.min(Math.max(1, this.page()), this.pageCount()));

  /** Whether the active view is paged (more rows than one page). */
  readonly hasPagination = computed(() => this.activeRowCount() > this.pageSize());

  /** Whether a search is active and matched nothing (SAA-2601 empty state). */
  readonly searchEmpty = computed(() => this.showSearch() && this.hasActiveSearch() && this.activeRowCount() === 0);

  /** Number of rows the active view found for the current search. */
  readonly matchCount = computed(() => this.activeRowCount());

  /** 1-based index of the first rendered row on the current page (0 when empty). */
  readonly firstRowIndex = computed(() =>
    this.activeRowCount() === 0 ? 0 : (this.currentPage() - 1) * this.pageSize() + 1
  );

  /** 1-based index of the last rendered row on the current page (0 when empty). */
  readonly lastRowIndex = computed(() => Math.min(this.currentPage() * this.pageSize(), this.activeRowCount()));

  /** Whether the table/schema footer (page controls + row count) is shown. */
  readonly showPagination = computed(() => this.showSearch() && this.hasContents() && this.activeRowCount() > 0);

  /** Case-insensitive match of a table row's key or rendered text. */
  private tableRowMatches(row: GraphIoTableRow, query: string): boolean {
    return (
      row.key.toLowerCase().includes(query) ||
      row.text.toLowerCase().includes(query) ||
      printable(row.value).toLowerCase().includes(query)
    );
  }

  /** Case-insensitive match of a schema row's path, type or preview. */
  private schemaRowMatches(row: GraphIoSchemaRow, query: string): boolean {
    return (
      row.path.toLowerCase().includes(query) ||
      row.type.toLowerCase().includes(query) ||
      row.preview.toLowerCase().includes(query)
    );
  }

  /** Slices rows to the current page; returns every row when one page fits. */
  private slicePage<T>(rows: T[]): T[] {
    const size = this.pageSize();
    if (!(size > 0) || rows.length <= size) return rows;
    const page = Math.min(Math.max(1, this.page()), Math.ceil(rows.length / size));
    const start = (page - 1) * size;
    return rows.slice(start, start + size);
  }

  /**
   * Walks the capped rows in order, keeping rows until the line limit or the
   * aggregate byte budget is exhausted.
   *
   * @param rows - The fully capped table rows.
   * @returns The rows safe to render within both caps.
   */
  private selectVisibleTableRows(rows: GraphIoTableRow[]): GraphIoTableRow[] {
    const maxRows = this.limit.lines > 0 ? this.limit.lines : rows.length;
    const budget = this.limit.bytes;
    const visible: GraphIoTableRow[] = [];
    let usedBytes = 0;
    for (const row of rows) {
      if (visible.length >= maxRows) break;
      if (budget > 0) {
        const remaining = budget - usedBytes;
        if (remaining <= 0) break;
        if (row.bytes > remaining) {
          const fitted = this.fitTableRowToBudget(row, remaining);
          if (fitted) visible.push(fitted);
          break;
        }
      }
      visible.push(row);
      usedBytes += row.bytes;
    }
    return visible;
  }

  /**
   * Trims one overflowing row so its rendered key and text fit the remaining
   * aggregate byte budget.
   *
   * @param row - The overflowing capped row.
   * @param remainingBytes - Bytes left in the aggregate budget.
   * @returns The trimmed row, or `null` when nothing can be rendered.
   */
  private fitTableRowToBudget(row: GraphIoTableRow, remainingBytes: number): GraphIoTableRow | null {
    const cappedKey = graphIoCapText(row.key, { bytes: remainingBytes, lines: 0 });
    const textAllowance = remainingBytes - cappedKey.bytes;
    if (textAllowance <= 0) {
      return {
        ...row,
        key: cappedKey.text,
        text: '',
        keyTruncated: row.keyTruncated || cappedKey.truncated,
        textTruncated: row.text.length > 0,
        truncated: true,
        bytes: cappedKey.bytes,
      };
    }
    const cappedText = graphIoCapText(row.text, {
      bytes: textAllowance,
      lines: 0,
    });
    return {
      ...row,
      key: cappedKey.text,
      text: cappedText.text,
      keyTruncated: row.keyTruncated || cappedKey.truncated,
      textTruncated: row.textTruncated || cappedText.truncated,
      truncated: true,
      bytes: cappedKey.bytes + cappedText.bytes,
    };
  }

  /** Whether table mode dropped rows because of the cap (SAA-722). */
  readonly tableTruncated = computed(() => this.filteredTableRows().length > this.visibleTableRows().length);

  /** Whether any visible table row content was capped (SAA-722, SAA-1432 R1/R2). */
  readonly tableCellTruncated = computed(() => this.visibleTableRows().some((row) => row.truncated));

  /** Full printable form of the value (never truncated). */
  readonly fullText = computed(() => printable(this.value()));

  /** Byte/line-capped text safe to render in the raw view (SAA-722). */
  readonly cappedText = computed(() => graphIoCapText(this.fullText(), this.limit));

  /** Byte/line-capped JSON view text, binaries collapsed to placeholders. */
  readonly cappedJsonText = computed(() => graphIoCapText(printable(this.displayValue()), this.limit));

  /** Whether the rendered payload was truncated by the cap (SAA-722, SAA-2601). */
  readonly isTruncated = computed(
    () =>
      (this.mode() === 'raw' ? this.cappedText() : this.cappedJsonText()).truncated ||
      this.tableTruncated() ||
      this.tableCellTruncated() ||
      this.schemaTruncated()
  );

  /** Human-readable cap description for the truncation notice. */
  readonly limitLabel = computed(() => `${Math.round(this.limit.bytes / 1024)} KB / ${this.limit.lines} lines`);

  /**
   * Whether the value renders any content at all (empty objects/`null`/
   * `undefined` render the "No data." placeholder).
   */
  readonly hasContents = computed(() => {
    const value = this.value();
    if (value === undefined || value === null) return false;
    if (typeof value === 'object' && Object.keys(value as object).length === 0) return false;
    return true;
  });

  /** Whether the full-payload download action is available (SAA-722). */
  readonly canDownload = computed(() => !!this.runId() && !!this.nodeId());

  /**
   * Selects a representation for this pane.
   * @param mode One of `json` / `table` / `raw` / `binary`.
   */
  setMode(mode: GraphIoViewMode): void {
    if (mode !== this.mode()) {
      this.page.set(1);
    }
    this.mode.set(mode);
  }

  /**
   * Applies a search query to the table/schema rows and resets to the first
   * page (SAA-2601).
   *
   * @param query - The raw query text from the search field.
   */
  setSearch(query: string): void {
    this.searchQuery.set(query);
    this.page.set(1);
  }

  /** Clears the search query and returns to the first page. */
  clearSearch(): void {
    this.setSearch('');
  }

  /**
   * Handles the search field's `input` event.
   *
   * @param event - The DOM input event.
   */
  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.setSearch(target?.value ?? '');
  }

  /**
   * Jumps to a page, clamped to `[1, pageCount]`.
   *
   * @param page - Target 1-based page.
   */
  setPage(page: number): void {
    this.page.set(Math.min(Math.max(1, Math.floor(page)), this.pageCount()));
  }

  /**
   * Moves the mode selection with the arrow keys and focuses the target tab
   * (WAI-ARIA tabs keyboard contract).
   *
   * @param index - Index of the focused mode tab in {@link modes}.
   * @param event - Keyboard event from the mode tab.
   */
  onModeKeydown(index: number, event: KeyboardEvent): void {
    if (
      event.key !== 'ArrowLeft' &&
      event.key !== 'ArrowRight' &&
      event.key !== 'Home' &&
      event.key !== 'End'
    ) {
      return;
    }
    event.preventDefault();
    const last = this.modes.length - 1;
    const nextIndex =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? last
          : event.key === 'ArrowRight'
            ? Math.min(last, index + 1)
            : Math.max(0, index - 1);
    this.setMode(this.modes[nextIndex]);
    const tabList = (event.currentTarget as HTMLElement | null)?.parentElement;
    tabList?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[nextIndex]?.focus();
  }

  /** Advances one page (no-op at the last page). */
  nextPage(): void {
    this.setPage(this.currentPage() + 1);
  }

  /** Retreats one page (no-op at the first page). */
  previousPage(): void {
    this.setPage(this.currentPage() - 1);
  }

  /**
   * Applies a search value emitted by the kit search input.
   *
   * @param value - Raw value emitted by the input.
   */
  handleSearchValue(value: unknown): void {
    this.setSearch(value === undefined || value === null ? '' : String(value));
  }

  /**
   * Applies a page-size value emitted by the kit select and returns to the first page.
   *
   * @param value - Selected page size (number or numeric string).
   */
  handlePageSizeValue(value: unknown): void {
    const size = Number(value);
    if (Number.isFinite(size) && size > 0) {
      this.pageSize.set(size);
      this.page.set(1);
    }
  }

  /**
   * Handles the page-size `change` event and returns to the first page.
   *
   * @param event - The DOM change event from the size selector.
   */
  onPageSizeChange(event: Event): void {
    const target = event.target as HTMLSelectElement | null;
    const size = Number(target?.value);
    if (Number.isFinite(size) && size > 0) {
      this.pageSize.set(size);
      this.page.set(1);
    }
  }

  /** Human-readable `Showing a–b of N` summary for the pagination footer. */
  paginationSummary(): string {
    return `Showing ${this.firstRowIndex()}–${this.lastRowIndex()} of ${this.activeRowCount()}`;
  }

  /** Byte/line-capped string form of the untouched value (raw mode). */
  rawText(): string {
    return this.cappedText().text;
  }

  /** Byte/line-capped JSON view text with binaries collapsed (json mode). */
  jsonText(): string {
    return this.cappedJsonText().text;
  }

  /**
   * Downloads the entire untruncated payload (SAA-722): fetches the run detail
   * from the server (`GET /graph/runs/:runId`) and saves the node's field
   * payload. Falls back to the rendered value, stamped with
   * {@link GRAPH_IO_TRUNCATED_MARKER} and reported through
   * {@link downloadFallback}, when the run client is unavailable, the server has
   * no payload for the node, or the fetch fails with a network-class error
   * ({@link isNetworkClassError}). Other failures set {@link downloadError} and
   * abort without saving. Browser-only; a no-op in a non-DOM environment.
   *
   * @mermaid
   * sequenceDiagram
   *   autonumber
   *   participant U as User
   *   participant V as GraphIoViewerComponent
   *   participant R as GraphRunClient
   *   participant S as Server
   *
   *   U->>V: download()
   *   activate V
   *   V->>V: reset downloadFallback and downloadError
   *   alt Run client available
   *     V->>R: getRunResult(runId)
   *     activate R
   *     R->>S: GET /graph/runs/:runId
   *     S-->>R: run result
   *     deactivate R
   *     alt server has the node field
   *       R-->>V: serverPayload
   *     else payload missing
   *       V->>V: fellBack = true
   *     end
   *   else Run client unavailable
   *     V->>V: fellBack = true
   *   end
   *   alt fetch threw a non-network error
   *     V->>V: downloadError.set(message)
   *     V-->>U: abort without saving
   *   else fellBack
   *     V->>V: markDownloadFallback(payload)
   *     V->>V: downloadFallback.set(true)
   *     V->>V: savePayload(payload)
   *   else full server payload
   *     V->>V: savePayload(payload)
   *   end
   *   V-->>U: JSON file saved
   *   deactivate V
   */
  async download(): Promise<void> {
    const runId = this.runId();
    const nodeId = this.nodeId();
    if (!runId || !nodeId) return;
    this.downloadFallback.set(false);
    this.downloadError.set(null);

    let payload: unknown = this.value();
    let fellBack = !this.runClient;
    if (this.runClient) {
      try {
        const result = await this.runClient.getRunResult(runId);
        const serverPayload = result?.nodeResults?.[nodeId]?.[this.field()];
        if (serverPayload !== undefined) {
          payload = serverPayload;
        } else {
          fellBack = true;
        }
      } catch (err) {
        if (!isNetworkClassError(err)) {
          this.downloadError.set(err instanceof Error ? err.message : 'Could not fetch the full payload.');
          return;
        }
        fellBack = true;
      }
    }

    if (fellBack) {
      this.downloadFallback.set(true);
      payload = markDownloadFallback(payload);
    }
    this.savePayload(payload);
  }

  /**
   * Saves a payload as a JSON download named
   * `<field>-<nodeId>.json` with both segments sanitized by
   * {@link sanitizeFilenameSegment} (browser-only, SAA-722).
   *
   * @param payload - The value to serialize; strings are saved verbatim.
   */
  private savePayload(payload: unknown): void {
    if (typeof document === 'undefined' || typeof URL === 'undefined') return;
    const text = typeof payload === 'string' ? payload : printable(payload);
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${sanitizeFilenameSegment(this.field())}-${sanitizeFilenameSegment(this.nodeId())}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  /** Whether a table cell counts as empty (`—` placeholder in the template). */
  isEmptyValue(entry: { value: unknown }): boolean {
    const value = entry.value;
    return value === undefined || value === null || value === '';
  }

  /**
   * Applies the configured byte/line cap to a single value's printable form.
   *
   * @param value - The raw cell value.
   * @returns The capped text plus whether it was truncated.
   */
  private capCell(value: unknown): GraphIoCapResult {
    return graphIoCapText(printable(value), this.limit);
  }

  /** Display string for a single value (used for table cells). */
  cellText(value: unknown): string {
    return this.capCell(value).text;
  }
}
