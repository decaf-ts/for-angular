# ngx-decaf-multi-input — `DcfMultiInputComponent`

Repeatable single-value input list with the fieldset affordances (add, remove, drag +
keyboard reorder, `maxItems` cap, read-only branch) and a flat array value contract.

## Consumer API

```html
<ngx-decaf-multi-input
  [label]="'Tags'"
  [type]="'text'"
  [placeholder]="'Enter a value'"
  [maxItems]="5"
  [ordenable]="true"
  [(value)]="tags"
  (inputEvent)="..."
  (changeEvent)="..."
></ngx-decaf-multi-input>
```

| Binding       | Kind   | Default     | Contract                                                             |
| ------------- | ------ | ----------- | -------------------------------------------------------------------- |
| `value`       | model  | `undefined` | Clean payload array — see the value contract below                   |
| `type`        | input  | `'text'`    | HTML input type forwarded to every row; `number` parses the payload  |
| `maxItems` |  input  | `undefined` | Row cap; named `maxItems` (not the fieldset's `max`) because the base field directive owns `max` as the row-level HTML attribute     |
| `ordenable`   | model  | `true`      | Drag handle + ArrowUp/ArrowDown keyboard reorder                     |
| `label` / `placeholder` / `hint` / `helperText` / `required` / `disabled` / `readonly` / `error` / `success` / `maxlength` / `pattern` / `autocomplete` / `inputmode` / `spellcheck` | inherited from `DcfFormFieldDirective` | — | Same semantics as `ngx-decaf-input` |
| `operation`   | model  | `CREATE`    | `READ`/`DELETE` or `readonly` renders the read-only branch           |
| `inputEvent`  | output | —           | `{ value: rawRowString, event }` on every keystroke                  |
| `changeEvent` | output | —           | `{ value: payloadArray }` on add / remove / reorder / row blur       |

## Value contract (do not regress)

- The inherited `value` model carries ONLY the clean payload: blank rows filtered out,
  numbers parsed when `type` is `number`. It is written on every keystroke and on every
  structural mutation.
- The internal `rows` signal is the editing surface: it keeps the row being typed (a
  trailing empty row never reaches `value`) and always holds at least one row.
- External `value` writes (two-way bindings, hydration) rebuild the rows; the comparison
  runs on the CLEAN projections, so a user-typed trailing empty row survives the commit
  round-trip. Do not replace it with a raw-array comparison.
- Removing the last remaining row resets the surface to one empty row with an empty
  payload (fieldset's trailing-group invariant) — the rendered list never drops to zero
  rows while editing.
- There is NO delete confirmation and NO repository/pk awareness: rows are local scalar
  values, unlike the fieldset.

## Behavior contracts

- **Rendering** — one `<input>` per row styled by the component's `elementClass`
  (byte-for-byte the input-field visual contract). The first row carries
  `id=inputId()` so the label's `for` resolves; other rows are named through
  `aria-label` only (`Value {0}` / label + position).
- **Surface** — the row input follows the text-input reference: `dark:bg-gray-900` enabled,
  `dark:bg-gray-800` disabled, `bg-transparent` in light. Each state branch carries its own
  background so the disabled entry always wins over the enabled one (BUG-10-12-2026-03).
- **Focus** — the row input keeps ONE focus indicator (text-field pattern,
  TICKET-10-12-2026-01): `focus:outline-hidden`, strong border
  `focus:border-primary-500` / `dark:focus:border-primary-300`, `focus:ring-3` glow
  (`focus:ring-primary-500/20`). Do not reintroduce a `focus-visible` outline next to
  the border (double indicator).
- **Add** — button hidden at `maxItems`; `maxItems=1` renders a single row with no add button.
  The counter message shows `max_items` while below the cap and `max_items_reached`
  (pending/reached palettes) when the cap binds.
- **Remove** — trash icon per row, only while there is more than one row; emits
  `changeEvent` with the new payload.
- **Reorder** — `ion-reorder-group` disabled when `!ordenable()` or `disabled`; the
  handle icon disables itself below two rows; `handleKeyReorder` reuses the same
  pipeline as drag and refocuses `[data-multi-input-handle] button` (the icon host is
  not focusable — the button inside is).
- **Read branch** — `READ`/`DELETE` operation or `readonly` renders one line per value,
  `-` when empty; no inputs rendered.
- **Errors** — the error MESSAGE element is rendered by `ngx-decaf-crud-field`
  (standalone usage has no message element); the rows bind
  `aria-invalid` / `aria-describedby="name-error"` only while `error()` is true, and the
  hint turns error-colored.
- **FormArray machinery is intentionally unused** — the component never participates in
  the base `multiple` FormArray coordination. Do not wire `resolvedFormGroup` /
  `formControlName` into it: the value contract is the model, not a control.
- **i18n** — all user-visible strings come from the `component.multi_input` namespace
  (`add`, `add_first`, `remove`, `reorder`, `row_label`, `max_items`,
  `max_items_reached`) in both `en` and `pt` catalogs.

## Proof

`multi-input.component.spec.ts` — run:

```bash
npx ng test for-angular-app --no-watch --include='**/multi-input/**'
```

Stories: `src/stories/multi-input.stories.ts` (`Form Elements/Multi Input`) — Default,
Types, Max, States and Dark mode galleries.
