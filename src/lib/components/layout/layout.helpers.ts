/**
 * @module lib/components/layout/layout.helpers
 * @description Width resolution for Decaf layouts — the upstream `LayoutComponent` contract.
 * @summary Mirrors upstream for-angular `buildRows` width mapping byte for byte: grid widths are
 * the raw `${col}-${colsLength}` fraction (a column at or above the declared count collapses to
 * `1-1`), flex widths use the row weight as denominator and normalize `2-4`/`3-6` to `1-2`.
 * No GCD reduction and no fraction whitelist — emitted classes must match the upstream CSS
 * contract exactly (owner parity decision, 2026-10-05).
 */

/**
 * @description Maps the `UILayoutCol` string aliases onto their fraction form.
 * @summary `half` becomes `1-2` and `full` becomes `1-1`; any other string passes through
 * untouched, exactly like the upstream string branch of `buildRows`.
 * @param {string} col - The declared column alias or fraction.
 * @return {string} The fraction form of the column.
 */
function resolveStringCol(col: string): string {
  return col === 'half' ? '1-2' : col === 'full' ? '1-1' : col;
}

/**
 * @description Normalizes the two reducible flex fractions of the upstream contract.
 * @summary Upstream collapses `2-4` and `3-6` to `1-2` in flex mode only; grid fractions stay
 * raw.
 * @param {string} fraction - The computed fraction.
 * @return {string} The normalized fraction.
 */
function normalizeFlexFraction(fraction: string): string {
  return fraction === '2-4' || fraction === '3-6' ? '1-2' : fraction;
}

/**
 * @description Resolves a grid column width against the declared column count.
 * @summary Upstream non-flexMode branch: string aliases map to their fraction, numeric columns
 * emit the raw `${col}-${colsLength}` fraction and collapse to `1-1` once the column reaches the
 * declared count.
 * @param {number | string | undefined} col - Declared column for one child.
 * @param {number} colsLength - Declared column count of the layout (the fraction denominator).
 * @return {string} The width fraction consumed by the column class.
 */
export function resolveGridWidth(col: number | string | undefined, colsLength: number | string): string {
  if (col === undefined || col === 0) return '1-1';
  const value = typeof col === 'string' ? resolveStringCol(col) : col;
  if (typeof value === 'string') return value;
  return value >= Number(colsLength) ? '1-1' : `${value}-${colsLength}`;
}

/**
 * @description Resolves a flex column width against its row weight.
 * @summary Upstream flexMode branch: numeric columns use the row weight as denominator while it
 * fits `maxColsLength`, falling back to `${rowPosition + 1}-${col}` beyond it; `2-4` and `3-6`
 * normalize to `1-2`.
 * @param {number | string | undefined} col - Declared column for one child.
 * @param {number} colsLength - Row weight (sum of the row's column values).
 * @param {number} rowPosition - Zero-based position of the row inside the layout.
 * @param {number} maxColsLength - Configured maximum column count.
 * @return {string} The width fraction consumed by the column class.
 */
export function resolveFlexWidth(
  col: number | string | undefined,
  colsLength: number | string,
  rowPosition: number,
  maxColsLength: number
): string {
  if (col === undefined || col === 0) return '1-1';
  const value = typeof col === 'string' ? resolveStringCol(col) : col;
  // Upstream normalizes `2-4`/`3-6` for declared strings too.
  if (typeof value === 'string') return normalizeFlexFraction(value);
  const fraction = Number(colsLength) <= maxColsLength ? `${value}-${colsLength}` : `${rowPosition + 1}-${value}`;
  return normalizeFlexFraction(fraction);
}
