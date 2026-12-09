# File Upload (`ngx-decaf-file-upload`)

## Problem

Forms have no file field. The form-elements family covers text, dates, selects and toggles, but
a model property holding a file (avatar, attachment, gallery) has no input: no picker, no
drag-and-drop, no validation against size/type, no preview, no serialization into a form value.
Upstream `for-angular` answers this with `FileUploadComponent`; it is not ported, and its i18n
keys (`component.file_upload.*`) already ship in both catalogs.

When this ships, a model field gets a card-wrapped drop area that selects or accepts files,
validates them, previews images, stores base64 or structured file data in the form control, and
renders read-mode values back.

## Flow

This reuses `DcfFormFieldDirective` (form control wiring, `getErrors`, `initialize`),
`ngx-decaf-card` (exists, primitives/card), `ngx-decaf-icon` (`button` input exists),
`InputComponentErrors` and `IFileUploadError` from `src/lib/shared`, the modal spec's
`presentNgxLightBoxModal`/`presentNgxInlineModal` contracts, and Ionic 9's list primitives.
No new services.

1. The engine renders `ngx-decaf-file-upload` for a model file field with `name`,
   `formGroup`/`formControl`, `operation` (door 1).
2. Initialization joins `accept` arrays into the input's `accept` attribute, forces
   `multiple` when directory mode is on, converts `maxFileSize` MB → bytes, and restores any
   serialized value back into the file list (door 3).
3. Selection (hidden input `change`) or drop validates each file (door 3): accepted list joins
   the selection; rejections land in `errors` with the `not_allowed`/`max_size` codes.
4. Valid files sort image files last, serialize into the form value (`base64` data-URL strings or
   `{name,size,type,source}` records), refresh the preview, and emit `changeEvent`.
5. Preview opens image content in a lightbox and XML in an inline modal through the modal
   contract (door 2), unless a `previewHandler` overrides it.
6. Remove/clear update the list and value; READ renders the stored files back (list or single
   image preview).
7. Out: the form control carries the serialized value; nothing uploads anywhere by itself.

## Impact

| Front | What changes |
| --- | --- |
| domain | new terms: `file upload` (card-wrapped picker/drop area), `value type` (`base64` string list vs `files` record list serialization) |
| domain | existing term: `changeEvent` — the form-field standard output (L-009) gains its file-field emitter |
| public API | added: `DcfFileUploadComponent` in `src/lib/components/file-upload/`, exported through `src/lib/components/index.ts` (hence `public-apis.ts`) |
| dependencies | consumes the modal spec's `presentNgxLightBoxModal`/`presentNgxInlineModal` (door 2) — specified in `workdocs/ai/specs/features/modal/`, not yet built; checks stub or drive them |
| i18n | none — `component.file_upload.*` (label, drag_file, empty, preview, buttons.select/select_directory/preview/clear, selection, selection_error, errors.*) already exist in both catalogs (verified 2026-09-22) |
| tests | new colocated spec; upstream ships no file-upload spec at all |
| stored data | nothing to migrate |
| consumers | model forms with file properties; crud-form renders it through the existing field pipeline |

## Relations

None - no stored-data shape change.

## Surface

