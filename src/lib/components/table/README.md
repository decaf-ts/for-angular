# DcfTableComponent (`ngx-decaf-table`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Model data table: renders fetched records as cell-structured rows driven by the mapper's
sequenced columns, with a searchbar, a filter select with "All" reset, row-level CRUD
actions column, cell click handlers / READ redirect, pagination or infinite scroll, and
empty states. Extends `DcfListComponent` (inheriting the full repository-backed list
pipeline: fetching, pagination bookkeeping, search parsing, observation reactions).
Registered via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-table
  [model]="Product"                    <!-- or registered model name (inherited) -->
  [mapper]="{ name: { sequence: 1, valueParserFn }, price: { sequence: 2 } }"
  [route]="'products'"                 <!-- enables /{route}/{action}/{uid} row redirects -->
  [source]="liveSource"                 <!-- live snapshot source; overrides customSource -->
  [operations]="['read', 'update', 'delete']"
  [allowOperations]="true"             <!-- false empties the actions column -->
  [filterBy]="'category'"              <!-- column the filter select searches -->
  [filterModel]="options"              <!-- SelectOption[] | Model | name | () => Promise<SelectOption[]> -->
  [(filterOptions)]="opts"
  [filterLabel]="'Category'"
  [filterOptionsMapper]="fn"
  [children]="childDefinitions"        <!-- per-column events (render/handleClick/handleAction) -->
  [preserve]="['userId']"
  [maxContentLength]="-1"
  [type]="'paginated'"                 <!-- inherited list mode: 'paginated' | 'infinite' -->
/>
```

`source` is inherited from `DcfListDirective`. It seeds and updates the preloaded `data` records
from `getSnapshot()` and refreshes rendered rows on notifications. If both `source` and
`customSource` are set, `source` wins.

Columns derive from the object `mapper` (keys carrying `sequence`), ordered
`FIRST` → numeric → `LAST`; the `actions` column is appended only when row operations
survive the `isAllowed` check. `children` entries keyed by `props.name` contribute
`render` events (transform cell values), and `handleClick`/`handleAction` handlers
(invoked with `(component, event, colName, uid, rawRecord)`; a returned function is called).
Decorated columns come through `NgxRenderingEngine.toItemDefinition`; `mapperProperty` resolves
unified mapper entries. A `valueParserFn` uses `(component, propName, value, record)` per cell.

### Behavior contracts

- **Row mapping** (`mapResults` override): object mappers produce one
  `{ prop, value, index }` cell per column (after `valueParserFn` + child render events),
  preserve the raw record as `_data` and the primary key as `uid.value`. Function/absent
  mappers pass records through untouched (base list behavior).
- **Truncated cell tooltips stay visual**: with `maxContentLength` above zero the cell
  passes `announce: false` to the tooltip directive, so a plain cell stays a `cell` (no
  `role`/name/`aria-describedby` written), an action cell keeps the `role="button"` and
  `aria-label` the table binds, and cells whose text is too short for a balloon write nothing.
  The balloon carries `aria-hidden="true"`.
- **Filter select owns the choice set**: `filterSelectOptions` prepends the "All" reset
  (`value: ''`, raw translation key resolved by the select's `translate` pipe). Selecting
  runs a `Equal` search on `filterBy`; the empty string maps back to no filter, which
  calls `clearSearch` only when a filter was active. The explicit clear button exists
  because the select's built-in clear does not emit `changeEvent`.
- **Deep-link restore**: `?filter=X&value=Y` query params initialize an ascending
  structured search before the first fetch. A function `filterModel` resolves its options
  during init.
- **Cell click fallback**: with a child handler it runs; otherwise the cell redirects to
  the READ route — unless the user is selecting text (selection check). Every data cell
  is keyboard reachable, named from its rendered text and activates the same action with
  Enter or Space.
- **Row actions** attach `uid` and `action` to the originating event before calling `handleClick(event)`. The default handler navigates for allowed actions when a `route` is configured; an engine `events.handleClick` override receives that enriched event as its second argument.
- **Refresh-on-update**: `handleUpdate` re-fetches the whole page (a `valueParserFn` or
  child render handler can leave stale cells behind if patched in place).
- **Infinite mode** refreshes in append mode only when more data exists and no search is
  active; the scroll control always completes.
- **Subclass extension hooks**: `deriveColumnsFromModel()`, `resolveColumns()`,
  `resolveOperations()`, `mapResults()` and `theme` are `protected` so specialized subclasses
  (such as `DcfEditableTableComponent`) can reuse the column/mapper pipeline while supplying
  their own template or column source.

## Gotchas (do not regress)

- **Never compare `next()` bounds against the truncated pager** — the table passes its
  bookmark cursor to the pagination component; cursor/bookmark latching is inherited list
  behavior (see the list README).
- **The `actions` column must only exist when operations survive `isAllowed`** — the header
  can never declare a column the body does not render.
- **`handleCellAction` passes the raw record (`_data`), not the mapped row wrapper**, as the
  handler's `model` argument — upstream parity, asserted by C3.
- **Template enum accessors are getters on purpose** (`ListComponentsTypes`,
  `OperationKeys`): class-field snapshots capture the import binding too early under some
  spec import orders and read `undefined`.
- **Filter reset via select vs clear button**: the select maps `''` → `undefined` →
  `clearSearch`; the button additionally suppresses the event. Don't merge the two paths.
- **No decoy `ion-select`**: the filter renders through `ngx-decaf-select` since the
  2026-09-22 style alignment (MIGRATION NOTES 1); the modal flow was removed.

## Testing

Spec: `table.component.spec.ts` (C2–C8 + theme contracts) — column resolution/ordering and
actions gating, row mapping (`valueParserFn`, child render, click handlers, raw record
preservation), deep-link filter init + function `filterModel`, filter select/clear
semantics, class contracts (table, empty state, filter, pagination, infinite scroll,
bookmark cursor), shared `resolveEventHandlers` behavior, and engine/public-API smoke.
Run:

```bash
npm run test:fast -- --include="**/table.component.spec.ts"
```

Story: `src/lib/components/table/table.stories.ts`.
Every data cell is keyboard reachable, has a readable accessible name, and activates the
same READ fallback as a pointer click with Enter or Space.

Cell values can contain host markup and pass through Angular’s default HTML sanitizer; they must not be routed through a trusted HTML bypass.

## Hidden fields

`props.visibility.hidden === true` creates nothing (no component, control, column or `render` hook); authored `props.hidden` is read only by the legacy rule kept by AD-024: a field hidden on CREATE renders as read-only text outside CREATE (differs from upstream Variant-B, which renders an editable control).
With `includeHidden: true` the node is created visually hidden, validated and submitted; the `render`
hook stays skipped. Both flags are inherited by the subtree. Shared rule: `resolveDefinitionVisibility`
(`src/lib/shared/helpers.ts`). Spec: `src/lib/engine/visibility.spec.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-table [theme]="{ gridActions: 'custom-class' }">…</ngx-decaf-table>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
