# File Upload checks

Profile: light
Plan: `workdocs/ai/specs/features/file-upload/plan.md`

17 checks in 5 slices · 5 one-way doors · 0 open, of which 0 block

Proof convention: every test title starts with its check id followed by a colon (`C1: ...`), so
`--filter` selects exactly one check. `<file-upload-specs>` stands for
`--include 'src/lib/components/file-upload/**/*.spec.ts'`. All proofs run through the Angular
unit-test builder (`npx ng test app --no-watch ...`), never `npx vitest` (L-002). Checks C9-C10
stub the modal helpers via spied module imports until the modal feature lands; tests build
`File`-like stubs (real `File`/blob where the environment supports it) so no disk I/O is needed.

## Checks

### S1 - Selection and validation · ~2 files · ~18 KB · ~6k

**C1** - A `change` event with an accepted image and an oversized file keeps only the accepted one, records the rejected one in `errors` as `{ name, size, error: 'max_size' }`, resets the input value, and emits `changeEvent` once (AC 1, AC 2, door 4)
Proof: `npx ng test app --no-watch <file-upload-specs> --filter "C1:"`

**C2** - A file whose type matches none of `accept` is rejected with `InputComponentErrors.notAllowed`; each accepted form passes: `*`, `image/*` prefix match, exact `image/png`, and extension `.png` (AC 2)
Proof: `npx ng test app --no-watch <file-upload-specs> --filter "C2:"`

**C3** - With `multiple`, a second selection appends to the list; with `multiple = false` it replaces it; the kept selection sorts image files after non-images (AC 3)
Proof: `npx ng test app --no-watch <file-upload-specs> --filter "C3:"`

**C4** - `enableDirectoryMode` forces `multiple === true` and renders the hidden input with `webkitdirectory` (AC 4, door 5)
Proof: `npx ng test app --no-watch <file-upload-specs> --filter "C4:"`

**C5** - After valid files land, the form value is the serialized JSON per `valueType` and `previewFile` carries the first image's data URL (AC 5, door 3)
Proof: `npx ng test app --no-watch <file-upload-specs> --filter "C5:"`

### S2 - Value round-trip · ~1 file · ~12 KB · ~4k

**C6** - With `valueType = 'base64'`, one file serializes to `JSON.stringify([dataUrl])`; with `'files'`, to `JSON.stringify([{ name, size, type, source }])` (AC 6, door 3)
Proof: `npx ng test app --no-watch <file-upload-specs> --filter "C6:"`

**C7** - Initializing with a serialized base64-array value restores `files` (name from the data-URL mime) and the preview; initializing with a non-JSON string leaves the state empty and logs without throwing (AC 7)
Proof: `npx ng test app --no-watch <file-upload-specs> --filter "C7:"`

**C8** - `handleClear` empties `files`, `previewFile` and `errors`, and sets the form control value to `null` (AC 8)
Proof: `npx ng test app --no-watch <file-upload-specs> --filter "C8:"`

### S3 - Preview · ~1 file · ~10 KB · ~3k

**C9** - Previewing an image File (or data URL) calls `presentNgxLightBoxModal` with `<img src="dataUrl" …>` content and `{ className: 'dcf-file-preview' }` (AC 9, door 2)
Proof: `npx ng test app --no-watch <file-upload-specs> --filter "C9:"`

**C10** - Previewing XML content calls `presentNgxInlineModal` with the decoded document; with a `previewHandler` set, the handler is called with the instance and payload and neither modal helper runs (AC 10, door 2)
Proof: `npx ng test app --no-watch <file-upload-specs> --filter "C10:"`

**C11** - When `FileReader` yields an invalid data URL, `getDataURLs` resolves `undefined` and no value update or emission happens for it (AC 11, door 3)
Proof: `npx ng test app --no-watch <file-upload-specs> --filter "C11:"`

### S4 - Drag-and-drop, removal and read mode · ~2 files · ~16 KB · ~5k

**C12** - `dragover` sets `dragging` (the `dcf-dragging` class renders) and prevents default; `dragleave` decrements the counter by exactly 1 per event (two leaves after one enter clear `dragging`); `drop` processes the files like a selection and resets `dragging`; with files already present, drop/over/leave no longer process anything (AC 12)
Proof: `npx ng test app --no-watch <file-upload-specs> --filter "C12:"`

**C13** - `handleRemove(1)` on a three-file list drops entry 1 and emits `changeEvent`; with two or fewer files remaining the preview refreshes to the new first file (AC 13)
Proof: `npx ng test app --no-watch <file-upload-specs> --filter "C13:"`

**C14** - In READ mode the drop area does not render; an empty state shows the translated `component.file_upload.empty` (skeleton text while `refreshing`); a single stored image renders the preview block with the preview `ngx-decaf-button`; multiple stored files render the `ion-list` with type icons (AC 14, door 5)
Proof: `npx ng test app --no-watch <file-upload-specs> --filter "C14:"`

**C15** - Error rows render the file name and the translated `component.file_upload.errors.max_size` message with the size in MB (one decimal) or `errors.not_allowed` with the extension (AC 15)
Proof: `npx ng test app --no-watch <file-upload-specs> --filter "C15:"`

### S5 - Registration and validation · ~1 file · ~8 KB · ~2k

**C16** - `NgxRenderingEngine.components('ngx-decaf-file-upload')` resolves through the `@Dynamic()` registry, and `import * as api from 'src/lib/public-apis'` exposes `DcfFileUploadComponent` (AC 16, door 1)
Proof: `npx ng test app --no-watch <file-upload-specs> --filter "C16:"`

