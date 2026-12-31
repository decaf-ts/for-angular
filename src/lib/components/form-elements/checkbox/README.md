# DcfCheckboxComponent (`ngx-decaf-checkbox`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Standalone checkbox form element with two appearances: the classic box and a
toggle-switch (`switcher`) that absorbed the former dedicated switch component.
Extends `DcfFormSelectorFieldDirective` (options/`optionMapper`/`compareWith` over the
`DcfFormFieldDirective` reactive-forms contract). Supports an options-group mode
(array value), indeterminate state, and READ/DELETE/readonly rendering as a translated
yes/no (or enabled/disabled) badge. Registered for dynamic rendering via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-checkbox
  [(checked)]="isActive"        <!-- boolean model; synced with value -->
  [(value)]="accepted"          <!-- inherited model; drives checked via effect -->
  [name]="'terms'"
  [label]="'Accept Terms'"      <!-- translated -->
  [labelPlacement]="'end'"      <!-- 'start' | 'end' (default) | 'floating' | 'stacked' | 'fixed' -->
  [alignment]="'center'"        <!-- 'start' | 'center' (default) | 'end' -->
  [required]="true"
  [switcher]="true"             <!-- toggle-switch appearance instead of the box -->
  [color]="'gray'"              <!-- switch track palette: 'blue' | 'gray' (switcher only) -->
  [(indeterminate)]="partial"
  [inline]="true"               <!-- options-group layout: horizontal instead of vertical -->
  [options]="opts"              <!-- group mode: one checkbox per option, array value -->
  [formGroup]="group" [formControl]="ctrl"
  [operation]="operation()"     <!-- READ/DELETE or [readonly] -> badge view -->
  (changeEvent)="..." (inputEvent)="..." (blurEvent)="..." (focusEvent)="..."
