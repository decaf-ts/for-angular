# Camera and scanner checks

Build: `npm run build:lib`; `npm run lint`
Run unit: `npx ng test for-angular-app --watch=false --include='camera/**/*.spec.ts' --include='scanner/**/*.spec.ts' --reporters=verbose`
Plan: `workdocs/ai/specs/features/camera-scanner/plan.md`

Test titles MUST start with the check id in brackets, e.g. `[C9] returns a 480px JPEG`, so each proof line is `✓ [C9]`.

39 checks in 5 slices · 3 one-way doors · 0 open

## Checks

### S1 - Camera

**C1** - Mounting with autostart calls getUserMedia once with facingMode `user` and reaches `ready`; `facing="environment"` asks `environment` (AC 1)
Proof: run unit | ✓ [C1]

**C2** - With `autostart` false the state stays `idle` and getUserMedia is not called until `start()` (AC 2)
Proof: run unit | ✓ [C2]

**C3** - `start()` while `starting` or `ready` does not call getUserMedia again (AC 3)
Proof: run unit | ✓ [C3]

**C4** - Each rejection maps to its reason (NotAllowed, Security → permission-denied; NotFound, Overconstrained → no-camera; NotReadable → in-use; no mediaDevices → not-supported without calling; other → unknown) and emits `failed` (AC 4)
Proof: run unit | ✓ [C4]

**C5** - `stop()` and destroy stop every track, null `srcObject`, set `idle`; a second `stop()` changes nothing (AC 5)
Proof: run unit | ✓ [C5]

**C6** - A ready stream lists videoinput devices and emits `devicesFound` (AC 6)
Proof: run unit | ✓ [C6]

**C7** - `switchDevice()` restarts with the next `deviceId.exact`, wrapping 3 → 1; one device changes nothing (AC 7)
Proof: run unit | ✓ [C7]

**C8** - Torch: `hasTorch` follows the capability, `toggleTorch()` applies `advanced torch`; without the capability `torch` stays false (AC 8)
Proof: run unit | ✓ [C8]

**C9** - `capture()` returns a 480px-wide JPEG 0.75 data URL (1280x720 → 480x270); options give 240x135 PNG (AC 9)
Proof: run unit | ✓ [C9]

**C10** - `capture()` when not ready throws `Error('camera not ready')` and draws nothing (AC 10)
Proof: run unit | ✓ [C10]

**C11** - Preview mirrors by default for `user`, not for `environment`; `mirrored=false` overrides; capture output is never flipped (AC 11)
Proof: run unit | ✓ [C11]

**C12** - `fullscreen` false → `aspect-[4/3]` and no `fixed`; true → `fixed` and `inset-0`, no `aspect-[4/3]` (AC 12)
Proof: run unit | ✓ [C12]

**C13** - Spinner with accessible name while `starting`; preview hidden while `error` (AC 13)
Proof: run unit | ✓ [C13]

### S2 - Scanner

**C14** - Scanner renders `zxing-scanner` with converted formats and `previewFitMode` cover; spinner until `permissionResponse` true (AC 14)
Proof: run unit | ✓ [C14]

**C15** - One `scanned` per code inside `pauseAfterScan` (0 and 1500 ms → 1; 0 and 2500 ms → 2) with `source: 'camera'` (AC 15)
Proof: run unit | ✓ [C15]

**C16** - Default formats accept data_matrix, code_128, qr_code only; `ean_13` accepted when listed; unlisted never emitted; invalid strings ignored (AC 16)
Proof: run unit | ✓ [C16]

**C17** - `scanComplete` without text emits nothing and raises no error (AC 17)
Proof: run unit | ✓ [C17]

**C18** - Destroy calls `scanStop()` and clears every timer (AC 18)
Proof: run unit | ✓ [C18]

**C19** - `showCropMask` true draws the overlay; decoding reads the whole frame (AC 19)
Proof: run unit | ✓ [C19]

**C20** - `camerasFound` selects the first device; switch button cycles and wraps; disabled with 0 or 1 device (AC 20)
Proof: run unit | ✓ [C20]

**C21** - Torch button toggles torch and swaps the icon; disabled while `torchCompatible` is not true (AC 21)
Proof: run unit | ✓ [C21]

**C22** - `showClose` true shows a close button that emits `closed`; default hidden (AC 22)
Proof: run unit | ✓ [C22]

**C23** - Scanner `fullscreen` false fills width; true is `fixed inset-0` (AC 23)
Proof: run unit | ✓ [C23]

### S3 - Error modal

**C24** - Permission refused, `camerasNotFound` or a scan error opens the modal with `scanner.errors.<reason>`, emits `failed`, shows no preview (AC 24)
Proof: run unit | ✓ [C24]

**C25** - "Try again" closes the modal and restarts the scanner (AC 25)
Proof: run unit | ✓ [C25]

**C26** - Reason `no-camera` offers no "Try again" (AC 26)
Proof: run unit | ✓ [C26]

**C27** - Closing the error modal leaves the error state with the toolbar usable (AC 27)
Proof: run unit | ✓ [C27]

### S4 - Manual entry

**C28** - `allowManualInput` true shows the `scanner.manual.open` button, opening a modal with a focused input, Confirm and Cancel (AC 28)
Proof: run unit | ✓ [C28]

