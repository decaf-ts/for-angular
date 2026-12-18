/**
 * @module lib/components/layout/col/theme
 * @description Theme constants for the layout column component.
 * @summary Holds the breakpoint suffix map consumed by {@link DcfColComponent} at
 * `lib/components/layout/col`.
 */

export const ColBreakPointSuffix: Readonly<Record<string, string>> = {
  small: 's',
  medium: 'm',
  large: 'l',
  xlarge: 'xl',
};


/**
 * @description Class map of the column component.
 * @interface IColTheme
 * @memberOf module:lib/components/layout/col/theme
 */
export interface IColTheme {
  readonly base: string;
}

/**
 * @description Default theme of the column component.
 * @const colTheme
 * @type {IColTheme}
 * @memberOf module:lib/components/layout/col/theme
 */
export const colTheme: IColTheme = {
  base: '',
};
