/**
 * @module lib/directives/grid/grid.directive
 * @description Port of UIKit's `Margin` grid behaviour (`grid.js` Margin component) as a
 * self-contained Angular directive. On mount and on every mutation/resize batch it groups the
 * host's direct children into visual rows and toggles the classes the vendored
 * `src/assets/theme/utils/grid.scss` consumes: `dcf-grid-margin` (vertical gutter on
 * wrapped rows) and `dcf-first-column` (consumed by `.dcf-grid-divider`). On an attribute-form
 * host it also adds the base `dcf-grid` class, which owns the flex layout in `grid.scss`; the
 * directive adds and toggles classes only, the CSS supplies the spacing.
 */
import { AfterViewInit, DestroyRef, Directive, ElementRef, NgZone, inject } from '@angular/core';
import { FIRST_COLUMN_CLASS, GRID_CLASS, GRID_MARGIN_CLASS, GRID_SKIP_SELECTORS } from './constants';
import { getRows } from './helpers';

export { FIRST_COLUMN_CLASS, GRID_CLASS, GRID_MARGIN_CLASS, GRID_SKIP_SELECTORS } from './constants';
export { getRows } from './helpers';
export type { IGridOffset, IGridRowItem } from './interfaces';

/**
 * @description Applies UIKit's grid `Margin` behaviour to the host element: on mount and on every
 * mutation/resize batch the direct children are grouped into visual rows (offsetTop based,
 * {@link getRows}) and the classes consumed by `grid.scss` are toggled:
 * - `dcf-grid-margin` on every direct child not in the first row (vertical gutter on wrapped rows);
 * - `dcf-first-column` on the first child of each row (the last child when `document.dir` is `rtl`).
 *
 * Reactivity runs entirely outside the Angular zone: a `MutationObserver` (`childList: true`,
 * `subtree: false`) on the host plus a `ResizeObserver` on the host and its direct children feed a
 * `requestAnimationFrame`-batched re-classification; every batch re-checks that the host is still
 * connected, and {@link DestroyRef} disconnects everything on destroy. No inputs; the spacing is
 * owned by the CSS contract in `src/assets/theme/utils/grid.scss`.
 *
 * @summary Selector `[dcf-grid], .dcf-grid`: the attribute marks a grid explicitly and gets the
 * `dcf-grid` class added to the host, while the `.dcf-grid` class part also matches library
 * elements that carry the class. Hosts listed in {@link GRID_SKIP_SELECTORS} already own their
 * row classes and are left untouched: the directive registers no observer and toggles no class on
 * them.
 *
 * @class DcfGridDirective
 */
@Directive({
  selector: '[dcf-grid], .dcf-grid',
  standalone: true,
})
export class DcfGridDirective implements AfterViewInit {
  private readonly host = inject(ElementRef) as ElementRef<HTMLElement>;
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);
  private frame: number | null = null;
  private mutationObserver: MutationObserver | undefined;
  private resizeObserver: ResizeObserver | undefined;

  constructor() {
    this.destroyRef.onDestroy(() => this.disconnect());
  }

  /**
   * @description Skips hosts listed in {@link GRID_SKIP_SELECTORS}; otherwise adds the base
   * `dcf-grid` class (a no-op for hosts already carrying it and for the class selector form),
   * then registers the observers and schedules the first row computation outside the Angular zone.
   * @return {void}
   */
  ngAfterViewInit(): void {
    const host = this.host.nativeElement;
    if (GRID_SKIP_SELECTORS.some((selector) => host.matches(selector))) {
      return;
    }
    // The attribute selects the directive but supplies no layout: grid.scss styles `.dcf-grid` only.
    host.classList.add(GRID_CLASS);
    this.zone.runOutsideAngular(() => {
      this.observe(host);
      this.scheduleUpdate();
    });
  }

  /**
   * @description Registers the childList `MutationObserver` on the host and the initial
   * `ResizeObserver` targets. Missing observer implementations (jsdom lacks `ResizeObserver`)
   * are skipped, keeping the directive usable in unit tests.
   * @param {HTMLElement} host - Directive host element.
   * @return {void}
   */
  private observe(host: HTMLElement): void {
    if (typeof MutationObserver === 'function') {
      this.mutationObserver = new MutationObserver(() => {
        // Added children need their own resize targets before the next row computation.
        this.retargetResizeObserver(host);
        this.scheduleUpdate();
      });
      this.mutationObserver.observe(host, { childList: true, subtree: false });
    }
    this.retargetResizeObserver(host);
  }

  /**
   * @description (Re)observes the host and its current direct children for size changes; called
   * again on every childList mutation so newly added children get resize targets.
   * @param {HTMLElement} host - Directive host element.
   * @return {void}
   */
  private retargetResizeObserver(host: HTMLElement): void {
    if (typeof ResizeObserver !== 'function') {
      return;
    }
    this.resizeObserver ??= new ResizeObserver(() => this.scheduleUpdate());
    this.resizeObserver.disconnect();
    this.resizeObserver.observe(host);
    // HTMLCollection is not iterable under this project's lib config: materialise it first.
    for (const child of Array.from(host.children)) {
      this.resizeObserver.observe(child);
    }
  }

  /**
   * @description Batches re-classification into a single `requestAnimationFrame` callback;
   * already-scheduled frames are never queued twice.
   * @return {void}
   */
  private scheduleUpdate(): void {
    if (this.frame !== null) {
      return;
    }
    this.frame = requestAnimationFrame(() => {
      this.frame = null;
      this.update();
    });
  }

  /**
   * @description Groups the current direct children into rows and toggles `dcf-grid-margin`
   * (every child not in the first row) and `dcf-first-column` (first child per row, last when
   * RTL). Bails out when the host is no longer connected.
   * @return {void}
   */
  private update(): void {
    const host = this.host.nativeElement;
    if (!host.isConnected) {
      return;
    }
    const rows = getRows(Array.from(host.children) as HTMLElement[]);
    const rtl = document.dir === 'rtl';
    for (const [index, row] of rows.entries()) {
      const first = row[rtl ? row.length - 1 : 0];
      for (const el of row) {
        el.classList.toggle(GRID_MARGIN_CLASS, index > 0);
        el.classList.toggle(FIRST_COLUMN_CLASS, el === first);
      }
    }
  }

  /**
   * @description Disconnects both observers and cancels a pending frame; registered once on
   * {@link DestroyRef} so observers never outlive the directive.
   * @return {void}
   */
  private disconnect(): void {
    this.mutationObserver?.disconnect();
    this.resizeObserver?.disconnect();
    if (this.frame !== null) {
      cancelAnimationFrame(this.frame);
      this.frame = null;
    }
  }
}
