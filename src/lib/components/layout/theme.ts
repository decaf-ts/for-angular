/**
 * @module lib/components/layout/theme
 * @description Theme constants for the Decaf layout components.
 * @summary The layout emits width fractions under the upstream contract (raw
 * `${col}-${colsLength}` in grid mode, row-weight fractions normalized `2-4`/`3-6` to `1-2` in
 * flex mode); the `dcf-width-*` utilities owning those fractions live in
 * `src/assets/theme/utils/width.scss`.
 */


/**
 * @description Class map of the layout component.
 * @interface ILayoutTheme
 * @memberOf module:lib/components/layout/theme
 */
export interface ILayoutTheme {
  readonly row: string;
  readonly title: string;
  readonly flexMode: string;
}

/**
 * @description Default theme of the layout component.
 * @const layoutTheme
 * @type {ILayoutTheme}
 * @memberOf module:lib/components/layout/theme
 */
export const layoutTheme: ILayoutTheme = {
  row: 'dcf-layout-row',
  title: 'dcf-grid-title',
  flexMode: 'dcf-flex-mode',
};
