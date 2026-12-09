# Dashboard Builder View Mode

## Problem

`ngx-decaf-builder-dashboard` renders one surface only: the editing canvas. The demo page binds
`operation="create"` permanently, so after composing a dashboard there is no way to display the
saved composition as a production view, and no programmatic way to flip the component between
composing and viewing. Every consumer that only wants to show a dashboard still gets the editor
chrome (palette, settings, grid lines, save bar) on screen.

When this ships, a consumer sets `mode="view"` (or clicks the floating edit affordance) and the
component renders the saved composition through the Decaf renderer with no editor chrome;
`mode="edit"` brings the composer back.

## Flow

Reuses the existing READ path: `buildDashboardModel` + `ngx-decaf-renderer`, the
restore/serialize utils, `builderDashboardTheme` slots and `ngx-decaf-button`.

1. consumer binds `[(mode)]` or clicks the floating button -> `DcfBuilderDashboardComponent`
   (exists) - `mode` model updates, `modeChange` notifies the consumer
2. WHILE `mode='view'` -> view model built by `buildDashboardModel` (exists) from the
   `document()` placements when provided, else from the live `placements()` snapshot ->
   `ngx-decaf-renderer` (exists) renders `ngx-decaf-layout` - no editor chrome rendered
3. WHILE `mode='edit'` -> existing editor branch renders unchanged; new inline Close button
   (placement settled in the diff, left of Save) -> click sets `mode='view'`
4. out: `modeChange` (two-way model) and unchanged `saveEvent`; nothing persists inside the
   component

`single module - DcfBuilderDashboardComponent` (+ its `theme.ts`, the two i18n catalogs and the
Storybook stories file)

## Impact

| Front | What changes |
| --- | --- |
| domain | new term: `mode` - `'edit' \| 'view'` display state, lives in builder-dashboard.component |
| domain | new term: `buttonEditPosition` - floating edit button anchor union, lives in builder-dashboard.types/theme |
| domain | existing term: `isEditing` - was derived only from `operation` (CREATE/UPDATE), now derived from `mode`; `operation` keeps the CRUD event semantics (submit roles, delete confirm) - who branches on `isEditing` today: the component template/effect and the demo page |
| stored data | nothing to migrate |

## Relations

None - no stored-data shape change

## Surface

None - nothing consumed outside (no route or HTTP boundary changes; the additive component
inputs are captured as one-way doors below)

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| public component API | inputs `mode: 'edit' \| 'view'` (model signal, default `'edit'`, two-way bindable) and `buttonEditPosition: 'top-left' \| 'top-center' \| 'top-right' \| 'bottom-left' \| 'bottom-right'` (default `'bottom-right'`) | reuse `operation` as the display switch - user decision 2026-09-28 requested a dedicated prop; overloading `operation` couples display to CRUD semantics |
| view composition source | `document()` placements first, live canvas `placements()` as fallback when no document is provided | live-only rendering - breaks the upstream persistence contract (upstream saves via the decaf handler chain and re-feeds `document` for READ rendering) |

- Nothing else in this change is hard to reverse

## Criteria

### S1: mode prop and view rendering (P1)

The component has two display modes; view renders the composition without editor chrome.

**Acceptance Criteria**

1. The `mode` model SHALL default to `'edit'`.
2. WHILE `mode` is `'view'` the component SHALL render the composition through
   `ngx-decaf-renderer` and SHALL NOT render the editor chrome (palette aside, settings panel,
   save bar, grid lines).
3. WHEN `mode` is `'view'` and the `document` input carries placements THEN the view SHALL
   render the document's composition (its `cols` and its placements).
4. WHEN `mode` is `'view'` and no `document` input is provided THEN the view SHALL render the
   live canvas composition as it stood at the switch.
5. WHEN `mode` is set programmatically to `'view'` or `'edit'` THEN the component SHALL switch
   the rendered surface within the same change detection cycle, without page reload.
6. IF the view composition contains unregistered tags THEN the component SHALL skip them and
   render only the registered ones.
