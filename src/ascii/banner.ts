/**
 * @module for-angular/ascii/banner
 * @description Compatibility shim re-exporting the banner builder and its types from
 * `@decaf-ts/for-angular/ascii-core`.
 * @summary Keeps the historical `src/ascii/banner.ts` import path working for the ported pieces and
 * Angular components now that the implementation lives in the `ascii-core` entry
 * (`src/ascii-core/banner.ts`). New code should import from `@decaf-ts/for-angular/ascii-core` or
 * the `@decaf-ts/for-angular/ascii` public entry.
 *
 * Part of the browser-targeted port of `bas3line/ascii` (`ascii.rest` v0.4.0, MIT). Upstream
 * attribution and license: `src/ascii/UPSTREAM-LICENSE.md`.
 *
 * @link {@link banner}
 */
export { banner, drawable, fonts, shadows } from '@decaf-ts/for-angular/ascii-core';
export type {
  BannerOptions,
  BannerPiece,
  Colors,
  Effect,
  Font,
  FontName,
  ShadowName,
  Themed,
} from '@decaf-ts/for-angular/ascii-core';