None - nothing consumed outside over the network.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| 1. Component identity | selector `ngx-decaf-file-upload`, class `DcfFileUploadComponent extends DcfFormFieldDirective`, `@Dynamic()` above `@Component`, standalone, `templateUrl` + `styleUrl` (L-006/L-007), `name` defaults `'FileUploadComponent'` (locale anchor). Added inputs: `valueType: 'base64' \| 'files' = 'base64'`, `buttonLabel?: string`, `size: 'large'\|'small'\|'default' = 'large'`, `position: FlexPosition = 'center'`, `accept: string \| string[] = ['image/*']`, `showIcon = true`, `enableDirectoryMode = false`, `previewHandler?: FunctionLike`, `maxFileSize = 1` (MB, converted to bytes on init), `subType = 'text'` (locked — the serialized value is a JSON string), plus the base overrides `multiple`, `type`, `name`, `required`, `formGroup`, `formControl`. State: `files: File[] \| KeyValue[]`, `errors: IFileUploadError[]`, `previewFile?: string`, `dragging = false` (+ private `dragCounter`). Methods: `handleClickToSelect(): Promise<void>`, `handleSelection(event: Event): Promise<void>`, `handleDrop(event: DragEvent): void`, `handleDragOver(event: DragEvent): void`, `handleDragLeave(event: DragEvent): void`, `handleClear(): void`, `handleRemove(index: number): Promise<void>`, `parseValue(revert?: boolean): Promise<string \| void>`, `preview(file: File \| string, fileExtension?: string): Promise<void>`, `isImageFile(file: File): boolean`, `isBase64String(value: string): boolean`, `getFileMime(base64: string): string`, `getDataURLs(files?): Promise<string \| string[] \| undefined>` | Extending `DcfFormDirective` (group-level) — this is a single field; the field directive already carries the control wiring, `getErrors` and the standard `changeEvent` |
| 2. Preview through the modal contract (modal-spec consumer) | Images open `presentNgxLightBoxModal('<img …>', { className: 'dcf-file-preview' })`; XML opens `presentNgxInlineModal(parsedContent)`; a caller `previewHandler` replaces the built-in path entirely. Image content is the data URL in an `<img>`; XML is base64-decoded and parsed via `DOMParser` | A local preview dialog — same reasoning the fieldset spec recorded for confirms; the modal spec owns dialogs |
| 3. Serialization and validation rules | `validateFile` returns `true`, or `InputComponentErrors.notAllowed` (type not matching `accept` entries: `*`, `mime/*`, exact mime, or extension), or `InputComponentErrors.maxSize` (file > `maxFileSize` bytes). `parseValue()` serializes: `base64` → `JSON.stringify(dataURLs)` (single file → `[url]`); `files` → `JSON.stringify([{name, size, type, source}])`. Reverse: a JSON-string value restores `files` from base64 strings (mime recovered from the data URL) or records. `subType` stays `'text'` so the engine treats the value as a string | Storing `File` objects directly on the control — the engine and repositories serialize values; only a JSON string survives the trip |
| 4. Standard change event | Selection, removal and clear emit the field directive's standard `changeEvent` (L-009) with the serialized value as the payload `value` plus `name: ComponentEventNames.Change` and the component name — no custom `fileChangeEvent` output | A bespoke `fileChangeEvent` — L-009 explicitly rejects redundant custom event outputs on form fields |
| 5. Card, icons and Ionic list stay | The template keeps the `ngx-decaf-card [body]="'blank'"` wrapper (card spec contract), `ngx-decaf-icon` (including `[button]="true"` trash/preview icons), the hidden `#dcf-file-input` with `webkitdirectory` for directory mode, `ion-list`/`ion-item`/`ion-label`/`ion-text`/`ion-img`/`ion-skeleton-text` from `@ionic/angular` (L-001), and the `number` pipe for MB sizes. Every `ion-button` becomes `ngx-decaf-button` (`fill="clear"`, `color="danger"`, `size="small"`, `(clickEvent)`). The template's dead `directoryMode` reference normalizes to `enableDirectoryMode` | Rewriting the drop area in Tailwind-only markup — the `dcf-drop-area`/`dcf-preview` SCSS ports as-is via `styleUrl` |

- Nothing else in this change is hard to reverse

## Criteria

### S1: Selection validates, stores and emits (P1)

**Acceptance Criteria**

