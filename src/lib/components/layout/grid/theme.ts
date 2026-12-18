/**
 * @module lib/components/layout/grid/theme
 * @description Theme of the grid layout component.
 */
/**
 * @description Class map of the grid component.
 * @interface IGridTheme
 * @memberOf module:lib/components/layout/grid/theme
 */
export interface IGridTheme {
  readonly base: string;
}

/**
 * @description Default theme of the grid component.
 * @const gridTheme
 * @type {IGridTheme}
 * @memberOf module:lib/components/layout/grid/theme
 */
export const gridTheme: IGridTheme = {
  base: 'dcf-grid',
};
