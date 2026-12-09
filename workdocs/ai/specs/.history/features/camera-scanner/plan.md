# Camera and scanner

**Approved**: 2026-12-09 - user: "aprovo, mas vai ser implementado num branch novo, troquei já, claudez com glm5.4 para implementar"

## Problem

The library has no component that opens the device camera. Every consumer that needs a live preview, a still photo
or a code reader writes its own `getUserMedia` code and its own cleanup. The LavCarpet kiosk panel does this today
(preview, selfie capture, track cleanup) inside one app component, and the `lwa` scan page does the same for codes
(permission, camera switch, torch, error screen) inside one page that is tied to its router and to GS1 parsing.
Neither can be reused, and the `aeon` reader that is reusable has no camera switch, leaks its stream on destroy and
needs Capacitor for its native path.

When this ships, a consumer drops `ngx-decaf-camera` into a template to get a selfie preview and a photo, or
`ngx-decaf-scanner` to get the text of a barcode or QR code, with camera errors shown in a modal and a manual-entry
fallback, and neither writes `getUserMedia` or stream cleanup again.

Evidence: `lwa/src/app/pages/scan/scan.page.ts`, `aeon/.../qrcode-reader/browser/browser.component.ts` and the cleancrew
`kiosk-panel.component.ts` / `theme.ts`. There is no reference screenshot; the user gave adjustments in the conversation.

## Shape

Reuses the Ionic modal, `DcfIconComponent`, `DcfTranslatePipe` and the i18n catalogues already in the library
instead of adding its own, and `@zxing/ngx-scanner` instead of a decoder of its own; the rules that change an outcome
(error reason mapping, `formats` filtering, the `pauseAfterScan` window, manual-input trimming, `facing` and
`mirrored` defaults) live in plain functions beside each component, so Vitest reaches them without a browser.

1. consumer template -> `ngx-decaf-camera` (door 1) - starts one `getUserMedia` stream, attaches it to a `<video>`,
   exposes `state`, `devices`, `torch`, `capture()`; stops every track on `stop()` and on destroy
2. consumer template -> `ngx-decaf-scanner` (door 1) - wraps `zxing-scanner` from `@zxing/ngx-scanner` (door 2) and
   ports the `lwa` scan page logic into it: formats, camera list, torch, permission handling, error handling
3. `zxing-scanner` (door 2) - owns its own stream and decodes; hands `scanComplete`, `camerasFound`, `camerasNotFound`,
   `permissionResponse` and `torchCompatible` to the scanner
4. `ngx-decaf-scanner` - emits `scanned` with `{ text, format, source }`; ignores further reads for `pauseAfterScan`
5. permission refused, no camera or a scan error -> `ngx-decaf-scanner` opens the error modal (`ion-modal`, exists) with the message of the reason
6. toolbar "enter code" -> manual-input modal (`ion-modal`, exists) -> `scanned` with `source: 'manual'`
7. strings -> `scanner.*` and `camera.*` keys in `src/assets/i18n/en.json` and `pt.json` (exist)

```mermaid
sequenceDiagram
    participant C as consumer
    participant K as ngx-decaf-camera
    participant S as ngx-decaf-scanner
    participant Z as @zxing/ngx-scanner (zxing-scanner)
    C->>K: 1. mounts, then capture()
    K-->>C: 1. ready, data URL
    C->>S: 2. mounts
    S->>Z: 2. renders with formats
    Z-->>S: 3. permissionResponse, camerasFound
    Z-->>S: 3. scanComplete
    S-->>C: 4. scanned (camera)
    Z-->>S: 3. permission refused / no camera
    S->>S: 5. error modal
    S->>S: 6. manual modal
    S-->>C: 6. scanned (manual)
```

`ngx-decaf-camera` is independent: it is not rendered by the scanner, and the sequence of its own stream is in the
state diagram below.

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | nothing renamed; two new secondary entry points `camera` and `scanner` |
| stored data | nothing to migrate |
| readers | `package.json` (peer + dev dependencies), `tsconfig.lib.json` include list, `workdocs/jsdocs.json`, both i18n catalogues |

Data: none - the components keep no stored state; a captured photo is returned to the caller as a data URL.

```mermaid
stateDiagram-v2
    [*] --> idle
    idle --> starting : start() or autostart
    starting --> ready : video has data
    starting --> error : getUserMedia rejects
    ready --> starting : switchDevice()
    ready --> idle : stop() or destroy
    error --> starting : start()
    error --> idle : stop() or destroy
```

## Surface

