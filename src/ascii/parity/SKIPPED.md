# Skipped upstream kit tests

The kit specs under `src/ascii/kit/` are ports of the upstream `bas3line/ascii` tests at
commit `c0db8a4b3f4303bcb0b12aec69a695fe413f7f65`. Tests that cannot run in this
browser-targeted port or in the Angular unit-test runner (jsdom, browser bundling)
are kept as `test.skip` with the reason recorded here.

## Node-only terminal and CLI tests

| Spec | Upstream test | Reason |
| --- | --- | --- |
| `kit/core.spec.ts` | `pieces chain whichever of the kit's files a program loads first...` | Spawns `node --input-type=module` against upstream `.ts` source files; the port strips `.ts` specifiers for Angular and is browser-targeted. |
| `kit/core.spec.ts` | `a kit piece plays through the terminal` | Upstream `src/terminal.ts` is Node-only and excluded from the port (`intentionalDeviations` in `upstream-baseline.json`). |
| `kit/index.spec.ts` | `npx ascii.rest play and svg take a file of your own: its default export` | Upstream CLI/terminal (`src/cli.ts`, `src/terminal.ts`) is Node-only and excluded. |
| `kit/index.spec.ts` | `<ascii-art src> plays a kit file, its default export a piece, and a module that exports meta itself` | Node filesystem temporary `.ts` module loading; the upstream custom element is replaced by `DcfAsciiComponent`, whose piece resolution and async loading are tested in `components/ascii/ascii.component.spec.ts`. |
| `kit/index.spec.ts` | `npx ascii.rest play --watch plays every save, an editor's that writes a new file over the old one too` | Upstream CLI/terminal is Node-only and excluded. |

Where an upstream test mixed a terminal check with browser/SVG assertions, only the terminal
assertion was removed (and the title adjusted): `kit/compose.spec.ts` (`library pieces compose and
play through svg()`), `kit/fx.spec.ts` (`effects play through svg()`), `kit/particles.spec.ts`
(`particles(): its meta and a size for the systems`), `kit/shapes3d.spec.ts` (`scenes play
everywhere a piece does: svg() for a README`), `kit/vector.spec.ts` (`a fromSvg piece plays
through mount() in a <pre>...`), `kit/field.spec.ts` (`a field is a normal piece: its meta, svg()
and sample()`), and `kit/recipes/looks.spec.ts` (`a look plays wherever a piece does: svg() for a
README`).

## Upstream examples not ported

The port intentionally excludes upstream `examples/` (recorded in `upstream-baseline.json` and
`src/ascii/README.md`). Every test that imports or reads `examples/kit/*` is skipped:

- `kit/draw.spec.ts`: `the examples: pieces that play everywhere and look like what they are`
- `kit/materials.spec.ts`: `every example is a normal piece...`, `every example repeats exactly on its loop...`
- `kit/math.spec.ts`: `the examples keep the frame contract...`, `the examples: the same frame for the same t...`, `the examples are quick...`, `the examples export to svg()...`
- `kit/shapes3d.spec.ts`: `the examples are pieces that pass the contract`
- `kit/compose.spec.ts`: `every example plays as a piece should...`
- `kit/recipes/looks.spec.ts`: `there are ten or more examples...`, `every example is 1 to 3 lines...`
- `kit/image.spec.ts`: `the example assets: the python logo...`, `the examples: each exports a piece...`

In `kit/field.spec.ts`, the example modules were removed from the determinism and loop tests; the
inline field assertions and period checks remain.

## Node-only PNG fixture and browser-image tests

`kit/image.spec.ts` skips the upstream PNG-reader tests that synthesise PNG bytes with
`node:zlib` (`deflateSync`), use `Buffer`/`node:fs`, or rely on Node having no `document`:
`readPng reads every kind of PNG...`, `readPng says what is wrong with bytes it can't read`,
`readPng turns away a header claiming a huge image...`, `fromImage knows SVG markup after a
prologue...`, `readPng turns away a decompression bomb...`, `fromImage in Node reads a PNG by its
path...`, and `in Node, a PNG past 4096 pixels across is drawn down first...`. The Angular unit-test
runner runs specs in a browser-style bundle where `node:*` builtins are externalised, and its jsdom
DOM defines `document`, so those paths cannot run here.

`fromImage reads a Blob, a URL, an <img>, a bitmap and a canvas through createImageBitmap and a
canvas` is skipped because jsdom does not implement the browser `Image`/`URL.createObjectURL`
decode path that `fromImage()` uses for SVG on a page. The deterministic pixel comparison
(`pixel-parity.mjs`) exercises real Chromium rendering separately.
