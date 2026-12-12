/**
 * @module lib/directives/grid/constants
 * @description Class names and host guard consumed by {@link DcfGridDirective}.
 * @summary Exposes the base grid class the directive adds to an attribute-form host, the two row
 * classes it toggles, and the selector list of library hosts that already own their row classes,
 * where the directive must stay inert.
 */

/**
 * @description Base grid class, added by {@link DcfGridDirective} to a host that matches the
 * `dcf-grid` attribute without carrying the class. `src/assets/theme/utils/grid.scss` supplies the
 * flex layout through this class only; `classList.add` keeps a host that already has it untouched.
 * @const GRID_CLASS
 * @type {string}
 * @memberOf module:lib/directives/grid/constants
 */
export const GRID_CLASS = 'dcf-grid';

/**
 * @description Class toggled on every direct child that is not in the first row. Consumed by
 * `src/assets/theme/utils/grid.scss` as the vertical gutter (`.dcf-grid > .dcf-grid-margin`).
 * @const GRID_MARGIN_CLASS
 * @type {string}
 * @memberOf module:lib/directives/grid/constants
 */
export const GRID_MARGIN_CLASS = 'dcf-grid-margin';

/**
 * @description Class toggled on the first child of each visual row (the last child of the row when
 * `document.dir` is `rtl`). Consumed by `.dcf-grid-divider > :not(.dcf-first-column)` in `grid.scss`.
 * @const FIRST_COLUMN_CLASS
 * @type {string}
 * @memberOf module:lib/directives/grid/constants
 */
export const FIRST_COLUMN_CLASS = 'dcf-first-column';

/**
 * @description Selectors of hosts the directive must never handle, even when they carry the
 * `dcf-grid` class, because the library already computes their row classes.
 * @summary Only hosts verified to own the row classes belong here. `ngx-decaf-grid`
 * (`DcfGridComponent`) binds `dcf-grid` on its own host, and its direct `ngx-decaf-col` children
 * set `dcf-first-column` from their own `first` input, which the layout assigns per row — so the
 * row classes are owned by the layout/col pair before this directive could duplicate them.
 * @const GRID_SKIP_SELECTORS
 * @type {readonly string[]}
 * @memberOf module:lib/directives/grid/constants
 */
export const GRID_SKIP_SELECTORS: readonly string[] = ['ngx-decaf-grid'];