**C29** - Confirm or Enter emits trimmed text with `format: null, source: 'manual'`, closes and clears (`"  4006381333931 "` → `4006381333931`) (AC 29)
Proof: run unit | ✓ [C29]

**C30** - Blank input disables Confirm and emits nothing (AC 30)
Proof: run unit | ✓ [C30]

**C31** - Cancel or backdrop closes, clears and emits nothing (AC 31)
Proof: run unit | ✓ [C31]

**C32** - No camera `scanned` is emitted while the manual modal is open (AC 32)
Proof: run unit | ✓ [C32]

**C33** - Input beyond `manualMaxLength` (default 256) is not accepted (AC 33)
Proof: run unit | ✓ [C33]

### S5 - Packaging, a11y, docs

**C37** - `camera.*` and `scanner.*` have the same key set in `en.json` and `pt.json` (AC 37)
Proof: run unit | ✓ [C37]

**C38** - Modals move focus in and return it to the opener; icon-only buttons have an accessible name and `.dcf-touch-target` (AC 38)
Proof: run unit | ✓ [C38]

**C39** - `theme.ts` sets a `dark:` class for every colour it sets (AC 39)
Proof: run unit | ✓ [C39]

### S5 - Packaging, a11y, docs

**C34** - `camera` and `scanner` build as entry points and the built `camera` entry has no `zxing` (AC 34)
Proof: `npm run build:lib && test -f dist/lib/fesm2022/decaf-ts-for-angular-camera.mjs && test -f dist/lib/fesm2022/decaf-ts-for-angular-scanner.mjs && ! grep -qi zxing dist/lib/fesm2022/decaf-ts-for-angular-camera.mjs`

**C35** - `@zxing/ngx-scanner`, `@zxing/library` and `@zxing/browser` are devDependencies only, never `dependencies` or `peerDependencies`; `src/camera` and `src/scanner` are in `tsconfig.lib.json` and `workdocs/jsdocs.json` (AC 35)
Proof: `node -e "const p=require('./package.json');for(const n of ['@zxing/ngx-scanner','@zxing/library','@zxing/browser']){if(!p.devDependencies[n]||(p.dependencies||{})[n]||(p.peerDependencies||{})[n]||(p.peerDependenciesMeta||{})[n])process.exit(1)}for(const f of ['tsconfig.lib.json','workdocs/jsdocs.json']){const t=require('fs').readFileSync(f,'utf8');if(!t.includes('src/camera')||!t.includes('src/scanner'))process.exit(1)}"`

**C36** - Each component has `theme.ts`, `README.md`, a story and a spec (AC 36)
Proof: `for d in camera scanner; do test -f src/$d/*/theme.ts -o -f src/$d/theme.ts || exit 1; ls src/$d/README.md src/$d/*/*.component.spec.ts >/dev/null || exit 1; done; ls src/stories | grep -qi camera && ls src/stories | grep -qi scanner`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| camera error reasons (5) | permission-denied C4 · no-camera C4 · in-use C4 · not-supported C4 · unknown C4 | - |
| scanner error reasons (3) | permission-denied C24 · no-camera C24 · unknown C24 | - |
| `ScannerFormat` (8) | data_matrix C16 · code_128 C16 · qr_code C16 · ean_13 C16 · code_39 C16 · ean_8 C16 · upc_a C16 · upc_e C16 | - |
| `ScanResult.source` (2) | camera C15 · manual C29 | - |
| camera states (4) | idle C2 · starting C13 · ready C1 · error C4 | - |
| entry points (2) | camera C34 · scanner C34 | - |
| zxing packages, devDependencies only (3) | `@zxing/ngx-scanner` C35 · `@zxing/library` C35 · `@zxing/browser` C35 | - |
| i18n files (2) | en C37 · pt C37 | - |

## Swept

- validation: C16, C30, C33
- failure modes: C4, C24
- idempotency: C3, C5
- authorization: n/a - the browser asks the user for camera permission; no server call
- concurrency: C15, C32
- data lifecycle: C29, C31
- dependency failure: C4, C24, C34
- state transitions: C1, C2, C5, C25
- observability: n/a - no logging requirement

## Handoff

- **Settled mid-build:** none
- **Dispatched:** claudez implementer 4f883b12 (camera-scanner), 2026-12-09, branch cameraAndScanComponents
- **Boundary:** none
- **Abandoned:** none
- **Walked:** none - no capture; real-device camera not verified

## Handoff (implementer 4f883b12, appended)

- **Settled mid-build:** C34 proof path is `dist/lib/fesm2022/...` (this repo builds to `dist/lib`); the corrected assertion passes, the line as written fails - see `REPORT.md` decision 2
- **Settled mid-build:** `@zxing/browser` (peer of `@zxing/ngx-scanner`) not installed - install forbidden and denied; specs stub `@zxing/ngx-scanner` via `vi.mock`; runtime needs the owner to install it - `REPORT.md` decision 1
- **Boundary:** i18n keys stay in `src/assets/i18n` per plan door 3, against the component skill rule (`src/lib/i18n/data`) - `REPORT.md` decision 3
- **Walked:** none - no dev server or Storybook allowed; real camera, torch and decoding not verified
- **Settled mid-build:** the C34 proof line was changed to `dist/lib` outside this run; final `check_proofs.py` at `b9d5c057`: 41 pass, 0 fail (exit 1 only for the dirty tree)
