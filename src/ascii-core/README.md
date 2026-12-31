# `@decaf-ts/for-angular/ascii-core`

Lowest-level shared types and the banner builder for the `bas3line/ascii` port: the piece contract
(`Category`, `Env`, `Frame`, `Meta`, `Options`, `Piece`) and `banner()` with its fonts, shadows,
`drawable()` and option types. Extracted from the `@decaf-ts/for-angular/ascii` entry so
`@decaf-ts/for-angular/ascii-kit` can build pieces without depending on the piece registry or the
Angular components.

The entry adds no feature-specific runtime dependency and is browser-targeted.

## Install

```bash
npm install @decaf-ts/for-angular
```

The entry ships inside the same package as `@decaf-ts/for-angular/ascii`; no extra peer packages
are required.

## Surface

| Export | Purpose |
| --- | --- |
| `banner` | Builds a banner piece from text and banner options. |
| `drawable`, `fonts`, `shadows` | Banner drawing helpers and the built-in fonts/shadow presets. |
| `BannerOptions`, `BannerPiece`, `Colors`, `Effect`, `Font`, `FontName`, `ShadowName`, `Themed` | Banner builder contracts. |
| `Category`, `Env`, `Frame`, `Meta`, `Options`, `Piece` | The upstream piece contract (`types.ts`). |

## Usage

```ts
import { banner, type Piece } from '@decaf-ts/for-angular/ascii-core';

const hello: Piece = banner('hello', { color: ['#f97316', '#f778ba'], shadow: 'rounded' });
```

`@decaf-ts/for-angular/ascii` re-exports every symbol here through its `src/ascii/banner.ts` and
`src/ascii/types.ts` shims, so most consumers import from the `ascii` entry. Import from
`ascii-core` directly when only the piece contract or `banner()` is needed.

## Attribution and license

Port of [`bas3line/ascii`](https://github.com/bas3line/ascii) (`ascii.rest` v0.4.0, MIT). The
upstream MIT license text is kept in `src/ascii/UPSTREAM-LICENSE.md`, shipped with the package
as `ascii/UPSTREAM-LICENSE.md`, and the package `NOTICE` carries the attribution entry. The pinned
baseline, update steps and intentional deviations live in `src/ascii/README.md` and
`src/ascii/upstream-baseline.json`.
