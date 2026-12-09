# Layout decomposition (`ngx-decaf-grid`, `ngx-decaf-flex`, `ngx-decaf-col`)

## Problem

`DcfLayoutComponent` (`src/lib/components/layout/layout.component.ts`) does four jobs in one
`computed`. It splits metadata children into rows, turns each child's `col` into a width class, picks
between grid and "flex mode", and renders an accordion. Nobody can use the grid or the flex container
directly in a template: the only way in is metadata through the engine.

The width arithmetic produces classes that do not exist. `src/assets/theme/utils/width.scss` (the
UIkit-derived `@decaf-ts/styles` port) defines only `1-1`…`1-6`, `2-3`, `2-4`, `2-5`, `3-4`, `3-5`,
`4-5` and `5-6`. The code patches `2-4` and `3-6` to `1-2` with a hard-coded list, but `2-6` and `4-6`
still come out as classes with no rule, so those columns get no width. Every column also carries
`dcf-child-{w}-{bp}`, which no stylesheet defines.

Three more defects:

- Every row repeats the same `[id]="uid()"`, so the DOM has duplicate ids.
- `buildRows` writes `child['col']` into the caller's input objects inside a `computed`.
- The accordion shares one `collapsed` signal across all rows. No model, page or story enables it.

No usage figures were given.

When this ships, a template author writes `<ngx-decaf-grid gap="small"><ngx-decaf-col width="1-2">`
and gets the same CSS the engine uses. The layout becomes a thin orchestrator that picks grid or flex
per row, and every width it emits resolves to a class that exists.

## Flow

This reuses the existing `dcf-grid`, `dcf-flex` and `dcf-width` CSS from `src/assets/theme/utils/*.scss`
and the existing `DcfRendererComponent`. No new CSS system and no Tailwind grid.

1. The engine renders `ngx-decaf-layout` (exists, via `@uichild` / `crud-form`) with `children`, `rows`, `cols`, `breakpoint`, `gap`, `flexMode`, `grid`, `match`, `borders`.
2. `DcfLayoutComponent` (exists, slimmed) groups children by `props.row` without mutating them, and for each row renders `ngx-decaf-flex` (door 2) when `flexMode()` is set, `ngx-decaf-grid` (door 1) when `grid()` is set, otherwise a plain block.
3. Each child becomes an `ngx-decaf-col` (door 3) whose `width` comes from `resolveGridWidth` (door 4, grid rows) or `resolveFlexWidth` (door 4, flex rows), wrapping `ngx-decaf-renderer` (exists).
4. `ngx-decaf-col` puts `dcf-width-{w}@{bp}` on its own host element, so the `.dcf-grid > *` and `.dcf-flex > *` rules apply to it.
5. Out: the same DOM contract as today (`.dcf-grid.dcf-grid-{gap}` with cols as direct children), minus the accordion.

## Impact

