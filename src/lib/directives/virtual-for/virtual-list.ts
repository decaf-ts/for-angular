/**
 * @module lib/directives/virtual-for/virtual-list
 * @description Windowed rendering of flat lists whose rows have variable heights.
 * @summary Only the rows around the viewport are drawn; a measured height replaces the estimate
 * once a row was drawn. Selection, viewed marks and searching stay on the full list, so a row
 * outside the window is only drawn when it is reached.
 */

/**
 * @description Function returning the estimated height of a row from its key and position.
 * @summary `(key: string, index: number) => number`, in pixels.
 * @typedef VirtualEstimateFn
 * @memberOf module:lib/directives/virtual-for/virtual-list
 */
export type VirtualEstimateFn = (key: string, index: number) => number;

/**
 * @description Height assumed for a row that was not measured yet.
 * @summary Either a number of pixels or a {@link VirtualEstimateFn} of the row key and position.
 * @typedef VirtualEstimate
 * @memberOf module:lib/directives/virtual-for/virtual-list
 */
export type VirtualEstimate = number | VirtualEstimateFn;

/**
 * @description Drawn rows of a virtual list and the spacer heights above and below them.
 * @property {number} start - First drawn row.
 * @property {number} end - One after the last drawn row.
 * @property {number} top - Height of the rows before the window.
 * @property {number} bottom - Height of the rows after the window.
 * @property {number} total - Height of every row.
 * @interface IVirtualWindow
 * @memberOf module:lib/directives/virtual-for/virtual-list
 */
export interface IVirtualWindow {
  /** First drawn row. */
  readonly start: number;
  /** One after the last drawn row. */
  readonly end: number;
  /** Height of the rows before the window. */
  readonly top: number;
  /** Height of the rows after the window. */
  readonly bottom: number;
  /** Height of every row. */
  readonly total: number;
}

/**
 * @description Callbacks of a {@link VirtualRowObserver}.
 * @property {Function} height - Height of one row changed.
 * @property {Function} viewport - Height of the scroll container changed.
 * @interface IVirtualRowSink
 * @memberOf module:lib/directives/virtual-for/virtual-list
 */
export interface IVirtualRowSink {
  /** Height of one row changed. */
  height(key: string, height: number): void;
  /** Height of the scroll container changed. */
  viewport(height: number): void;
}

/**
 * @description Height of one row: its measured height when known, else the estimate.
 * @param {string} key - Key of the row.
 * @param {number} index - Position of the row.
 * @param {ReadonlyMap<string, number>} measured - Heights already measured, by key.
 * @param {VirtualEstimate} estimate - Height of a row that was not measured.
 * @return {number} Height of the row in pixels.
 * @function rowHeight
 * @memberOf module:lib/directives/virtual-for/virtual-list
 */
export function rowHeight(
  key: string,
  index: number,
  measured: ReadonlyMap<string, number>,
  estimate: VirtualEstimate
): number {
  const known = measured.get(key);
  if (known !== undefined) return known;
  return typeof estimate === 'number' ? estimate : estimate(key, index);
}

/**
 * @description Computes the rows of the window around `scrollTop`
 * @param {readonly string[]} keys - keys of every row, in order.
 * @param {ReadonlyMap<string, number>} measured - heights already measured, by key.
 * @param {VirtualEstimate} estimate - height of a row that was not measured.
 * @param {number} scrollTop - scroll position of the container.
 * @param {number} viewport - visible height of the container.
 * @param {number} overscan - pixels kept rendered above and below the viewport.
 * @returns {IVirtualWindow} the indices of the drawn rows and the spacer heights.
 * @function windowRange
 * @memberOf module:lib/directives/virtual-for/virtual-list
 */
export function windowRange(
  keys: readonly string[],
  measured: ReadonlyMap<string, number>,
  estimate: VirtualEstimate,
  scrollTop: number,
  viewport: number,
  overscan = 160
): IVirtualWindow {
  let total = 0;
  for (let index = 0; index < keys.length; index += 1) {
    total += rowHeight(keys[index], index, measured, estimate);
  }
  if (!keys.length) return { start: 0, end: 0, top: 0, bottom: 0, total: 0 };
  const view = Math.max(1, viewport);
  const scroll = Math.max(0, Math.min(scrollTop, Math.max(0, total - view)));
  const from = Math.max(0, scroll - overscan);
  const to = scroll + view + overscan;
  let offset = 0;
  let start = keys.length;
  let end = 0;
  let top = 0;
  let bottomStart = 0;
  for (let index = 0; index < keys.length; index += 1) {
    const endOffset = offset + rowHeight(keys[index], index, measured, estimate);
    if (endOffset > from && offset < to) {
      if (start === keys.length) {
        start = index;
        top = offset;
      }
      end = index + 1;
      bottomStart = endOffset;
    } else if (end !== 0 && offset >= to) {
      break;
    }
    offset = endOffset;
  }
  if (end === 0) return { start: 0, end: 0, top: 0, bottom: total, total };
  return { start, end, top, bottom: total - bottomStart, total };
}

