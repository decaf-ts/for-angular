/**
 * @module lib/directives/virtual-for/virtual-for.directive
 * @description Structural directive `*dcfVirtualFor` that draws only the rows around the viewport
 * of a scroll container.
 * @summary Used in place of `@for` for long lists of rows with variable heights:
 * `*dcfVirtualFor="let item of items; key: keyFn"`. The consumer keeps the row template; the
 * directive renders its window inside the scroll container, with spacer elements above, below and
 * between non-contiguous rows so scrolling stays stable once rows are measured. Heights start from
 * the estimate and are replaced by the measured height of each key. The scroll container is found
 * automatically (nearest scrollable ancestor, including `ion-content`, whose real scroller is its
 * `getScrollElement()` or its shadow `.inner-scroll`) and can be overridden. The row holding
 * keyboard focus is never destroyed while the list is scrolled or filtered. Without
 * `ResizeObserver` rows keep the estimate and the list still windows on scroll.
 * @example
 * ```html
 * <div class="h-96 overflow-y-auto">
 *   <div *dcfVirtualFor="let row of rows(); key: keyOf; estimate: 48; overscan: 200">
 *     {{ row.label }}
 *   </div>
 * </div>
 * ```
 */
import {
  afterNextRender,
  computed,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  Renderer2,
  signal,
  TemplateRef,
  untracked,
  ViewContainerRef,
  type EmbeddedViewRef,
} from '@angular/core';
import { VIRTUAL_FOR_DEFAULT_ESTIMATE, VIRTUAL_FOR_DEFAULT_OVERSCAN, VIRTUAL_FOR_FALLBACK_VIEWPORT } from './config';
import type { IVirtualForContext, IVirtualForRow, VirtualKeyFn } from './config';
import { VirtualRowObserver, rowHeight, rowOffset, windowRange } from './virtual-list';
import type { IVirtualWindow, VirtualEstimate } from './virtual-list';

/** One embedded row view and the context object its template reads. */
interface IVirtualRowView<T> {
  viewRef: EmbeddedViewRef<IVirtualForContext<T>>;
  context: IVirtualForContext<T>;
}

/** One spacer height and the row index it sits before (the row count for the trailing spacer). */
interface IVirtualSpacerGap {
  at: number;
  height: number;
}

/**
 * @description Renders only the rows of a list that sit around the viewport of its scroll
 * container, in place of `@for`.
 * @summary `*dcfVirtualFor="let item of items; key: keyFn; estimate: n|fn; overscan: px; scroller: el"`.
 * The row template stays with the consumer and receives the item (`let item`), its position
 * (`let i = index`) and its resolved key. The scroll container is the `scroller` input when set,
 * else the nearest scrollable ancestor, else the page scroller. The row that holds keyboard focus
 * is kept rendered even when the scroll moves its window away. `scrollTo(key)` moves the container
 * to a row by key. Keys must be unique within the list.
 * @class DcfVirtualForDirective
 * @memberOf module:lib/directives/virtual-for
 */
@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector -- selector fixed by the design (input-named attribute)
  selector: '[dcfVirtualFor]',
  standalone: true,
  exportAs: 'dcfVirtualFor',
})
export class DcfVirtualForDirective<T = unknown> {
  /**
   * @description Rows to render, in order. Bound by `of items` in the microsyntax, so the input
   * is named `dcfVirtualForOf` (as `ngForOf` for `ngFor`); the selector stays `[dcfVirtualFor]`.
   */
  readonly dcfVirtualForOf = input<readonly T[] | null | undefined>([]);

  /**
   * @description Key of one row (`key: keyFn` in the microsyntax). Keys must be unique; keep a
   * row's key stable across list changes so its view and measured height survive a filter or
   * sort. When omitted, the row position is used as key.
   */
  readonly dcfVirtualForKey = input<VirtualKeyFn<T> | undefined>(undefined);

