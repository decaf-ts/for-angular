# Product Layout Replica

## Problem

`/layout-replica` and `/layout-replica-grid` were built to mirror the ew-frontend product screen (`https://ew-frontend-pdm.ptp.internal/products/create`), but they do not follow its decorator contract, so the screen does not look like the original:

- The fieldset item model (`ReplicaItem`) carries only `@uimodel('', {})`. The original item model (`Product`, pharmaledger toolkit) carries `@uilayout('ngx-decaf-crud-form', true, 1, ...)` plus per-field `@uilayoutprop` weights (1, 2, 2, 1, 1, 1-last), so its fields lay out in a flex row with weighted widths. Locally the inner grid falls back to a plain stacked grid.
- The fieldset edit layout passes `gap="collapse"` to `ngx-decaf-layout`; upstream `for-angular` passes `'small'`. Stacked fields touch and the error text overlaps the next label (live probe 2026-10-06: ew-frontend row `dcf-grid dcf-grid-small dcf-layout-row dcf-flex-mode`, columns `margin-bottom: 28px`; local `dcf-grid dcf-grid-collapse`, no spacing).
- The epi column of the original is rendered by `app-switcher` (`type: 'column'`). This repository has no switcher and no tab component, so the replica used `ngx-decaf-crud-form` instead.
- The replica models (`ReplicaItem`, `ReplicaVariant`, `ReplicaRegion`, `ReplicaDocument`) are invented. The app already has real alfred models with close shapes.
- The route is fixed to CREATE: nothing is persisted, so validation, persistence by model inheritance and READ/UPDATE/DELETE cannot be proven.

When this ships the library has a reusable, accessible `ngx-decaf-tab`; the app has `app-switcher` built on it, replicating the ew-frontend switcher; the replica is rebuilt from alfred models with the exact `ProductLayout`/`EpiLayout` decorator contract, served as one CRUD route; and its grid structure matches ew-frontend.

## Flow

1. user opens `/layout-replica` -> route (`AppRoutes`, exists, reworked into a CRUD route) -> page (exists or a small app page, decided in the diff) -> list of the entity model; CRUD operations switch the rendered model to the replica layout
2. user creates/opens a record -> renderer (exists) renders the replica layout model (NEW, `src/app/layouts`, contract of `ProductLayout`) -> root `ngx-decaf-crud-form` flex layout, borders, xlarge
3. layout column 2 -> `ngx-decaf-fieldset` (exists) of the entity model (alfred, exists, decorator touches) -> its own `@uilayout` flex row with weighted fields
4. layout column 1 -> `app-switcher` (NEW, `src/app/components/switcher`, extends `ngx-decaf-tab`) `type: 'column'` -> epi layout model (NEW) -> documents `ngx-decaf-list` (exists) + two multiple `ngx-decaf-fieldset` collections (exist)
5. `ngx-decaf-tab` (NEW, `src/lib/components/tab`, ported from flowbite-angular `tab`) -> tablist / tab / tabpanel with ARIA and keyboard support; the switcher's `switcher`/`tabs` modes render through it
6. submit -> crud-form validation (exists) -> submit event carrying the layout-shaped payload; persistence through a handler is deferred

`multi module - lib tab component, app switcher, app layout models + alfred decorator touches, AppRoutes, fieldset gap (lib)`

## Impact

| Front       | What changes                                                                                                                                                                                                             |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| domain      | new term: `ngx-decaf-tab` - library tab component (tablist + tabs + panels), lives in `src/lib/components/tab`                                                                                                           |
| domain      | new term: `app-switcher` - app component replicating the ew-frontend switcher (`type: switcher \| tabs \| column`, `mode: button \| toggle \| default`, `position: top \| left`), lives in `src/app/components/switcher` |
| domain      | existing term: `ReplicaLayout`/`ReplicaGridLayout` and the `Replica*` item models - replaced by layout models built on alfred models; today used only by `AppRoutes.layoutReplica`/`layoutReplicaGrid`                   |
| domain      | existing models in `src/alfred` - gain `@uilayout`/`@uilayoutprop` (and where needed `@uilistprop`) touches to mirror `Product`, `ProductStrength`, `ProductMarket`, `Leaflet`; field set and validation unchanged       |
| domain      | existing term: fieldset edit-layout gap - `'collapse'` becomes `'small'` (upstream parity); every fieldset in the app gains vertical spacing                                                                             |
| stored data | nothing persisted by this change (handler deferred); no seeds may be created                                                                                                                                             |

## Relations

| Entity                                | Relation | Cardinality                                          | One-way constraint                                                             |
| ------------------------------------- | -------- | ---------------------------------------------------- | ------------------------------------------------------------------------------ |
| entity model (alfred, Product analog) | owns     | 1 to many collection rows (Strength analog)          | rows travel inside the parent payload, not as their own repository records     |
| entity model                          | owns     | 1 to many collection rows (Market analog)            | same as above                                                                  |
| entity model                          | lists    | 1 to many documents (Leaflet analog, read-only list) | documents are read through their own repository; the replica never writes them |