/**
 * @description Height of the rows before one row
 * @param {readonly string[]} keys - keys of every row, in order.
 * @param {ReadonlyMap<string, number>} measured - heights already measured, by key.
 * @param {VirtualEstimate} estimate - height of a row that was not measured.
 * @param {number} index - position of the row.
 * @returns {number} pixels above that row.
 * @function rowOffset
 * @memberOf module:lib/directives/virtual-for/virtual-list
 */
export function rowOffset(
  keys: readonly string[],
  measured: ReadonlyMap<string, number>,
  estimate: VirtualEstimate,
  index: number
): number {
  let offset = 0;
  for (let at = 0; at < index && at < keys.length; at += 1) {
    offset += rowHeight(keys[at], at, measured, estimate);
  }
  return offset;
}

/**
 * @description Observes the rows drawn in a scroll container and reports their heights.
 * @summary The container is observed under the key `""` and reported through
 * {@link IVirtualRowSink.viewport}. When one key owns more than one observed element, the sink
 * receives their summed height. Without `ResizeObserver` the observer is a no-op.
 * @class VirtualRowObserver
 * @memberOf module:lib/directives/virtual-for/virtual-list
 */
export class VirtualRowObserver {
  private readonly observed = new Map<Element, string>();
  private readonly sizes = new Map<Element, number>();
  private readonly totals = new Map<string, number>();
  private readonly observer: ResizeObserver | undefined;

  /**
   * @param {IVirtualRowSink} sink - Receives the row and viewport heights.
   */
  constructor(private readonly sink: IVirtualRowSink) {
    if (typeof ResizeObserver === 'undefined') return;
    this.observer = new ResizeObserver((entries) => {
      const touched = new Set<string>();
      for (const entry of entries) {
        const key = this.observed.get(entry.target);
        if (key === undefined) continue;
        const height = Math.round(
          entry.borderBoxSize?.[0]?.blockSize ?? (entry.target as HTMLElement).getBoundingClientRect().height
        );
        if (!height) continue;
        if (key === '') {
          this.sink.viewport(height);
          continue;
        }
        this.sizes.set(entry.target, height);
        touched.add(key);
      }
      for (const key of touched) {
        const total = this.totalFor(key);
        if (!total || this.totals.get(key) === total) continue;
        this.totals.set(key, total);
        this.sink.height(key, total);
      }
    });
  }

  /**
   * Observes the container and every row it draws, and forgets the elements no longer drawn.
   * @summary Without `rows` the drawn rows are read from `[data-virtual-key]` descendants of the
   * container; with `rows` only the given `[element, key]` pairs are observed (the container is
   * still observed under `""` when given).
   * @param {HTMLElement | undefined} container - the scroll container, if known.
   * @param {Iterable<readonly [Element, string]>} [rows] - explicit row elements and their keys.
   * @return {void}
   */
  sync(container: HTMLElement | undefined, rows?: Iterable<readonly [Element, string]>): void {
    if (!this.observer) return;
    const wanted = new Map<Element, string>();
    if (container) wanted.set(container, '');
    if (rows) {
      for (const [element, key] of rows) wanted.set(element, key);
    } else if (container) {
      for (const row of Array.from(container.querySelectorAll<HTMLElement>('[data-virtual-key]'))) {
        wanted.set(row, row.dataset['virtualKey'] ?? '');
      }
    }
    for (const element of Array.from(this.observed.keys())) {
      if (wanted.has(element)) continue;
      this.observer.unobserve(element);
      this.observed.delete(element);
      this.sizes.delete(element);
    }
    for (const [element, key] of wanted) {
      if (this.observed.has(element)) continue;
      this.observed.set(element, key);
      this.observer.observe(element);
    }
  }

  /** Stops observing everything. */
  disconnect(): void {
    this.observer?.disconnect();
    this.observed.clear();
    this.sizes.clear();
    this.totals.clear();
  }

  /**
   * Heights of every currently observed element sharing one key.
   * @param {string} key - Row key.
   * @return {number} Summed height in pixels.
   */
  private totalFor(key: string): number {
    let total = 0;
    for (const [element, observedKey] of this.observed) {
      if (observedKey === key) total += this.sizes.get(element) ?? 0;
    }
    return total;
  }
}
