# DcfInputFieldComponent (`ngx-decaf-input`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

General-purpose text/number input element. Extends `DcfFormFieldDirective`; supports
the HTML5 input types, validation-state styling (error/disabled; success paints the default palette), reactive
form binding in both group and standalone modes, hint text and the inline clear button
of the browser date and time picker types (`date`, `time`, `datetime-local`, `month`,
`week`). Typed inputs never render a clear button.
This is the workhorse input the CRUD field adapter dispatches to for the default
(text) branch. Registered for dynamic rendering via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-input
  [name]="'email'"
  [type]="'email'"           <!-- HTML5 types; default 'text' -->
  [formGroup]="group" [formControl]="ctrl"  <!-- form branch when a group resolves -->
  [label]="'Email'" [required]="true"
  [placeholder]="'you@x.com'"  <!-- translated -->
  [size]="'small'"             <!-- 'small' | 'default' (default) | 'large' -->
  [minlength]="3" [maxlength]="80"
  [min]="0" [max]="10" [step]="1"
  [pattern]="pattern"
  [spellcheck]="false" [autocomplete]="'off'" [inputmode]="'email'"
  [autofocus]="false"
  [clearInput]="true"          <!-- forces the clear button on date/time picker types only; inherited, no effect on typed inputs -->
  [disableClear]="true"              <!-- never render the clear button; wins over clearInput -->
  [ariaDescribedBy]="'email-help'" <!-- description IDs; combined with the error ID -->
  [hint]="'Used for sign-in'"  <!-- or helperText; translated -->
  [operation]="operation()"    <!-- READ/DELETE or [readonly] -> plain text view -->
  (inputEvent)="onInput($event)"   <!-- { value: raw string, event } -->
  (changeEvent)="onChange($event)" <!-- committed value; Ionic detail shape -->
  (blurEvent)=".." (focusEvent)=".."/>
