/**
 * Public API for the `@decaf-ts/for-angular/barcode` secondary entry point.
 *
 * Barcode rendering helpers backed by `@bwip-js/browser`. Install
 * `@bwip-js/browser` in the consumer before importing this entry point.
 */
export { createBarcodeContainer, renderBarcodeSvg, validateBarcodeSvg } from './barcode-renderer/barcode-renderer';
export { BarcodeTypes, DEFAULT_BARCODE_OPTIONS } from './barcode-renderer/constants';
export type { BarcodeRenderOptions } from './barcode-renderer/interfaces';
export type { BarcodeType } from './barcode-renderer/types';
export { DcfBarcodeComponent } from './components/barcode/barcode.component';
export type { IBarcodeTheme } from './components/barcode/theme';