  /**
   * @description Height assumed for a row not measured yet: a number of pixels or a function of
   * the row key and position. Defaults to {@link VIRTUAL_FOR_DEFAULT_ESTIMATE}.
   */
  readonly dcfVirtualForEstimate = input<VirtualEstimate>(VIRTUAL_FOR_DEFAULT_ESTIMATE);

  /**
   * @description Pixels kept rendered above and below the viewport. Defaults to
   * {@link VIRTUAL_FOR_DEFAULT_OVERSCAN}.
   */
  readonly dcfVirtualForOverscan = input<number>(VIRTUAL_FOR_DEFAULT_OVERSCAN);

  /**
   * @description Scroll container override. When absent the directive resolves the nearest
   * scrollable ancestor, including `ion-content`.
   */
  readonly dcfVirtualForScroller = input<HTMLElement | null | undefined>(undefined);

  private readonly template = inject(TemplateRef) as TemplateRef<IVirtualForContext<T>>;
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly anchor = inject(ElementRef) as ElementRef<Comment>;
  private readonly renderer = inject(Renderer2);
  private readonly destroyRef = inject(DestroyRef);

  private readonly scrollTop = signal(0);
  private readonly viewport = signal(0);
  private readonly measured = signal<ReadonlyMap<string, number>>(new Map());
  private readonly focusedKey = signal<string | null>(null);
  private readonly scroller = signal<HTMLElement | null>(null);

  private readonly views = new Map<string, IVirtualRowView<T>>();
  private spacers: HTMLElement[] = [];
  private scrollListener?: () => void;
  private resizeListener?: () => void;
  private scrollTarget: EventTarget | null = null;
  private resizeTarget: Window | null = null;
  private focusInListener?: () => void;
  private focusOutListener?: () => void;
  private pendingContent: HTMLElement | null = null;
  private initialized = false;
  private destroyed = false;
  private slotsOffset = 0;
  private slotsOffsetPending = false;

  private readonly items = computed<readonly T[]>(() => this.dcfVirtualForOf() ?? []);

  private readonly keys = computed<string[]>(() => {
    const items = this.items();
    const keyFn = this.dcfVirtualForKey();
    return items.map((item, index) => String(keyFn ? keyFn(item, index) : index));
  });

  private readonly estimate = computed<VirtualEstimate>(
    () => this.dcfVirtualForEstimate() ?? VIRTUAL_FOR_DEFAULT_ESTIMATE
  );

  private readonly window = computed<IVirtualWindow>(() =>
    windowRange(
      this.keys(),
      this.measured(),
      this.estimate(),
      this.scrollTop(),
      this.viewport() || VIRTUAL_FOR_FALLBACK_VIEWPORT,
      this.dcfVirtualForOverscan() ?? VIRTUAL_FOR_DEFAULT_OVERSCAN
    )
  );

  private readonly rows = computed<IVirtualForRow<T>[]>(() => {
    const keys = this.keys();
    const items = this.items();
    const window = this.window();
    const indices = new Set<number>();
    for (let index = window.start; index < window.end; index += 1) indices.add(index);
    const focused = this.focusedKey();
    if (focused !== null) {
      const at = keys.indexOf(focused);
      if (at >= 0) indices.add(at);
    }
    const measured = this.measured();
    const estimate = this.estimate();
    return Array.from(indices)
      .sort((left, right) => left - right)
      .map((index) => {
        const key = keys[index];
        return {
          index,
          key,
          item: items[index],
          top: rowOffset(keys, measured, estimate, index),
          height: rowHeight(key, index, measured, estimate),
        };
      });
  });

  private readonly observer = new VirtualRowObserver({
    height: (key, height) => this.reportHeight(key, height),
    viewport: (height) => this.reportViewport(height),
  });