None - no route; the consumed contract is the two components and their types, held in `Landing`.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| 1. Public API: two entry points, two selectors, one result type | `@decaf-ts/for-angular/camera` exports `DcfCameraComponent` (`ngx-decaf-camera`); `@decaf-ts/for-angular/scanner` exports `DcfScannerComponent` (`ngx-decaf-scanner`), `ScanResult = { text: string; format: ScannerFormat \| null; source: 'camera' \| 'manual' }`, `ScannerFormat = 'qr_code' \| 'data_matrix' \| 'code_128' \| 'code_39' \| 'ean_13' \| 'ean_8' \| 'upc_a' \| 'upc_e'`; camera error reasons `'permission-denied' \| 'no-camera' \| 'in-use' \| 'not-supported' \| 'unknown'`; scanner error reasons `'permission-denied' \| 'no-camera' \| 'unknown'` | one `ngx-decaf-scanner` that also does photos: it forces the `@zxing` dependency on a consumer that only wants a selfie |
| 2. New dependencies | `@zxing/ngx-scanner` `^21.0.0`, `@zxing/library` `^0.21.3` and `@zxing/browser` `^0.1.5`, each in `devDependencies` only (no `dependencies`, no `peerDependencies`); imported only by `scanner`, so a consumer installs them itself when it uses `scanner` | `@zxing/library` alone over a `<video>` of our own: a rewrite of the logic the owner asked to copy, and the user chose wrapping; the browser `BarcodeDetector`: missing in Safari and Firefox |
| 3. Translation key namespaces | `camera.*` and `scanner.*` in `en.json` and `pt.json`, same key set in both | hard-coded English strings: the library already translates every visible string |

- Nothing else in this change is hard to reverse

## Criteria

### S1: Camera component (P1)

A consumer gets a live preview, device and torch control and a photo from one component, with the stream always
released.

**Acceptance Criteria**

1. WHEN `ngx-decaf-camera` mounts with `autostart` true (default) THEN the system SHALL set `state` to `starting`,
   call `navigator.mediaDevices.getUserMedia` once with `video.facingMode` `user` (the front camera, default), and set
   `state` to `ready` when the `<video>` has data
   - `facing="environment"` → `facingMode` `environment`
2. WHERE `autostart` is false THEN the system SHALL keep `state` `idle` and not call `getUserMedia` until `start()` is called
3. WHEN `start()` is called while `state` is `starting` or `ready` THEN the system SHALL NOT call `getUserMedia` again
4. IF `getUserMedia` rejects THEN the system SHALL set `state` to `error` and emit `failed` with `{ reason, message }`
   - `NotAllowedError` → `permission-denied`; `SecurityError` → `permission-denied`; `NotFoundError` → `no-camera`;
     `OverconstrainedError` → `no-camera`; `NotReadableError` → `in-use`; `navigator.mediaDevices` undefined → `not-supported`
     (and `getUserMedia` is not called); any other error name → `unknown`
5. WHEN `stop()` is called, or the component is destroyed, THEN the system SHALL call `stop()` on every track, set
   `video.srcObject` to `null` and set `state` to `idle`; a second `stop()` SHALL change nothing and throw nothing
6. WHEN the stream is `ready` THEN the system SHALL list the `videoinput` devices in `devices` and emit `devicesFound`
7. WHERE `devices` has more than one entry WHEN `switchDevice()` is called THEN the system SHALL restart the stream
   with the next device id (`deviceId.exact`), wrapping to the first after the last; WHERE it has one entry the call
   SHALL change nothing
   - 3 devices, active #3 → next is #1
8. WHERE the active track reports the `torch` capability THEN the system SHALL set `hasTorch` true, and WHEN
   `toggleTorch()` is called apply `advanced: [{ torch: <flipped value> }]` and update `torch`; WHERE it does not THEN
   `hasTorch` SHALL be false and `toggleTorch()` SHALL leave `torch` false and throw nothing
