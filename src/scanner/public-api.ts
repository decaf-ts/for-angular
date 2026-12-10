/**
 * Public API for the `@decaf-ts/for-angular/scanner` secondary entry point.
 *
 * Barcode and QR code reader backed by `@zxing/ngx-scanner`. Install `@zxing/ngx-scanner`, `@zxing/library` and
 * `@zxing/browser` (a peer of `@zxing/ngx-scanner`) in the consumer before importing this entry point.
 */
export {
  fromZxingFormat,
  isWithinPause,
  limitManualInput,
  nextScannerDeviceIndex,
  normalizeFormats,
  normalizeManualInput,
  toZxingFormats,
} from './scanner/scanner.helpers';
export { DcfScannerComponent } from './scanner/scanner.component';
export {
  DEFAULT_SCANNER_FORMATS,
  SCANNER_FORMATS,
  SCANNER_MANUAL_MAX_LENGTH,
  SCANNER_PAUSE_AFTER_SCAN,
  scannerTheme,
} from './scanner/theme';
export type { IScannerError, IScannerTheme, ScannerErrorReason, ScannerFormat, ScanResult } from './scanner/theme';