```

- Validation-state classes: `error` -> error border/ring, `disabled` -> shared
  `DISABLED_FIELD_CLASSES` (no opacity): `gray-600` text on `gray-100` (light) and
  `gray-400` on `gray-800` (dark), 4.5:1 (locked by `src/lib/tokens.spec.ts`),
  `success` -> the default palette (no colour change), else the neutral focus-primary set
  (see the `elementClass` override). Focus contract (single indicator, do not
  regress): the control carries `focus:outline-none` (browser default outline
  suppressed), the strong focus border (`focus:border-primary-500` /
  `dark:focus:border-primary-300`) and the `focus:ring-3` glow width — the ring
  color utility alone renders nothing.
- Overlays (the clear mark of the date and time picker types, and the same pattern in
  password/date/time) live inside `theme.inputWrap`, which contains ONLY the control:
  anchoring `top-1/2` to the outer `group` makes the icon drop as soon as an error/hint
  line renders below the input.
- Icons are `ngx-decaf-icon` sprite icons (`x`), not `ti ti-*` font glyphs: this app
  does not load the icon webfont, so a glyph span is an invisible zero-size box.
- While `error() && !inCrudField` the shared `ngx-decaf-field-error` renders the message
  (same component/palette/weight as every other form element) AND `theme.hint` keeps
  rendering below it: the helper never swaps for the error, and the error text never falls
  back to the helper text (that printed the same string twice). Error and hint stack under
  the control — the `theme.group` wrappers are block containers, never a row flex (a row
  flex squeezed the error into a side column beside the input and it read as unstyled). The
  helper renders with the `<inputId>-helper` id and is referenced by `aria-describedby`
  whenever it renders (order: caller ids, then `<inputId>-error`, then `<inputId>-helper`).
  Inside a CRUD field the message and helper belong to `ngx-decaf-crud-field`, which draws
  the helper with the same id and passes it to this input through the `ariaDescribedBy`
  input; the input moves the helper id to the LAST position (after the error id) whatever
  its source, so the order is the same wrapped and unwrapped.
- Surface contract (this control is the library reference): `dark:bg-gray-900` when
  enabled and `dark:bg-gray-800` when disabled, `bg-transparent` in light. The dark
  surface lives in each STATE branch, never in the base list: a background in the base
  competes with the state entry in the same class list and Tailwind's emitted order
  decides the winner, which made `disabled` paint the enabled surface
  (BUG-10-12-2026-03). Every other text-like form element uses the same values.
- `size` accepts `InputFieldSize`: `'small' | 'default' | 'large'`. Its height,
  font size and line height come from the theme: `default` is `--dcf-control-height`,
  `small` 0.5rem less, `large` 0.75rem more (`text-sm`, `text-sm`, `text-base`).
- Clear button: rendered only when the input type is one of the browser picker types in
  `INPUT_FIELD_CLEAR_BUTTON_TYPES` (`date`, `time`, `datetime-local`, `month`, `week`,
  compared in lower case), a value exists, the control is not disabled/readonly, and
  (`clearInput` or not required) and `disableClear` is false; it runs the inherited `handleClearValue`. Typed inputs
  (`text`, `number`, `email`, `tel`, `url`, `search`, ...) never render it: `clearInput` is
  inherited from the form-field directive and has no effect on them.

### Behavior contracts

- **Required announcement**: `required` renders `aria-required="true"` on the native `<input>`; no native `required` attribute is emitted.
- **Placeholder palette (owner decision 2026-12-10)**: `placeholder:text-gray-500` /
  `dark:placeholder:text-white/50` — 4.84:1 on white and 5.26:1 on the dark surface,
  measured on canvas-composited pixels. The earlier `gray-400` (2.60:1) and
  `white/30` (2.68:1) fail WCAG 2.2 AA and must not come back; disabled controls
  are exempt and keep their own muted color.
- **Icon roles**: the clear X of the date and time picker types is 18px centred in the start strip. Typed
  inputs render no clear icon.
- **Clear button position (do not regress): a full-height strip at the START of the control, separated from the value by a 1px divider (field border color, light and dark); width `max(2rem, T*8/9)` with T = `--dcf-control-height`, and the control reserves `pl-[strip + 0.75rem]` only while it shows. The end side (nothing) carries no clear reservation. `disableClear` (boolean, default `false`, inherited from `DcfFormFieldDirective`) never renders it and wins over `clearInput`, the value and the required state.**

- `type="number"` coercion: `value` receives a number (empty string -> `null`) while
  `inputEvent`/`changeEvent` details keep the RAW string value — the split is
  deliberate, both spec-pinned paths exist.
- **One writer of the native input (do not regress, BUG-25-12-2026-01)**: the bound
  FormControl is the only writer; the shared input template binds no `[value]`. While the
  user types, `1.5`, `-5`, `1e3`, `0.05`, a mid-number correction and a deletion keep the
  exact text and caret of a plain `<input type="number">`, alone and inside
  `ngx-decaf-crud-field`. The no-form fallback-control effect skips the write when the
  control already holds the typed value (numeric-aware for `type="number"`), so the
  browser's partial reporting (`""` for `-` or `1e`, `"1"` for `1.`) is never rewritten.
  Never add `[value]` back to the `<input>` that also carries `[formControl]`.
- **`[value]` beside a control**: when a `[formControl]` or the matching `[formGroup]` control
  drives the field, changing the `value` input alone no longer changes the text on screen; write
  to the control instead (`control.setValue(...)`), which updates the input. Before
  BUG-25-12-2026-01 the `[value]` change showed but never reached the form.
- READ/DELETE operations and `readonly` render label + `value() || '-'`; readonly
  inputs also set the `readonly` attribute in edit branches.
- One shared input template is stamped into two wrappers chosen by `resolvedFormGroup`:
  the form wrapper (`theme.group.form`, `[formGroup]`) and the standalone wrapper
  (`theme.group.standalone`). The single input binds the standalone `[formControl]`
  directive to the component-resolved control — the forwarded `formControl`, else the
  group control by `path() || name()`, else an internal fallback control for the no-form
  case. Never `formControlName`: inside a shared ng-template it resolves its parent
  ControlContainer at the DECLARATION site (NG01050). In the no-form branch `disabled()`
  applies through the internal control (a native disabled attribute next to a reactive
  form directive fires the reactive-forms warning); real controls stay caller-owned.

## Gotchas (do not regress)
- **Never plain `[hidden]` on this host**: a plain `[hidden]="cond"` binding is swallowed by the inherited form-field `hidden` model input (`src/lib/directives/form-field/form-field.directive.ts:366`), so it never reaches the DOM `hidden` attribute and the host stays visible. Hide the host with `[attr.hidden]="cond ? '' : null"`. Plain `[hidden]` on native elements (e.g. a `<div>`) is unaffected. (TICKET-15-12-2026-04)
- **Typed inputs never render the clear button** (TICKET-22-12-2026-08): it is gated by
  the `clearableType` computed, which only admits `INPUT_FIELD_CLEAR_BUTTON_TYPES`. The
  inherited `clearInput` input is still accepted and has no effect on those types; do not
  bring the button back for them.

1. **Event details carry the raw string even for `type="number"`** — consumers
   converting again would double-coerce; the `value` signal is the numeric side.
2. Use `size="small"` for the compact field; the former `'sm'` and `'md'` values
   are not part of `InputFieldSize`.
3. The password variant is a separate component (`ngx-decaf-password-field`); the crud
   field dispatches on `type` — do not grow this component into it.
4. **The host fills its column by default** — the shared global rule in
   `src/assets/main.no-core.scss` (`@layer base`) makes the host a `display: block` +
   `width: 100%` box, so it fills a flex cell instead of shrink-wrapping; utilities
   (`hidden`, `w-*`) win by layer order (TICKET-12-12-2026-03, proof:
   `src/lib/components/form-elements/host-width.spec.ts`).

## Testing

Spec: `input-field.component.spec.ts` — creation, error/success/disabled classes,
default type, label rendering, password type acceptance, all four event outputs, the
clear button rules (none on typed inputs, kept on date/time picker types) and the theme
contract (readonly, standalone and form-group branches, clear slots on a date input,
hint slot). Run:

```bash
npm test -- --include="**/input-field.component.spec.ts"
```

Stories: `src/lib/components/form-elements/input-field/input-field.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-input [theme]="{ readonlyGroup: 'custom-class' }">…</ngx-decaf-input>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