9. WHEN `capture()` is called while `state` is `ready` THEN the system SHALL return a `data:image/jpeg;base64,` URL of the
   current frame, drawn at `width` 480 px (height from the video's aspect ratio) with quality 0.75
   - 1280x720 video, width 480 → canvas 480x270; `capture({ width: 240, quality: 0.5, type: 'image/png' })` → `data:image/png`,
     canvas 240x135
10. IF `capture()` is called while `state` is not `ready` THEN the system SHALL throw `Error('camera not ready')` and draw nothing
11. WHERE `mirrored` is not set THEN the preview SHALL be mirrored for `facing` `user` and not mirrored for `environment`;
    WHEN the preview is mirrored THEN the system SHALL flip it horizontally and SHALL NOT flip the `capture()` output
    - `mirrored` set to false with `facing` `user` → not flipped
12. WHERE `fullscreen` is false (default) THEN the system SHALL show the preview as in the kiosk panel: full width of its
    container, `aspect-[4/3]`, `object-cover`, rounded corners and a border; WHERE `fullscreen` is true THEN the system
    SHALL make the preview cover the whole viewport (`fixed`, `inset-0`, `object-cover`) above the page content
    - false → class `aspect-[4/3]`, no `fixed`; true → classes `fixed` and `inset-0`, no `aspect-[4/3]`
13. WHILE `state` is `starting` THEN the system SHALL show a spinner with an accessible name, and WHILE `state` is
    `error` the preview SHALL be hidden

### S2: Scanner reads codes (P1)

**Acceptance Criteria**

14. WHEN `ngx-decaf-scanner` mounts THEN the system SHALL render `zxing-scanner` with the `formats` converted to zxing
    formats and `previewFitMode` `cover`, and show a spinner with an accessible name until `permissionResponse` is true
15. WHEN `scanComplete` fires with a code whose format is in `formats` THEN the system SHALL emit `scanned` with
    `{ text, format, source: 'camera' }` once, and ignore further reads for `pauseAfterScan` ms (default 2000)
    - same code at 0 ms and 1500 ms → one emission; at 0 ms and 2500 ms → two
16. WHEN `formats` is not set THEN the system SHALL accept `data_matrix`, `code_128` and `qr_code` only; WHERE `formats`
    contains `ean_13` THEN EAN-13 SHALL be accepted; a code whose format is not listed SHALL never be emitted, and a
    string in `formats` that is not a `ScannerFormat` SHALL be ignored
17. WHEN `scanComplete` fires with no text THEN the system SHALL emit nothing and raise no error
18. WHEN the scanner is destroyed THEN the system SHALL stop `zxing-scanner` (`scanStop()`) and clear every timer
19. WHERE `showCropMask` is true (default) THEN the system SHALL draw the scan-area overlay over the preview; decoding
    SHALL still read the whole frame
20. WHEN `camerasFound` fires THEN the system SHALL keep the list and select the first device; WHEN a user uses the
    "switch camera" button THEN the system SHALL select the next device, wrapping to the first, and the button SHALL
    be disabled while the list has one entry or none
21. WHEN a user uses the torch button THEN the system SHALL toggle the torch and swap the bolt icon, and the button
    SHALL be disabled while `torchCompatible` is not true
22. WHERE `showClose` is true (default false) WHEN a user uses the close button THEN the system SHALL emit `closed`
23. WHERE `fullscreen` is false (default) THEN the scanner SHALL fill the width of its container; WHERE `fullscreen` is
    true THEN it SHALL cover the whole viewport (`fixed`, `inset-0`) above the page content

### S3: Error modal (P1)

**Acceptance Criteria**

24. WHEN `permissionResponse` is false, `camerasNotFound` fires, or the scan raises an error THEN the system SHALL open a
    modal with the message for the reason (key `scanner.errors.<reason>`, in the active language), emit `failed` with
    `{ reason, message }`, and show no preview
    - refused permission → `permission-denied`; `camerasNotFound` → `no-camera`; any other error → `unknown`
25. WHEN a user uses "Try again" in the error modal THEN the system SHALL close the modal and start the scanner again
    (the browser asks for permission again)
26. IF the reason is `no-camera` THEN the system SHALL NOT offer "Try again" in the modal
27. WHEN a user closes the error modal (close button or backdrop) THEN the system SHALL leave the scanner in the
    error state with the toolbar usable

### S4: Manual entry (P1)

**Acceptance Criteria**

28. WHERE `allowManualInput` is true (default) THEN the system SHALL show a toolbar button named by
    `scanner.manual.open`; WHEN a user uses it THEN the system SHALL open a modal with a focused text input,
    "Confirm" and "Cancel"
29. WHEN a user types a non-blank value and uses "Confirm" or presses Enter THEN the system SHALL emit `scanned` with
    `{ text: <trimmed>, format: null, source: 'manual' }`, close the modal and clear the input
    - `"  4006381333931 "` → `4006381333931`
30. IF the value is empty or only whitespace THEN "Confirm" SHALL be disabled and nothing SHALL be emitted
31. WHEN a user uses "Cancel" or the backdrop THEN the system SHALL close the modal, clear the input and emit nothing
32. WHILE the manual modal is open THEN the system SHALL NOT emit `scanned` with `source: 'camera'`
33. WHEN the manual input is longer than `manualMaxLength` (default 256) THEN the system SHALL NOT accept the extra
    characters

### S5: Packaging, accessibility, docs (P2)

**Acceptance Criteria**

34. The library SHALL expose `@decaf-ts/for-angular/camera` and `@decaf-ts/for-angular/scanner` as built entry
    points, and the built `camera` entry SHALL contain no reference to `zxing`
35. The library SHALL declare `@zxing/ngx-scanner` and `@zxing/library` as dev dependencies only, with no
    `dependencies` and no `peerDependencies` entry for either, and list `src/camera` and `src/scanner` in `tsconfig.lib.json`
    and `workdocs/jsdocs.json`
36. The library SHALL give each component `theme.ts`, `README.md`, a Storybook story and a spec, following the
    `decaf-angular-component` skill, and `@Dynamic()` where that skill requires it
37. The library SHALL define the same key set under `camera.*` and `scanner.*` in `en.json` and `pt.json`
38. WHEN a modal opens or closes THEN the system SHALL move focus into the modal and return it to the button that
    opened it; every icon-only button SHALL have an accessible name and the `.dcf-touch-target` class
39. WHILE the dark palette is active THEN the system SHALL use `dark:` classes in `theme.ts` for every colour it sets

## Out of scope

| Excluded | Why |
| --- | --- |
| GS1 / GTIN parsing | `lwa` business logic; the component emits the raw text and the consumer parses it |
| Native ML Kit scanner and any Capacitor dependency | adds a platform dependency the library does not have; its own decision and spec |
| The scanner rendering `ngx-decaf-camera` | `zxing-scanner` owns its stream; the owner chose to wrap it and copy the `lwa` logic |
| QR generation | already covered by `DcfBarcodeComponent` (`@bwip-js/browser`) |
| Switching the cleancrew kiosk to `ngx-decaf-camera` | consumer work, done after the library is released and vendored |
| Storing or uploading a captured photo | the caller receives a data URL and decides |
| Formats beyond the eight in `ScannerFormat` (PDF417, Aztec, ITF) | no consumer needs them yet |
| Real-device checks (camera, torch, decode of a printed code) | unit tests mock the media API and `zxing-scanner`; a person verifies them |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| The scanner wraps `@zxing/ngx-scanner` and copies the `lwa` logic; it does not use `ngx-decaf-camera` | wrap, copy | user: "so embrulhar, vc tem todo o codigo da lwa disponivel pra copiar" | y |
| Who installs the zxing packages, and how they are declared | devDependencies only (the lib installs them; the consumer installs them to use `scanner`); no peer entry, never a required dependency | user: "o agente mesmo instala, nao tem problema" and "nao entra como dependencia obrigatoria, o cliente tem que instalar se for usar" | y |
| Camera `facing` default | `user` (front camera) | user: "para camera a padrão deve ser a frontal" | y |
| Camera `fullscreen` input | boolean, default false; false keeps the kiosk preview look (4:3, full width, rounded, border), true covers the viewport | user: "se true, tela cheia, se false (padrao) fica com o aspecto com a camera que vc criou aqui para o kiosk" | y |
| `mirrored` default | follows `facing`: mirrored for `user`, not for `environment` | the kiosk preview is mirrored (`-scale-x-100`) for the selfie; a rear camera mirrored would read backwards | n |
| Capture size and quality | 480 px wide, JPEG 0.75 | the kiosk selfie values | n |
| Scanner camera choice | first camera `camerasFound` returns, as the `lwa` page does, changeable with the switch button | copying `lwa` | n |
| Scanner `fullscreen` | same input and default as the camera | the `lwa` page is full screen; a component should choose | n |
| Entry point and selector names | `src/camera` / `ngx-decaf-camera`, `src/scanner` / `ngx-decaf-scanner`, class prefix `Dcf` | same pattern as `src/barcode` / `ngx-decaf-barcode` | n |
| `pauseAfterScan` default | 2000 ms | `lwa` uses 10000 because it navigates away after a read; a reusable component keeps scanning | n |
| Error modal offers "Try again" | yes, except for `no-camera` | `lwa` had a restart button on its error screen; retrying cannot find a camera that is not there | n |
| Close button | hidden by default (`showClose` false) | `lwa` always shows it because it is a page; a component is embedded | n |
| Modals are Ionic `ion-modal` | `ion-modal`, or the library's `ngx-decaf-modal` if the builder finds it fits without the renderer | Ionic is already a library dependency | n |
| Decoding reads the whole frame | whole frame, the crop mask is decorative | simpler and avoids missing codes at the edge | n |

**Open questions:** none blocking - the rows marked `n` are defaults the owner can overturn at approval.

## Differences from the source

None - the product matches the source

## Sources

- `lwa/src/app/pages/scan/scan.page.ts` (and its template) - non-binding - user: "pegar a lógica dele, complementar com a sua e portar para angular/src/scanner" - the behaviour to port: formats, torch, camera switch, permission and error handling
- `aeon/.../qrcode-reader/browser/browser.component.ts` - non-binding - user: "sim lwa, mas com ajustes" - the manual-entry fallback and the result event
- `cleancrew/src/app/components/kiosk-panel/kiosk-panel.component.ts` and `theme.ts` - non-binding - user: "complementar com a sua" - the preview look, selfie capture and stream cleanup
- user adjustments - binding - "ecra de erro, vira um modal com mensagem" and "coloca o botão de entrada manual de texto (modal com input)"