  constructor() {
    const document = this.anchor.nativeElement.ownerDocument;
    if (document) {
      this.focusInListener = () => this.updateFocus();
      this.focusOutListener = () =>
        queueMicrotask(() => {
          if (!this.destroyed) this.updateFocus();
        });
      document.addEventListener('focusin', this.focusInListener);
      document.addEventListener('focusout', this.focusOutListener);
    }
    afterNextRender(() => {
      if (this.destroyed) return;
      this.initialized = true;
      this.resolveScroller();
    });
    effect(() => {
      const rows = this.rows();
      const scroller = this.scroller();
      this.reconcile(rows);
      untracked(() => {
        this.syncObserver(scroller);
        this.scheduleSlotsOffset();
      });
    });
    effect(() => {
      const explicit = this.dcfVirtualForScroller();
      untracked(() => {
        if (explicit) this.selectScroller(explicit);
        else if (this.initialized) this.resolveScroller();
      });
    });
    effect(() => {
      const keys = this.keys();
      const measured = untracked(() => this.measured());
      if (!measured.size) return;
      const allowed = new Set(keys);
      let stale = false;
      for (const key of measured.keys()) {
        if (!allowed.has(key)) {
          stale = true;
          break;
        }
      }
      if (!stale) return;
      const next = new Map<string, number>();
      for (const [key, height] of measured) if (allowed.has(key)) next.set(key, height);
      untracked(() => this.measured.set(next));
    });
    this.destroyRef.onDestroy(() => this.cleanup());
  }

  /**
   * @description Scrolls the container so the row with the given key starts at its top.
   * @summary Computes the row offset from the measured heights and the estimate, sets the
   * container `scrollTop` and re-renders the window around it. A row key that is not in the list
   * leaves the scroll untouched.
   * @param {string} key - Key of the row to reveal.
   * @return {boolean} `true` when the key exists and a scroll container is resolved; the
   * container may already sit at the row or clamp the requested position.
   * @memberOf DcfVirtualForDirective
   */
  scrollTo(key: string): boolean {
    const keys = this.keys();
    const index = keys.indexOf(key);
    const scroller = this.scroller();
    if (index < 0 || !scroller) return false;
    this.measureSlotsOffset(scroller);
    scroller.scrollTop = this.slotsOffset + rowOffset(keys, this.measured(), this.estimate(), index);
    this.syncScroll();
    return true;
  }

  /**
   * Creates, updates or destroys the embedded row views for the rendered window, reusing the view
   * of every key that stays rendered.
   * @param {readonly IVirtualForRow<T>[]} rows - Rows to render, in order.
   * @return {void}
   */
  private reconcile(rows: readonly IVirtualForRow<T>[]): void {
    const document = this.anchor.nativeElement.ownerDocument;
    const active = (document?.activeElement as HTMLElement | null) ?? null;
    const focused = active && this.rowKeyOf(active) ? active : null;
    const wanted = new Set(rows.map((row) => row.key));
    for (const [key, entry] of Array.from(this.views.entries())) {
      if (wanted.has(key)) continue;
      entry.viewRef.destroy();
      this.views.delete(key);
    }
    for (const row of rows) {
      const existing = this.views.get(row.key);
      if (!existing) {
        const context: IVirtualForContext<T> = { $implicit: row.item, index: row.index, key: row.key };
        const viewRef = this.viewContainer.createEmbeddedView(this.template, context);
        this.views.set(row.key, { viewRef, context });
      } else {
        existing.context.$implicit = row.item;
        existing.context.index = row.index;
        existing.context.key = row.key;
        existing.viewRef.markForCheck();
      }
    }
    const gaps = this.gapsFor(rows);
    this.syncSpacers(gaps);
    this.orderNodes(rows, gaps);
    if (focused && focused.isConnected && document?.activeElement !== focused) {
      focused.focus({ preventScroll: true });
    }
  }

