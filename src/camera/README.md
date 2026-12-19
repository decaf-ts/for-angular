# `@decaf-ts/for-angular/camera`

`ngx-decaf-camera` (`DcfCameraComponent`): a live camera preview with device switch, torch and still capture. It
owns one `getUserMedia` stream and always releases it on `stop()` and on destroy. No third-party dependency; this
entry point never imports `@zxing/*`. It registers itself through `@Dynamic()` when the `/camera` entry is evaluated:
import it where you use it (for example in an app component's `imports`) and never list it in a `providers` list.

## Consumer API

```html
<ngx-decaf-camera #camera facing="user" (failedEvent)="handleCameraError($event)" />
<button type="button" (click)="photo = camera.capture()" [disabled]="camera.state() !== 'ready'">Take photo</button>
```

| Input | Default | Meaning |
| --- | --- | --- |
| `autostart` | `true` | Start the stream on mount; `false` waits for `start()` |
| `facing` | `'user'` | `video.facingMode` asked: `user` (front) or `environment` (rear) |
| `mirrored` | unset | Flip the preview; unset mirrors `user` and not `environment` |
| `fullscreen` | `false` | `false`: kiosk look (full width, `aspect-[4/3]`, rounded, bordered); `true`: `fixed inset-0` above the page |
| `label` | `''` | Accessible name of the preview (key or text); empty uses `camera.preview` |
| `className`, `uid`, `locale`, `refreshing`, `enableDarkMode`, `handlers`, `events` | | `IDecafComponent` contract |

| Output | Payload |
| --- | --- |
| `failedEvent` | `ICameraError` `{ reason, message }`; `message` is `camera.errors.<reason>` in the active language |
| `devicesFoundEvent` | `MediaDeviceInfo[]` of kind `videoinput`, once the stream is ready |
| `readyEvent` | `void`, each time the preview shows its first frame |

| Member | Meaning |
| --- | --- |
| `state()` | `idle` → `starting` → `ready`, or `error`; `stop()` returns to `idle` |
| `devices()`, `torch()`, `hasTorch()` | Read-only signals |
| `start()` | Starts the stream; no-op while `starting` or `ready` |
| `stop()` | Stops every track, sets `video.srcObject = null`, `idle`; idempotent |
| `switchDevice()` | Restarts with the next `deviceId.exact`, wrapping to the first; no-op with one device |
| `toggleTorch()` | Applies `advanced: [{ torch }]` when the track reports the capability |
| `capture(options?)` | `data:` URL of the current frame: 480 px wide, JPEG 0.75 by default (`{ width, quality, type }`); throws `Error('camera not ready')` outside `ready` |

Exported helpers (plain functions): `mapCameraError`, `resolveMirrored`, `nextDeviceIndex`, `captureSize`.

## Behavior contracts

- Error mapping: `NotAllowedError`, `SecurityError` → `permission-denied`; `NotFoundError`,
  `OverconstrainedError` → `no-camera`; `NotReadableError` → `in-use`; no `navigator.mediaDevices` →
  `not-supported` (and `getUserMedia` is not called); anything else → `unknown`.
- `ready` is reached when the `<video>` has data (`readyState >= 2` or `loadeddata`).
- A stream that resolves after `stop()` or destroy is stopped immediately and never attached.
- The capture is never flipped, even when the preview is mirrored.
- While `starting` a spinner with an accessible name (`camera.loading`) shows; while `error` the preview is
  hidden and the reason message renders with `role="alert"`.

## Translations

Keys live under `camera.*` in `src/assets/i18n/en.json` and `pt.json` (same key set): `camera.preview`,
`camera.loading`, `camera.errors.<reason>`.

## Gotchas (do not regress)

- `capture()` is synchronous and throws outside `ready`; guard the button with `state() !== 'ready'`.
- The component holds no stored state: the caller owns the data URL.
- Browsers expose `torch` only on some rear cameras; `hasTorch()` is the only reliable check.
- Real cameras, torch and permission prompts are not covered by unit tests (the media API is mocked); verify them on a
  device.

## Spec

`camera/camera.component.spec.ts` (checks C1–C13, C37, C39 of `workdocs/ai/specs/features/camera-scanner/checks.md`).

```bash
npx ng test for-angular-app --watch=false --include='camera/**/*.spec.ts' --reporters=verbose
```
