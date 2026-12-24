# DcfFileUploadComponent (`ngx-decaf-file-upload`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals. See the `MIGRATION NOTES` block at the top of
`file-upload.component.ts` for every deliberate divergence from upstream.

## What it is

Card-wrapped file picker with drag-and-drop, type/size validation, image/XML previews
through the modal contract, and serialization of the selection into the form value as
a JSON string of base64 data URLs (`valueType: 'base64'`) or `{name,size,type,source}`
records (`valueType: 'files'`). Extends `DcfFormFieldDirective`. Registered for
dynamic rendering via `@Dynamic()`.

Validation error text uses the darker error text token in light mode and a readable error
text token in dark mode.

## Consumer API

```html
<ngx-decaf-file-upload
  [formGroup]="group" [formControl]="ctrl"   <!-- inherited -->
  [name]="'attachments'"
  [multiple]="true"               <!-- selection appends; single replaces -->
  [accept]="['image/*', '.pdf']"  <!-- *, mime/*, exact mime, extensions; default ['image/*'] -->
  [maxFileSize]="2"               <!-- MB on input; converted to bytes internally -->
  [valueType]="'base64'"          <!-- 'base64' | 'files' -->
  [enableDirectoryMode]="true"    <!-- forces multiple on; adds webkitdirectory -->
  [previewHandler]="handler"      <!-- FunctionLike; replaces ALL built-in preview paths -->
  [buttonLabel]="'Pick files'"
  [showIcon]="true"
  [size]="'large'" [position]="'center'"
  [operation]="operation()"       <!-- READ renders list rows, never the drop area -->
  (changeEvent)="onChange($event)"
/>
```

- The form value is a JSON string: array of data URLs or of record objects. Restore
  requires `data:`-form sources; unparseable values log and degrade to an empty list.
- Validation errors render as cards beside the selection (per file: name, translated
  `max_size`/`not_allowed` reason) — in single mode too.

### Behavior contracts

- The drop area is a labelled group; the select button opens the file picker and validation errors are announced as alerts.


- Accepted files sort images after non-images; the hidden input resets (`value = ''`)
  after each selection so picking the same file again re-fires.
- Drag state uses a counter (`dragenter`/`dragleave` pairs across child elements);
  a non-empty list ignores further drops and never re-enters the drag state.
- `handleClear`/`handleRemove` re-serialize into the control via the base `setValue`
  (null when the list empties) and emit the standard change event once per change.
- Preview: `previewHandler` wins over everything; images open the lightbox modal with
  validated `data:image/*;base64` markup; XML opens an inline modal showing the
  base64-decoded, HTML-escaped content as text in a `<pre>`.
- The remove button follows the control height (5/9) and its `ti-x` icon a third of it (`removeIconSize` theme slot, a CSS length fed to the icon `size`): 12px at the base 36px.
- `ngOnDestroy` resets local state only — the parent form control is never touched.
- READ mode: no drop area; empty shows the translated message, refreshing a skeleton,
  and stored files render one `ngx-decaf-list-item` row per entry (click to preview).

## Gotchas (do not regress)
- **Never plain `[hidden]` on this host**: a plain `[hidden]="cond"` binding is swallowed by the inherited form-field `hidden` model input (`src/lib/directives/form-field/form-field.directive.ts:366`), so it never reaches the DOM `hidden` attribute and the host stays visible. Hide the host with `[attr.hidden]="cond ? '' : null"`. Plain `[hidden]` on native elements (e.g. a `<div>`) is unaffected. (TICKET-15-12-2026-04)

1. **`maxFileSize` MB->bytes conversion is guarded by `initialized()`** — the hook can
   fire twice; an unguarded conversion doubles the limit.
2. **Preview is a security boundary** (review fixes): image markup is built only from
   URLs matching the strict `data:image/*;base64` pattern; XML is never re-serialized
   into the modal's bypassed `innerHTML` — keep the `<pre>` + `escapeHtml` path.
   `previewHandler` is checked before every built-in branch.
3. **Single-mode empty selection must not produce a `[undefined]` entry** — the list
   only changes when a valid file exists (upstream regression, MIGRATION NOTES 3).
4. **Locale namespace stays `component.file_upload`** — `name` carries the FIELD name
   under the engine and must never anchor translations (BUG-22-09-2026-06; C18).
5. Preview refresh after removal uses the REMAINING count (`<= 2`), not pre-removal.

## Testing

Spec: `file-upload.component.spec.ts` (C1–C18 + review cases) — accept matrix,
multiple/append/sort, directory mode, serialization per `valueType`, restore and
degrade-empty, clear/remove, previews (image/XML/handler/invalid no-op), drag states,
READ rows, error cards, hostile-payload inertness, engine registration, theme
contract. Run:

```bash
npm test -- --include="**/file-upload.component.spec.ts"
```

Stories: `src/lib/components/file-upload/file-upload.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-file-upload [theme]="{ emptyColumn: 'custom-class' }">…</ngx-decaf-file-upload>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
