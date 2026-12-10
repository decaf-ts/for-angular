# Barcode renderer helpers

This folder contains the framework-agnostic implementation for the
`@decaf-ts/for-angular/barcode` secondary entry point. It encodes GS1 DataMatrix,
DataMatrix and QR payloads with the optional `@bwip-js/browser` peer package.
Angular consumers can use the [`DcfBarcodeComponent`](../components/barcode/README.md);
these helpers remain the framework-agnostic API.

## Consumer API

Import helpers and types from the package entry point:

```ts
import {
  BarcodeTypes,
  createBarcodeContainer,
  renderBarcodeSvg,
  validateBarcodeSvg,
  type BarcodeRenderOptions,
  type BarcodeType,
} from '@decaf-ts/for-angular/barcode';

const options: BarcodeRenderOptions = {
  bcid: BarcodeTypes.qrcode,
  options: { scale: 4 },
};
const svg = await renderBarcodeSvg('batch-42', options);
```

The helper API exports three functions, the `BarcodeTypes` symbology map,
`DEFAULT_BARCODE_OPTIONS`, and the `BarcodeRenderOptions` and `BarcodeType`
types. Internal allowlists, patterns and numeric bounds in `constants.ts` are
not part of the package API.

`renderBarcodeSvg` and `createBarcodeContainer` are asynchronous because `@bwip-js/browser` is
loaded on the first render; errors arrive as rejections.
`renderBarcodeSvg` resolves to validated SVG markup. A host that needs a detached
browser element can use `createBarcodeContainer`; it returns an `HTMLElement` or
`undefined` when encoding or render-option validation fails. It logs those
failures with `console.error`. Width and height errors throw before encoding.

`validateBarcodeSvg` accepts a string, checks it against the SVG allowlist and
returns the trimmed markup. Use it again if markup is transformed after
rendering and before passing it to an HTML sink.

## Options allowlist

`BarcodeRenderOptions.bcid` accepts the exact keys in `BarcodeTypes` and
defaults to `datamatrix`. `options` overrides `DEFAULT_BARCODE_OPTIONS`; keys
with `undefined` are skipped. Unknown keys and values with the wrong shape
throw `ValidationError`. The SVG background stays white even when
`backgroundcolor` is supplied. Every padding option has an effective minimum
of 1, so no supported symbology can lose its quiet zone.

| Kind | Accepted keys and values |
| --- | --- |
| Numeric | `scale`, `scaleX`, `scaleY`, `height`, `width`, padding, text size/gaps/offsets, border, addon, guard, ink spread and `sizelimit` fields. Finite numbers or decimal strings are accepted. |
| Boolean | `includeBarcodeText`, `includecheck`, `includecheckintext`, `includetext`, `parse`, `parsefnc`, `dotty`, `binarytext`, `showborder`, `guardwhitespace`, `monochrome`: booleans only. |
| Colour | `backgroundcolor`, `barcolor`, `textcolor`, `bordercolor`: 3, 6 or 8 hexadecimal digits, optionally prefixed with `#`; `backgroundcolor` is validated but output stays `#ffffff`. |
| Font | `textfont`, `addontextfont`: 1–64 letters, digits, spaces or `_.,+-` characters. |
| Enum | `textxalign`: `offleft`, `left`, `center`, `right`, `offright`, `justify`; `textyalign`: `below`, `center`, `above`; `rotate`: `N`, `R`, `L`, `I`. |
| Text | `alttext`: at most 1024 characters and no angle brackets. |

Numeric ranges are inclusive: scale fields `0.01–100`; width and height
`1–10000`; padding, text size, addon text size and border fields `0–1000`; all
other numeric fields `-10000–10000`. Padding overrides below `1` are raised to
`1` before encoding. Numeric strings are converted to numbers before the encoder
receives them.

## Security contracts: do not regress

- Keep the SVG element allowlist to `svg`, `defs`, `clipPath`, `rect` and
  `path`, with the existing fixed attribute allowlist. Reject event handlers,
  styles, links, namespaced attributes and scheme URIs.
- Validate the browser-parsed `text/html` DOM, not only the SVG source text.
  Require exactly one SVG-namespace root and reject unsafe child nodes.
- Fail closed when `DOMParser` is missing. Never return unchecked markup.
- Keep the payload limit at 4096 characters and validate every option key,
  value type and numeric range before calling the encoder.
- Keep container dimensions within `^\d{1,5}(px)?$` before writing the style.
  Do not move dimension validation inside the encoding error handler.

Payload validation does not check GS1 application identifiers or check digits.
The helpers encode the payload they receive; hosts own business validation.
`renderBarcodeSvg` needs no DOM, while `createBarcodeContainer` is browser-only.

## Files and verification

`constants.ts` holds internal allowlists and bounds plus the two public
constants; `types.ts` and `interfaces.ts` hold the public type declarations.
`barcode-renderer.ts` contains the encoder, validators and container helper.
The adjacent `barcode-renderer.spec.ts` preserves the
upstream fuzzing cases and covers the security boundaries.

Run the focused Vitest spec through Angular's builder:

```sh
NO_COLOR=1 npx ng test for-angular-app --watch=false --reporters=verbose --include='**/barcode-renderer/*.spec.ts'
```
