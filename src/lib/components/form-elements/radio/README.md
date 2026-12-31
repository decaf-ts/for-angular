# DcfRadioComponent (`ngx-decaf-radio`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Standalone radio button form element. Extends `DcfFormSelectorFieldDirective` (which extends
`DcfFormFieldDirective` / `DcfBaseDirective`) and renders either a **single radio box** (no
`options`) or an **options group** (when `options` is set), with a read-only branch for
READ/DELETE operations. Registered with the Decaf engine via `@Dynamic()`.

## Consumer API

```html
<!-- single radio box -->
<ngx-decaf-radio
  name="plan"
  [value]="plan"                       <!-- model: current value -->
  [checked]="isSelected"               <!-- one-way input; reflects the checked state, no checkedChange output -->
  [label]="'plans.basic'"
  [labelPlacement]="'end'"             <!-- 'start' | 'end' (default) | 'floating' | 'stacked' | 'fixed' -->
  [alignment]="'center'"               <!-- 'start' | 'center' (default) | 'end' -->
  [size]="'md'"                        <!-- 'md' (default) | 'sm' -->
  [mode]="'default'"                   <!-- 'default' | 'checkbox' | 'switcher' -->
  [disabled]="false"
  [required]="true"
  [hint]="'errors.someHint'"           <!-- or helperText -->
  (changeEvent)="onChange($event)"
  (blurEvent)="onBlur($event)"
  (focusEvent)="onFocus($event)"
/>

<!-- options group -->
<ngx-decaf-radio
  name="plan"
  [(value)]="plan"
  [options]="[{ text: 'Basic', value: 'basic' }, { text: 'Pro', value: 'pro', disabled: true }]"
  [allowEmptySelection]="false"        <!-- clicking the selected option clears the value -->
  [inline]="true"                       <!-- options-group layout: horizontal instead of vertical -->
  [compareWith]="comparatorFn"         <!-- custom option equality -->
  [optionMapper]="{ text: 'text', value: 'value' }"
  [translatable]="true"                <!-- pipe option text through translate -->
/>
```

Decorator registration (hosted by the `@Dynamic()` rendering engine):

```ts
@Dynamic()
@Component({ selector: 'ngx-decaf-radio', ... })
export class DcfRadioComponent extends DcfFormSelectorFieldDirective { ... }
```

### Behavior contracts

- **Required announcement**: `required` renders `aria-required="true"` on both `role="radiogroup"` elements; the radios inside carry none, and a single radio outside a group gets the binding itself; no native `required` attribute is emitted.
- **Two rendering branches keyed on `options`**: with `options` present it renders a
  `role="radiogroup"` list of native radio inputs; without, a single radio bound to
  `value`/`checked`.
- **READ/DELETE/readonly**: renders the selected option label (via
  `getSelectedOptionLabel`) or `'-'` when empty — no interactive control at all. Errors do
  NOT switch to a read-only branch (the control stays rendered when `error` is true). A matched
  option label is translated when `translatable`; a raw value with no matching option is not.
- **Group selection** (`handleSelectOption`): ignored when `disabled()` or `readonly()`;
  sets `value`, syncs `formControl`, marks it dirty, and emits `changeEvent` with the
  stringified value. With `allowEmptySelection` true, re-clicking the selected option
  clears value to `undefined` and the control to `null`.
- **Single-box selection** (`handleChange`): ignored only when `disabled()` (readonly does
  not block it); re-emits the current `value` — it does not read the DOM input value.
- **Disabled options**: each option may carry `disabled: true`; both the input and the
  drawn control/dot switch to disabled theme slots.
- `inline` arranges an options group in a horizontal row with a gap; it defaults to
  `false` (vertical list) and does not affect the single radio branch.
- **`mode` changes only the drawn control, never the behavior** (`'default' | 'checkbox' |
'switcher'`, default `'default'`): every mode still renders native `input type="radio"`
  elements with the same `name`/value/form-control wiring, single choice, native arrow-key
  group semantics and the same ARIA radiogroup/radio semantics. `'checkbox'` reuses the
  checkbox box appearance (`checkboxTheme.boxInput` + `boxChecked[color]`, check mark overlaid
  on the checked option); `'switcher'` reuses the checkbox toggle-switch appearance
  (`switch.trackBase` + `switchTrack[color][on/off]`, knob = `switch.knobBase` +
  `switchKnob[on/off]`, on when checked). An unknown value
  falls back to `'default'` (input transform). Model decorator usage:
  `@uielement('ngx-decaf-radio', { mode: 'switcher', ... })` reaches the component through
  `ngx-decaf-crud-field`, which forwards `mode` only on its radio branch.
