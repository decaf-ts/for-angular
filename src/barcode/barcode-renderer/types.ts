/**
 * @module barcode/barcode-renderer/types
 * @description Barcode renderer public type aliases.
 * @memberOf module:barcode/barcode-renderer
 */

import type { BarcodeTypes } from './constants';

/**
 * A supported barcode symbology name.
 * @memberOf module:barcode/barcode-renderer/types
 */
export type BarcodeType = keyof typeof BarcodeTypes;
