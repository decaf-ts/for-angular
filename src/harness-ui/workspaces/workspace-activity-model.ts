import type {
  SessionSummary,
  WorkspaceActiveSessionView,
  WorkspaceIndexStatus,
  WorkspaceSessionActivity,
  WorkspaceSessionActivityState,
  WorkspaceView,
} from "../api/types";

/**
 * @description One display row of the workspace active/archived session lists.
 * @summary A row projects either a B9 activity descriptor or a durable
 * `SessionSummary` into the fields the workspace page renders. `activity` is
 * empty when only the durable summary is known, and `archived` tells the page
 * which list the row belongs to.
 * @interface WorkspaceSessionRow
 * @category Harness UI
 */
export interface WorkspaceSessionRow {
  /** Durable session id. */
  sessionId: string;
  /** Display title, falling back to the session id. */
  title: string;
  /** Coarse display state used for ordering and the state badge. */
  state: WorkspaceSessionActivityState;
  /** Agent reported by the descriptor, when known. */
  agent?: string;
  /** Model reported by the descriptor or durable summary, when known. */
  model?: string;
  /** Epoch millis of the last reported activity, when parseable. */
  lastActivityAt?: number;
  /** Per-family activity that keeps the session active for archive admission. */
  activity: WorkspaceSessionActivity[];
  /** Whether the row currently belongs to the archived list. */
  archived: boolean;
}

/**
 * @description Normalized bounded-index counts for the workspace activity tag.
 * @summary Derives display counts from the optional B9 `WorkspaceIndexStatus`,
 * clamping negatives and defaulting `concurrency` to at least one so the tag
 * never divides by zero.
 * @interface WorkspaceIndexSummary
 * @category Harness UI
 */
export interface WorkspaceIndexSummary {
  /** Sessions indexed so far. */
  indexed: number;
  /** Maximum sessions the bounded index will cover. */
  limit: number;
  /** Session cwd resolutions currently in flight. */
  inFlight: number;
  /** Maximum resolutions the controller runs at once. */
  concurrency: number;
  /** Sessions still waiting to be indexed. */
  pending: number;
  /** Whether indexing is finished (`complete` or nothing pending/in flight). */
  complete: boolean;
}

const STATE_RANK: Record<WorkspaceSessionActivityState, number> = {
  running: 0,
  waiting: 1,
  idle: 2,
};

