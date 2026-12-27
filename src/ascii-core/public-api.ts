/**
 * @module for-angular/ascii-core
 * @description Public API for the `@decaf-ts/for-angular/ascii-core` secondary entry point.
 * @summary Lowest-level shared piece contract (`types`) and the banner builder (`banner`), extracted
 * from the `ascii` entry so the `@decaf-ts/for-angular/ascii-kit` entry can build pieces without
 * pulling in the full piece registry or the Angular components.
 *
 * Part of the browser-targeted port of `bas3line/ascii` (`ascii.rest` v0.4.0, MIT). Upstream
 * attribution and license stay in `src/ascii/UPSTREAM-LICENSE.md` and the package `NOTICE`; the
 * pinned baseline, update steps and intentional deviations live in `src/ascii/README.md`,
 * `src/ascii/upstream-baseline.json` and `UPSTREAM`.
 *
 * The `@decaf-ts/for-angular/ascii` entry re-exports every symbol here (through the
 * `src/ascii/banner.ts` and `src/ascii/types.ts` shims), so consumers normally import from `ascii`.
 * Import from `ascii-core` directly only when the piece contract or `banner()` is needed without
 * the rest of the `ascii` entry.
 *
 * @link {@link Piece}
 * @link {@link banner}
 */
export * from './banner';
export * from './types';
