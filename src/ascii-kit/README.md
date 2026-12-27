# `@decaf-ts/for-angular/ascii-kit`

The upstream `ascii.rest/kit` authoring toolkit for building custom ASCII pieces: recipes for looks,
motions, widgets, placement and palettes, plus the lower-level modules they are built from (grid and
piece helpers, math/noise/3D, drawing, fields, 3D shapes, particles, FX, composition, images,
materials and SVG/vector pieces).

Every kit member is exported both as a named export and as a member of the `kit` namespace.

The entry adds no feature-specific runtime dependency and is browser-targeted.

## Install

```bash
npm install @decaf-ts/for-angular
```

The entry ships inside the same package as `@decaf-ts/for-angular/ascii`; no extra peer packages
are required.

## Surface

| Group | Examples |
| --- | --- |
| Recipes | `look`, `sea`, `aurora`, `palette`, `schemeOf`, `spinning`, `loopFor`, `withLoop`, `easings`, widgets and placement helpers. |
| Grid, piece and maths | Grid/piece helpers, colours, ramps, noise, randomness, easing, time and 3D maths. |
| Draw and field | Text, lines, boxes, shapes, stamps, braille and half-block canvases; `field`/`drawField`. |
| 3D, particles and FX | `torus` and other 3D shapes, cameras and lights, particle systems, and effect wrappers such as `spinning`. |
| Compose, image, materials and SVG | Layer/row/grid/sequence composition, image-to-ASCII helpers, material/shape builders and `fromSvg`/`drawSvg`. |
| Types | `Amount`, `Density`, `Easing`, `Heading`, `Scale`, `Speed`, `Thing`, `Toward`, `LookDef` and the module option/result types. |

`src/ascii-kit/kit/index.ts` is the kit barrel; the module list and spec live beside it in
`src/ascii-kit/kit/SPEC.md`.

## Usage

```ts
// Named exports
import { torus, spinning, sea } from '@decaf-ts/for-angular/ascii-kit';

const donut = spinning(torus(), { speed: 'slow' });
const ocean = sea({ palette: 'ocean' });

// Namespace export: the same members under `kit`
import { kit } from '@decaf-ts/for-angular/ascii-kit';

const oceanAgain = kit.sea({ palette: 'ocean' });
```

The `kit` namespace is still re-exported from `@decaf-ts/for-angular/ascii` as a deprecated
compatibility alias for one minor; import from `@decaf-ts/for-angular/ascii-kit` instead.

Kit modules import the shared piece contract from `@decaf-ts/for-angular/ascii-core`. Pieces made
with the kit are ordinary pieces and play through `mount()`, `DcfAsciiComponent`, `svg()` and the
other `@decaf-ts/for-angular/ascii` entry points.

## Attribution and license

Port of [`bas3line/ascii`](https://github.com/bas3line/ascii) (`ascii.rest` v0.4.0, MIT). The
upstream MIT license text is kept in `src/ascii/UPSTREAM-LICENSE.md`, shipped with the package
as `ascii/UPSTREAM-LICENSE.md`, and the package `NOTICE` carries the attribution entry. The pinned
baseline, update steps and intentional deviations live in `src/ascii/README.md` (including the
`src/ascii-kit/kit/**` re-port locations) and `src/ascii/upstream-baseline.json`.