  /**
   * Spacer gaps for the rendered rows: before the first row, between non-contiguous rows (a
   * focused row kept outside the window) and after the last row. Zero gaps between contiguous
   * rows add no spacer; the leading and trailing spacers are always kept.
   * @param {readonly IVirtualForRow<T>[]} rows - Rendered rows, in order.
   * @return {IVirtualSpacerGap[]} Gap heights in pixels and their positions.
   */
  private gapsFor(rows: readonly IVirtualForRow<T>[]): IVirtualSpacerGap[] {
    if (!rows.length) return [];
    const total = this.window().total;
    const gaps: IVirtualSpacerGap[] = [{ at: 0, height: Math.max(0, rows[0].top) }];
    for (let index = 1; index < rows.length; index += 1) {
      const previous = rows[index - 1];
      const height = rows[index].top - (previous.top + previous.height);
      if (height > 0) gaps.push({ at: index, height });
    }
    const last = rows[rows.length - 1];
    gaps.push({ at: rows.length, height: Math.max(0, total - (last.top + last.height)) });
    return gaps;
  }

  /**
   * Reuses, creates and removes the spacer elements so there is one per gap.
   * @param {readonly IVirtualSpacerGap[]} gaps - Gap heights in pixels.
   * @return {void}
   */
  private syncSpacers(gaps: readonly IVirtualSpacerGap[]): void {
    while (this.spacers.length < gaps.length) {
      const spacer = this.renderer.createElement('div') as HTMLElement;
      this.renderer.setAttribute(spacer, 'aria-hidden', 'true');
      this.renderer.setAttribute(spacer, 'data-dcf-virtual-spacer', '');
      this.spacers.push(spacer);
    }
    while (this.spacers.length > gaps.length) {
      const spacer = this.spacers.pop();
      if (spacer?.parentNode) this.renderer.removeChild(spacer.parentNode, spacer);
    }
    gaps.forEach((gap, index) => this.renderer.setStyle(this.spacers[index], 'height', `${gap.height}px`));
  }

  /**
   * Places the spacers and row root nodes before the template anchor in rendered order, moving only
   * nodes already out of place so a focused row is disturbed as little as possible.
   * @param {readonly IVirtualForRow<T>[]} rows - Rendered rows, in order.
   * @param {readonly IVirtualSpacerGap[]} gaps - Spacers to place among the rows.
   * @return {void}
   */
  private orderNodes(rows: readonly IVirtualForRow<T>[], gaps: readonly IVirtualSpacerGap[]): void {
    const anchor = this.anchor.nativeElement;
    const parent = anchor.parentNode;
    if (!parent || !rows.length) return;
    const spacersAt = new Map(gaps.map((gap, index) => [gap.at, this.spacers[index]]));
    const sequence: Node[] = [];
    rows.forEach((row, index) => {
      const spacer = spacersAt.get(index);
      if (spacer) sequence.push(spacer);
      const entry = this.views.get(row.key);
      if (entry) sequence.push(...(entry.viewRef.rootNodes as Node[]));
    });
    const trailing = spacersAt.get(rows.length);
    if (trailing) sequence.push(trailing);
    let next: Node = anchor;
    for (let index = sequence.length - 1; index >= 0; index -= 1) {
      const node = sequence[index];
      if (node.parentNode !== parent || node.nextSibling !== next) {
        this.renderer.insertBefore(parent, node, next);
      }
      next = node;
    }
  }

  /**
   * Resolves the scroll container: explicit input when set, else the nearest ancestor that is a
   * content scroller or scrolls vertically, else the page scroller.
   * @return {void}
   */
  private resolveScroller(): void {
    const explicit = this.dcfVirtualForScroller();
    if (explicit) {
      this.selectScroller(explicit);
      return;
    }
    let current: HTMLElement | null = this.anchor.nativeElement.parentElement;
    while (current) {
      if (this.resolveContentScroller(current)) return;
      if (this.isScrollable(current)) {
        this.selectScroller(current);
        return;
      }
      current = this.parentElementOf(current);
    }
    const document = this.anchor.nativeElement.ownerDocument;
    this.selectScroller((document?.scrollingElement as HTMLElement | null) ?? document?.documentElement ?? null);
  }

