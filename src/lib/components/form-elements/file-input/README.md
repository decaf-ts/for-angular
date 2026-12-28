# DcfFileInputComponent (`ngx-decaf-file-input`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Single-file selection input (native `type="file"` styled through the theme). Extends
`DcfFormFieldDirective`; validates the selection against `accept` / `maxFileSize` and
serializes it as a base64 data URL or keeps the native `FileList` per `valueType`.
It shows one box at a time: the native input while empty, a preview row (thumbnail or
icon, file name, Remove at the right edge) once a file is chosen. This is the single-mode
counterpart of `ngx-decaf-file-upload` (which owns drag-drop and multi-file grids). Registered for dynamic rendering via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-file-input
  [name]="'avatar'"
  [formGroup]="group" [formControl]="ctrl"   <!-- form branch when a group resolves -->
  [label]="'Avatar'" [required]="true"
  [accept]="['image/*', '.pdf']"   <!-- *, mime/*, exact mime, extensions -->
  [maxFileSize]="2"                <!-- MB on input; converted to bytes internally -->
  [valueType]="'base64'"           <!-- 'base64' (default) | 'files' -->
  [multiple]="false"               <!-- true keeps the native input, no preview -->
  [selectionPreview]="true"        <!-- false keeps the native input after a choice (hidden pickers) -->
  [hint]="'PNG or JPG up to 2MB'"  <!-- or helperText; translated -->
  [operation]="operation()"        <!-- READ/DELETE or [readonly] -> file row without Remove (text for a path, - when empty) -->
  (changeEvent)="onFile($event)"/>
```

- `valueType: 'base64'` (default): control + `value` receive the data URL string;
  `changeEvent` carries the same string.
- `valueType: 'files'`: the control receives the native `FileList`, while `value` and
  `changeEvent` carry `file.name`.
- Validation failure (`validateFileConstraints`) sets the control error
  (`not_allowed` / `max_size`), leaves the control value untouched, and surfaces
  through the inherited `getErrors()`/`errorMessage` mechanism. The error VALUE is
  `component.file_upload.errors.<key>|<argument>` (limit in MB, or the extension after the last dot,
  the whole name when it has none), which the directive translates: the user reads
  `The maximum allowed file size is 1 MB`, never `errors.max_size`. Do not set it back to `true`
  and do not regress the dirty-before-error order.

### Behavior contracts

- **Required announcement**: `required` renders `aria-required="true"` on the native `<input type="file">`; no native `required` attribute is emitted.
- **Placeholder palette (owner decision 2026-12-10)**: `placeholder:text-gray-500` /
  `dark:placeholder:text-white/50` — 4.84:1 on white and 5.26:1 on the dark surface,
  measured on canvas-composited pixels. The earlier `gray-400` (2.60:1) and
  `white/30` (2.68:1) fail WCAG 2.2 AA and must not come back; disabled controls
  are exempt and keep their own muted color.
- **Placeholder note**: a file input has no `placeholder` attribute — the browser paints
  its own "No file chosen" text, so the placeholder utilities here mirror the text field
  for parity only.

- **States** — one derived state, `empty` or `chosen`, and only that box is in the DOM (not hidden
  with CSS). The source is the bound control, followed through `control.events` (choice, Remove,
  preset, `reset()`, `setValue`); without a control it is `value()`. `undefined`, `null`, `''`,
  an empty `FileList`/array mean empty. A change made with `{ emitEvent: false }` is not seen.
  Removing the input also resets the picker, so the same file can be chosen again.
- **Preview** — thumbnail only for a `data:image/*;base64` value, else an icon. Name: the chosen
  file, else the last segment of a URL/path, else the translated "Selected file". Disabled keeps the
  preview with Remove disabled. READ/DELETE/`readonly` show the same row for a data URL or a file object, with no Remove, input or focus move (`selectionPreview` and `multiple` do not change it); any other text stays text.
- **Remove** — a `light` outline, `small` `ngx-decaf-button`; its height (T*7/9), side padding (T/3) and text (T*7/18) come from `--dcf-control-height` through the `previewRemoveButton` slot (appended with `!` utilities), so it sits inside the row (which has `py-0.5`, thumbnail T*7/9). Value and control become `undefined`, the control turns dirty (so `required` shows
  its error on the input box), `changeEvent` emits `undefined`.
- **Focus and live region** — after a user choice focus goes to Remove, after Remove to the input;
  never after a preset, a reset or a value set by code. One polite `role="status"` region, always
  in the DOM, announces the choice and the removal. With no input, the label has no `for` and the
  box is a `role="group"` named by the label.
- Empty selection clears `value` and the control and emits `changeEvent` with
  `value: undefined`.
- **Focus** — the field keeps ONE focus indicator (text-field pattern,
  TICKET-10-12-2026-01): the theme's focus classes are `focus:outline-hidden`, the
  strong border `focus:border-primary-500` / `dark:focus:border-primary-300` and the
  `focus:ring-3 focus:ring-primary-500/20` glow. Do not reintroduce a `focus-visible`
  outline next to the border (double indicator).
- **Dark picker** — the native `file:` button uses `dark:file:bg-white/[0.06]`, `dark:file:border-gray-600`, `dark:file:text-gray-200` (plus a `dark:hover:` step so the light hover does not win) and the input sets `dark:[color-scheme:dark]` so the native "No file chosen" text and scrollbars follow the palette. Do not regress.
- **Surface** — the base `input` slot carries no background; the template appends
  `inputDefault` (`bg-transparent dark:bg-gray-900`) or `inputDisabled` (the shared
  `DISABLED_FIELD_CLASSES` plus its trailing space: `gray-600` text on `gray-100` light,
  `gray-400` on `gray-800` dark, no opacity, 4.5:1) so the state always wins. This matches the text-input
  reference: a background in the base list competes with the state entry and Tailwind's
  emitted order decides the winner (BUG-10-12-2026-03).
- The two editable branches share ONE `ng-template` for the message lines. Error and
  helper are INDEPENDENT blocks: while `error() && !inCrudField` the shared
  `ngx-decaf-field-error` renders the validation message (never a fallback to the hint
  text) and `theme.hint` (id `<inputId>-helper`) keeps rendering. `aria-describedby` lists
  caller ids (`ariaDescribedBy`), then `<inputId>-error` while in error, then
  `<inputId>-helper` last. The native file input keeps its `aria-invalid` /
  `aria-describedby` pair (owner decision).
- `maxFileSize` MB->bytes conversion is guarded by `initialized()` (never converts
  twice); `0`/`undefined` skips the size check.
- READ/DELETE operations and `readonly` render the label (no `for`) plus the file row for a data URL or a file object, else the text or `-`. The value comes from the control when bound, else `value()`.
- Unreadable files log and resolve `undefined` (FileReader wrapper).

## Gotchas (do not regress)
- **Never bind `formControlName` to a native file input.** The accessor writes the control value
  into `input.value`, which the DOM only accepts as `''`: a chosen file, a preset or a value set by
  code threw `InvalidStateError` (TICKET-22-12-2026-04). The component writes the control itself,
  marks it touched on blur and follows its disabled state. Mark the control dirty BEFORE setting its
  value or error: the base directive refreshes the error state on status events only.
- **Never plain `[hidden]` on this host**: a plain `[hidden]="cond"` binding is swallowed by the inherited form-field `hidden` model input (`src/lib/directives/form-field/form-field.directive.ts:366`), so it never reaches the DOM `hidden` attribute and the host stays visible. Hide the host with `[attr.hidden]="cond ? '' : null"`. Plain `[hidden]` on native elements (e.g. a `<div>`) is unaffected. (TICKET-15-12-2026-04)

1. **The `value` signal and the form control intentionally diverge in `files` mode**
   (name vs FileList) — the spec pins this; do not "fix" one to match the other.
2. Rejected files must never mutate the previous control value (spec:
   "rejects an accept mismatch without changing value or control value").

## Testing

Spec: `file-input.component.spec.ts` — label/input rendering, `changeEvent`, base64
vs files serialization, accept/size rejection without value mutation, empty
selection, `acceptAttribute` joining, theme contract. Run:

```bash
npm test -- --include="**/file-input.component.spec.ts"
```

Stories: `src/lib/components/form-elements/file-input/file-input.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-file-input [theme]="{ readonlyGroup: 'custom-class' }">…</ngx-decaf-file-input>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
