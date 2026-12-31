/**
 * @module lib/directives/virtual-for/config
 * @description Types, constants and default values of {@link DcfVirtualForDirective}.
 * @summary Declares the row key function, the embedded-template context, one rendered row and the
 * default estimate, overscan and fallback viewport the directive uses when its inputs are absent.
 * @memberOf module:lib/directives/virtual-for
 */
/**
 * @description Value a row key resolves to.
 * @summary Keys identify rows across list changes (a filter or a sort keeps the measured height
 * of a row whose key is unchanged), so they must be unique within the list.
 * @type {VirtualKey}
 * @memberOf module:lib/directives/virtual-for/config
 */
export type VirtualKey = string | number;

/**
 * @description Resolves the key of one row.
 * @summary Passed through `key:` in the microsyntax; keep it stable for the same item so the
 * measured height and rendered view survive list changes. An arrow property keeps `this`.
 * @param {T} item - Row item.
 * @param {number} index - Position of the item in the list.
 * @return {VirtualKey} The row key.
 * @function VirtualKeyFn
 * @memberOf module:lib/directives/virtual-for/config
 */
export type VirtualKeyFn<T> = (item: T, index: number) => VirtualKey;

/**
 * @description Template context handed to the embedded row template.
 * @summary `$implicit` is the row item (`let item of items`), `index` its position
 * (`let i = index`) and `key` its resolved key.
 * @property {T} $implicit - Row item.
 * @property {number} index - Position of the row in the list.
 * @property {string} key - Resolved row key.
 * @interface IVirtualForContext
 * @memberOf module:lib/directives/virtual-for/config
 */
export interface IVirtualForContext<T> {
  /** Row item. */
  $implicit: T;
  /** Position of the row in the list. */
  index: number;
  /** Resolved row key. */
  key: string;
}

/**
 * @description One rendered row and the offset that places it in the virtual list.
 * @property {number} index - Position of the row in the list.
 * @property {string} key - Resolved row key.
 * @property {T} item - Row item.
 * @property {number} top - Height of the rows before this one.
 * @property {number} height - Height of this row (measured or estimated).
 * @interface IVirtualForRow
 * @memberOf module:lib/directives/virtual-for/config
 */
export interface IVirtualForRow<T> {
  /** Position of the row in the list. */
  index: number;
  /** Resolved row key. */
  key: string;
  /** Row item. */
  item: T;
  /** Height of the rows before this one. */
  top: number;
  /** Height of this row (measured or estimated). */
  height: number;
}

/**
 * @description Estimate used when `dcfVirtualForEstimate` is not set.
 * @const VIRTUAL_FOR_DEFAULT_ESTIMATE
 * @memberOf module:lib/directives/virtual-for/config
 */
export const VIRTUAL_FOR_DEFAULT_ESTIMATE = 40;

/**
 * @description Pixels kept rendered above and below the viewport when `dcfVirtualForOverscan` is
 * not set.
 * @const VIRTUAL_FOR_DEFAULT_OVERSCAN
 * @memberOf module:lib/directives/virtual-for/config
 */
export const VIRTUAL_FOR_DEFAULT_OVERSCAN = 160;

/**
 * @description Visible height assumed until the scroll container reports its own, so a list still
 * draws rows when the container has no layout yet.
 * @const VIRTUAL_FOR_FALLBACK_VIEWPORT
 * @memberOf module:lib/directives/virtual-for/config
 */
export const VIRTUAL_FOR_FALLBACK_VIEWPORT = 800;