  /**
   * Selects the real scroller of a content element (Ionic `ion-content` and any host exposing
   * `getScrollElement()` or a shadow `.inner-scroll`).
   * @param {HTMLElement} element - Candidate ancestor.
   * @return {boolean} `true` when the element is a content scroller and its scroller was selected or is pending.
   */
  private resolveContentScroller(element: HTMLElement): boolean {
    const get = (element as HTMLElement & { getScrollElement?: () => unknown }).getScrollElement;
    const inner = this.innerScroller(element);
    const isContent = element.tagName === 'ION-CONTENT' || typeof get === 'function' || inner !== element;
    if (!isContent) return false;
    if (typeof get === 'function') {
      let result: unknown;
      try {
        result = get.call(element);
      } catch {
        this.selectScroller(inner);
        return true;
      }
      if (result && typeof (result as PromiseLike<unknown>).then === 'function') {
        this.pendingContent = element;
        const pending = element;
        void Promise.resolve(result as PromiseLike<unknown>).then(
          (resolved) => {
            if (this.destroyed || this.pendingContent !== pending) return;
            this.selectScroller((resolved as HTMLElement | null | undefined) ?? this.innerScroller(pending));
          },
          () => {
            if (this.destroyed || this.pendingContent !== pending) return;
            this.selectScroller(this.innerScroller(pending));
          }
        );
        return true;
      }
      this.selectScroller((result as HTMLElement | null | undefined) ?? inner);
      return true;
    }
    this.selectScroller(inner);
    return true;
  }

  /**
   * Shadow `.inner-scroll` of a content host, or the element itself.
   * @param {HTMLElement} element - Candidate content host.
   * @return {HTMLElement} The real scroll element.
   */
  private innerScroller(element: HTMLElement): HTMLElement {
    return element.shadowRoot?.querySelector<HTMLElement>('.inner-scroll') ?? element;
  }

  /**
   * Parent element, crossing an open shadow root through its host.
   * @param {HTMLElement} element - Current element.
   * @return {HTMLElement | null} The next ancestor, if any.
   */
  private parentElementOf(element: HTMLElement): HTMLElement | null {
    if (element.parentElement) return element.parentElement;
    const root = element.getRootNode?.();
    if (root && root !== element.ownerDocument && 'host' in root) return (root as ShadowRoot).host as HTMLElement;
    return null;
  }

  /**
   * Whether an element scrolls vertically by its own overflow style.
   * @param {HTMLElement} element - Candidate ancestor.
   * @return {boolean} `true` for `overflow-y: auto | scroll | overlay`.
   */
  private isScrollable(element: HTMLElement): boolean {
    const view = element.ownerDocument?.defaultView;
    const overflow = view?.getComputedStyle?.(element)?.overflowY ?? '';
    return overflow === 'auto' || overflow === 'scroll' || overflow === 'overlay';
  }

  /**
   * Attaches scroll and resize listeners to the resolved scroller and reads its first position.
   * @param {HTMLElement | null} scroller - Resolved scroll container.
   * @return {void}
   */
  private selectScroller(scroller: HTMLElement | null): void {
    this.pendingContent = null;
    if (this.scroller() === scroller) {
      this.syncScroll();
      return;
    }
    this.detachScroller();
    this.scroller.set(scroller);
    if (!scroller) return;
    const document = scroller.ownerDocument;
    const view = document?.defaultView ?? null;
    const isDocument = this.isDocumentScroller(scroller);
    this.scrollListener = () => this.syncScroll();
    this.scrollTarget = isDocument && view ? view : scroller;
    this.scrollTarget.addEventListener('scroll', this.scrollListener, { passive: true });
    this.resizeTarget = view;
    this.resizeListener = () => {
      this.refreshViewport();
      this.syncScroll();
    };
    view?.addEventListener('resize', this.resizeListener, { passive: true });
    this.refreshViewport();
    this.syncScroll();
  }

