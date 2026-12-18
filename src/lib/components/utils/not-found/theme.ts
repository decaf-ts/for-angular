/**
 * @module lib/components/utils/not-found/theme
 * @description Theme of the not-found component.
 */
/**
 * @description Class map of the not-found component.
 * @interface INotFoundTheme
 * @memberOf module:lib/components/utils/not-found/theme
 */
export interface INotFoundTheme {
  readonly base: string;
}

/**
 * @description Default theme of the not-found component.
 * @const notFoundTheme
 * @type {INotFoundTheme}
 * @memberOf module:lib/components/utils/not-found/theme
 */
export const notFoundTheme: INotFoundTheme = {
  base: 'relative flex flex-col items-center justify-center min-h-screen p-6 overflow-hidden',
};
