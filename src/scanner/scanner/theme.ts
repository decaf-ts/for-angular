/**
 * @module scanner/scanner/theme
 * @description Types, constants and theme classes of the scanner component.
 */

/**
 * @description Barcode and 2D code formats the scanner can accept.
 * @typedef {('qr_code' | 'data_matrix' | 'code_128' | 'code_39' | 'ean_13' | 'ean_8' | 'upc_a' | 'upc_e')} ScannerFormat
 * @memberOf module:scanner/scanner/theme
 */
export type ScannerFormat = 'qr_code' | 'data_matrix' | 'code_128' | 'code_39' | 'ean_13' | 'ean_8' | 'upc_a' | 'upc_e';

/**
 * @description Result emitted by the scanner `scannedEvent` output.
 * @summary `format` is `null` for a manual entry; `source` tells a camera read from a typed code. The name has no
 * `I` prefix because it is the public result type fixed by the camera-scanner plan.
 * @interface ScanResult
 * @property {string} text - Decoded or typed text.
 * @property {ScannerFormat | null} format - Format of the decoded code, `null` for a manual entry.
 * @property {string} source - Where the text came from: `camera` or `manual`.
 * @memberOf module:scanner/scanner/theme
 */
export interface ScanResult {
  text: string;
  format: ScannerFormat | null;
  source: 'camera' | 'manual';
}

/**
 * @description Reason the scanner cannot read codes.
 * @typedef {('permission-denied' | 'no-camera' | 'unknown')} ScannerErrorReason
 * @memberOf module:scanner/scanner/theme
 */
export type ScannerErrorReason = 'permission-denied' | 'no-camera' | 'unknown';

/**
 * @description Payload of the scanner `failedEvent` output.
 * @interface IScannerError
 * @property {ScannerErrorReason} reason - Failure reason.
 * @property {string} message - Message of `scanner.errors.<reason>` in the active language.
 * @memberOf module:scanner/scanner/theme
 */
export interface IScannerError {
  readonly reason: ScannerErrorReason;
  readonly message: string;
}

/**
 * @description Every supported format, in declaration order.
 * @const SCANNER_FORMATS
 * @memberOf module:scanner/scanner/theme
 */
export const SCANNER_FORMATS: readonly ScannerFormat[] = [
  'qr_code',
  'data_matrix',
  'code_128',
  'code_39',
  'ean_13',
  'ean_8',
  'upc_a',
  'upc_e',
];

/**
 * @description Formats accepted when `formats` is not set (the `lwa` scan page set).
 * @const DEFAULT_SCANNER_FORMATS
 * @memberOf module:scanner/scanner/theme
 */
export const DEFAULT_SCANNER_FORMATS: readonly ScannerFormat[] = ['data_matrix', 'code_128', 'qr_code'];

/**
 * @description Default window, in milliseconds, during which reads after an emission are ignored.
 * @const SCANNER_PAUSE_AFTER_SCAN
 * @memberOf module:scanner/scanner/theme
 */
export const SCANNER_PAUSE_AFTER_SCAN = 2000;

/**
 * @description Default maximum length of a manual entry.
 * @const SCANNER_MANUAL_MAX_LENGTH
 * @memberOf module:scanner/scanner/theme
 */
export const SCANNER_MANUAL_MAX_LENGTH = 256;

/**
 * @description Class slots rendered by the scanner component.
 * @interface IScannerTheme
 * @property {string} root - Embedded wrapper and caller class merge target.
 * @property {string} rootFullscreen - Wrapper covering the viewport above the page content.
 * @property {string} toolbar - Row of actions above the preview.
 * @property {string} iconButton - Icon-only toolbar button.
 * @property {string} textButton - Toolbar button with a visible label.
 * @property {string} frame - Preview frame holding the scanner, the mask and the spinner.
 * @property {string} preview - Host of the `zxing-scanner` element.
 * @property {string} mask - Decorative overlay dimming the frame outside the scan area.
 * @property {string} maskArea - Outlined scan area of the overlay.
 * @property {string} status - Loading status region shown until the permission is granted.
 * @property {string} spinner - Spinner inside the status region.
 * @property {string} srOnly - Visually hidden text.
 * @property {string} dialog - Panel of the error and manual-entry modals.
 * @property {string} dialogTitle - Modal heading.
 * @property {string} dialogText - Modal message.
 * @property {string} dialogActions - Row of modal buttons.
 * @property {string} primaryButton - Main modal action.
 * @property {string} secondaryButton - Secondary modal action.
 * @property {string} inputLabel - Label of the manual-entry input.
 * @property {string} input - Manual-entry text input.
 * @memberOf module:scanner/scanner/theme
 */
