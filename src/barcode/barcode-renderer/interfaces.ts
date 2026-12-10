/**
 * @module barcode/barcode-renderer/interfaces
 * @description Barcode renderer public option interfaces.
 * @memberOf module:barcode/barcode-renderer
 */

import type {
  BOOLEAN_BARCODE_OPTIONS,
  COLOR_BARCODE_OPTIONS,
  ENUM_BARCODE_OPTIONS,
  FONT_BARCODE_OPTIONS,
  NUMERIC_BARCODE_OPTIONS,
  TEXT_BARCODE_OPTIONS,
} from './constants';
import type { BarcodeType } from './types';

type SetValue<T> = T extends ReadonlySet<infer V> ? V : never;

type BarcodeOverrides = Partial<
  Record<SetValue<typeof NUMERIC_BARCODE_OPTIONS>, number | string> &
    Record<SetValue<typeof BOOLEAN_BARCODE_OPTIONS>, boolean> &
    Record<
      SetValue<typeof COLOR_BARCODE_OPTIONS | typeof FONT_BARCODE_OPTIONS | typeof TEXT_BARCODE_OPTIONS>,
      string
    > & { [K in keyof typeof ENUM_BARCODE_OPTIONS]: (typeof ENUM_BARCODE_OPTIONS)[K][number] }
>;

/**
 * Options accepted by {@link renderBarcodeSvg} and {@link createBarcodeContainer}.
 * @memberOf module:barcode/barcode-renderer/interfaces
 */
export interface BarcodeRenderOptions {
  /**
   * Symbology to render. Defaults to `datamatrix`.
   * @memberOf module:barcode/barcode-renderer/interfaces
   */
  bcid?: BarcodeType;
  /**
   * Overrides merged onto {@link DEFAULT_BARCODE_OPTIONS}. Output remains white
   * with at least one unit of padding per side regardless of these overrides.
   * @memberOf module:barcode/barcode-renderer/interfaces
   */
  options?: BarcodeOverrides;
}
