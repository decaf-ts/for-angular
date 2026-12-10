/**
 * @module scanner/scanner/scanner.helpers
 * @description Plain functions holding the scanner rules that change an outcome, testable without a browser.
 */
import { BarcodeFormat } from '@zxing/library';
import type { ScannerFormat } from './theme';
import { DEFAULT_SCANNER_FORMATS, SCANNER_FORMATS } from './theme';

/**
 * @description ZXing format of each supported scanner format.
 * @const ZXING_FORMATS
 * @memberOf module:scanner/scanner/scanner.helpers
 */
const ZXING_FORMATS: Readonly<Record<ScannerFormat, BarcodeFormat>> = {
  qr_code: BarcodeFormat.QR_CODE,
  data_matrix: BarcodeFormat.DATA_MATRIX,
  code_128: BarcodeFormat.CODE_128,
  code_39: BarcodeFormat.CODE_39,
  ean_13: BarcodeFormat.EAN_13,
  ean_8: BarcodeFormat.EAN_8,
  upc_a: BarcodeFormat.UPC_A,
  upc_e: BarcodeFormat.UPC_E,
};

/**
 * @description Normalizes the `formats` input.
 * @summary Keeps only known {@link ScannerFormat} strings, without duplicates and in the given order. An unset
 * input, or one with no known format, yields the default set (`data_matrix`, `code_128`, `qr_code`).
 * @param {readonly string[] | null | undefined} formats - Caller formats.
 * @return {ScannerFormat[]} Accepted formats.
 * @function normalizeFormats
 * @memberOf module:scanner/scanner/scanner.helpers
 */
export function normalizeFormats(formats: readonly string[] | null | undefined): ScannerFormat[] {
  const known = (formats ?? []).filter(
    (format, index, list): format is ScannerFormat =>
      (SCANNER_FORMATS as readonly string[]).includes(format) && list.indexOf(format) === index
  );
  return known.length ? known : [...DEFAULT_SCANNER_FORMATS];
}

/**
 * @description Converts scanner formats to ZXing formats.
 * @param {readonly ScannerFormat[]} formats - Scanner formats.
 * @return {BarcodeFormat[]} ZXing formats in the same order.
 * @function toZxingFormats
 * @memberOf module:scanner/scanner/scanner.helpers
 */
export function toZxingFormats(formats: readonly ScannerFormat[]): BarcodeFormat[] {
  return formats.map((format) => ZXING_FORMATS[format]);
}

/**
 * @description Converts a ZXing format back to a scanner format.
 * @param {BarcodeFormat | null | undefined} format - Format reported by ZXing.
 * @return {ScannerFormat | null} The scanner format, or `null` when it is not one of the eight supported.
 * @function fromZxingFormat
 * @memberOf module:scanner/scanner/scanner.helpers
 */
export function fromZxingFormat(format: BarcodeFormat | null | undefined): ScannerFormat | null {
  const entry = (Object.entries(ZXING_FORMATS) as [ScannerFormat, BarcodeFormat][]).find(
    ([, value]) => value === format
  );
  return entry ? entry[0] : null;
}

/**
 * @description Tells whether a read falls inside the pause that follows an emission.
 * @summary A read at `now` is ignored while less than `pauseMs` have passed since the last emission.
 * @param {number | null} lastEmittedAt - Time of the last emission, `null` when nothing was emitted.
 * @param {number} now - Time of the read.
 * @param {number} pauseMs - Length of the pause.
 * @return {boolean} True when the read must be ignored.
 * @function isWithinPause
 * @memberOf module:scanner/scanner/scanner.helpers
 */
export function isWithinPause(lastEmittedAt: number | null, now: number, pauseMs: number): boolean {
  return lastEmittedAt !== null && now - lastEmittedAt < pauseMs;
}

/**
 * @description Cuts a manual entry to its maximum length.
 * @param {string} value - Typed value.
 * @param {number} maxLength - Maximum number of characters.
 * @return {string} The value with the extra characters dropped.
 * @function limitManualInput
 * @memberOf module:scanner/scanner/scanner.helpers
 */
export function limitManualInput(value: string, maxLength: number): string {
  return value.length > maxLength ? value.slice(0, Math.max(0, maxLength)) : value;
}

/**
 * @description Returns the manual entry to emit.
 * @param {string} value - Typed value.
 * @return {string} The trimmed value; empty when the value is blank.
 * @function normalizeManualInput
 * @memberOf module:scanner/scanner/scanner.helpers
 */
export function normalizeManualInput(value: string): string {
  return value.trim();
}

/**
 * @description Returns the index of the device that follows the selected one.
 * @summary Wraps from the last to the first; `null` when the list has one entry or none.
 * @param {number} selectedIndex - Index of the selected device, `-1` when unknown.
 * @param {number} count - Number of devices.
 * @return {number | null} Next index, or `null` when switching changes nothing.
 * @function nextScannerDeviceIndex
 * @memberOf module:scanner/scanner/scanner.helpers
 */
export function nextScannerDeviceIndex(selectedIndex: number, count: number): number | null {
  if (count <= 1) return null;
  return (selectedIndex + 1 + count) % count;
}