export interface IScannerTheme {
  readonly root: string;
  readonly rootFullscreen: string;
  readonly toolbar: string;
  readonly iconButton: string;
  readonly textButton: string;
  readonly frame: string;
  readonly preview: string;
  readonly mask: string;
  readonly maskArea: string;
  readonly status: string;
  readonly spinner: string;
  readonly srOnly: string;
  readonly dialog: string;
  readonly dialogTitle: string;
  readonly dialogText: string;
  readonly dialogActions: string;
  readonly primaryButton: string;
  readonly secondaryButton: string;
  readonly inputLabel: string;
  readonly input: string;
}

/**
 * @description Theme classes consumed by the scanner component template.
 * @type {IScannerTheme}
 * @const scannerTheme
 * @memberOf module:scanner/scanner/theme
 */
export const scannerTheme = {
  root: 'dcf-scanner relative flex w-full flex-col overflow-hidden rounded-lg border border-gray-200 bg-gray-900 dark:border-gray-700 dark:bg-gray-950',
  rootFullscreen: 'dcf-scanner fixed inset-0 z-[1000] flex flex-col bg-gray-950 dark:bg-gray-950',
  toolbar:
    'dcf-scanner-toolbar flex items-center gap-2 bg-gray-900 px-2 py-1 text-white dark:bg-gray-950 dark:text-gray-100',
  iconButton:
    'inline-flex size-(--dcf-control-height) items-center justify-center rounded-full text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-40 dark:text-gray-100 dark:hover:bg-white/10 dark:focus-visible:outline-gray-100',
  textButton:
    'ms-auto inline-flex min-h-(--dcf-control-height) items-center gap-2 rounded-full px-3 text-sm font-medium text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white dark:text-gray-100 dark:hover:bg-white/10 dark:focus-visible:outline-gray-100',
  frame: 'dcf-scanner-frame relative aspect-[4/3] w-full flex-1 overflow-hidden',
  preview: 'dcf-scanner-preview block h-full w-full',
  mask: 'dcf-scanner-mask pointer-events-none absolute inset-0 flex items-center justify-center',
  maskArea:
    'dcf-scanner-mask-area aspect-square w-3/5 max-w-72 rounded-xl border-2 border-white ring-[9999px] ring-gray-950/45 dark:border-gray-100 dark:ring-gray-950/60',
  status:
    'dcf-scanner-status absolute inset-0 flex items-center justify-center bg-gray-900 text-white dark:bg-gray-950 dark:text-gray-100',
  spinner: 'h-8 w-8',
  srOnly: 'sr-only',
  dialog: 'dcf-scanner-dialog flex flex-col gap-4 bg-white p-6 text-gray-900 dark:bg-gray-900 dark:text-gray-100',
  dialogTitle: 'text-lg font-semibold text-gray-900 dark:text-white',
  dialogText: 'text-sm text-gray-600 dark:text-gray-300',
  dialogActions: 'flex flex-wrap justify-end gap-2',
  primaryButton:
    'min-h-(--dcf-control-height) rounded-lg bg-primary-600 px-4 text-sm font-medium text-white hover:bg-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-primary-500 dark:text-white dark:hover:bg-primary-400 dark:focus-visible:outline-primary-400',
  secondaryButton:
    'min-h-(--dcf-control-height) rounded-lg border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700 dark:focus-visible:outline-primary-400',
  inputLabel: 'text-sm font-medium text-gray-700 dark:text-gray-200',
  input:
    'w-full rounded-lg border border-gray-300 bg-white px-3 h-(--dcf-control-height) text-sm text-gray-900 placeholder:text-gray-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30 dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-500 dark:focus:border-primary-400 dark:focus:ring-primary-400/30',
} as const satisfies IScannerTheme;
