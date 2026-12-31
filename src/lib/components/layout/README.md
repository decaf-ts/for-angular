# DcfLayoutComponent (`ngx-decaf-layout`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Responsive row orchestrator for metadata-driven child renderers. Groups `children`
definitions into rows (from `rows`), resolves each child's column width under the
UPSTREAM width contract, and renders every cell through `ngx-decaf-renderer` inside
`ngx-decaf-grid` / `ngx-decaf-flex` / `ngx-decaf-col` containers. Extends
`DcfParentComponentDirective` (hence `DcfBaseDirective`). Registered via `@Dynamic()`.
Sibling primitives live in the same folder: `grid/` (`ngx-decaf-grid`), `flex/`
(`ngx-decaf-flex`), `col/` (`ngx-decaf-col`).

## The `@uilayout` decorator drives everything

Consumers decorate the MODEL; the engine materializes `ngx-decaf-layout` — never set
`flexMode` by hand:

```ts
@uilayout('ngx-decaf-layout', colsMode, rows, props)
```

- `colsMode: boolean` → the decorator emits `{ flexMode: true, cols: 1 }` (FLEX mode;
  widths from the row weight).
- `colsMode: number` → `{ flexMode: false, cols: colsMode }` (GRID mode; widths from the
  declared count).
- `rows`: number or array (strings become row titles); `props` merges as component inputs
  (`borders`, `breakpoint`, ...).
- The decorator calls `uimodel(tag, config)` internally, so the root model renders
  through the layout tag even without a separate `@uimodel`.

Child placement: `@uilayoutprop(col, row)` — FIRST ARG IS COL — and `@uichild(model,
tag, props, isArray)` for nested models/components. A child model consumed by a
fieldset/list child MUST carry class ui metadata — the empty-tag pattern
`@uimodel('', {})` — or the engine throws `No ui definitions set for model X`.

## Consumer API

```html
<ngx-decaf-layout
  [children]="definitions"             <!-- child component definitions ({ tag, props }) -->
  [rows]="2"                           <!-- number, or array of KeyValue/string row specs with optional title -->
  [cols]="3"                           <!-- declared grid column count (boolean = flex); fraction denominator -->
  [gap]="'collapse'"                      <!-- LayoutGridGap; default 'collapse' -->
  [grid]="true"                        <!-- wrap rows in ngx-decaf-grid -->
  [flexMode]="false"                   <!-- wrap rows in ngx-decaf-flex (row-weight width math) -->
  [maxColsLength]="6"                  <!-- caps the CHILD-COUNT branch only (see below) -->
  [borders]="false"                    <!-- dcf-grid-bordered: frames the columns (both modes) -->
  [breakpoint]="'medium'"              <!-- forwarded to cols (dcf-width-*@m/@l...) -->
  [operation]="'create'"               <!-- CRUD context -->
  [session]="renderSession"            <!-- forwarded to the renderer -->
  [parentForm]="formGroup"             <!-- forwarded to the renderer -->
  [wrapItems]="false"                  <!-- wrap each child in ngx-decaf-list-item -->
/>
```

Width resolution (`layout.helpers.ts`, exported in the public API) — the UPSTREAM
contract, byte for byte:

- `resolveGridWidth(col, colsLength)`: `'half'`→`1-2`, `'full'`→`1-1`, other strings
  pass through verbatim; numbers emit the RAW fraction `${col}-${colsLength}` and
  collapse to `1-1` once `col >= colsLength`. No GCD reduction, no whitelist: `2-4`
  stays `2-4`, `1-9` emits `1-9`.
- `resolveFlexWidth(col, colsLength, rowPosition, maxColsLength)`: numeric columns use
  the row weight as denominator while it fits `maxColsLength`, falling back to
  `` `${rowPosition + 1}-${col}` `` beyond; only the numeric fractions `2-4`/`3-6`
  normalize to `1-2`. Strings pass through verbatim.
- `ngx-decaf-col` is a passthrough — it never re-resolves an already-resolved fraction
  (only `half`/`full` map, for standalone use).

### Behavior contracts

- **Rows are computed** (`computedRows`): children group by their `props.row`
  (1-based; non-finite/0 defaults to 1), each row keeps its declared `title` (rendered
  as a translated full-width title col), empty rows are dropped. A child with
  `props.order === UIKeys.LAST` and no `props.row` uses the final effective row; an
  explicit row always wins. In flex mode, ordinary child rows grow a single-row layout
  first, then `LAST` children join the final row.
- **Grid mode clamps; flex mode GROWS**: a child whose row exceeds the declared count
  lands in the last declared row — EXCEPT in flex mode with a single declared row, where
  the children's rows extend the row list (upstream `buildRows` growth).
- **Grid denominator is the DECLARED column count** (children count only when equal,
  capped by `maxColsLength` on the children-count branch only): `cols: 9` emits
  `dcf-width-1-9@m`; `cols: 1` collapses every child to `1-1`. Do not "fix" this to
  child counts or reduced fractions — the upstream CSS contract consumes raw fractions.