function toTimestamp(value: string | number | undefined): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.length) {
    const parsed = Date.parse(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
}

/**
 * @description Coerce a descriptor/session state into a known display state.
 * @summary Accepts the three known activity states and falls back to `idle`
 * for any other or missing value, so an unknown server state never leaks into a
 * badge or breaks state ordering.
 * @param {string} [value] - raw state reported by a descriptor or summary.
 * @return {WorkspaceSessionActivityState} the normalized display state.
 * @function normalizeActivityState
 * @category Harness UI
 */
export function normalizeActivityState(
  value: string | undefined
): WorkspaceSessionActivityState {
  if (value === "running" || value === "waiting" || value === "idle") {
    return value;
  }
  return "idle";
}

function mergeActivity(
  activity: WorkspaceSessionActivity[] | undefined
): WorkspaceSessionActivity[] {
  if (!Array.isArray(activity)) return [];
  const merged = new Map<string, WorkspaceSessionActivity>();
  for (const entry of activity) {
    if (!entry || typeof entry.kind !== "string") continue;
    const existing = merged.get(entry.kind);
    if (!existing) {
      merged.set(entry.kind, {
        kind: entry.kind,
        items: Array.isArray(entry.items)
          ? entry.items
              .filter((item) => item && typeof item.id === "string")
              .map((item) => ({ id: item.id, label: item.label }))
          : undefined,
      });
      continue;
    }
    const incoming = Array.isArray(entry.items) ? entry.items : undefined;
    if (incoming && incoming.length) {
      const items = existing.items ?? [];
      for (const item of incoming) {
        if (item && typeof item.id === "string" && !items.some((c) => c.id === item.id)) {
          items.push({ id: item.id, label: item.label });
        }
      }
      existing.items = items;
    }
  }
  return [...merged.values()];
}

function rowFromDescriptor(
  descriptor: WorkspaceActiveSessionView,
  fallback: SessionSummary | undefined,
  archived: boolean
): WorkspaceSessionRow {
  return {
    sessionId: descriptor.sessionId,
    title: descriptor.title || fallback?.title || descriptor.sessionId,
    state: normalizeActivityState(descriptor.state),
    agent: descriptor.agent,
    model: descriptor.model ?? fallback?.model,
    lastActivityAt:
      toTimestamp(descriptor.updatedAt) ?? toTimestamp(fallback?.updatedAt),
    activity: mergeActivity(descriptor.activity),
    archived,
  };
}

function rowFromSummary(
  sessionId: string,
  summary: SessionSummary | undefined,
  archived: boolean
): WorkspaceSessionRow {
  return {
    sessionId,
    title: summary?.title || sessionId,
    state: "idle",
    model: summary?.model,
    lastActivityAt: toTimestamp(summary?.updatedAt),
    activity: [],
    archived,
  };
}

function sortRows(rows: WorkspaceSessionRow[]): WorkspaceSessionRow[] {
  return rows.sort((left, right) => {
    const byState = STATE_RANK[left.state] - STATE_RANK[right.state];
    if (byState !== 0) return byState;
    const leftTime = left.lastActivityAt ?? 0;
    const rightTime = right.lastActivityAt ?? 0;
    return rightTime - leftTime;
  });
}

/**
 * @description Build the active and archived session rows for one workspace.
 * @summary Descriptor rows (B9) win for every session they name; any remaining
 * durable `sessionIds` are derived from the session summary minus the archived
 * set, so a missing or partial descriptor degrades to a real account view
 * instead of hiding members. Descriptor rows are enriched from the durable
 * summary but never reordered by it, and a descriptor session that is also
 * archived moves to the archived list instead of being dropped. Active rows
 * sort by state (`running`, `waiting`, `idle`) then newest activity; archived
 * rows sort by newest activity. Returns empty lists for a `null`/`undefined`
 * workspace and never fabricates a row for a session the workspace does not
 * reference.
 * @param {WorkspaceView | null | undefined} workspace - workspace to project.
 * @param {readonly SessionSummary[]} sessions - durable `GET /sessions` rows.
 * @param {ReadonlySet<string>} archivedSessionIds - ids currently archived.
 * @return {{active: WorkspaceSessionRow[], archived: WorkspaceSessionRow[]}}
 * active and archived rows, already ordered for display.
 * @function buildWorkspaceSessionRows
 * @category Harness UI
 */
export function buildWorkspaceSessionRows(
  workspace: WorkspaceView | null | undefined,
  sessions: readonly SessionSummary[],
  archivedSessionIds: ReadonlySet<string>
): { active: WorkspaceSessionRow[]; archived: WorkspaceSessionRow[] } {
  if (!workspace) return { active: [], archived: [] };
  const byId = new Map(sessions.map((session) => [session.sessionId, session]));
  const orderedIds = workspace.sessionIds ?? [];
  const descriptors = workspace.activity?.activeSessions;

  const active: WorkspaceSessionRow[] = [];
  const archived: WorkspaceSessionRow[] = [];
  const seen = new Set<string>();

  if (Array.isArray(descriptors)) {
    for (const descriptor of descriptors) {
      if (!descriptor || typeof descriptor.sessionId !== "string") continue;
      const sessionId = descriptor.sessionId;
      seen.add(sessionId);
      const isArchived = archivedSessionIds.has(sessionId);
      const row = rowFromDescriptor(descriptor, byId.get(sessionId), isArchived);
      if (isArchived) archived.push(row);
      else active.push(row);
    }
  }

  for (const sessionId of orderedIds) {
    if (seen.has(sessionId)) continue;
    const isArchived = archivedSessionIds.has(sessionId);
    const row = rowFromSummary(sessionId, byId.get(sessionId), isArchived);
    if (isArchived) archived.push(row);
    else active.push(row);
    seen.add(sessionId);
  }

  return {
    active: sortRows(active),
    archived: archived.sort((left, right) => (right.lastActivityAt ?? 0) - (left.lastActivityAt ?? 0)),
  };
}

/**
 * @description Normalize the optional descriptor index status into tag counts.
 * @summary Returns `null` when the descriptor carries no `index`, so the page
 * renders no index tag. Counts are clamped to non-negative integers and
 * `concurrency` is at least one; `complete` is true when the controller says so
 * or when nothing is pending or in flight.
 * @param {WorkspaceIndexStatus} [index] - descriptor index status.
 * @return {WorkspaceIndexSummary | null} normalized counts, or `null`.
 * @function summarizeWorkspaceIndex
 * @category Harness UI
 */
export function summarizeWorkspaceIndex(
  index: WorkspaceIndexStatus | undefined
): WorkspaceIndexSummary | null {
  if (!index) return null;
  const limit = Math.max(0, Math.trunc(index.indexLimit ?? 0));
  const concurrency = Math.max(1, Math.trunc(index.indexConcurrency ?? 1));
  const indexed = Math.max(0, Math.trunc(index.indexed ?? 0));
  const pending = Math.max(0, Math.trunc(index.pending ?? 0));
  const inFlight = Math.max(0, Math.trunc(index.inFlight ?? 0));
  return {
    indexed,
    limit,
    inFlight,
    concurrency,
    pending,
    complete: index.complete === true || (pending === 0 && inFlight === 0),
  };
}

/**
 * @description Add the ids returned by an archive call to the current archived
 * set.
 * @summary Returns a new set, ignoring blank or non-string ids, so an archive
 * response can be merged without mutating the signal-held set.
 * @param {ReadonlySet<string>} current - current archived id set.
 * @param {readonly string[]} next - ids returned by the archive response.
 * @return {Set<string>} a new set containing both.
 * @function mergeArchivedSessionIds
 * @category Harness UI
 */
export function mergeArchivedSessionIds(
  current: ReadonlySet<string>,
  next: readonly string[]
): Set<string> {
  const merged = new Set(current);
  for (const id of next) {
    if (typeof id === "string" && id.length) merged.add(id);
  }
  return merged;
}

/**
 * @description Remove a restored id from the archived set.
 * @summary Returns a new set, used to reconcile an unarchive response that does
 * not echo the full archived list.
 * @param {ReadonlySet<string>} current - current archived id set.
 * @param {string} sessionId - the session that was restored.
 * @return {Set<string>} a new set without the restored id.
 * @function withoutArchivedSessionId
 * @category Harness UI
 */
export function withoutArchivedSessionId(
  current: ReadonlySet<string>,
  sessionId: string
): Set<string> {
  const next = new Set(current);
  next.delete(sessionId);
  return next;
}

/**
 * @description Whether an archive failure is an "active session" admission
 * conflict.
 * @summary The B9 controller refuses to archive a running session with a 409
 * and names the activity that must stop first; every other status is a normal
 * failure. The page uses this to offer the `stopActivity` retry.
 * @param {unknown} error - the caught archive error.
 * @return {boolean} true only when the error carries status 409.
 * @function isActiveArchiveConflict
 * @category Harness UI
 */
export function isActiveArchiveConflict(error: unknown): boolean {
  const status = (error as { status?: unknown } | null)?.status;
  return status === 409;
}