7. WHEN `mode` is `'view'` and the composition has zero placements THEN the component SHALL
   render the empty view (no editor chrome) with the floating edit button visible.

**Independent test:** load the builder, run a spec asserting mode default, surface switch,
document-first vs live fallback and unregistered-tag skipping.

### S2: floating edit button and close button (P1)

View mode carries a floating entry point back into the editor; edit mode carries the way back.

**Acceptance Criteria**

8. WHILE `mode` is `'view'` the component SHALL render one fixed floating button with a cog
   icon, semi-transparent at rest, anchored per `buttonEditPosition` with default
   `'bottom-right'`.
9. WHEN the pointer hovers the floating button THEN it SHALL expand to icon plus label
   "Edit Dashboard" and reach full opacity, with a CSS transition.
10. WHEN the floating button is clicked THEN `mode` SHALL become `'edit'`.
11. IF `buttonEditPosition` receives a value outside the union THEN the button SHALL anchor at
    `'bottom-right'`.
12. WHILE `mode` is `'edit'` the component SHALL render a "Close" button immediately to the
    left of the "Save Dashboard" button; WHEN it is clicked THEN `mode` SHALL return to
    `'view'` and `saveEvent` SHALL NOT be emitted.

**Independent test:** load the builder in view mode, hover and click the floating button, then
click Close in edit mode and assert the surface and the absence of `saveEvent`.

### S3: i18n, theme contract and stories (P2)

The new visuals follow the repo conventions: translated labels, theme slots, stories.

**Acceptance Criteria**

13. The component SHALL resolve both new labels ("Edit Dashboard", "Close") through i18n keys
    present in `src/lib/i18n/data/en.json` and `src/lib/i18n/data/pt.json`.
14. WHILE any `mode`/`buttonEditPosition` combination renders THEN the component SHALL expose
    the new theme slots through `builderDashboardTheme` (input -> rendered class contract).
15. The Storybook stories SHALL cover `mode` `'edit'` and `'view'` plus at least one
    `buttonEditPosition` variant.

**Independent test:** spec asserting the catalog keys and the theme contract; Storybook build
proves the stories compile.

## Out of scope

| Excluded | Why |
| --- | --- |
| per-widget settings/config editing in view mode | view renders the composition only; no requirement |
| persisting `mode` across reloads | consumer state, not component state |
| animating the editor/view surface transition | only the floating button hover animation is required |
| repositioning the Close button via `buttonEditPosition` | Close is inline next to Save (user decision 2026-09-28) |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| cog icon asset | `ti-settings` from the existing Tabler sprite | already used by the component template; no new sprite entry needed | n |
| hover expand animation | width/opacity CSS transition ~200-250ms ease | standard expand-on-hover pattern; no design reference given | n |
| `mode` vs `operation` interplay | `mode` governs the display surface; `operation` keeps CRUD event semantics | stated to the user with the prop decision; avoids a second display source of truth | y |

**Open questions:** none - all resolved or logged above.

## Observable

| Surface | Decision | Landing |
| --- | --- | --- |
| view screen | empty state (zero placements) | AC 7 |
| view screen | destructive action confirms | n/a - view mode exposes no destructive action |
| view screen | error state | n/a - rendering cannot fail into an error surface; unregistered tags are skipped (AC 6) |
| edit screen | Close placement and no-save exit | AC 12 |
| component inputs | invalid `buttonEditPosition` | AC 11 |
| floating button | rest/hover states | AC 8, AC 9 |

## Sources

- Upstream `for-angular` `dashboard.component.ts` + `dashboard-builder.page.ts`
  (reference-only) - settles the persistence contract: save via the decaf handler chain,
  `onSave` flips to READ, `document` re-fed for READ rendering.
- User direction 2026-09-28 (chat) - `mode`/`buttonEditPosition` props, floating cog button
  behavior, Close left of Save.
- Repo decision log (`workdocs/ai/project/instructions.md`) - theme contract spec coverage is
  part of done.
