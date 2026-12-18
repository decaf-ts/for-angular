# DcfFileInputComponent (`ngx-decaf-file-input`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Single-file selection input (native `type="file"` styled through the theme). Extends
`DcfFormFieldDirective`; validates the selection against `accept` / `maxFileSize` and
serializes it as a base64 data URL or keeps the native `FileList` per `valueType`.
This is the single-mode counterpart of `ngx-decaf-file-upload` (which owns drag-drop,
multi-file grids and previews). Registered for dynamic rendering via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-file-input
  [name]="'avatar'"
  [formGroup]="group" [formControl]="ctrl"   <!-- form branch when a group resolves -->
  [label]="'Avatar'" [required]="true"
  [accept]="['image/*', '.pdf']"   <!-- *, mime/*, exact mime, extensions -->
  [maxFileSize]="2"                <!-- MB on input; converted to bytes internally -->
  [valueType]="'base64'"           <!-- 'base64' (default) | 'files' -->
  [multiple]="false"
  [hint]="'PNG or JPG up to 2MB'"  <!-- or helperText; translated -->
  [operation]="operation()"        <!-- READ/DELETE or [readonly] -> plain text view -->
  (changeEvent)="onFile($event)"/>
```

- `valueType: 'base64'` (default): control + `value` receive the data URL string;
  `changeEvent` carries the same string.
- `valueType: 'files'`: the control receives the native `FileList`, while `value` and
  `changeEvent` carry `file.name`.
- Validation failure (`validateFileConstraints`) sets the control error
  (`not_allowed` / `max_size`), leaves the control value untouched, and surfaces
  through the inherited `getErrors()`/`errorMessage` mechanism.

### Behavior contracts

- **Placeholder palette (owner decision 2026-12-10)**: `placeholder:text-gray-500` /
  `dark:placeholder:text-white/50` — 4.84:1 on white and 5.26:1 on the dark surface,
  measured on canvas-composited pixels. The earlier `gray-400` (2.60:1) and
  `white/30` (2.68:1) fail WCAG 2.2 AA and must not come back; disabled controls
  are exempt and keep their own muted color.
- **Placeholder note**: a file input has no `placeholder` attribute — the browser paints
  its own "No file chosen" text, so the placeholder utilities here mirror the text field
  for parity only.

- Empty selection clears `value` and the control and emits `changeEvent` with
  `value: undefined`.
- **Focus** — the field keeps ONE focus indicator (text-field pattern,
  TICKET-10-12-2026-01): the theme's focus classes are `focus:outline-hidden`, the
  strong border `focus:border-primary-500` / `dark:focus:border-primary-300` and the
  `focus:ring-3 focus:ring-primary-500/20` glow. Do not reintroduce a `focus-visible`
  outline next to the border (double indicator).
- **Surface** — the base `input` slot carries no background; the template appends
  `inputDefault` (`bg-transparent dark:bg-gray-900`) or `inputDisabled`
  (`bg-gray-100 dark:bg-gray-800`) so the state always wins. This matches the text-input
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
- READ/DELETE operations and `readonly` render label + `value() || '-'`.
- Unreadable files log and resolve `undefined` (FileReader wrapper).

## Gotchas (do not regress)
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

Stories: `src/stories/file-input.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-file-input [theme]="{ readonlyGroup: 'custom-class' }">…</ngx-decaf-file-input>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
