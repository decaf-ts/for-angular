# Header (structural top bar)

## Problem

The library ships primitives (`DcfButtonComponent`, `DcfIconComponent`), layout primitives
(`col`/`flex`/`grid`) and a theme toggle, but no structural top-bar header. Every consuming app
(including this repo's own `src/app`, an Ionic sidemenu shell) has to hand-assemble a top bar —
menu toggle, back navigation, search, theme switch, title — from scratch, or skip it, instead of
dropping in one themed component from `structure/`.

Once shipped, `src/app/app.component.html` (and any future consuming app) can render one
`<ngx-decaf-header>` instead of duplicating that wiring per app.

## Flow

Reuses what already exists: `DcfContainerComponent` (inner row container), `DcfButtonComponent`
+ `DcfIconComponent` (menu-toggle button, back button), `DcfThemeToggleButtonComponent` (theme
switch), `DcfSearchbarComponent` (search input), `DcfMenuComponent` (the library's own menu,
`src/lib/components/menu/menu.component.ts` — modified, not rebuilt). **No Ionic component or
service is imported** — not `ion-header`/`ion-toolbar`/`ion-button`/`ion-menu-button`/
`MenuController` — the header is plain Angular + this library's own primitives.

1. Click on the header's menu-toggle button -> `DcfHeaderComponent` (new) - calls
   `NgxMenuService.toggle(menuId())` (door 1)
2. `NgxMenuService` (new, door 1) - resolves the target menu (by id, or the sole registered one
   when `menuId` is omitted) and invokes its registered toggle callback
3. `DcfMenuComponent` (exists, modified) - registers itself in `NgxMenuService` under its
   `instanceId()` on init, with a callback delegating to its existing `toggleCollapse()`; that
   method already flips `collapsed`/`fixed` and re-renders the `<aside>` at 90px/290px — no new
   visual state is introduced, the service just gives an external caller a way to invoke it by id

## Impact

| Front | What changes |
| --- | --- |
| domain | new term: `DcfHeaderComponent` - structural top-bar header for the app shell, lives in `src/lib/components/structure/header` |
| domain | new term: `showMenuButton` - a `model<boolean>()` (not an input) controlling the menu-toggle button's visibility, so a consumer can bind it two-way |
| domain | new term: `NgxMenuService` - a registry service (`src/lib/services/menu.service.ts`, `providedIn: 'root'`) mirroring Ionic's `MenuController`: menus register themselves by id, callers resolve and toggle by id | 
| domain | existing term: `DcfMenuComponent` gains a registration side effect (registers on init, unregisters on destroy) - additive, no existing input/output/behavior changes; every current caller (`src/stories/menu.stories.ts`, `menu.component.spec.ts`) keeps working unmodified |
| stored data | nothing to migrate - presentational component, no persisted state |

## Relations

`None - no stored-data shape change`

## Surface

`None - nothing consumed outside (UI component, no route/API)`

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| Selector name | `selector: 'ngx-decaf-header'` | `ngx-decaf-app-header` — rejected: no other library selector carries an `app-` infix; repo convention is `ngx-decaf-<name>` |
| Left/right projection contract | Two named projection points, matching the ew-frontend/for-angular header API exactly: `<ng-content select="[slot='start']">` before the title, `<ng-content select="[slot='end']">` after the title and before the built-in right-side controls | A single unnamed `<ng-content>` (this plan's earlier draft) — rejected by user direction: keep the same two-slot contract consumers of the upstream headers already know |
| Menu-toggle mechanism | New `NgxMenuService` (`providedIn: 'root'`) mirroring Ionic's `MenuController`: `register(id, api)` / `unregister(id)` / `toggle(id?)`, resolving the sole registered menu when `id` is omitted. `DcfMenuComponent` registers itself under its `instanceId()` with a callback delegating to its existing `toggleCollapse()`. `DcfHeaderComponent` injects the service and calls `.toggle(menuId())` on click (`menuId` new optional input, default unset) | (a) Plain `menuToggleEvent` output with no default behavior — rejected: pushes wiring onto every consumer instead of working out of the box against the library's own menu, same gap Ionic's `MenuController` closes for `ion-menu`. (b) Ionic's real `MenuController`/`IonMenuButton` — rejected: requires an actual `ion-menu` element, which `DcfMenuComponent` does not use |
| Back-navigation implementation | Inline in `DcfHeaderComponent`: `DcfButtonComponent` (shape `round`, fill `clear`) + `DcfIconComponent` (`chevron-left`), `Location.back()` by default, `backButtonLink: string \| (() => void)` override — same premise as ew-frontend's `BackButtonComponent.backToPage()`, minus its `windowEventEmitter` global-event system (no consumer here listens for it) and minus its `showText`/`text`/`color`/`preventDefault` inputs (unused surface) | Porting ew-frontend's `BackButtonComponent` as its own file/spec/story — rejected: an extra unrequested component plus a duplicated global-event system for what is, today, a single caller (the header itself); can be extracted later if a second consumer needs it independently |

- Nothing else in this change is hard to reverse.

## Criteria

### S1: Menu toggle via `NgxMenuService` (P1)

**Acceptance Criteria**

1. WHEN `showMenuButton()` is `true` (default) THEN the system SHALL render a menu-toggle
   button built from `DcfButtonComponent` + `DcfIconComponent`, at the header's start
2. WHEN `showMenuButton()` is `false` THEN the system SHALL NOT render the menu-toggle button
3. WHEN the menu-toggle button is clicked THEN the system SHALL call
   `NgxMenuService.toggle(menuId())`
4. WHEN `NgxMenuService.toggle(id)` is called with a registered `id` THEN the system SHALL
   invoke that menu's registered toggle callback exactly once
5. WHEN `NgxMenuService.toggle()` is called with no `id` THEN the system SHALL toggle the sole
   registered menu, provided exactly one is registered
6. IF `NgxMenuService.toggle(id)` is called with an unregistered `id` THEN the system SHALL be a
   no-op and SHALL NOT throw
7. WHEN `DcfMenuComponent` initializes THEN the system SHALL register it in `NgxMenuService`
   under its `instanceId()`, with a callback that invokes its existing `toggleCollapse()`
8. WHEN `DcfMenuComponent` is destroyed THEN the system SHALL unregister it from
   `NgxMenuService`

**Independent test:** toggle the `showMenuButton` model on a host fixture, assert
presence/absence; click the button with a registered `DcfMenuComponent`, assert
`toggleCollapse()` was invoked once; call `toggle()` with an unregistered id, assert no throw.

### S2: Back navigation (P1)

**Acceptance Criteria**

9. WHEN `showBackButton()` is `true` THEN the system SHALL render a back button (built from
   `DcfButtonComponent` + `DcfIconComponent`) after the menu-toggle button
10. WHEN `showBackButton()` is `false` (default) THEN the system SHALL NOT render the back button
11. WHEN the back button is clicked and `backButtonLink` is unset THEN the system SHALL navigate
    to the browser's previous history entry via Angular's `Location`
12. WHEN the back button is clicked and `backButtonLink` is a function THEN the system SHALL
    invoke that function instead of navigating back
13. WHEN the back button is clicked and `backButtonLink` is a string THEN the system SHALL
    navigate to that route instead of navigating back

**Independent test:** toggle `showBackButton`/`backButtonLink`, assert render/absence and the
navigation call made on click (spy on `Location`/`Router`).

### S3: Title (P1)

**Acceptance Criteria**

14. WHEN `title` is set THEN the system SHALL render it between the start and end projection
    points
15. WHEN `title` is unset THEN the system SHALL render no title element

**Independent test:** set/unset the `title` input, assert the rendered text.

### S4: Theme toggle (P1)

**Acceptance Criteria**

16. WHEN `showThemeButton()` is `true` (default) THEN the system SHALL render
    `DcfThemeToggleButtonComponent` in the header's right-side control group
17. WHEN `showThemeButton()` is `false` THEN the system SHALL NOT render the theme toggle

**Independent test:** toggle the input, assert the child component's presence/absence.

### S5: Search (P2)

**Acceptance Criteria**

18. WHEN `showSearch()` is `true` (default) THEN the system SHALL render
    `DcfSearchbarComponent`, visible from the `xl` breakpoint up and hidden below it
19. WHEN `showSearch()` is `false` THEN the system SHALL NOT render the search field

**Independent test:** toggle the input, assert the child component's presence/absence.

### S6: Left/right projection (P2)

**Acceptance Criteria**

20. The system SHALL project content marked `slot="start"` before the title
21. The system SHALL project content marked `slot="end"` after the title and before the
    built-in right-side controls

**Independent test:** project marker elements into both slots in a spec/story, assert DOM order.

### S7: Theming (P1)

**Acceptance Criteria**

22. The system SHALL derive every background, border and text color from the existing
    light/dark Tailwind tokens already used by sibling `structure`/`primitives` components (no
    new color value introduced), with an explicit `dark:` variant for each color utility applied

**Independent test:** Storybook story with the dark-mode toggle, confirm no class in the
template introduces a color absent from the existing token set.

### S8: Conventions (P1)

**Acceptance Criteria**

23. The system SHALL implement `IDecafComponent` (the component extends nothing) exposing
    `className`, `elementClass` and `uid` per the repo's naming convention
24. The system SHALL be decorated with `@Dynamic()` immediately above `@Component`, registered
    under `src/lib/components/structure/header/header.component.ts` and exported from
    `src/lib/components/index.ts`; `NgxMenuService` SHALL be exported from
    `src/lib/services/index.ts`
25. The system SHALL render built-ins in a fixed left-to-right order — menu toggle, back
    button, `slot="start"`, title, `slot="end"`, search, theme toggle — with no CRUD-operation
    or slot-swap logic (unlike ew-frontend/for-angular, which reposition the menu button around
    a CRUD-driven back button; this header has no CRUD context, so the order is fixed)

## Out of scope

| Excluded | Why |
| --- | --- |
| CRUD operation buttons (`operations`, `operation`, create/read/update icons) | This is a structural app-shell header, not ew-frontend/for-angular's per-page CRUD header; no CRUD context here |
| `buttonMenuSlot` position flag | Upstream only needs it to dodge a CRUD-driven back button sharing the same slot; here the order is fixed (S8, AC 25), so the flag has nothing to resolve |
| `NgxMenuService.open(id)` / `.close(id)` / `.isOpen(id)` | `DcfMenuComponent` has no separate open/closed (off-canvas) state today, only `collapsed`/`fixed` rail modes; `toggle()` is the only verb the header needs. Add the rest if a second consumer needs explicit open/close |
| User avatar / account link | Depends on an auth service this library does not have; a consumer can project it into `slot="end"` |
| `NotificationDropdownComponent` / `UserDropdownComponent` | Neither is ported to this library; `slot="end"` lets a consumer project its own equivalent |
| `windowEventEmitter` back-navigation event system | No consumer in this repo listens for it; the inline back button just navigates (see Landing) |
| Back button `showText`/`text`/`color`/`preventDefault` inputs | Unused surface for this header's single call site; add if a real second need appears |
| Sticky/floating header behavior, `translucent`, ionic `color` palette | Ionic-specific and not requested; theming comes from S7's existing tokens instead |
| `⌘K` search-shortcut keybinding | Belongs to `DcfSearchbarComponent` itself if wanted, not this header's contract |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
`NgxMenuService` resolves by `id`, defaulting to the sole registered menu when omitted | Same default-resolution UX as Ionic's `MenuController` when only one `ion-menu` exists | Matches the behavior the header is replacing; most apps register exactly one menu | y |
| Back navigation is inline in the header, not a separate `DcfBackButtonComponent` | Inline | Single call site today; ew-frontend's separate component exists mainly to carry its own event system, which is out of scope here | y |
| Search reuses `DcfSearchbarComponent` behind `showSearch` input, default `true` | Reuse existing component | Preserves TailAdmin's search-bar parity without hand-rolling a second search input | n |
| `backButtonLink` type mirrors ew-frontend: `string \| (() => void)` | Same shape | Keeps the public input shape recognizable to anyone who used the upstream headers | y |

**Open questions:** none - all resolved above.

## Observable

| Surface | Decision | Landing |
| --- | --- | --- |
| header (screen-level chrome) | empty state | n/a - static structural chrome, no data fetched |
| header (screen-level chrome) | loading state | n/a - no async operation owned by the header |
| header (screen-level chrome) | error state | n/a - no data fetch, nothing to fail |
| header (screen-level chrome) | unauthorised state | n/a - the header does not gate content; route guards control page access elsewhere |
| header (screen-level chrome) | density / ordering | AC 25 |
| header (screen-level chrome) | destructive action confirms | n/a - no destructive action in the header |

## Sources

- `/home/demerson/development/pdm/pharmaledger/_ptp/workspace/ew-frontend/src/app/components/header/header.component.{ts,html}` - binding source for the menu-button/back-button/title/slot dynamic and property names (`showMenuButton`, `showBackButton`, `backButtonLink`, `title`, `[slot='start']`/`[slot='end']`), preferred over `for-angular`'s equivalent per user direction (2026-09-22)
- `/home/demerson/development/pdm/pharmaledger/_ptp/workspace/ew-frontend/src/app/components/back-button/back-button.component.ts` - back-navigation premise (`Location.back()` / function / string link), reimplemented with this library's own `DcfButtonComponent`/`DcfIconComponent` instead of `ion-button`
- `refs/tailwind-angular/src/app/shared/layout/app-header/app-header.component.{ts,html}` - overall structural shape (search, theme-toggle placement) for the parts ew-frontend's header does not cover
- Figma TailAdmin file (`twbsXCau4WPkGY3mcYEe37`, node `804:142570`) - `get_metadata` returned only the flattened "File Manager" board with no drillable header sub-layer; code references above are the binding source, styling stays on this library's existing tokens
- `src/lib/components/menu/menu.component.ts` (`DcfMenuComponent`) - existing menu component `NgxMenuService` registers; `toggleCollapse()` (line ~503) is the callback the service invokes, `instanceId()` (line ~134) is the registration key