/>
```

- `checked` derivation (upstream Ionic value-accessor parity): an effect sets
  `checked = value != null && `${value}` !== 'false'` — truthy strings count as
  checked, so UPDATE/READ reflect saved values.
- Group mode: `isOptionChecked` / `toggleOptionSelection` treat the value as the
  selected-options array and keep the form control in sync. `toggleOptionSelection`
  emits the FULL selection array as the `changeEvent` detail
  (`{ value: (string | number)[] }`, multi-select contract) — crud-field's
  `applyValue` re-applies `detail.value` to the control, so emitting only the
  clicked option (upstream emits nothing here) would clobber the array into a
  string and uncheck every other option.
- When rendered through `ngx-decaf-crud-field`, options marked `checked: true`
  seed the selected array if the field does not already hold an array value.

### Behavior contracts

- **Required announcement**: `required` renders `aria-required="true"` on the single checkbox inputs (switch and single box); the options group inputs and its `role="group"` carry none, and no native `required` attribute is emitted.
- Every toggle path (`handleChange`, `toggleChecked`, `setChecked`) updates `checked`
  and `value`, sets the form control and marks it dirty, clears `indeterminate`, and
  emits `changeEvent` with `{ value: 'true' | 'false' }`. Group mode
  (`toggleOptionSelection`) emits the full selection array
  (`{ value: (string | number)[] }`) instead.
- Disabled (and readonly, and group mode under disabled/readonly) paths no-op.
- Disabled styling carries no opacity: labels take `DISABLED_TEXT_CLASSES` (`gray-600`
  light, `gray-400` dark) through `boxLabel.disabled`, `switchLabel.disabled` and
  `optionTextDisabled` (appended to every label text span in every branch); `boxInput`
  disables with `disabled:cursor-not-allowed`, `disabled:border-gray-300
  dark:disabled:border-gray-700` and `disabled:checked:bg-gray-500!` so the check mark
  stays visible on a disabled checked box (the radio `checkbox` mode reuses it).
- The check/minus glyph is keyed by `color`: the `gray` box fills with a LIGHT neutral in
  dark mode (`dark:checked:bg-gray-200`), so its glyph inverts to `dark:text-gray-900`
  while the blue box keeps `text-white`. Changing `boxChecked.gray` without changing
  `checkIcon.gray` makes the check vanish (BUG item 10).
- The error and the helper are INDEPENDENT blocks (one shared `ng-template` for all four
  branches, each passing its own `theme.hint` margin). While `error() && !inCrudField` the
  shared `ngx-decaf-field-error` renders the validation message (never a fallback to the
  hint text) and the hint (id `<inputId>-helper`) keeps rendering. Inside a CRUD field the
  message belongs to `ngx-decaf-crud-field`. `aria-describedby` lists caller ids (the `ariaDescribedBy` input), then
  `<inputId>-error` while in error, then `<inputId>-helper` last.
- READ/DELETE/readonly render label + translated badge instead of any input;
  `badgeTranslationKey`: switch -> `common.enabled/disabled`, box ->
  `common.yes/no`.
- Switch mode does not render the options group; its hidden `<input type="checkbox">` exposes
  `role="switch"` (WCAG 4.1.2), its track carries `shrink-0` so narrow viewports (320px) never
  compress the pill (WCAG 1.4.10), and all `blue`/`gray` x `on`/`off` track and knob combinations
  maintain >= 3:1 non-text contrast in light and dark palettes (BUG-08-12-2026-03). The switch
  scales with `--dcf-control-height` as fixed fractions of it, never a fixed size and never the full control
  height: the track is `h-[calc(var(--dcf-control-height)*2/3)] w-[calc(var(--dcf-control-height)*11/9)]` and
  the knob is `size-[calc(var(--dcf-control-height)*5/9)]` inset `calc(var(--dcf-control-height)/18)`
  (24x44px, knob 20px, inset 2px at the 36px base; any new token value scales all of them), and the knob keeps
  equal horizontal gaps because the width is 2 knobs plus 2 insets; its label uses
  `text-sm` (derived from `--dcf-font-size`). The `color` input also selects the `boxChecked`
  palette when `switcher` is false.
- `inline` arranges options in one horizontal row with a gap; it affects only
  options-group mode and defaults to `false` (vertical list).
- The single-box `label` hit area is at least 24 CSS px tall (`boxLabel.base` carries
  `min-h-6 items-center`), meeting WCAG 2.5.8 target size even though the box itself is 20 px at the base.
- Box (`boxWrap`, `boxInput`), marks (`checkIcon`, `minusIcon`) and option/label text (`optionText`) derive
  from `--dcf-control-height` (T): box `T*5/9`, mark `T/3`, font `T*7/18` (20px / 12px / 14px at T=36px), so
  overriding T scales them. The radio checkbox mode reuses these slots and scales with them.

## Gotchas (do not regress)
- **Never plain `[hidden]` on this host**: a plain `[hidden]="cond"` binding is swallowed by the inherited form-field `hidden` model input (`src/lib/directives/form-field/form-field.directive.ts:366`), so it never reaches the DOM `hidden` attribute and the host stays visible. Hide the host with `[attr.hidden]="cond ? '' : null"`. Plain `[hidden]` on native elements (e.g. a `<div>`) is unaffected. (TICKET-15-12-2026-04)

1. **The checked-from-value effect is upstream parity** — removing it breaks
   UPDATE/READ reflection of saved values (spec: "derives checked from the bound
   value").
2. The switch label must stay associated with its hidden input (label click toggles)
   even when no `name`/`for` is set (spec covers this).
3. `changeEvent` values are the strings `'true'`/`'false'`, not booleans.
4. Boolean inputs need a real binding: a bare `switcher` attribute passes the
   empty string, which is falsy — the component silently renders the box branch.
   Always write `[switcher]="true"` (same for any future valueless-attribute
   boolean input).
5. **Bind `[checked]` plus `(changeEvent)`, never `(checkedChange)`** to drive state from outside a form: the
   internal value-to-checked effect writes the `checked` model during initialization, and a model write emits
   `checkedChange`, so a pre-checked value is flipped back on the first change detection. Only real user
   interaction emits `changeEvent` (lesson L-054). `changeEvent` carries `{ value: 'true' | 'false' }`.

## Testing

Spec: `checkbox.component.spec.ts` — default/toggle/disable/indeterminate states,
`setChecked`/`toggleChecked`, value->checked derivation, options-group parity, switch
appearance (track colors, disabled, hidden-input toggle, label association), readonly
badges per appearance, theme contract. Run:

```bash
npm test -- --include="**/checkbox.component.spec.ts"
```

Stories: `src/lib/components/form-elements/checkbox/checkbox.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-checkbox [theme]="{ readonlyGroup: 'custom-class' }">…</ngx-decaf-checkbox>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
