# `@decaf-ts/for-angular/scanner`

`ngx-decaf-scanner` (`DcfScannerComponent`): reads barcodes and QR codes from the device camera and emits their text.
It wraps `zxing-scanner` from `@zxing/ngx-scanner`, which owns the camera stream and decodes, and adds format
filtering, a pause after each read, camera switch, torch, an error modal and a manual-entry modal. It does not parse
GS1 or any payload: the consumer receives the raw text.

## Install

```bash
npm install @zxing/ngx-scanner@^21.0.0 @zxing/library@^0.21.3 @zxing/browser@^0.1.5
```

`@decaf-ts/for-angular` does not declare these packages as dependencies or peers (they are dev dependencies of the
library only, for its own build and specs): install them yourself, and only in applications that import `/scanner`.
`/camera` never needs them.

Like every library component, `ngx-decaf-scanner` registers itself through `@Dynamic()` when the `/scanner` entry is
evaluated: never list it in a route, model or `app.config.ts` `providers` list.

## Consumer API

```html
<ngx-decaf-scanner [formats]="['ean_13', 'qr_code']" (scannedEvent)="handleCode($event)" (failedEvent)="handleError($event)" />
```

| Input | Default | Meaning |
| --- | --- | --- |
| `formats` | unset | Accepted `ScannerFormat`s; unset → `data_matrix`, `code_128`, `qr_code`; unknown strings are ignored (all unknown → default set) |
| `pauseAfterScan` | `2000` | Milliseconds during which reads are ignored after an emission |
| `showCropMask` | `true` | Decorative scan-area overlay; decoding still reads the whole frame |
| `allowManualInput` | `true` | Toolbar button (`scanner.manual.open`) opening the manual-entry modal |
| `manualMaxLength` | `256` | Extra characters are not accepted |
| `showClose` | `false` | Close button emitting `closedEvent` |
| `fullscreen` | `false` | `false`: fills the container width; `true`: `fixed inset-0` above the page |
| `className`, `uid`, `locale`, `refreshing`, `enableDarkMode`, `handlers`, `events` | | `IDecafComponent` contract |

| Output | Payload |
| --- | --- |
| `scannedEvent` | `ScanResult` `{ text, format, source }`; `format: null` and `source: 'manual'` for a typed code |
| `failedEvent` | `IScannerError` `{ reason, message }`, `reason` in `permission-denied`, `no-camera`, `unknown` |
| `closedEvent` | `void` |

`ScannerFormat`: `qr_code`, `data_matrix`, `code_128`, `code_39`, `ean_13`, `ean_8`, `upc_a`, `upc_e`.
Exported helpers: `normalizeFormats`, `toZxingFormats`, `fromZxingFormat`, `isWithinPause`, `limitManualInput`,
`normalizeManualInput`, `nextScannerDeviceIndex`.

## Behavior contracts

- Controls follow `--dcf-control-height` (36px desktop / 42px touch): the toolbar icon button is `size-(--dcf-control-height)`, the toolbar and modal buttons use `min-h-(--dcf-control-height)`, and the manual-entry input uses `h-(--dcf-control-height) text-sm`; no button carries `.dcf-touch-target`.

- `zxing-scanner` renders with the converted formats and `previewFitMode="cover"`; a named spinner
  (`scanner.loading`) shows until `permissionResponse` is true.
- A read is emitted only when it has text, its format is accepted, the manual modal is closed and the
  `pauseAfterScan` window since the last emission has passed. The window is time-stamp based (no timer).
- `camerasFound` keeps the list and selects the first camera; "switch camera" selects the next one, wrapping,
  disabled with one camera or none. The torch button is disabled until `torchCompatible` is true and swaps
  `ti-bolt` / `ti-bolt-off`.
- Refused permission → `permission-denied`, `camerasNotFound` → `no-camera`, `scanError` or a read that throws →
  `unknown`: the preview is removed, `failedEvent` is emitted and the error modal opens with `scanner.errors.<reason>`.
  "Try again" (not offered for `no-camera`) mounts `zxing-scanner` again, so the browser asks for permission again.
  Closing the modal keeps the error state; the toolbar (manual entry) stays usable.
- Manual entry: Confirm or Enter emits the trimmed text and clears; blank input disables Confirm; Cancel or the
  backdrop closes and clears without emitting.
- Modals move the focus inside (input or the error close button) and return it to the element that had it.
- On destroy `scanStop()` is called and any presented modal overlay is dismissed and removed.

## Translations

Keys live under `scanner.*` in `src/assets/i18n/en.json` and `pt.json` (same key set).

## Gotchas (do not regress)

- `zxing-scanner` is not standalone: the component imports `ZXingScannerModule`.
- The unit tests replace `@zxing/ngx-scanner` with `scanner/testing/zxing-scanner.stub.ts` through `vi.mock`, so they
  do not need `@zxing/browser`. Real decoding, cameras and the torch are not covered; verify them on a device.
- The Ionic modals render their body on `ionMount`; specs dispatch it because jsdom never presents an overlay.

## Spec

`scanner/scanner.component.spec.ts` (checks C14–C33, C38, C39 of `workdocs/ai/specs/.history/features/camera-scanner/checks.md`).

```bash
npx ng test for-angular-app --watch=false --include='scanner/**/*.spec.ts' --reporters=verbose
```
