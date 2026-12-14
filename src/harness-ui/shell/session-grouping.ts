/**
 * @description Session record shape needed for recency grouping.
 * @summary Only the timestamps and identifiers are required; any extra fields
 * (title, model…) are preserved on the grouped items.
 * @interface HarnessSessionTimestamps
 * @category HarnessUI
 */
export interface HarnessSessionTimestamps {
  sessionId?: string;
  updatedAt?: string | Date;
  createdAt?: string | Date;
}

/**
 * @description One recency bucket of sessions.
 * @interface HarnessSessionGroup
 * @category HarnessUI
 */
export interface HarnessSessionGroup<T> {
  /** Stable bucket id: `today`, `yesterday`, or `earlier`. */
  id: "today" | "yesterday" | "earlier";
  /** Translation key for the group heading. */
  labelKey: string;
  /** Sessions in the bucket, most recent first. */
  items: T[];
}

const LABEL_KEYS = {
  today: "harness.sessions.today",
  yesterday: "harness.sessions.yesterday",
  earlier: "harness.sessions.earlier",
} as const;

function timestampOf(entry: HarnessSessionTimestamps): number {
  const raw = entry.updatedAt ?? entry.createdAt;
  if (raw === undefined || raw === null) return Number.NaN;
  const parsed = raw instanceof Date ? raw.getTime() : Date.parse(raw);
  return Number.isNaN(parsed) ? Number.NaN : parsed;
}

function startOfDay(date: Date): number {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  ).getTime();
}

/**
 * @description Group sessions into Today / Yesterday / Earlier buckets.
 * @summary Buckets are computed on calendar days in the caller's time zone.
 * Sessions without a valid timestamp fall into `earlier`. Empty buckets are
 * dropped so the UI never renders an empty group heading, and each bucket is
 * sorted most-recent-first. The input array is not mutated.
 * @template T The session record type; carries at least the timestamps and id.
 * @param {readonly T[]} sessions - sessions to group.
 * @param {Date} [now] - reference instant (defaults to `new Date()`; tests pass a fixed value).
 * @return {HarnessSessionGroup[]} non-empty buckets in display order.
 * @function groupSessionsByRecency
 * @category HarnessUI
 */
export function groupSessionsByRecency<T extends HarnessSessionTimestamps>(
  sessions: readonly T[],
  now: Date = new Date(),
): readonly HarnessSessionGroup<T>[] {
  const todayStart = startOfDay(now);
  const yesterdayStart = todayStart - 24 * 60 * 60 * 1000;

  const buckets: Record<HarnessSessionGroup<T>["id"], T[]> = {
    today: [],
    yesterday: [],
    earlier: [],
  };

  for (const session of sessions) {
    const time = timestampOf(session);
    if (Number.isNaN(time) || time < yesterdayStart) {
      buckets.earlier.push(session);
    } else if (time >= todayStart) {
      buckets.today.push(session);
    } else {
      buckets.yesterday.push(session);
    }
  }

  const byRecency = (a: T, b: T): number => {
    const ta = timestampOf(a);
    const tb = timestampOf(b);
    if (Number.isNaN(ta) && Number.isNaN(tb)) return 0;
    if (Number.isNaN(ta)) return 1;
    if (Number.isNaN(tb)) return -1;
    return tb - ta;
  };

  const order: HarnessSessionGroup<T>["id"][] = [
    "today",
    "yesterday",
    "earlier",
  ];

  return order
    .map((id) => ({
      id,
      labelKey: LABEL_KEYS[id],
      items: buckets[id].slice().sort(byRecency),
    }))
    .filter((group) => group.items.length > 0);
}
