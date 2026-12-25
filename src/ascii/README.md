# `@decaf-ts/for-angular/ascii`

Animated ASCII art for Angular, a faithful browser-targeted port of
[`bas3line/ascii`](https://github.com/bas3line/ascii) (`ascii.rest` v0.4.0, MIT) plus two Angular
components: `DcfAsciiComponent` (`ngx-decaf-ascii`) and `DcfAsciiBannerComponent`
(`ngx-decaf-ascii-banner`). Everything the upstream browser renderer does is ported unchanged:
frame math, ramps, glyph data, palettes, easing, banner fonts/shadows, SVG output and the kit.

Upstream attribution: `ascii.rest` by [@bas3line](https://github.com/bas3line), MIT licensed.
The upstream license text is kept in `src/ascii/UPSTREAM-LICENSE.md`; the package `NOTICE` carries
the attribution entry. All ported source files retain their upstream headers and comments.

## Consumer API

Import everything from the single `ascii` entry point:

```ts
import {
  banner,
  canvas,
  isPiece,
  kit,
  load,
  mount,
  names,
  svg,
  DcfAsciiComponent,
  DcfAsciiBannerComponent,
} from '@decaf-ts/for-angular/ascii';

const stop = mount(document.querySelector('pre')!, await load['donut']());
```

### `ngx-decaf-ascii` (`DcfAsciiComponent`)

| Input | Default | Meaning |
| --- | --- | --- |
| `piece` | `undefined` | A piece object/module (`{ meta, default }`) or a piece name; names load lazily through `load`, handling late resolution and destroy. |
| `options` | `undefined` | `MountOptions` forwarded to `mount()`; only a real (serialized) change restarts the piece. |
| `label` | `undefined` | Accessible name; defaults to the piece `meta.name` (or the requested name before load). |
| `mono` | `false` | Forces a coloured piece into a `<pre>` as text in one ink. |
| `fps` | `undefined` | Frame-rate override; wins over `options.fps`. |
| `theme` | `undefined` | Partial `IAsciiTheme` merged over `asciiTheme`. |
| `className` | `''` | Extra classes for the rendered surface. |
| `uid`, `locale`, `refreshing`, `enableDarkMode`, `handlers`, `events` | | `IDecafComponent` contract. |

```html
<ngx-decaf-ascii piece="donut" />
<ngx-decaf-ascii [piece]="rust" [options]="{ text: 'hello' }" label="Rust logo" />
<ngx-decaf-ascii piece="night-coast" [mono]="true" [fps]="12" />
<ngx-decaf-ascii [piece]="kitPiece" />
```

### `ngx-decaf-ascii-banner` (`DcfAsciiBannerComponent`)

| Input | Default | Meaning |
| --- | --- | --- |
| `text` | `''` | Text drawn in block letters. |
| `options` | `{}` | `BannerOptions` forwarded to `banner()`. |
| `font`, `pixel`, `gap`, `shadow`, `fill`, `effect`, `speed`, `glint`, `type`, `color`, `shadowColor`, `pad`, `size`, `max`, `name` | unset | Individual `banner()` options; a defined input wins over `options`. |
| `label` | `undefined` | Accessible name; defaults to the banner `meta.name`. |
| `mono` | `false` | Forces a coloured banner into a `<pre>`. |
| `fps` | `undefined` | Frame-rate override for the banner. |
| `theme`, `className`, `uid`, `locale`, `refreshing`, `enableDarkMode`, `handlers`, `events` | | Same component contract as `ngx-decaf-ascii`. |

```html
<ngx-decaf-ascii-banner text="hello" [options]="{ color: '#f97316', shadow: 'rounded' }" />
<ngx-decaf-ascii-banner text="hello" [color]="['#f97316', '#f778ba']" effect="type" />
```

## Behavior contracts

- **Surface selection**: a piece with `meta.palette` draws on a `<canvas>`; text pieces render in a
  `<pre>`. `mono` forces `<pre>` in both components. A name is classified immediately with
  `canvas.has(name)` so a coloured piece gets its canvas from the first render.
- **Rendering**: both components delegate to the unchanged upstream `mount()`. The component stops
  the previous mount on any piece/options/fps change and on destroy; async loads ignore stale
  resolutions after a change or destroy.
- **Accessibility**: the rendered `<pre>`/`<canvas>` carries `role="img"` and an `aria-label`;
  the default name is the piece's `meta.name`, or the requested piece name until it loads.
- **Invalid banner options**: when `banner()` throws, the banner component logs
  `console.warn('<ngx-decaf-ascii-banner> could not draw:', error)` and renders no surface,
  matching upstream `<Banner>`.
- **Theme reaction**: both components follow `NgxMediaService.isDarkModeSignal()` and toggle the
  Decaf dark-palette class on the host when `enableDarkMode` is true.
- **SSR**: no DOM is touched at import time; mounting is skipped outside the browser platform.
- **No i18n keys**: ASCII output is generated art and the accessible name comes from the piece/label
  inputs; no user-visible UI strings are added by the components.

## Gotchas (do not regress)

- `mount()` accesses browser globals (`ResizeObserver`, `IntersectionObserver`, `matchMedia`,
  `requestAnimationFrame`); specs run under jsdom must stub them exactly as upstream
  `src/mount.test.ts` does.
- The single entry re-exports the kit as a namespace (`kit.sea(...)`, `kit.spinning(...)`) to avoid
  the four upstream export collisions with the core (`Themed`, `wrap`, `Colors`, `Part`). Every
  piece is reachable lazily by name through `load`, `names`, `isPiece` and `canvas`; named piece
  namespaces are not re-exported statically so the entry keeps upstream's lazy chunking.
- Do not change the ported rendering math, ramps, easing, glyph data, palettes or frame semantics.
  Re-port from upstream instead of editing vendored logic.

## Upstream baseline and update instructions

The machine-readable baseline is [`upstream-baseline.json`](./upstream-baseline.json) (commit,
version, counts, ported paths, SHA-256 hashes, deviations, notes), mirrored at runtime by the
`UPSTREAM` constant from `public-api.ts`.

- Repository: `https://github.com/bas3line/ascii`
- Pinned commit: `c0db8a4b3f4303bcb0b12aec69a695fe413f7f65` (2026-12-21T07:25:56+05:30)
- Package version: `ascii.rest` `0.4.0`
- Pinned date: 2026-12-23
- Counts: 246 piece files / 246 loader entries (upstream README says 245), 113 coloured canvas
  pieces, 21 kit TypeScript modules.

### 1. Detect drift

```sh
# Run from the for-angular package root. UPSTREAM points at the local upstream clone.
export UPSTREAM="${UPSTREAM:-/tmp/ascii}"
[ -d "$UPSTREAM/.git" ] || git clone https://github.com/bas3line/ascii.git "$UPSTREAM"
git -C "$UPSTREAM" fetch origin
git -C "$UPSTREAM" rev-parse HEAD
node -p "require('$UPSTREAM/package.json').version"
# Compare HEAD/version with src/ascii/upstream-baseline.json (or UPSTREAM)
# Then compare hashes of the ported paths against the upstream clone:
node -e '
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const baseline = require("./src/ascii/upstream-baseline.json");
const upstream = process.env.UPSTREAM;
let changed = 0;
let missing = 0;
for (const [file, expected] of Object.entries(baseline.files)) {
  const target = path.join(upstream, file);
  if (!fs.existsSync(target)) {
    console.log("missing", file);
    missing++;
    continue;
  }
  const actual = crypto.createHash("sha256").update(fs.readFileSync(target)).digest("hex");
  if (actual !== expected) {
    console.log("changed", file);
    changed++;
  }
}
console.log(`checked ${Object.keys(baseline.files).length} files: ${changed} changed, ${missing} missing`);
process.exitCode = changed || missing ? 1 : 0;
'
```

Run these commands from the `for-angular` package root; `UPSTREAM` points at the local upstream
clone (default `/tmp/ascii`). The baseline is read as `./src/ascii/upstream-baseline.json` from that
root, and each baseline path is resolved against `$UPSTREAM`.

### 2. Re-port changed upstream files

1. Checkout the target upstream commit and run its generators if the change touches generated files
   (`npm run gen` regenerates `src/library.ts` and `src/pieces/index.ts` from `src/pieces`).
2. Copy changed files from the pinned paths into the matching `src/ascii/` locations: core
   (`types`, `width`, `mount`, `library`, `banner`, `svg`), `src/pieces/*`, and `src/kit/**`
   (excluding `*.test.ts`/`*.spec.ts`).
3. Re-apply the Angular TypeScript adaptations:
   - strip `.ts` from relative import/export specifiers;
   - with the library's `noPropertyAccessFromIndexSignature`, convert dot access on index
     signatures to bracket access (as in `kit/materials.ts`, `kit/particles.ts`, `kit/vector.ts`,
     `kit/recipes/checks.ts`);
   - add `override` on `Look` chain methods that override `Chainable`;
   - keep explicit block returns where `noImplicitReturns` requires them (`kit/vector.ts`).
4. Keep Node-only files out: `src/terminal.ts`, `src/print.ts`, `src/cli.ts`, `scripts/*`, and the
   Astro/React wrappers (`src/react.tsx`, `src/ascii.ts`, `src/astro/*`), plus upstream site,
   registry and examples. Replace only the React/element glue with the Angular components in
   `src/ascii/components/`.
5. Update `src/ascii/upstream-baseline.json` (commit, version, date, counts, paths, hashes,
   deviations) and mirror the constants in `src/ascii/upstream.ts` and `UPSTREAM` docs.

### 3. Re-verify parity and build

Parity fixtures and the generator live under `src/ascii/parity/` (`fixtures/` holds checked-in
goldens with provenance from the pinned upstream SHA; `generate.mjs` rebuilds them from a local
clone at the pinned commit). With a clone at `/tmp/ascii`:

```sh
# Regenerate goldens when upstream changes (not needed for normal CI)
node src/ascii/parity/generate.mjs /tmp/ascii

# Run all ascii specs and the parity suite
npm run test:fast -- --include='src/ascii/**/*.spec.ts'

# Offline fixture check (no upstream clone or network needed)
node src/ascii/parity/verify.mjs

# Lint the entry and build the library package
npx eslint "src/ascii/**/*.ts" "src/ascii/**/*.html"
npm run lint
npm run build:lib

# Real headless Chromium pixel comparison after build:lib (needs a local clone)
node src/ascii/parity/pixel-parity.mjs /tmp/ascii
```

The parity suite compares upstream vs ported frame strings, claimed rows/cols and `env.color`
arrays byte-for-byte for all 246 pieces at `t=0` and representative frames (`t=0.5`, `1`, `2.5`),
plus banner/SVG/kit outputs and the 2D-context canvas trace from upstream `src/mount.test.ts`.
`pixel-parity.mjs` compares upstream `mount()` against the real Angular `DcfAsciiComponent` in
headless Chromium at identical viewport, DPR and font stack for representative canvas and text
pieces, reporting the pixel-diff count; when Chromium is unavailable the deterministic canvas trace
fixtures remain the evidence and the attempted command is reported. Upstream tests that depend on
Node-only terminal/CLI tooling, the unported `examples/` tree, `node:zlib` PNG fixtures or jsdom's
missing browser image APIs are skipped with reasons recorded in `src/ascii/parity/SKIPPED.md`.

### 4. Intentional deviations (out of scope for this port)

- Node-only `src/terminal.ts`, `src/print.ts`, `src/cli.ts` and `scripts/*`.
- Astro wrapper (`src/astro/*`) and upstream site, registry and examples.
- React wrapper (`src/react.tsx`) and custom element (`src/ascii.ts`), replaced by
  `DcfAsciiComponent` and `DcfAsciiBannerComponent`.
- The library is browser-targeted; Node/browser splitting would pull `node:*` into the browser entry.

All browser rendering surfaces (text frames, canvas rasterisation, banner, SVG, kit, pieces) are at
parity. Upstream README claims 245 pieces; the pinned commit actually ships 246 piece modules and
246 loader entries, verified against `src/library.ts`.
