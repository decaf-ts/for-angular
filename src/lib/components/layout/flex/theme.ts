/**
 * @module lib/components/layout/flex/theme
 * @description Theme of the flex layout component.
 */
/**
 * @description Class map of the flex component.
 * @interface IFlexTheme
 * @memberOf module:lib/components/layout/flex/theme
 */
export interface IFlexTheme {
  readonly base: string;
}

/**
 * @description Default theme of the flex component.
 * @const flexTheme
 * @type {IFlexTheme}
 * @memberOf module:lib/components/layout/flex/theme
 */
export const flexTheme: IFlexTheme = {
  base: 'dcf-flex',
};
