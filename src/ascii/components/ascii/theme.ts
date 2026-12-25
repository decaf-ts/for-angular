/**
 * @module ascii/components/ascii/theme
 * @description Types, constants and theme classes of the ascii component.
 */
import type { PieceName } from '../../library';
import type { Piece } from '../../types';

/**
 * @description A piece accepted by `DcfAsciiComponent`: a piece object or module, or its library name.
 * @summary A string name loads lazily through the library loader; an object is used as given.
 * @typedef {Piece | PieceName | string} AsciiPieceInput
 * @memberOf module:ascii/components/ascii/theme
 */
export type AsciiPieceInput = Piece | PieceName | string;

/**
 * @description Class slots rendered by the ascii component.
 * @summary `root` applies to the rendered surface, `pre` styles text output and `canvas` styles colour output.
 * @interface IAsciiTheme
 * @property {string} root - Base class of the rendered `<pre>` or `<canvas>`.
 * @property {string} pre - Monospace, whitespace-preserving classes for the text surface.
 * @property {string} canvas - Block, full-width classes for the colour surface.
 * @memberOf module:ascii/components/ascii/theme
 */
export interface IAsciiTheme {
  readonly root: string;
  readonly pre: string;
  readonly canvas: string;
}

/**
 * @description Default theme classes of the ascii component.
 * @summary `as const satisfies` keeps the class strings literal while enforcing full coverage.
 * @const asciiTheme
 * @type {IAsciiTheme}
 * @memberOf module:ascii/components/ascii/theme
 */
export const asciiTheme = {
  root: 'block',
  pre: 'm-0 whitespace-pre font-mono text-[length:inherit] leading-[1.2] tracking-normal [font-variant-ligatures:none]',
  canvas: 'block w-full',
} as const satisfies IAsciiTheme;
