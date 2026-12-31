# DcfTextAreaComponent (`ngx-decaf-text-area`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Multi-line text input form element built on a native `<textarea>`. Extends
`DcfFormFieldDirective` (hence `DcfBaseDirective`), with rows/cols sizing, error-aware
hint styling, and reactive value sync. Registered with the Decaf engine via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-text-area
  name="bio"
  [(value)]="description"              <!-- model: text content -->
  [rows]="4"                           <!-- default 3 -->
  [cols]="10"                          <!-- optional -->
  [autoGrow]="true"                    <!-- default true -->
  [placeholder]="'Enter description'"
  [label]="'models.bio'"
  [required]="true"
  [disabled]="false"
  [maxlength]="200"
  [minlength]="10"
  [spellcheck]="false"
  [inputmode]="'text'"
  [autocomplete]="'off'"
  [clearInput]="true"                  <!-- inherited; no effect (text areas render no clear button) -->
  [hint]="'errors.maxChars'"           <!-- or helperText; styled red when error() -->
  (inputEvent)="onInput($event)"       <!-- per-keystroke { value, event } -->
  (changeEvent)="onChange($event)"     <!-- committed { value, event } -->
  (blurEvent)="onBlur($event)"
  (focusEvent)="onFocus($event)"
/>
```

Decorator registration (hosted by the `@Dynamic()` rendering engine):

```ts
@Dynamic()
@Component({ selector: 'ngx-decaf-text-area', ... })
export class DcfTextAreaComponent extends DcfFormFieldDirective { ... }
```

### Behavior contracts

- **Required announcement**: `required` renders `aria-required="true"` on the native `<textarea>`; no native `required` attribute is emitted.
- **Placeholder palette (owner decision 2026-12-10)**: `placeholder:text-gray-500` /
  `dark:placeholder:text-white/50` — 4.84:1 on white and 5.26:1 on the dark surface,
  measured on canvas-composited pixels. The earlier `gray-400` (2.60:1) and
  `white/30` (2.68:1) fail WCAG 2.2 AA and must not come back; disabled controls
  are exempt and keep their own muted color.
- **Icon roles**: no inline icon renders; a text area has no clear button.

- **Three rendering branches**: READ/DELETE/`readonly` renders the value as
  `whitespace-pre-wrap` text (`'-'` when empty — line breaks preserved); otherwise ONE
  shared `<ng-template>` renders the textarea inside either wrapper (`theme.group.form`
  with `[formGroup]`, or `theme.group.standalone`). The textarea binds the standalone
  `[formControl]` directive to `resolvedControl()` (`formControl` → group control by
  `path() || name()` → internal fallback), never `formControlName` (NG01050 in a shared
  template).
- **Two write paths**: `handleInput` (keystrokes) sets `value` and emits `inputEvent`;
  `handleChange` (commit) sets `value` and emits `changeEvent`. The internal fallback
  control is kept equal to `value()`/`disabled()` by a constructor effect; a real bound
  control stays caller-owned.
- **No clear button**: text areas never render an inline clear button. `clearInput` is
  inherited from `DcfFormFieldDirective` and has no effect; the inherited
  `handleClearValue` still sets `value` to `undefined` and the control to `null`.
- **Hint / error message**: independent blocks. While `error() && !inCrudField` the
  shared `ngx-decaf-field-error` renders the validation message (never a fallback to the
  hint text) and the neutral `theme.hint` (id `<inputId>-helper`) keeps rendering below it.
  Inside a CRUD field the message belongs to `ngx-decaf-crud-field`. `aria-describedby`
  lists caller ids (the `ariaDescribedBy` input), then `<inputId>-error` while in error, then `<inputId>-helper` last. The
  `error` signal is kept fresh outside the template by the `DcfFormFieldDirective`
  control-events effect.
- **State styling**: the textarea carries `elementClass` — `formFieldTheme` base plus
  disabled/error/success/default derived from control status (e.g. disabled yields
  `cursor-not-allowed`; the success state paints the default palette, no colour change).
- **`autoGrow` is declared but has no template effect** — it is an exposed input only; no
  grow behavior is implemented in this component today.
- **`autofocus` is forwarded to the editable textarea** in the shared editable template
  (both wrappers); it has no effect in the read-only display branch.

## Gotchas (do not regress)
- **Never plain `[hidden]` on this host**: a plain `[hidden]="cond"` binding is swallowed by the inherited form-field `hidden` model input (`src/lib/directives/form-field/form-field.directive.ts:366`), so it never reaches the DOM `hidden` attribute and the host stays visible. Hide the host with `[attr.hidden]="cond ? '' : null"`. Plain `[hidden]` on native elements (e.g. a `<div>`) is unaffected. (TICKET-15-12-2026-04)

- **Do not reintroduce a `getErrors(container)` side-effect block.** The
  `DcfFormFieldDirective` effect (`form-field.directive.ts`, control `events`
  subscription → `syncErrorState`) already keeps `error()`/`success()` fresh; the empty
  block was removed and the full suite stays green with the error border and
  `aria-invalid` flows intact.
- **No inline clear button** (TICKET-22-12-2026-08): the template renders none, even with
  `clearInput` set and a value present; `clearInput` is inherited and ignored. Do not
  reintroduce the former button or its theme slots.
- **Read-only branch keeps line breaks via `whitespace-pre-wrap`** on `readonlyText`;
  dropping that class loses user formatting in READ/DELETE views.
- **Theme slots are asserted token-complete** in the spec (`textAreaTheme contract`):
  `group.form` vs `group.standalone` and hint with both palettes must each render on a
  single element.
- **The host fills its column by default** — the shared global rule in
  `src/assets/main.no-core.scss` (`@layer base`) makes the host a `display: block` +
  `width: 100%` box, so it fills a flex cell instead of shrink-wrapping; utilities
  (`hidden`, `w-*`) win by layer order (TICKET-12-12-2026-03, proof:
  `src/lib/components/form-elements/host-width.spec.ts`).

## Testing

Spec: `text-area.component.spec.ts` — creation, label, input/change → value + events,
blur/focus forwarding, hint rendering and error palette, disabled `elementClass`,
`handleClearValue`, no clear button with a value and `clearInput`, rows/cols/autoGrow
reflection, and the `textAreaTheme` slot contract (readonly, standalone, form-group
branches). Run:

```bash
npm test -- --include="**/text-area.component.spec.ts"
```

Story: `src/lib/components/form-elements/text-area/text-area.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-text-area [theme]="{ readonlyGroup: 'custom-class' }">…</ngx-decaf-text-area>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
