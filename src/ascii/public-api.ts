/**
 * @module for-angular/ascii
 * @description Public API for the `@decaf-ts/for-angular/ascii` secondary entry point.
 * @summary Faithful browser-targeted port of `ascii.rest` v0.4.0 (bas3line/ascii, MIT) plus the Angular
 * `DcfAsciiComponent` (`ngx-decaf-ascii`) and `DcfAsciiBannerComponent` (`ngx-decaf-ascii-banner`).
 *
 * Entry layout
 * ------------
 * The port is split across three secondary entry points so the toolkit and shared primitives do not
 * depend on the piece registry or Angular:
 * - `@decaf-ts/for-angular/ascii-core` (`src/ascii-core/**`) owns the piece contract types
 *   (`types.ts`) and the `banner()` builder (`banner.ts`). `src/ascii/types.ts` and
 *   `src/ascii/banner.ts` are thin re-export shims kept for the historical relative import paths.
 * - `@decaf-ts/for-angular/ascii-kit` (`src/ascii-kit/**`, ported modules under
 *   `src/ascii-kit/kit/**`) owns the upstream `ascii.rest/kit` authoring toolkit. The `kit`
 *   namespace re-exported from this entry is deprecated for one minor; import from `ascii-kit`
 *   instead.
 * - This entry keeps the pieces, `mount()`, `svg()`, width helpers, `UPSTREAM` and the Angular
 *   components, and continues to re-export `banner` and `types` through the shims.
 *
 * Upstream baseline and update instructions
 * -----------------------------------------
 * The port is pinned to commit `c0db8a4b3f4303bcb0b12aec69a695fe413f7f65` of
 * https://github.com/bas3line/ascii (package `ascii.rest` v0.4.0, pinned 2026-12-23). The
 * machine-readable baseline lives in `src/ascii/upstream-baseline.json` (commit, version, counts,
 * ported paths, SHA-256 hashes, intentional deviations) and is mirrored by `UPSTREAM`.
 *
 * To update the port when upstream changes:
 * 1. Clone/fetch https://github.com/bas3line/ascii and compare `git rev-parse HEAD` and
 *    `package.json` version against `UPSTREAM` / `upstream-baseline.json` to detect drift.
 * 2. Checkout the target commit and diff `src/types.ts`, `src/width.ts`, `src/mount.ts`,
 *    `src/library.ts`, `src/banner.ts`, `src/svg.ts`, `src/pieces/*` and `src/kit/` modules against
 *    the baseline hashes.
 * 3. Re-copy changed upstream files into their local homes: shared types and banner into
 *    `src/ascii-core/`, kit modules into `src/ascii-kit/kit/`, pieces into `src/ascii/pieces/`, and
 *    the remaining core modules (`width`, `mount`, `library`, `svg`) into `src/ascii/`. Strip `.ts`
 *    import specifiers, re-apply the Angular adaptations recorded under `intentionalDeviations`
 *    (bracket access for index signatures, `override` modifiers, explicit callback returns), and run
 *    any upstream generator scripts (for example `npm run gen` for library.ts and pieces/index.ts)
 *    before copying.
 * 4. Refresh `src/ascii/upstream-baseline.json` and `src/ascii/upstream.ts`, then read
 *    `src/ascii/README.md` for the parity re-verification commands and fixture locations.
 * 5. Do not port Node-only (`terminal.ts`, `print.ts`, `cli.ts`, `scripts/*`), Astro or React
 *    wrappers; keep the Angular components as the glue over the unchanged `mount()`.
 *
 * Scope deviations are documented in `src/ascii/README.md` and `upstream-baseline.json`: the
 * browser-targeted entry omits the Node terminal/print/CLI code, Astro and React wrappers, and the
 * upstream site/registry/examples. All browser rendering (text frames, canvas rasterisation,
 * banner, SVG, kit, pieces) is ported at parity. Upstream README says 245 pieces; the pinned
 * commit's loader map contains 246 piece files.
 * @link {@link DcfAsciiComponent}
 * @link {@link DcfAsciiBannerComponent}
 */

export { banner, drawable, fonts, shadows } from './banner';
export type {
  BannerOptions,
  BannerPiece,
  Colors,
  Effect,
  Font,
  FontName,
  ShadowName,
  Themed,
} from './banner';
export { canvas, isPiece, load, names } from './library';
export type { PieceName } from './library';
export { mount, pieceIn } from './mount';
export type { MountOptions } from './mount';
export { cellWidth } from './width';
export type { Category, Env, Frame, Meta, Options, Piece } from './types';
export { FACES, MONO, bannerSvg, darkColor, inkOf, loopOf, namespaced, part, svg, wrap } from './svg';
export type { BannerSvgColor, BannerSvgOptions, Loop, Part, Shot, SvgOptions } from './svg';
/**
 * @description Deprecated compatibility re-export of the `kit` namespace.
 * @deprecated Import `kit` from `@decaf-ts/for-angular/ascii-kit` instead. This re-export stays on
 * the `ascii` entry for one minor only.
 * @memberOf module:for-angular/ascii
 */
export { kit } from '@decaf-ts/for-angular/ascii-kit';
export { DcfAsciiComponent } from './components/ascii/ascii.component';
export { asciiTheme } from './components/ascii/theme';
export type { AsciiPieceInput, IAsciiTheme } from './components/ascii/theme';
export { DcfAsciiBannerComponent } from './components/ascii-banner/ascii-banner.component';
export { asciiBannerTheme } from './components/ascii-banner/theme';
export type { IAsciiBannerTheme } from './components/ascii-banner/theme';
export { UPSTREAM } from './upstream';
export type { IUpstreamBaseline, UpstreamBaseline } from './upstream';