- **Width classes stop at 6 columns**: `src/assets/theme/utils/width.scss` ships
  `dcf-width-*` for every fraction with a denominator up to 6 (`1-2` through `5-6`,
  including the non-reduced `2-6`, `3-6` and `4-6`) in each breakpoint (`@s`, `@m`, `@l`
  and `@xl`, with `1-1` only inside them), plus the named widths (`small` … `2xlarge`,
  `auto`, `expand`, `max-content`, `min-content`). A raw fraction with a larger denominator
  (for example `1-9`) is emitted on the host but matches no fraction class; the host still
  carries `class*="dcf-width"`, so the stylesheet's `[class*="dcf-width"]` rule gives it
  `width: 100%` (the whole row). Keep grid `cols` and flex weights at 6 or below.
- **Flex widths derive from the row weight sum**: children of weight 1/2/3 in one row →
  `1-6`, `2-6`, `1-2` (`3-6` normalized; `2-6` stays).
- **Three row containers**: `flexMode` → `ngx-decaf-flex`; else `grid()` →
  `ngx-decaf-grid` (gap, `match`, borders, className forwarded); else a plain
  `div.dcf-layout-row`.
- **Borders/match apply in BOTH modes**: the layout applies the row classes through the
  row container's `className` input (never through component host metadata — owner rule),
  and the frame (border gray-2, radius, card padding) lands on the column hosts from the
  layout stylesheet. Columns keep the card surface: no painted background.
- **Hidden children**: a child with `props.visibility.hidden === true` creates no column; with
  `includeHidden: true` it is created visually hidden. See [Hidden fields](#hidden-fields).
- **Optional item wrappers**: `wrapItems` wraps each child renderer in
  `ngx-decaf-list-item` while preserving rows, columns, widths and spacing.
- **Rendering waits for `initialized()`**; `ngOnInit` runs the base `initialize()`.
- **Events**: child renderer `listenEvent`s are re-emitted through the layout's own
  `listenEvent` (overrides `handleEvent` to forward only).
- **No Ionic elements**: layout/grid/flex/col render zero `ion-*` tags (asserted).
- **No accordion API**: `accordion`, `collapsed`, `toggleCollapse`, `rowCard` were
  removed (asserted absent).

## Gotchas (do not regress)

- **Never mutate the `children` input** — the spec renders a deep-frozen children array
  and asserts it comes through unmutated (C18).
- **The uid must appear exactly once** in the DOM (C19): the host element is the only id
  carrier (the base directive binds `id` to the uid on the host). The inner `<section>`
  carries no id — it used to bind `[id]="uid"` too, so every layout rendered the same id
  twice, as the list and the section did.
- **The accordion removal is regression-guarded** (C21): do not reintroduce accordion
  DOM or API here.
- **Raw fractions are the contract** (upstream parity, owner decision 2026-10-05): do
  not reintroduce GCD reduction, a fraction whitelist or an `expand` fallback — emitted
  classes must match the upstream CSS contract byte for byte.
- **Spacing contract is `src/assets/theme/utils/grid.scss`** (UIkit grid,
  TICKET-08-12-2026-02, 2026-12-10): each row grid gets its gutter and the space to the next
  row grid from its own `gap` (`collapse` = no spacing), and a caller that wants vertical rhythm
  between wrapped columns passes a row-gap utility through `className` (the form components and
  the section do it from their theme). The layout stylesheet only frames bordered columns, the
  direct title column and the direct `match` columns: no descendant `ngx-decaf-col` margin, no
  nested `.dcf-first-column` padding, no global `ngx-decaf-renderer > * > div` reset (a rendered
  component keeps its own margins; spec "keeps the margin a rendered component declares").
- **Scoped row-order divergence**: upstream defaults a missing row to row 1. Locally,
  only `order: UIKeys.LAST` without an explicit row moves to the final effective row;
  every other missing-row child still uses row 1. This keeps ordered audit fields after
  the model's explicitly placed fields without changing the default placement contract.

## Testing

Specs: `layout.component.spec.ts` (row grouping, LAST-order placement, declared-count widths, raw fractions,
flex growth + weights, borders binding, plain-row fallback, translated titles,
breakpoint/first/hidden, frozen children, uid, empty-row omission, clamping, accordion
removal, Ionic-free DOM, public-API exports), `layout.helpers.spec.ts` (resolver
contract table), and `layout.decorator.spec.ts` — the EMPIRICAL `@uilayout` → engine →
layout contract: `NgxRenderingEngine.instance().getDecorators(model, {})` proves what
the engine hands the component (flexMode/cols/rows/children placement) before mounting.
Helper specs: `grid.component.spec.ts`, `flex.component.spec.ts`,
`col.component.spec.ts`. Run:

```bash
npm run test:fast -- --include="**/layout.component.spec.ts" --include="**/layout.decorator.spec.ts"
```

Stories: `src/lib/components/layout/layout.stories.ts` (with `layout-demo.model.ts`). Live replica
routes (app): `/layout-replica` (flex) and `/layout-replica-grid` (grid) over
`src/app/layouts/layout-replica.ts`.

## Hidden fields

`props.visibility.hidden === true` creates nothing (no component, control, column or `render` hook); authored `props.hidden` is read only by the legacy rule kept by AD-024: a field hidden on CREATE renders as read-only text outside CREATE (differs from upstream Variant-B, which renders an editable control).
With `includeHidden: true` the node is created visually hidden, validated and submitted; the `render`
hook stays skipped. Both flags are inherited by the subtree. Shared rule: `resolveDefinitionVisibility`
(`src/lib/shared/helpers.ts`). Spec: `src/lib/engine/visibility.spec.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-layout [theme]="{ row: 'custom-class' }">…</ngx-decaf-layout>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
