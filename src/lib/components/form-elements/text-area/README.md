# DcfTextAreaComponent (`ngx-decaf-text-area`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Multi-line text input form element built on a native `<textarea>`. Extends
`DcfFormFieldDirective` (hence `DcfBaseDirective`), with rows/cols sizing, an inline clear
button, a hint line, and reactive value sync. Registered with the Decaf engine
via `@Dynamic()`.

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
  [clearInput]="true"                  <!-- force the inline clear button -->
  [hint]="'errors.maxChars'"           <!-- or helperText -->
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

- **Placeholder palette (owner decision 2026-12-10)**: `placeholder:text-gray-500` /
  `dark:placeholder:text-white/50` — 4.84:1 on white and 5.26:1 on the dark surface,
  measured on canvas-composited pixels. The earlier `gray-400` (2.60:1) and
  `white/30` (2.68:1) fail WCAG 2.2 AA and must not come back; disabled controls
  are exempt and keep their own muted color.
- **Icon roles**: the clear X is 18px inside a 28px square `inline-flex` button pinned
  to the top-right corner (`top-3 right-3`).

- **Three rendering branches**: READ/DELETE/`readonly` renders the value as
  `whitespace-pre-wrap` text (`'-'` when empty — line breaks preserved); with a resolved
  FormGroup the textarea binds via `[formControlName]="name()"` inside `[formGroup]`;
  standalone it binds `[name]`/`[disabled]` directly.
- **Two write paths**: `handleInput` (keystrokes) sets `value` and emits `inputEvent`;
  `handleChange` (commit) sets `value` and emits `changeEvent`. Neither touches the form
  control directly — the FormGroup branch relies on `formControlName` binding.
- **Clear button**: shown when a value is present and the control is editable and either
  `clearInput` is true or the field is not required. Inherited `handleClearValue` sets
  `value` to `undefined` and the control to `null`.
- **Hint / error message**: the hint uses `theme.hint`. No error message is rendered by this element: inside a CRUD field
  `ngx-decaf-crud-field` shows it, standalone nothing is shown. The hint stays visible
  while `error()` is set. The `error` signal is kept
  fresh by the template calling `getErrors(container)`. Standalone in error the control also carries no `aria-describedby="<name>-error"` reference: the id exists only while the crud-field renders the error element (`inCrudField`), so a standalone reference would dangle (BUG-11-12-2026-06).
- **State styling**: the textarea carries `elementClass` — `formFieldTheme` base plus
  disabled/error/success/default derived from control status (e.g. disabled yields
  `cursor-not-allowed`).
- **`autoGrow` is declared but has no template effect** — it is an exposed input only; no
  grow behavior is implemented in this component today.
- **`autofocus` is forwarded to the editable textarea** in both form-group and standalone
  branches; it has no effect in the read-only display branch.

## Gotchas (do not regress)

- **Keep the `getErrors(container)` template call** even though its block is empty: it is
  the reactive trigger that keeps the `error()` signal (and therefore the textarea
  border state) in sync with control validity. Removing it silently kills error
  styling.
- **The clear button hides for required fields with a value** unless `clearInput` is set —
  that condition (`(clearInput() || (!required() && value())) && value()`) is intentional;
  don't "simplify" it to always show.
- **Read-only branch keeps line breaks via `whitespace-pre-wrap`** on `readonlyText`;
  dropping that class loses user formatting in READ/DELETE views.
- **Theme slots are asserted token-complete** in the spec (`textAreaTheme contract`):
  `group.form` vs `group.standalone`, clear button/icon, and hint with both palettes must
  each render on a single element.

## Testing

Spec: `text-area.component.spec.ts` — creation, label, input/change → value + events,
blur/focus forwarding, hint rendering and error palette, disabled `elementClass`,
`handleClearValue`, rows/cols/autoGrow reflection, and the `textAreaTheme` slot contract
(readonly, standalone, form-group branches). Run:

```bash
npm test -- --include="**/text-area.component.spec.ts"
```

Story: `src/stories/text-area.stories.ts`.