## Surface

None - no HTTP boundary; the client routes `/layout-replica` (list), `create`, `read/:modelId`, `update/:modelId`, `delete/:modelId` are the CRUD expansion covered by AC 16-18

## Landing

| One-way door             | Literal shape                                                                                                                                                                                                                                                                                                                                                         | Alternative rejected                                                                                                                                                                          |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| public library component | `ngx-decaf-tab` (`DcfTabComponent`, `src/lib/components/tab/`), inputs `items: { title, icon?, value?, url?, disabled? }[]`, `activeIndex` (two-way), `position: 'top' \| 'left'`, `mode: 'default' \| 'toggle' \| 'button'`; output `tabChange`; content projected or rendered per panel; theme slots in `theme.ts` from flowbite `tab` themes mapped to repo tokens | port the four flowbite directives (`tab`, `tab-list`, `tab-button`, `tab-content`) one to one - four public directives for one widget; the repo convention is one component with a `theme.ts` |
| app component selector   | `app-switcher` (`@Dynamic`), same inputs as the ew-frontend `AppSwitcherComponent` (`items`, `position`, `mode`, `type`); `leafletParam` dropped with the leaflet button (ew-specific, see Out of scope)                                                                                                                                                              | put the switcher in the library - it carries app routing (`navigate`, leaflet button) the library must not own                                                                                |
| fieldset edit-layout gap | `[gap]="'collapse'"` in the edit branch of `fieldset.component.html`; read branch keeps `'collapse'`                                                                                                                                                                                                                                                                  | a CSS override in the app - patches the symptom per consumer (L-043)                                                                                                                          |

- Nothing else in this change is hard to reverse

## Criteria

### P1: library tab component (P1)

**Acceptance Criteria**

1. The library SHALL export `ngx-decaf-tab`, ported from `refs/flowbite-angular/comps/flowbite-angular/tab`, following the `decaf-angular-component` skill (folder layout, mandatory `theme.ts`, `@Dynamic`, README) and the `decaf-angular-styling` skill (repo tokens, dark mode).
2. The tab SHALL render `role="tablist"`, each tab `role="tab"` with `aria-selected`, `aria-controls` and roving `tabindex`, and each panel `role="tabpanel"` with `aria-labelledby`.
3. WHEN a tab has focus THEN ArrowRight/ArrowLeft (ArrowDown/ArrowUp in `position: 'left'`), Home and End SHALL move focus, and Enter/Space SHALL activate it; a `disabled` tab SHALL be skipped.
4. WHEN a tab is activated THEN `activeIndex` SHALL update and `tabChange` SHALL emit once with the index and item.
5. The tab SHALL support `position` `top` and `left` and `mode` `default`, `toggle` and `button`, each with its theme slot asserted through the component (theme contract spec).
6. The tab SHALL have Storybook stories for every position and mode, and pass the repo accessibility checks.

**Independent test:** component spec (ARIA, keyboard, theme contract) and Storybook build.

### P2: app switcher (P1)

**Acceptance Criteria**

7. The component `app-switcher` SHALL extend the library tab and replicate the ew-frontend `AppSwitcherComponent` behavior: `type: 'switcher'` renders the active child through the renderer, `type: 'tabs'` navigates to each item `url` and marks the tab matching the current router url active, `type: 'column'` stacks every child with its title and a divider.
8. WHEN items are not supplied THEN the switcher SHALL derive them from its children props (`title`, `description`, `value`, `url`, `showTitle` defaulting to true).
9. WHEN a `switcher` item without `url` is selected THEN the switcher SHALL emit a `Change` event carrying the item value.
10. The switcher SHALL forward child events through `listenEvent` and pass the parent form and operation to every rendered child.

**Independent test:** app spec per type, rendering a minimal child definition set.

### P3: replica models with the ProductLayout contract (P1)

**Acceptance Criteria**

11. The replica layout SHALL reproduce `ProductLayout` exactly: `@uilayout('ngx-decaf-crud-form', true, 1, { borders: true, breakpoint: XLARGE })`, a fieldset child of the entity model with `borders: false, required: true, breakpoint: XLARGE, ordenable: false, pk: <entity pk>` at `@uilayoutprop(2)`, and an `app-switcher` child (`type: 'column'`) of the epi layout at `@uilayoutprop(1)`.
12. The epi layout SHALL reproduce `EpiLayout`: `@uimodel('ngx-decaf-crud-form', {})`, a read-only documents `ngx-decaf-list` child, and two `@list(..., 'Array')` multiple fieldset children with `showTitle: false, borders: false, required: false, ordenable: false, editable: false, multiple: true`.
13. The entity, strength-analog, market-analog and document-analog models SHALL be existing alfred models (no invented model). Each SHALL carry the class `@uilayout`/`@uimodel` and per-field `@uilayoutprop`/`@uiorder` weights of its ew counterpart (`Product`: 1, 2, 2, 1, 1, last checkbox 1; `ProductStrength`/`ProductMarket`: `@uimodel('ngx-decaf-crud-form', { multiple: true })` with weight-1 fields).
14. The `Replica*` models and both replica layouts SHALL be removed; `/layout-replica-grid` SHALL be rebuilt from the same models in grid mode.
15. The fieldset edit layout SHALL pass `gap: 'small'` and keep `'collapse'` in the read branch.