| Front | What changes |
| --- | --- |
| domain | new terms: `grid` (UIkit-style wrapping row, widths are fractions of the declared column count), `flex` (flex container, widths are fractions of the row's total weight), `col` (the cell) |
| domain | `flexMode` on `ngx-decaf-layout` keeps its name, but its width arithmetic is replaced by `resolveFlexWidth`. The only reader is `layout.component.ts` |
| public API | removed from `DcfLayoutComponent`: `accordion`, `collapsed`, `toggleCollapse`, `rowCard`. Nothing outside the layout folder reads them (grep over `src`) |
| public API | added: `DcfGridComponent`, `DcfFlexComponent`, `DcfColComponent`, `resolveGridWidth`, `resolveFlexWidth` and their types, via `src/lib/components/index.ts` |
| CSS | `.dcf-accordion` rules and the `::ng-deep ion-item` override leave `layout.component.scss`. The `dcf-grid-bordered` and `dcf-grid-title` rules move to the grid component's scss |
| tests | `layout.component.spec.ts` "toggles accordion collapsed state" is deleted together with the feature it covered. The other layout tests stay and must pass |
| demo app | `src/app/engine-demo/dashboard.page.ts` renders the layout from `DashboardLayout`. New `src/app/layouts/DashboardLayout.ts`. New library component `ngx-decaf-empty-state` |
| consumers | `crud-form.component.html` (2 usages), `TestEngine.ts`, `login.page.stories.ts`, `model.page.stories.ts`, `DemoModel.ts`, `UserModel.ts`: selector and used inputs unchanged |
| stored data | nothing to migrate |

## Relations

None - no stored-data shape change.

## Surface

None - nothing consumed outside over the network.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| 1. Grid component | selector `ngx-decaf-grid`, class `DcfGridComponent`, inputs `gap: LayoutGridGap \| string = 'small'`, `match = false`, `divider = false`, `bordered = false`, `childWidth?: string`, `className = ''`, template `<ng-content />`. Host classes: `dcf-grid dcf-grid-{gap}` + `dcf-grid-match` / `dcf-grid-divider` / `dcf-grid-bordered` / `dcf-child-width-{childWidth}` | A wrapper `<div class="dcf-grid">` inside the host - `.dcf-grid + .dcf-grid` row spacing and `.dcf-grid > *` column padding need the grid and its cols to be real siblings/children, which a wrapper breaks |
| 2. Flex component | selector `ngx-decaf-flex`, class `DcfFlexComponent`, inputs `justify?: 'left'\|'center'\|'right'\|'between'\|'around'`, `align?: 'stretch'\|'top'\|'middle'\|'bottom'`, `direction?: 'row'\|'row-reverse'\|'column'\|'column-reverse'`, `wrap?: 'wrap'\|'nowrap'\|'wrap-reverse'`, `gap: LayoutGridGap \| string = ''`, `className = ''`. Host classes `dcf-flex dcf-flex-{justify} dcf-flex-{align} dcf-flex-{direction} dcf-flex-{wrap}` + `dcf-grid-{gap}` when set | Folding flex into the grid behind a flag - that is today's design, and it is what mixed two width rules in one function |
| 3. Col component | selector `ngx-decaf-col`, class `DcfColComponent`, inputs `width = ''` (`n-m`, `half`, `full`, `auto`, `expand`), `breakpoint: UIMediaBreakPointsType \| string = 'medium'`, `hidden = false`, `first = false`, `className = ''`. Host classes `dcf-width-{w}@{bp}` (`small`→`s`, `medium`→`m`, `large`→`l`, `xlarge`→`xl`), `dcf-first-column` when `first`, `dcf-hidden` when `hidden` | An attribute directive on a `<div>` - the user asked for components, and the engine template composes elements |
| 4. Width resolvers | `export function resolveGridWidth(col: number \| string \| undefined, colsLength: number): string` and `export function resolveFlexWidth(col: number \| string \| undefined, rowWeight: number): string`, both in `src/lib/components/layout/layout.helpers.ts`. Fractions are reduced by their greatest common divisor, and a reduced denominator > 6 becomes `expand` | The hard-coded `['2-4','3-6']` list - it misses `2-6` and `4-6` and every future combination |
| 5. Host class exception | The three components set their classes through `host: { '[class]': 'hostClass()' }`, documented in each file's header as an exception to L-006 | Template-only classes (L-006) - impossible here, because the CSS contract (door 1) requires the classes on the host element itself |

- Nothing else in this change is hard to reverse

## Criteria

### S1: Widths always resolve to an existing class (P1)

**Acceptance Criteria**

1. The system SHALL map `resolveGridWidth(n, len)` for integer `n` to `1-1` when `n >= len`, else to the fraction `n-len` reduced by its greatest common divisor (`1,3`→`1-3`, `2,4`→`1-2`, `2,6`→`1-3`, `3,6`→`1-2`, `4,6`→`2-3`).
2. The system SHALL map the string widths `half` to `1-2` and `full` to `1-1`, reduce an `n-m` string the same way (`3-6`→`1-2`), and pass `auto` and `expand` through unchanged.
3. IF `col` is `undefined` or `0` THEN the system SHALL return `1-1` (today's default: a child without `col` spans the row). IF `col` is unparsable, or its reduced denominator is greater than 6 (`5-7`, `1,8`), THEN the system SHALL return `expand`.
4. The system SHALL map `resolveFlexWidth(n, weight)` for integer `n` to `n-weight` reduced by its greatest common divisor, `full` to `1-1`, and `half` to `1-2`, using the same `> 6` rule.
5. The system SHALL only ever emit, from either resolver, a value that is `auto`, `expand` or one of the fractions defined in `width.scss` (`1-1`…`1-6`, `2-3`, `2-4`, `2-5`, `3-4`, `3-5`, `4-5`, `5-6`), for every `n` and `len` from 1 to 12.

**Independent test:** a table-driven spec over the resolvers.

### S2: Standalone grid, flex and col (P1)

**Acceptance Criteria**

6. WHEN `<ngx-decaf-grid gap="small" [match]="true">` renders THEN its host element SHALL carry `dcf-grid`, `dcf-grid-small` and `dcf-grid-match`, and the projected content SHALL be its direct children.
7. WHEN `divider`, `bordered` or `childWidth="1-3"` is set THEN the grid host SHALL add `dcf-grid-divider`, `dcf-grid-bordered` or `dcf-child-width-1-3` respectively. `gap=""` SHALL add no gap class.
8. WHEN `<ngx-decaf-flex justify="between" align="middle" direction="column" wrap="wrap">` renders THEN its host SHALL carry `dcf-flex`, `dcf-flex-between`, `dcf-flex-middle`, `dcf-flex-column` and `dcf-flex-wrap`, and no class for an unset input.
9. WHEN `<ngx-decaf-col width="half" breakpoint="large">` renders THEN its host SHALL carry `dcf-width-1-2@l`. `breakpoint` values SHALL map `small`→`s`, `medium`→`m`, `large`→`l`, `xlarge`→`xl`. An empty `width` SHALL add no width class.
10. WHEN `hidden` or `first` is true THEN the col host SHALL add `dcf-hidden` or `dcf-first-column`. `className` on any of the three SHALL be appended to its host classes.
11. The system SHALL register all three with `NgxRenderingEngine` through `@Dynamic()` under their selectors.

**Independent test:** a story `Layout/Grid` and `Layout/Flex` with hand-written templates.

### S3: The layout orchestrates without owning the arithmetic (P1)

**Acceptance Criteria**

12. WHEN `ngx-decaf-layout` renders children with `props.row` 1 and 2 THEN the system SHALL render two row containers in row order, each holding only its row's children as `ngx-decaf-col` elements, each wrapping one `ngx-decaf-renderer`.
13. WHILE `flexMode` is `false` and `grid` is `true` the system SHALL render each row as `ngx-decaf-grid` with the layout's `gap`, `match` and `borders` (as `bordered`) and `className`, and SHALL compute every col width with `resolveGridWidth(props.col, colsLength)`, where `colsLength` is the normalized `cols` count capped at `maxColsLength`.
14. WHILE `flexMode` is `true` the system SHALL render each row as `ngx-decaf-flex` with the layout's `gap` and `className`, and SHALL compute every col width with `resolveFlexWidth(props.col, rowWeight)`, where `rowWeight` is the sum of the row's numeric `col` values (non-numeric counts as 1).
15. WHILE both `flexMode` and `grid` are `false` the system SHALL render each row as a plain block with the class `dcf-layout-row`.
16. WHEN a row has a title THEN the system SHALL render it as the first `ngx-decaf-col` with `width="full"` and the class `dcf-grid-title`, containing an `<h3>` with the translated title.
17. The system SHALL pass `breakpoint` to every col, and SHALL set `first` on the first col of each row and `hidden` when `props.hidden` includes the current `operation`.
18. The system SHALL NOT mutate any object in the `children` input (a deep-frozen input renders without throwing, and is deep-equal to its original afterwards).
19. The system SHALL render the layout's `uid` as an `id` exactly once in its DOM.
20. IF a row has no children THEN the system SHALL render no container for it.

**Independent test:** the existing login and model stories render the same form as before.

### S4: Removed surface stays removed (P2)

**Acceptance Criteria**

21. The system SHALL NOT expose `accordion`, `collapsed`, `toggleCollapse` or `rowCard` on `DcfLayoutComponent`, and SHALL NOT render any `.dcf-accordion` or `.dcf-button-toggle-visibility` element.
22. The system SHALL NOT use any `@ionic/angular` component or `ion-*` element or selector in the grid, flex, col or layout templates and styles.
23. The system SHALL export `DcfGridComponent`, `DcfFlexComponent`, `DcfColComponent`, `resolveGridWidth` and `resolveFlexWidth` from `src/lib/public-apis.ts` through `src/lib/components/index.ts`.

**Independent test:** grep the built templates and the public API.

### S5: Dashboard demo proves the layout end to end (P2)

The upstream `for-angular` `DashboardLayout` (`src/app/layouts/Dashboboard.ts`) renders through the new layout on the dashboard page. Its `ngx-decaf-empty-state` dependency is ported and wrapped in the local `ngx-decaf-card`.

**Acceptance Criteria**

24. The system SHALL provide `ngx-decaf-empty-state` (`DcfEmptyStateComponent`, `@Dynamic()`), ported from upstream `src/lib/components/empty-state/`, rendering its icon, title, subtitle and optional button **inside the local `ngx-decaf-card`** (`src/lib/components/primitives/card/`, consumed as-is and never edited). The card is only the outline: all empty-state logic lives in the empty-state component, and the card receives nothing from it except projected content and, at most, `className`. The projected content is, in order: the icon, the title inside `<ngx-decaf-card-title>`, the subtitle inside `<ngx-decaf-card-subtitle>`, and the optional button.
25. The system SHALL provide `DashboardLayout` in `src/app/layouts/DashboardLayout.ts` (the upstream typo `Dashboboard` fixed), with the same `@uilayout('ngx-decaf-layout', 3, [3 row titles])` and the same five fields and `@uilayoutprop` values as upstream, using the local `UserModel` in place of the unported `EmployeeModel` (recorded in a `MIGRATION NOTES` block).
26. WHEN `/dashboard` renders THEN the page SHALL render `<ngx-decaf-layout>` from a `DashboardLayout` instance with 3 grid rows in order: row 1 with 1 col `dcf-width-1-1@m`, row 2 with 1 col `dcf-width-1-1@m`, and row 3 with 3 cols `dcf-width-1-3@m`, each row starting with its translated title col.
27. The dashboard page SHALL keep an element with `data-testid="dashboard-title"` so the login redirect tests and `browser-gate.mjs` keep passing.

**Independent test:** open `/dashboard` in the demo app and the story `Pages/Dashboard`.

## Out of scope

| Excluded | Why |
| --- | --- |
| A row component | UIkit has none: a row is another grid, and consecutive grids are already spaced by CSS |
| An accordion or collapsible section | Unused. It can come back as its own component when a model needs it |
| Tailwind grid utilities | The engine metadata and upstream parity depend on the `dcf-*` classes |
| Masonry, parallax and other UIkit grid extras | No consumer |
| Changing the metadata contract (`rows`, `cols`, `props.row`, `props.col`) | The engine and `@uilayoutprop` produce it |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| CSS source | `dcf-grid`, `dcf-flex` and `dcf-width` from `src/assets/theme/utils/*.scss` | User decision (2026-09-21) | y |
| No row component | Rows are grids or flex containers stacked by the layout | User decision (2026-09-21) | y |
| Accordion | Removed | User decision (2026-09-21): unused, shared-state bug | y |
| Grid default gap on the standalone component | `small`. The layout keeps passing its own default (`collapse`) | User decision (2026-09-21) | y |
| Host classes | Allowed for these three components only, documented as an L-006 exception (door 5) | User approved (2026-09-21): the grid CSS contract forces it | y |
| Denominator cap | 6, because that is the largest denominator `width.scss` defines | Source-driven | y |
| Empty state styling | Ported from upstream, wrapped in the local `ngx-decaf-card`. The upstream `ion-button` becomes `ngx-decaf-button`. `ion-spinner` stays (from `@ionic/angular`) because the library has no spinner primitive | User direction: wrap it in the card (2026-09-21) | y |
| EmployeeModel | Replaced by the local `UserModel` in the demo layout | Not ported and not needed to prove the layout | n |
| Placement | `src/lib/components/layout/{grid,flex,col}/` plus `layout.helpers.ts` | Keeps the family together. Reversible | n |

**Open questions:** none - all resolved or logged above.

## Observable

| Surface | Decision | Landing |
| --- | --- | --- |
| screen `ngx-decaf-layout` | empty state | AC 20 |
| screen `ngx-decaf-layout` | loading state | n/a - the layout renders synchronously from its inputs |
| screen `ngx-decaf-layout` | error state | n/a - bad widths degrade to `expand` (AC 3), with no thrown error |
| screen `ngx-decaf-layout` | unauthorised state | n/a - authorization is not a layout concern |
| screen `ngx-decaf-layout` | density and ordering | AC 12 (row order), AC 13-14 (widths) |
| screen `ngx-decaf-layout` | destructive action confirms | n/a - no actions |
| screen `/dashboard` | empty and loading states | AC 24 (the empty-state component is itself the empty state), AC 26 |

## Sources

- `src/assets/theme/utils/grid.scss`, `width.scss` and `flex.scss` - the class contract every width must land on.
- User direction in the planning session (2026-09-21): grid, flex and col; no row; `dcf` CSS; accordion removed; Dashboard demo with empty-state inside the card.
- `for-angular/src/app/layouts/Dashboboard.ts` and `for-angular/src/app/pages/dashboard/` - the demo being ported.