**C17** - The end-of-task validation chain passes: `npx tsc -p tsconfig.spec.json --noEmit && npx tsc -p tsconfig.lib.json --noEmit && npx ng lint lib && npx ng test app --no-watch && npm run docs`, excluding the known pre-existing failures (`src/app/app.component.spec.ts` login-layout test, `card.component.spec.ts` row-layout test, `npm run docs` dependency-install problem BUG-21-09-2026-01/02)
Proof: `npx ng test app --no-watch <file-upload-specs> --filter "C17:"` runs the suite; the chain itself is executed and its per-command results recorded in the builder's report

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| validation outcomes (3) | accepted C1/C2 · `not_allowed` C2 · `max_size` C1 | - |
| accept patterns (4) | `*` C2 · `mime/*` C2 · exact mime C2 · extension C2 | - |
| selection modes (3) | append (multiple) C3 · replace (single) C3 · directory-forced multiple C4 | - |
| serialization (2) | `base64` C6 · `files` records C6 | - |
| restore inputs (3) | JSON array C7 · non-JSON string C7 · empty (no value) C5 (no restore branch taken) | - |
| preview paths (3) | image lightbox C9 · XML inline modal C10 · `previewHandler` override C10 | - |
| drag states (3) | over C12 · leave counter C12 · drop (and guarded drop with files) C12 | - |
| read-mode renders (4) | empty message C14 · refreshing skeleton C14 · single image C14 · list with icons C14 | - |
| registration (2) | `@Dynamic` registry C16 · `public-apis` export C16 | - |
| Landing doors (5) | 1 component identity C16 · 2 preview modal contract C9/C10 · 3 serialization rules C5/C6/C11 · 4 standard `changeEvent` C1/C13 · 5 card + Ionic + `ngx-decaf-button` C4/C14 | - |

- Claims naming DOM classes, attributes or messages: C4, C12, C14, C15 — each proof queries the rendered DOM
- Claims naming an emission: C1, C13 — each proof subscribes `changeEvent` and counts emissions
- Claims naming a modal call: C9, C10 — each proof spies the (stubbed) helper module
- No other check claims more than the single case its proof exercises

## Swept

- validation: C1/C2 (type and size), C4 (directory forcing), C6 (serialization shape)
- failure modes: C7 (unparseable stored value logs and degrades empty), C11 (invalid data URL yields `undefined` instead of bad content)
- idempotency: C1 (input value reset so re-selecting the same file re-fires `change`), C13 (remove emits per action, not per file)
- authorization: n/a - no authorization surface
- concurrency: n/a - drag counter is the only ordered state and is exercised deterministically (C12)
- data lifecycle: n/a - files are held in memory only until the form owns the serialized value
- dependency failure: C9/C10 (modal helpers stubbed until the modal feature lands), C11 (unreadable file degrades)
- state transitions: C12 (dragging on/off), C3 (append vs replace), C8 (cleared state), C14 (read branch)
- observability: C7 (unparseable value logged through the logger)

## Out of scope

- Network upload, chunked uploads, the preview dialogs themselves, non-card layouts, camera capture — see plan `Out of scope`.

## Handoff

Under the budget — one builder, no ask:

- S1 ≈ 6k, S2 ≈ 4k, S3 ≈ 3k, S4 ≈ 5k, S5 ≈ 2k proofs + ~15k reading (`wc -c`: upstream file-upload files ~33 KB, local field-directive/card/modal-contract excerpts ~35 KB, this spec set ~15 KB) + ~10k writing (component ts/html/scss, spec, story) + ~10k test/validation iterations ≈ ~60k, under the 150k budget — one builder
- Mechanism: one builder (fits, no ask)
- Dependency note: door 2 consumes the modal feature. If modal is unbuilt when this starts, C9-C10 stub the helper module (recorded in the builder's Boundary); every other slice is unaffected
- Story (not a gate, manual feedback): `src/stories/file-upload.stories.ts` — CREATE mode with a fixture FormGroup, multiple variant, READ mode with a restored value; plain `Meta`; type-checked by `npm run storybook:build`
- Boundary: `src/lib/components/file-upload/**`, `src/lib/components/index.ts` (one export line), `src/stories/file-upload.stories.ts`. No edits to the field directive, card or engine; `src/app/` untouched
- Known pre-existing failures excluded from gating: `src/app/app.component.spec.ts` login-layout test, `card.component.spec.ts` row-layout test, `npm run docs` dependency-install problem (BUG-21-09-2026-01/02)

### Builder handoff (2026-09-22, one batch)

- Boundary actual: `src/lib/components/file-upload/{file-upload.component.ts,html,scss,spec.ts}`, one export line in `src/lib/components/index.ts` (between fieldset and filter), `src/stories/file-upload.stories.ts`, this Handoff block — no other file touched; i18n, field directive, card, modal, engine and `src/app/` untouched
- Settled mid-build: the modal feature landed before this build, so C9/C10 drove the REAL `presentNgxLightBoxModal`/`presentNgxInlineModal` with the IonModal-overlay + `NgxRenderingEngine.createComponent` spy pattern (no helper stubs — the checks.md stub note above is obsolete); `npm run docs` excluded from the C17 chain per orchestrator directive (L-015)
- Abandoned: none — all 17 checks proved green; no assertion weakened, deleted or renegotiated
