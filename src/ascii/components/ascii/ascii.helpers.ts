/**
 * @module ascii/components/ascii/ascii.helpers
 * @description Piece resolution and mount option helpers shared by the ascii components.
 */
import type { MountOptions } from '../../mount';
import type { Piece } from '../../types';
import type { AsciiPieceInput } from './theme';

/**
 * @description Whether a value is a piece: a `meta` object and a callable `default`.
 * @param {unknown} value - Candidate value.
 * @return {boolean} True when the value satisfies the piece contract.
 */
export function isPieceLike(value: unknown): value is Piece {
  return (
    !!value &&
    typeof value === 'object' &&
    !!(value as Piece).meta &&
    typeof (value as Piece).meta === 'object' &&
    typeof (value as Piece).default === 'function'
  );
}

/**
 * @description Resolves a piece object, a piece module or a module whose default export is a piece.
 * @param {AsciiPieceInput | null | undefined} value - Candidate input.
 * @return {Piece | null} The resolved piece, or null when the value carries none.
 */
export function resolvePiece(value: AsciiPieceInput | null | undefined): Piece | null {
  if (isPieceLike(value)) return value;
  const candidate = value as { default?: unknown } | null | undefined;
  if (candidate && typeof candidate === 'object' && isPieceLike(candidate.default)) {
    return candidate.default;
  }
  return null;
}

/**
 * @description Builds the mount options from the serialized option key and the optional frame-rate override.
 * @param {string} key - JSON option key.
 * @param {number | undefined} fps - Explicit frame-rate override; wins over `options.fps`.
 * @return {MountOptions} Options passed to `mount()`.
 */
export function buildMountOptions(key: string, fps: number | undefined): MountOptions {
  const parsed = key ? (JSON.parse(key) as MountOptions) : {};
  if (fps !== undefined) parsed.fps = fps;
  return parsed;
}