  /**
   * Removes the active scroll and resize listeners.
   * @return {void}
   */
  private detachScroller(): void {
    if (this.scrollListener && this.scrollTarget) this.scrollTarget.removeEventListener('scroll', this.scrollListener);
    if (this.resizeListener && this.resizeTarget) this.resizeTarget.removeEventListener('resize', this.resizeListener);
    this.scrollListener = undefined;
    this.resizeListener = undefined;
    this.scrollTarget = null;
    this.resizeTarget = null;
  }

  /**
   * @description Reads the scroll position of the container into the scroll top signal using the cached slot
   * offset, then schedules a fresh offset measure after the next paint. Called from the scroll
   * listener, so it does not read layout-dependent geometry synchronously (that would force a
   * synchronous layout over the DOM changes of a re-window).
   * @return {void}
   */
  private syncScroll(): void {
    const scroller = this.scroller();
    if (!scroller) return;
    const top = Math.max(0, scroller.scrollTop - this.slotsOffset);
    if (top !== this.scrollTop()) this.scrollTop.set(top);
    this.scheduleSlotsOffset();
  }

  /**
   * @description Schedules a slot offset measurement after the next paint, one pending at a time. Reading the
   * geometry once the browser laid the changes out is cheap; when the offset changed, the scroll
   * top signal is refreshed from it.
   * @return {void}
   */
  private scheduleSlotsOffset(): void {
    if (this.slotsOffsetPending) return;
    this.slotsOffsetPending = true;
    const view = this.anchor.nativeElement.ownerDocument?.defaultView;
    const refresh = () => {
      this.slotsOffsetPending = false;
      if (this.destroyed) return;
      const scroller = this.scroller();
      if (!scroller) return;
      const before = this.slotsOffset;
      this.measureSlotsOffset(scroller);
      if (before !== this.slotsOffset) {
        const top = Math.max(0, scroller.scrollTop - this.slotsOffset);
        if (top !== this.scrollTop()) this.scrollTop.set(top);
      }
    };
    if (view?.requestAnimationFrame && view.setTimeout) view.requestAnimationFrame(() => view.setTimeout(refresh, 0));
    else setTimeout(refresh, 0);
  }

  /**
   * @description Reads the current visible height of the scroll container into the viewport signal. Called when
   * the scroller is selected and on resize and ResizeObserver events, never from the scroll
   * handler: reading the height there would force a layout over the re-window changes.
   * @return {void}
   */
  private refreshViewport(): void {
    const scroller = this.scroller();
    if (!scroller) return;
    const document = scroller.ownerDocument;
    const isDocument = this.isDocumentScroller(scroller);
    const height = isDocument ? (document?.defaultView?.innerHeight ?? 0) : scroller.clientHeight;
    if (height && height !== this.viewport()) this.viewport.set(height);
  }

  /**
   * Whether the scroller is the page scroller rather than an element.
   * @param {HTMLElement} scroller - Resolved scroll container.
   * @return {boolean} `true` for `document.scrollingElement` / `documentElement`.
   */
  private isDocumentScroller(scroller: HTMLElement): boolean {
    const document = scroller.ownerDocument;
    return !!document && (scroller === document.scrollingElement || scroller === document.documentElement);
  }

  /**
   * Top border width of an element in pixels.
   * @param {HTMLElement} element - Element to measure.
   * @return {number} Border top width, `0` when absent.
   */
  private borderTop(element: HTMLElement): number {
    const style = element.ownerDocument?.defaultView?.getComputedStyle?.(element);
    return parseFloat(style?.borderTopWidth ?? '') || 0;
  }

