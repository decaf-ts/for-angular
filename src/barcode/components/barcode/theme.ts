/**
 * @module barcode/components/barcode/theme
 * @description Theme classes for the barcode component.
 */

/**
 * Class slots rendered by the barcode component.
 * @interface IBarcodeTheme
 * @property {string} root - Host content wrapper and caller class merge target.
 * @property {string} container - SVG image container layout.
 * @property {string} empty - Additional classes for the shared empty-state component.
 * @property {string} error - Accessible render error message typography.
 */
export interface IBarcodeTheme {
  readonly root: string;
  readonly container: string;
  readonly empty: string;
  readonly error: string;
}

/**
 * Theme classes consumed by the barcode component template.
 * @type {IBarcodeTheme}
 * @const barcodeTheme
 */
export const barcodeTheme = {
  root: 'dcf-barcode block w-full',
  container: 'flex w-full justify-center overflow-auto',
  empty: 'w-full',
  error: 'text-sm font-semibold text-error-600 dark:text-error-500',
} as const satisfies IBarcodeTheme;