**Independent test:** model decoration specs asserting the layout contract; fieldset spec asserting the gap per branch.

### P4: one CRUD route (P1)

**Acceptance Criteria**

16. The route `/layout-replica` SHALL be one CRUD route with ew-frontend parity: the list at `''` shows entity-model records, and `create`, `read/:modelId`, `update/:modelId`, `delete/:modelId` render the replica layout (model chosen by operation, as the ew-frontend products page does).
17. IF required values are missing or invalid THEN submit SHALL be blocked and every nested field SHALL show its error.
18. WHEN all values are valid THEN submit SHALL emit the form data shaped as the layout tree (entity fields under the fieldset property, each collection as an array of its row model) - persisting it into the entity is the handler's job, deferred (see Out of scope).

**Independent test:** app spec driving list, create, invalid submit and valid submit, asserting the emitted payload shape.

### P5: visual parity gate (P1)

**Acceptance Criteria**

20. WHEN `/layout-replica/create` and ew-frontend `/products/create` are rendered at the same viewport (1854 x 903 and a mobile width) THEN the layout tree SHALL match: same row and column structure, the same grid classes on each row (`dcf-grid`, gap variant, flex mode) and each column (width fraction, first-column marker), and fields with vertical spacing.
21. The comparison SHALL be produced by a delegated browser run that saves paired screenshots and a per-node class diff of rows and columns, reviewed by the orchestrator before the phase closes.
22. The full validation chain (`npm run test:all`) SHALL pass with no new failure against the pre-change baseline.

**Independent test:** delegated paired-screenshot run plus class diff; `npm run test:all`.

## Out of scope

| Excluded                                                                                                                       | Why                                                                                             |
| ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| ew-frontend handlers' domain logic (`ProductHandler` image upload, leaflet navigation target, access-control `appAllowedFor`)  | ew-specific; the switcher keeps the leaflet button slot generic and without access control      |
| `card-title` page header with tabs                                                                                             | not part of the product layout; the tab component makes it possible later                       |
| handler mapping the layout submit to the entity repository, and READ/UPDATE/DELETE persistence proofs                          | user decision 2026-10-06: the handler is a separate discussion; P4 stops at the emitted payload |
| `DcfPageComponent` choosing the form model per operation from route config (e.g. `views.crud.model`), so no app page is needed | user decision 2026-10-06: do it in the lib after this replica works end to end                  |
| pixel-level styling (fonts, colours)                                                                                           | the gate is grid structure and spacing, per the user                                            |

## Assumptions

| Assumption           | Chosen default                                                                                                                                                                                                                                                                           | Rationale                                                                                                       | Confirmed? |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ---------- |
| alfred mapping       | entity `AIModel` (string pk `id`, name, number, checkbox fields ~ `Product`), strength `AIPersonalityTrait` (name, level, description ~ substance/strength), market `Pricing` (tier select + rates ~ marketId select + texts), documents `Country` (has `@uilistmodel` ~ read-only list) | closest field shapes; the implementer may swap one if a decorator conflict appears, recording it in the Handoff | n          |
| implementer          | Codex `gpt-6-luna`, effort medium; fallback `agy` with Gemini 3.8, effort high, if Codex runs out of credit                                                                                                                                                                              | user direction 2026-10-06                                                                                       | y          |
| start of the build   | only after the current change set (fieldset gap fix awaiting decision) is committed, so commits never mix                                                                                                                                                                                | user direction 2026-10-06                                                                                       | y          |
| one commit per phase | P1 to P5 each land as their own commit after orchestrator review                                                                                                                                                                                                                         | keeps review and rollback per phase                                                                             | n          |

**Open questions:** none - record shape is option (a), ew-frontend parity; `/layout-replica-grid` stays, rebuilt in grid mode from the new models (user, 2026-10-06).

## Observable

| Surface        | Decision                                        | Landing                                                 |
| -------------- | ----------------------------------------------- | ------------------------------------------------------- |
| replica list   | empty state                                     | AC 16                                                   |
| replica form   | error state (invalid submit)                    | AC 17                                                   |
| replica delete | destructive action confirms                     | n/a - deletion persistence is deferred with the handler |
| tab            | disabled tab, keyboard and screen-reader states | AC 2, AC 3                                              |
| replica form   | visual structure vs ew-frontend                 | AC 20                                                   |

## Sources

- ew-frontend `src/app/layouts/ProductLayout.ts`, `EpiLayout.ts`, `components/switcher/*` and pharmaledger toolkit `src/shared/models/fabric/Product.ts`, `ProductStrength.ts`, `ProductMarket.ts`, `Leaflet.ts` (reference-only).
- `refs/flowbite-angular/comps/flowbite-angular/tab` (reference-only source of the tab).
- User direction, chat 2026-10-06.
