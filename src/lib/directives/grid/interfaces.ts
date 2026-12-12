/**
 * @module lib/directives/grid/interfaces
 * @description Layout surface and offset box read by the grid row grouping.
 * @summary Exposes the metric shape {@link IGridRowItem} the row-grouping algorithm reads from a
 * grid child, plus the resolved {@link IGridOffset} box used for row comparisons.
 */

/**
 * @description Minimal layout surface the row-grouping algorithm reads from a grid child. Real
 * `HTMLElement`s satisfy it structurally; the exported {@link getRows} tests pass plain metric
 * stubs instead of real DOM, which is why `offsetParent` is typed loosely (real elements give
 * `Element | null`, test stubs give any reference that only needs to compare by identity).
 * @interface IGridRowItem
 * @memberOf module:lib/directives/grid/interfaces
 */
export interface IGridRowItem {
  /** @description Vertical offset of the child relative to its `offsetParent`. */
  offsetTop: number;
  /** @description Horizontal offset of the child relative to its `offsetParent`. */
  offsetLeft: number;
  /** @description Border-box height of the child. */
  offsetHeight: number;
  /** @description Border-box width of the child; feeds the visibility fallback in {@link isVisible}. */
  offsetWidth: number;
  /**
   * @description Reference identity of the child's offset parent, compared across siblings to
   * decide whether offsets need normalisation (UIKit's `withOffset` path). Real elements return
   * `Element | null`; test stubs use any comparable reference.
   */
  offsetParent: object | null;
}

/**
 * @description Resolved top/left/bottom box used for row comparisons.
 * @interface IGridOffset
 * @memberOf module:lib/directives/grid/interfaces
 */
export interface IGridOffset {
  /** @description Offset top in comparable coordinates. */
  top: number;
  /** @description Offset left in comparable coordinates. */
  left: number;
  /** @description Offset top plus border-box height. */
  bottom: number;
}
