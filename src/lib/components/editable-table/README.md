# DcfEditableTableComponent (`ngx-decaf-editable-table`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Inline-editable table extending `DcfTableComponent` (`ngx-decaf-table`). Overrides the display
template to render every cell as an `ngx-decaf-input` (`DcfInputFieldComponent`) paired with a
visually hidden `<label [attr.for]>`, a per-row remove icon button (`ngx-decaf-icon`), and an
add-row action button (`ngx-decaf-button`) below the table. Registered via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-editable-table
  [columns]="columns"                 <!-- IEditableTableColumn[] ({ key, labelKey?, type? }) -->
  [(rows)]="rows"                     <!-- writable model<Record<string, unknown>[]> -->
  [newRowFactory]="createRow"         <!-- (rows, columns) => Record<string, unknown> -->
  [addRowLabel]="'chartsPage.add_row'"
  [removeRowLabel]="'chartsPage.remove_row'"
  [removeColumnLabel]="'chartsPage.remove_column'"
  [tableCaption]="'component.editable_table.title'"
  [(allowAdd)]="allowAdd"             <!-- default true -->
  [(allowRemove)]="allowRemove"       <!-- default true -->
  [(readonly)]="readonly"             <!-- default false; hides add/remove and renders readonly cells -->
  [(disabled)]="disabled"             <!-- default false; disables inputs and add/remove buttons -->
  [required]="true"                   <!-- default true; hides the clear button in date and time cells -->
  (cellEditEvent)="onEdit($event)"    <!-- { rowIndex, column, rawValue, value, row } -->
  (rowAddedEvent)="onAdd($event)"     <!-- { rowIndex, row, rows } -->
  (rowRemovedEvent)="onRemove($event)"<!-- { rowIndex, row, rows } -->
/>
```

### Behavior contracts

- **Handler-driven state (model routes)**: `rows`, `allowAdd`, `allowRemove`, `readonly`,
  `disabled`, and inherited `handlers`/`events` (via `DcfBaseDirective`) are writable `model()`
  signals. `@uionrender` handlers fire on engine materialization and can call `.set()` directly.
- **Column resolution**: `columns` (`IEditableTableColumn[]`) overrides `DcfTableComponent`'s
  `resolveColumns()` and skips `deriveColumnsFromModel()`. When `columns` is empty, columns
  resolve from `mapper` / `@uitablecol` (defaulting each cell to `type: 'text'`).
- **Numeric coercion**: `type: 'number'` columns coerce non-finite raw input values (`''`, `'NaN'`,
  `'abc'`) to `0` before updating `rows` and emitting `cellEditEvent` (`rawValue` preserves the
  original input string; `value` holds the coerced value).
- **Row addition and removal**: `handleAddRow()` appends the `newRowFactory()` result (or an
  object with `0` for numeric columns and `''` otherwise), updates `rows`, and emits
  `rowAddedEvent`. `handleRemoveRow(rowIndex)` removes that row, updates `rows`, and emits
  `rowRemovedEvent`. Both are no-ops when `readonly()` or `disabled()`.
- **Accessibility**: every cell `<label class="sr-only">` pairs with `[for]="cellId(col, i)"`
  (`{uid}-{key}-{rowIndex}`); remove buttons carry translated `aria-label` with `{index}`.
- **Styling**: every class lives in `editableTableTheme` (`theme.ts`), matching the Tailwind
  light/dark borders, paddings, and `w-32` cell inputs of the charts demo editable table.

## Gotchas (do not regress)

- **Do not reset `rows` in `ngOnDestroy`**: `rows` is a two-way `model()`; clearing it on
  destroy would overwrite caller state and risk `NG0953` warnings.
- **`showSearchbar` and `allowOperations` default to `false`**: inline editable tables do not
  show the searchbar or CRUD navigation icons unless explicitly opted in.
- **`required` defaults to `true`**: `DcfInputFieldComponent` renders the inline clear
  button only for browser date and time picker types, so `required` now hides the button
  only in date and time cells; the default stays `true` for compact `w-32` table cells.

## Testing

Spec: `editable-table.component.spec.ts` — column/row rendering, cell editing + numeric coercion,
add/remove row + `newRowFactory`, `readonly`/`disabled`, mapper-derived fallback, `@uionrender`
hook execution via `NgxRenderingEngine`, accessibility id/label checks, `editableTableTheme`
slot contract, and `@Dynamic` / public barrel registration. Run:

```bash
npx ng test for-angular-app --no-watch --include='**/editable-table.component.spec.ts'
```

Story: `src/lib/components/editable-table/editable-table.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-editable-table [theme]="{ base: 'custom-class' }">…</ngx-decaf-editable-table>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
