# DcfRangeComponent

`DcfRangeComponent` is a native-first slider for numeric form values. It extends
`DcfFormSelectorFieldDirective`, keeps the browser's keyboard and pointer interaction, and
uses the library's primary and neutral Tailwind tokens for its track and thumb.

## Consumer API

```html
<ngx-decaf-range
  label="Volume"
  [min]="0"
  [max]="100"
  [step]="5"
  [(value)]="volume"
  size="default"
  (inputEvent)="preview($event.value)"
  (changeEvent)="save($event.value)"
/>
```

| Binding          | Type                        | Default   | Behavior                                                    |
| ---------------- | --------------------------- | --------- | ----------------------------------------------------------- |
| `value`          | `number`                    | `0`       | Two-way current slider value.                               |
| `min`            | `number`                    | `0`       | Native inclusive lower bound.                               |
| `max`            | `number`                    | `100`     | Native inclusive upper bound.                               |
| `step`           | `number`                    | `1`       | Native value increment.                                     |
| `size`           | `small \| default \| large` | `default` | Track height: T/9, T*2/9 or T/3 (T = `--dcf-control-height`).                      |
| `label`          | `string`                    | inherited | Translation key or literal label associated with the input. |
| `disabled`       | `boolean`                   | `false`   | Sets native disabled semantics and muted styling.           |
| `className`      | `string`                    | inherited | Additional classes on the native input.                     |
| `uid`            | `string`                    | inherited | Contributes to the generated input ID.                      |
| `enableDarkMode` | `boolean`                   | inherited | Enables the base directive's theme reaction.                |

Inherited form-field bindings include `name`, `for`, `formControl`, and the standard
`blurEvent`/`focusEvent` outputs. `inputEvent` fires as the slider moves and `changeEvent` fires
when the browser commits a value; both carry the native event and string `value` detail while the
component model stays numeric.

## Behavior contracts

- A provided label renders as a native inline `<label>` styled by `rangeTheme.label` (translated,
  with the shared `required` marker); without one, the native input uses the translated
  `component.range.aria_label` fallback. Owner decision: the range does not use `ngx-decaf-label`,
  keeping a tighter gap to the track and `dark:text-gray-300`.
- The native input `id` uses `inputId()`, which honors explicit `for`, then `name` plus `uid`, then
  `uid` alone.
- Disabled sets native disabled semantics and `rangeTheme.disabled` (`cursor-not-allowed
  bg-gray-100 dark:bg-gray-800`, no opacity); the thumb turns grey in SCSS.
- Updating `value` updates the input and `aria-valuenow`; native input/change events update the
  model and an attached `FormControl`.
- With `showValue`, a muted readout (`rangeTheme.feedback`) renders right below the track showing
  the live value followed by the caller-supplied `valueSuffix` (rendered verbatim, never
  translated; unit symbols like `'×'`). It is `aria-hidden` — screen readers read the input's own
  value — and tracks the model on every input event.
- When `error()` is set, the input exposes `aria-invalid`; `aria-describedby` lists
  caller ids (the `ariaDescribedBy` input), then `errorDomId()` while in error, then `helperDomId()` last.
  The error and the hint are INDEPENDENT blocks: standalone sliders render the shared
  alert (never falling back to the hint text) and the rendered hint (id `<inputId>-helper`)
  keeps describing the control; CRUD-field wrappers render the alert.
- Fill and thumb colors: light uses `primary-500`, dark mode brightens to `primary-400` with a
  `gray-700` remainder (`.dcf-palette-dark` on the input element is the dark trigger).
- **Focus** — the native range has no border to highlight, so it uses the same shared outline as
  the other custom-drawn controls (checkbox/radio): `rangeTheme.focus` carries
  `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-shade`
  / `dark:focus-visible:outline-primary-tint`. Do not rely on the browser default outline
  (1 px `auto` in the current colour) and do not stack a ring on top of it.
- The range track is FILLED: a `background-image` gradient covers the track with the primary
  color up to the thumb and the neutral palette after it, driven by the `--dcf-range-fill`
  custom property computed from `effectiveValue/min/max` (clamped 0-100%, `'0%'` when disabled
  or with an empty range). **The fill always matches the thumb the browser actually draws**:
  with no value yet (an untouched CREATE record hydrates `value` with `undefined` over the
  model default) or a `null`/non-numeric control value, the browser sanitizes the DOM value to
  the range midpoint, and `effectiveValue` reports that same midpoint — fill and `aria-valuenow`
  agree on first render, before any interaction. When a form control is bound (directly or
  found through `resolvedFormGroup` by `[formControlName]`), a `valueChanges` mirror keeps the
  fill reactive to caller-driven `patchValue`; the component never writes a value back, so an
  untouched range keeps submitting none. In the form-group branch the template does NOT bind
  `[value]` — the control owns the DOM value; the standalone branch keeps `[value]="value()"`.
  Dark mode swaps the remainder color via `.dcf-palette-dark`. The
  `bg-gray-200 dark:bg-gray-700` utility classes stay only as a no-CSS-var fallback underneath.
- The thumb is styled in SCSS for WebKit and Gecko. Its primary color uses the `primary-600`
  token, and its border follows the track palette.

## Do not regress
- **Never plain `[hidden]` on this host**: a plain `[hidden]="cond"` binding is swallowed by the inherited form-field `hidden` model input (`src/lib/directives/form-field/form-field.directive.ts:366`), so it never reaches the DOM `hidden` attribute and the host stays visible. Hide the host with `[attr.hidden]="cond ? '' : null"`. Plain `[hidden]` on native elements (e.g. a `<div>`) is unaffected. (TICKET-15-12-2026-04)

- Keep the native `<input type="range">` focusable. Do not add `aria-hidden` to it.
- Keep the label's `for` equal to the native input ID and retain the fallback accessible name.
- Keep error state and the shared alert ID synchronized; clearing an error must remove both ARIA
  attributes and the alert element.
- Keep `value` numeric while the inherited output detail follows the form-field string-value
  contract.
- Preserve exactly the `small`, `default`, and `large` size names.
- Keep both thumb pseudo-element rules; `appearance-none` removes the browser's default thumb.
- Keep the dark thumb border under `.dcf-palette-dark`; the base directive owns dark-mode state.
- Keep the no-value fill at the browser midpoint (`effectiveValue`): painting `0%` (or `NaN%`)
  while the thumb sits at the midpoint is the 2026-12-11 defect this fixed — never compute the
  fill from a raw `value()` that can be `undefined`.
- Never write the resolved display value back into the model or the control from render-side
  logic (`effectiveValue`/`fillPercent` are read-only): an untouched range must keep submitting
  no value.
- The host fills its column by default — the shared global rule in
  `src/assets/main.no-core.scss` (`@layer base`) makes the host a `display: block` +
  `width: 100%` box, so it fills a flex cell instead of shrink-wrapping; utilities
  (`hidden`, `w-*`) win by layer order (TICKET-12-12-2026-03, proof:
  `src/lib/components/form-elements/host-width.spec.ts`).

## Spec

See [range.component.spec.ts](./range.component.spec.ts) for the rendered size/disabled theme
slots, input and output synchronization, accessible naming, native disabled state, dark
palette class contract, the midpoint fill while no value exists yet, and the form-control /
form-group fill tracking (no invented values).

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-range [theme]="{ disabled: 'custom-class' }">…</ngx-decaf-range>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