  /**
   * Measures where the first row slot starts inside the scroll container content, so content above
   * the template (inside the scroller, inside its wrapper, or the wrapper padding/border) and the
   * page scroller are all accounted for. Called synchronously by `scrollTo` and, after a paint, by
   * `scheduleSlotsOffset`, so content above that changes height is picked up without a resize and
   * no layout is forced over pending DOM changes. A detached or zero-layout rect (hidden page) is
   * ignored and the last valid offset is kept.
   * @param {HTMLElement} scroller - Resolved scroll container.
   * @return {void}
   */
  private measureSlotsOffset(scroller: HTMLElement): void {
    const slot = this.spacers[0];
    if (!slot || !slot.parentNode || slot.isConnected === false) return;
    const slotRect = slot.getBoundingClientRect?.();
    if (!slotRect) return;
    if (!slotRect.width && !slotRect.height && !slotRect.left && !slotRect.top) return;
    const isDocument = this.isDocumentScroller(scroller);
    const scrollerTop = isDocument ? 0 : (scroller.getBoundingClientRect?.().top ?? 0) + this.borderTop(scroller);
    const offset = slotRect.top - scrollerTop + scroller.scrollTop;
    if (!Number.isFinite(offset)) return;
    this.slotsOffset = offset;
  }

  /**
   * Keeps the ResizeObserver watching the container and the currently rendered row elements.
   * @param {HTMLElement | null} scroller - Resolved scroll container, if any.
   * @return {void}
   */
  private syncObserver(scroller: HTMLElement | null): void {
    const isDocument = !!scroller && this.isDocumentScroller(scroller);
    this.observer.sync(isDocument ? undefined : (scroller ?? undefined), this.observedRows());
  }

  /**
   * Currently rendered row root elements paired with their keys.
   * @return {Array} Currently rendered row elements paired with their keys.
   */
  private observedRows(): (readonly [Element, string])[] {
    const rows: (readonly [Element, string])[] = [];
    for (const [key, entry] of this.views) {
      for (const node of entry.viewRef.rootNodes) {
        if ((node as Node).nodeType === 1) rows.push([node as Element, key]);
      }
    }
    return rows;
  }

  /**
   * Records a measured row height and re-windows when it changed.
   * @param {string} key - Row key.
   * @param {number} height - Measured height in pixels.
   * @return {void}
   */
  private reportHeight(key: string, height: number): void {
    const current = this.measured();
    if (current.get(key) === height) return;
    this.measured.set(new Map(current).set(key, height));
  }

  /**
   * Records a measured viewport height reported by the ResizeObserver.
   * @param {number} height - Viewport height in pixels.
   * @return {void}
   */
  private reportViewport(_height: number): void {
    this.refreshViewport();
  }

  /**
   * Re-reads which rendered row, if any, holds focus.
   * @return {void}
   */
  private updateFocus(): void {
    const document = this.anchor.nativeElement.ownerDocument;
    const active = document?.activeElement ?? null;
    const key = active ? this.rowKeyOf(active) : null;
    if (key !== this.focusedKey()) this.focusedKey.set(key);
  }

  /**
   * Key of the rendered row that contains a node.
   * @param {Node} node - Node to locate.
   * @return {string | null} The row key, or `null` when the node is outside every rendered row.
   */
  private rowKeyOf(node: Node): string | null {
    for (const [key, entry] of this.views) {
      for (const root of entry.viewRef.rootNodes) {
        if (root === node) return key;
        if ((root as Node).nodeType === 1 && (root as Element).contains(node)) return key;
      }
    }
    return null;
  }

  /**
   * Releases listeners, observer, embedded views and spacers.
   * @return {void}
   */
  private cleanup(): void {
    this.destroyed = true;
    this.pendingContent = null;
    this.detachScroller();
    this.observer.disconnect();
    const document = this.anchor.nativeElement.ownerDocument;
    if (document) {
      if (this.focusInListener) document.removeEventListener('focusin', this.focusInListener);
      if (this.focusOutListener) document.removeEventListener('focusout', this.focusOutListener);
    }
    for (const entry of this.views.values()) entry.viewRef.destroy();
    this.views.clear();
    for (const spacer of this.spacers) {
      if (spacer.parentNode) this.renderer.removeChild(spacer.parentNode, spacer);
    }
    this.spacers = [];
  }
}