1. WHEN files are selected through the hidden input THEN the system SHALL validate each file, keep the accepted ones, record rejected ones in `errors` with `{name, size, error}`, reset the input value, and NOT keep rejected files.
2. WHEN a file's type matches none of the `accept` entries (`*`, `mime/*`, exact mime, or extension) THEN the system SHALL reject it with `InputComponentErrors.notAllowed`; WHEN its size exceeds `maxFileSize` bytes THEN the system SHALL reject it with `InputComponentErrors.maxSize`.
3. WHILE `multiple` or `enableDirectoryMode` is set THEN a new selection SHALL append to the existing list; otherwise the selection SHALL replace it — and a kept single selection always sorts image files last.
4. WHEN `enableDirectoryMode` is set THEN the system SHALL force `multiple` and add `webkitdirectory` to the hidden input.
5. WHEN valid files land THEN the system SHALL serialize them into the form value per `valueType` (door 3), refresh `previewFile` (first file's data URL when it is a `File`), and emit the standard `changeEvent` once (door 4).

**Independent test:** a spec dispatches change events with stubbed `File` objects and asserts lists, errors and emissions.

### S2: Value round-trips through the form (P1)

**Acceptance Criteria**

6. WHEN `valueType` is `'base64'` THEN the form value SHALL be the JSON string of the file data URLs (single file serialized as a one-element array); WHEN `'files'` THEN the JSON string of `[{name, size, type, source}]` records.
7. WHEN the component initializes with a previously serialized string value THEN the system SHALL restore `files` from it (base64 data URLs recover name/type from the embedded mime) and the preview; an unparseable value logs and leaves the state empty without throwing.
8. WHEN `handleClear` runs THEN the system SHALL clear `files`, `previewFile`, errors and set the form control to `null`.

**Independent test:** a spec round-trips a stubbed File → value → restore cycle per `valueType`.

### S3: Preview opens through the modal contract (P2)

**Acceptance Criteria**

9. WHEN preview is invoked for an image (File or data URL) THEN the system SHALL open `presentNgxLightBoxModal` with an `<img>` carrying the data URL and the `dcf-file-preview` class (door 2).
10. WHEN preview is invoked for XML content and no `previewHandler` is set THEN the system SHALL base64-decode it, parse it with `DOMParser`, and open `presentNgxInlineModal`; WHEN `previewHandler` is set THEN the system SHALL call it instead of both built-ins.
11. WHEN a file cannot be read as a valid data URL THEN the system SHALL serialize `undefined` (no value update) rather than emitting invalid content.

**Independent test:** a spec stubs the modal helpers and asserts the calls per content type and the handler override.

### S4: Drag-and-drop, remove and read mode (P2)

**Acceptance Criteria**

12. WHEN files are dragged over the drop area THEN the system SHALL set `dragging` (class `dcf-dragging`), cancel the default, and decrement the drag counter by exactly 1 on leave — clearing `dragging` only when it reaches 0; WHEN dropped THEN the system SHALL process the dropped files exactly like a selection and reset `dragging`; WHILE the list has files the drop area SHALL ignore further drops.
13. WHEN `handleRemove(index)` runs THEN the system SHALL drop that entry, refresh the preview (when two or fewer files remain), and emit `changeEvent`.
14. WHILE `operation` is READ or DELETE the system SHALL render the card in read mode: the translated `label`, the translated `component.file_upload.empty` message when empty (skeleton while refreshing), a single image as a preview with a preview button, or a list of stored files with type icons; the drop area SHALL not render.
15. WHEN per-file errors render in the multiple list THEN each error item SHALL show the file name and the translated `component.file_upload.errors.<code>` message with the size (MB, one decimal) or extension interpolated.

**Independent test:** a spec dispatches drag events, drives removal and renders READ mode from a restored value.

### S5: Registration and public API (P1)

**Acceptance Criteria**

16. The system SHALL register through `@Dynamic()` (`NgxRenderingEngine.components('ngx-decaf-file-upload')` resolves) and export `DcfFileUploadComponent` from `src/lib/components/index.ts` (hence `public-apis.ts`).
17. The end-of-task validation chain from `workdocs/ai/project/instructions.md` SHALL pass, excluding the known pre-existing failures (`src/app/app.component.spec.ts` login-layout test, `card.component.spec.ts` row-layout test, `npm run docs` dependency-install problem BUG-21-09-2026-01/02).

**Independent test:** registry/export asserted in the spec; the chain recorded per command in the builder's report.

## Out of scope

| Excluded | Why |
| --- | --- |
| Actual network upload | The component serializes into the form value; repositories/adapters own transport |
| Chunked or resumable uploads | No upstream counterpart; a separate feature if a consumer needs it |
| The modal preview dialogs themselves | Modal spec (door 2) |
| Non-card layout variants | The card wrapper is the upstream contract (door 5) |
| Camera capture inputs (`capture` attribute) | Not in upstream; add when a mobile consumer asks |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| `ion-button` replacement | All three template `ion-button`s (select, preview overlay, clear) become `ngx-decaf-button`, per the 2026-09-22 rule | Same rule as modal/fieldset | y |
| Modal dependency ordering | Preview checks stub the modal helpers until the modal feature lands | Same pattern as fieldset's confirm dependency | n - user-delegated default |
| `changeEvent` payload shape | The base standard output (L-009) carries `{ value: serialized, name: Change, component }`; upstream's bespoke `EventEmitter<IBaseCustomEvent>` shape is folded into it (door 4) | L-009 rejects redundant custom outputs; the base type wins locally | n - user-delegated default |
| Dead template reference | Upstream's `!directoryMode && !multiple` normalizes to `!enableDirectoryMode && !multiple` (`directoryMode` is declared nowhere upstream) | Plain defect, no behaviour to preserve — with `directoryMode` undefined the branch always took the multiple path only when `multiple` was false | n - user-delegated default |
| No upstream spec | Upstream ships no `file-upload.component.spec.ts`; a new comprehensive suite is authored | Decision matrix | n - user-delegated default |
| File stubs in tests | Specs construct `File`-like objects (`new File([...], name, {type})` where available, else plain objects with `name/size/type`) so proofs do not depend on real disk I/O; `FileReader` is exercised on real blobs where jsdom supports it | Keeps proofs deterministic | n - user-delegated default |
| `getErrors` reuse | The template keeps the base directive's `getErrors(container)` for field-level error display | Exists on the local `DcfFormFieldDirective` (form-field.directive.ts:596) | n - user-delegated default |
| Story | Port `src/stories/file-upload.stories.ts` (plain `Meta`): CREATE mode with a fixture FormGroup, multiple variant, READ mode with a restored value; `ion-*` imports in the story dropped in favour of the local set; not proof-gated, type-checked by `npm run storybook:build` | Menu/modal precedent | n - user-delegated default |

**Open questions:** none - all resolved or logged above.

## Observable

| Surface | Decision | Landing |
| --- | --- | --- |
| screen `ngx-decaf-file-upload` (edit) | empty state | AC 1 context — the drag area with icon and `drag_file`/select button is the empty state |
| screen `ngx-decaf-file-upload` (edit) | error state | AC 2 (rejections listed with translated per-code messages, AC 15) |
| screen `ngx-decaf-file-upload` (read) | loading state | AC 14 (skeleton while refreshing) |
| screen `ngx-decaf-file-upload` (read) | empty state | AC 14 (translated `empty` message) |
| screen `ngx-decaf-file-upload` | destructive action confirms | n/a - file removal is client-side only; no dialog upstream |
| screen `ngx-decaf-file-upload` | drag-and-drop | AC 12 (visual state + selection parity) |
| emitted `changeEvent` | payload | AC 5/door 4 (standard output, serialized value) |

## Sources

- `for-angular/src/lib/components/file-upload/{file-upload.component.ts,html,scss}` and `for-angular/src/stories/file-upload.stories.ts` - the ported source (upstream read-only; upstream ships no spec).
- `workdocs/ai/specs/features/modal/plan.md` Landing door 3 - the preview modal contracts this feature consumes.
- `src/lib/directives/form-field.directive.ts` - the field base (`changeEvent`, `getErrors`) this component extends.
