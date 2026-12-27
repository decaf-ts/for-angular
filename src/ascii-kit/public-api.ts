/**
 * @module for-angular/ascii-kit
 * @description Public API for the `@decaf-ts/for-angular/ascii-kit` secondary entry point.
 * @summary The upstream `ascii.rest/kit` authoring toolkit: recipes (looks, motions, palettes and
 * widgets) plus the lower-level draw, field, vector, particle, image and FX modules used to build
 * custom pieces. Every kit member is exported both as a named export and as a member of the `kit`
 * namespace (`kit.sea(...)`, `kit.spinning(...)`).
 *
 * Part of the browser-targeted port of `bas3line/ascii` (`ascii.rest` v0.4.0, MIT). Upstream
 * attribution and license stay in `src/ascii/UPSTREAM-LICENSE.md` and the package `NOTICE`; the
 * pinned baseline, update steps and intentional deviations live in `src/ascii/README.md`
 * (`src/ascii-kit/kit/**` holds the ported kit modules) and `src/ascii/upstream-baseline.json`.
 *
 * The `@decaf-ts/for-angular/ascii` entry still re-exports the `kit` namespace as a deprecated
 * compatibility alias for one minor. Prefer importing from this entry:
 *
 * ```ts
 * import { kit, sea, spinning, torus } from '@decaf-ts/for-angular/ascii-kit';
 * ```
 *
 * @link {@link sea}
 * @link {@link Look}
 */
export * from './kit/index';
export * as kit from './kit/index';