- In `'checkbox'`/`'switcher'` mode the drawn control keeps the checkbox component's own
  sizes; the `size` input then applies to the label text only.
- **Form integration**: `formControl`/`formGroup` inputs come from
  `DcfFormFieldDirective`; when a parent FormGroup resolves, the group branch wraps the
  options in `[formGroup]`. Error/success states sync from control status events.
- **Error and helper**: independent blocks (one shared `ng-template` for all four
  branches, each passing its `theme.hint` entry). While `error() && !inCrudField` the
  shared `ngx-decaf-field-error` renders the validation message (never a fallback to the
  hint text) and the hint (id `<inputId>-helper`) keeps rendering. `aria-describedby` lists
  caller ids (the `ariaDescribedBy` input), then `<inputId>-error` while in error, then `<inputId>-helper` last.
- **Checkbox/switcher modes reuse the checkbox theme**, including `modeCheckIcon`, which
  is keyed by `color`: the gray mode fills the box with a light neutral in dark mode, so
  its glyph inverts (`dark:text-gray-900`) while the blue glyph stays white.
- **i18n**: `label`, `hint`/`helperText` and option `text` (when `translatable`) are piped
  through `translate`. Required mark (`*`) renders in the single-box branch only.

## Gotchas (do not regress)
- **Never plain `[hidden]` on this host**: a plain `[hidden]="cond"` binding is swallowed by the inherited form-field `hidden` model input (`src/lib/directives/form-field/form-field.directive.ts:366`), so it never reaches the DOM `hidden` attribute and the host stays visible. Hide the host with `[attr.hidden]="cond ? '' : null"`. Plain `[hidden]` on native elements (e.g. a `<div>`) is unaffected. (TICKET-15-12-2026-04)

- **`handleChange` emits the current `value()` signal, not the DOM input value** — the
  single-box branch relies on the two-way `value` model already being updated. If you make
  it read `event.target.value`, you break the model-sync contract tested in the spec.
- **The native input is `sr-only` (`radio-input` slot)**; the visible circle is the
  `.radio-control`/`.radio-dot` spans driven entirely by `radioTheme` class slots. Do not
  style the input directly.
- **Theme slots are size- and state-complete**: `label`, `optionLabel`, `control`, `dot`
  apply `base` + exactly one size (`sm`/`md`) + exactly one state entry. The spec asserts
  token-complete rendering (`radioTheme contract` describe block) — removing a state entry
  fails the suite.
- **Sizes derive from `--dcf-control-height`**: circle 4/9 (sm) and 5/9 (md), dot 1/6 and 5/18, label text 1/3 and 7/18.
- **Checked ring only on checked state**: unchecked uses `hover:ring-*` classes; the active
  `ring-3 ring-primary-500/20` must not leak into the unchecked slot (explicitly asserted).
- **The radio SCSS hooks (`.radio-input`/`.radio-control`/`.radio-dot`) apply to the default
  mode only**: in `'checkbox'`/`'switcher'` mode those spans do not render — the box fill is
  driven by the native `:checked` variants on the input and the switch knob/track by the
  theme maps. Do not add `radio-control` classes to the alternative modes.
- **`mode` is forwarded by `ngx-decaf-crud-field` on its radio branch only**; other crud-field
  types ignore it. The fallback guard lives in the radio's input transform — crud-field does
  not validate the value.

## Testing

Spec: `radio.component.spec.ts` — creation, label/label-component rendering, checked
reflection, options group, disabled no-op, `allowEmptySelection` both ways, size variants
(`md`/`sm` class slots), visual states (unchecked hover ring, checked ring + dot, disabled,
readonly plain text, error keeps control), the full `radioTheme` slot contract, and the
`mode input` block (default untouched, unknown-value fallback, checkbox/switcher theme slots
for every key and color, single selection/change event/form-control sync preserved, disabled
option ignored, shared native radio name in every mode, single-box branch). Run:

```bash
npm test -- --include="**/radio.component.spec.ts"
```

Story: `src/lib/components/form-elements/radio/radio.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-radio [theme]="{ readonlyGroup: 'custom-class' }">…</ngx-decaf-radio>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
