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

| Binding                                                                                                                                                                              | Kind                                   | Default     | Contract                                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `value`                                                                                                                                                                              | model                                  | `undefined` | Clean payload array — see the value contract below                                                                               |
| `type`                                                                                                                                                                               | input                                  | `'text'`    | HTML input type forwarded to every row; `number` parses the payload                                                              |
| `maxItems`                                                                                                                                                                           | input                                  | `undefined` | Row cap; named `maxItems` (not the fieldset's `max`) because the base field directive owns `max` as the row-level HTML attribute |
| `ordenable`                                                                                                                                                                          | model                                  | `true`      | Drag handle + ArrowUp/ArrowDown keyboard reorder                                                                                 |
| `label` / `placeholder` / `hint` / `helperText` / `required` / `disabled` / `readonly` / `error` / `success` / `maxlength` / `pattern` / `autocomplete` / `inputmode` / `spellcheck` | inherited from `DcfFormFieldDirective` | —           | Same semantics as `ngx-decaf-input`                                                                                              |
| `operation`                                                                                                                                                                          | model                                  | `CREATE`    | `READ`/`DELETE` or `readonly` renders the read-only branch                                                                       |
| `inputEvent`                                                                                                                                                                         | output                                 | —           | `{ value: rawRowString, event }` on every keystroke                                                                              |
| `changeEvent`                                                                                                                                                                        | output                                 | —           | `{ value: payloadArray }` on add / remove / reorder / row blur                                                                   |

## Value contract (do not regress)
- **Never plain `[hidden]` on this host**: a plain `[hidden]="cond"` binding is swallowed by the inherited form-field `hidden` model input (`src/lib/directives/form-field/form-field.directive.ts:366`), so it never reaches the DOM `hidden` attribute and the host stays visible. Hide the host with `[attr.hidden]="cond ? '' : null"`. Plain `[hidden]` on native elements (e.g. a `<div>`) is unaffected. (TICKET-15-12-2026-04)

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

- **Required announcement**: `required` renders `aria-required="true"` on the first row input only (`$index === 0`); no native `required` attribute is emitted.
- **Placeholder palette (owner decision 2026-12-10)**: `placeholder:text-gray-500` /
  `dark:placeholder:text-white/50` — 4.84:1 on white and 5.26:1 on the dark surface,
  measured on canvas-composited pixels. The earlier `gray-400` (2.60:1) and
  `white/30` (2.68:1) fail WCAG 2.2 AA and must not come back; disabled controls
  are exempt and keep their own muted color.
- **Icon roles**: row actions (trash, reorder handle) are 16px and rely on the icon
  component's default focus outline.

- **Rendering** — one bordered row SURFACE per value, `--dcf-control-height` (the text-input
  height) holding a borderless inner `<input>` plus the remove and drag affordances
  inside the same box. The first row carries `id=inputId()` so the label's `for`
  resolves; other rows are named through `aria-label` only (`Value {0}` / label +
  position).
- **Row gap** — every variant (orderable, not orderable, disabled, error) renders the
  rows inside the same `theme.reorderGroup` column with `gap-2`; never add per-row
  margins or a `space-y-*` on the outer list, which only reach the group element.
- **Surface** — the row follows the text-input reference: `dark:bg-gray-900` enabled,
  `dark:bg-gray-800` disabled, `bg-transparent` in light, one state entry appended to
  `theme.row` (`rowStates`); the disabled entry always wins over error/success. The
  disabled entry is the shared `DISABLED_FIELD_CLASSES` (no opacity: `gray-600` text on
  `gray-100` light, `gray-400` on `gray-800` dark, 4.5:1) and `rowInput` carries
  `disabled:placeholder:text-gray-600! dark:disabled:placeholder:text-gray-400!`.
- **Focus** — the row SURFACE owns the one focus indicator (text-field pattern,
  TICKET-10-12-2026-01): `focus-within:outline-hidden`, strong border
  `focus-within:border-primary-500` / `dark:focus-within:border-primary-300`,
  `focus-within:ring-3` glow. Focusing the input OR one of the inline icon buttons lights
  the row, so the icons need no second ring; do not reintroduce a `focus:` outline on the
  inner input (double indicator).
- **Add** — button hidden at `maxItems`; `maxItems=1` renders a single row with no add button.
  The counter message shows `max_items` while below the cap and `max_items_reached`
  (pending/reached palettes) when the cap binds.
- **Remove / reorder inside the row** — the trash and the drag handle are sprite icon
  buttons inside the row surface (28x28 hit area), not flex siblings outside the border.
  Remove shows only while there is more than one row.
- **Reorder** — `ion-reorder-group` disabled when `!ordenable()` or `disabled`; the
  handle icon disables itself below two rows; `handleKeyReorder` reuses the same
  pipeline as drag and refocuses `[data-multi-input-handle] button` (the icon host is
  not focusable — the button inside is). Drag and keyboard are both proved in the
  browser (ArrowDown swaps the rows and keeps focus on the landed handle).
  `handleReorderRows` MUST complete with `complete(false)`: Angular renders the new order
  from `rows`, and letting Ionic also move the DOM behind the `@for` left the inputs
  showing the previous order. The component's scss hides `ion-reorder::part(icon)` so the
  shadow glyph does not paint beside the projected sprite icon.
- **Read branch** — `READ`/`DELETE` operation or `readonly` renders one line per value,
  `-` when empty; no inputs rendered.
- **Errors** — the error and the helper are INDEPENDENT blocks: while
  `error() && !inCrudField` the shared `ngx-decaf-field-error` renders the validation
  message (never a fallback to the hint text) and the neutral hint (id
  `<inputId>-helper`) keeps rendering. Outside a CRUD field the rows bind `aria-invalid`
  and `aria-describedby` (caller ids (the `ariaDescribedBy` input), then `<inputId>-error` while in error, then
  `<inputId>-helper` last); inside one, `ngx-decaf-crud-field` renders the message. The old
  `@if (getErrors(container))` side-effect block is gone — the base directive's control
  events already sync `error()`.
- **FormArray machinery is intentionally unused** — the component never participates in
  the base `multiple` FormArray coordination. Do not wire `resolvedFormGroup` /
  `formControlName` into it: the value contract is the model, not a control.
- **i18n** — all user-visible strings come from the `component.multi_input` namespace
  (`add`, `add_first`, `remove`, `reorder`, `row_label`, `max_items`,
  `max_items_reached`) in both `en` and `pt` catalogs.
- **The host fills its column by default** — the shared global rule in
  `src/assets/main.no-core.scss` (`@layer base`) makes the host a `display: block` +
  `width: 100%` box, so it fills a flex cell instead of shrink-wrapping; utilities
  (`hidden`, `w-*`) win by layer order (TICKET-12-12-2026-03, proof:
  `src/lib/components/form-elements/host-width.spec.ts`).

## Proof

`multi-input.component.spec.ts` — run:

```bash
npm run test:fast -- --include='**/multi-input.component.spec.ts'
```

Stories: `src/lib/components/form-elements/multi-input/multi-input.stories.ts` (`Form Elements/Multi Input`) — Default,
Types, Max, States and Dark mode galleries.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-multi-input [theme]="{ component: 'custom-class' }">…</ngx-decaf-multi-input>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
