/**
 * @module for-angular/ascii/types
 * @description Compatibility shim re-exporting the piece contract types from
 * `@decaf-ts/for-angular/ascii-core`.
 * @summary Keeps the historical `src/ascii/types.ts` import path working for the ported pieces and
 * Angular components now that the implementation lives in the `ascii-core` entry
 * (`src/ascii-core/types.ts`). New code should import from `@decaf-ts/for-angular/ascii-core` or
 * the `@decaf-ts/for-angular/ascii` public entry.
 *
 * Part of the browser-targeted port of `bas3line/ascii` (`ascii.rest` v0.4.0, MIT). Upstream
 * attribution and license: `src/ascii/UPSTREAM-LICENSE.md`.
 *
 * @link {@link Piece}
 */
export type {
  Category,
  Env,
  Frame,
  Meta,
  Options,
  Piece,
} from '@decaf-ts/for-angular/ascii-core';
