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
| `size`           | `small \| default \| large` | `default` | Track height: `h-1`, `h-2`, or `h-3`.                       |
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

- A provided label renders through the shared `ngx-decaf-label` (translated, `required`
  marker, same classes/brightness as every other field label); without one, the native
  input uses the translated `component.range.aria_label` fallback. Do not hand-roll a
  label with its own palette: `dark:text-gray-300` there reads brighter than the
  `dark:text-gray-400` every other field label uses.
- The native input `id` uses `inputId()`, which honors explicit `for`, then `name` plus `uid`, then
  `uid` alone.
- Updating `value` updates the input and `aria-valuenow`; native input/change events update the
  model and an attached `FormControl`.
- With `showValue`, a muted readout (`rangeTheme.feedback`) renders right below the track showing
  the live value followed by the caller-supplied `valueSuffix` (rendered verbatim, never
  translated; unit symbols like `'×'`). It is `aria-hidden` — screen readers read the input's own
  value — and tracks the model on every input event.
- When `error()` is set, the input exposes `aria-invalid` and references `name() + '-error'`;
  standalone sliders render the shared alert, while CRUD-field wrappers render that alert.
- Fill and thumb colors: light uses `primary-500`, dark mode brightens to `primary-400` with a
  `gray-700` remainder (`.dcf-palette-dark` on the input element is the dark trigger).
- **Focus** — the native range has no border to highlight, so it uses the same shared outline as
  the other custom-drawn controls (checkbox/radio): `rangeTheme.focus` carries
  `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-shade`
  / `dark:focus-visible:outline-primary-tint`. Do not rely on the browser default outline
  (1 px `auto` in the current colour) and do not stack a ring on top of it.
- The range track is FILLED: a `background-image` gradient covers the track with the primary
  color up to the thumb and the neutral palette after it, driven by the `--dcf-range-fill`
  custom property computed from `value/min/max` (clamped 0-100%, `'0%'` when disabled or with
  an empty range). Dark mode swaps the remainder color via `.dcf-palette-dark`. The
  `bg-gray-200 dark:bg-gray-700` utility classes stay only as a no-CSS-var fallback underneath.
- The thumb is styled in SCSS for WebKit and Gecko. Its primary color uses the `primary-600`
  token, and its border follows the track palette.

## Do not regress

- Keep the native `<input type="range">` focusable. Do not add `aria-hidden` to it.
- Keep the label's `for` equal to the native input ID and retain the fallback accessible name.
- Keep error state and the shared alert ID synchronized; clearing an error must remove both ARIA
  attributes and the alert element.
- Keep `value` numeric while the inherited output detail follows the form-field string-value
  contract.
- Preserve exactly the `small`, `default`, and `large` size names.
- Keep both thumb pseudo-element rules; `appearance-none` removes the browser's default thumb.
- Keep the dark thumb border under `.dcf-palette-dark`; the base directive owns dark-mode state.

## Spec

See [range.component.spec.ts](./range.component.spec.ts) for the rendered size/disabled theme
slots, input and output synchronization, accessible naming, native disabled state, and dark
palette class contract.
