# Menu (`ngx-decaf-menu`)

## Problem

Every app built on this library hand-writes its navigation menu. In the reference apps it lives in
app code (`AppMenuComponent`, `SktSidebarComponent`) and repeats the same work each time: walk the
route table, keep the routes with menu metadata, build labels, compute the active item. Each copy
has its own bugs. The observed copy concatenates i18n prefixes into labels, silently discards a
`filter` result, ignores permissions on top-level leaves, and stops at two levels of nesting. It
also couples the menu to the app's `AuthService`, roles and namespaces, so it cannot be reused.

The library has no menu component, so each new app pays that cost again. No usage or support
figure was given.

When this ships, an app declares `menu: { ... }` on its routes once and drops `<ngx-decaf-menu />`
into its shell. The menu reads the routes the router already has, nests to any depth, renders
separator groups and dropdowns, and highlights the active route. An app that needs permission
filtering swaps the build function without forking the component.

## Flow

This reuses Angular's own route table (`Router.config`) as the single source of truth. It adds no
second route registry and no router wrapper, and it reuses the existing `IMenuItem` shape and the
`ngx-decaf-icon` primitive.

1. The app calls `provideRouter(routes)` (exists). Routes that should appear carry a `menu` key (door 1).
2. `DcfMenuComponent` (door 2) reads `inject(Router).config` and picks a build function with this
   `items` input when set. Otherwise it resolves two handlers, `build` and `auth`, each on its own
   with this precedence: the loose input (`handleBuild` / `handleAuth`), then the `handlers` input
   (`{ build, auth }`), then `handlers` from `DECAF_MENU_CONFIG` (door 3, optional), then the
   default (`buildMenuFromRoutes` for build, allow-all for auth).
3. The build handler (door 4) receives `Router.config` and the resolved auth handler. The default one walks the routes recursively, asks `auth(route)` for each, and returns an `IMenuItem[]` tree (door 5).
4. `DcfMenuComponent` listens to the `NavigationEnd` events from `Router` (exists), resolves the
   active item and its ancestor chain, and expands those ancestors.
5. `DcfMenuComponent` renders the leaves as `routerLink`, separators as collapsible subheadings,
   and dropdowns as toggle buttons. Icons go through `DcfIconComponent` (exists) and labels through
   `TranslatePipe` (exists).
6. Out: clicking a leaf navigates and emits `navigateEvent` with the item.

## Impact

| Front | What changes |
| --- | --- |
| domain | new term: `menu` route key - per-route menu metadata, read by the default builder in `src/lib/components/menu` |
| domain | existing term: `IMenuItem` (`src/lib/shared/interfaces.ts`) - gains optional `children`, `separator`, `activeWhen`, `expanded`. All additive. `getMenuIcon` in `src/lib/shared/helpers.ts` is the only reader today and keeps working |
| public API | `src/lib/components/index.ts` exports the menu component. `src/lib/public-apis.ts` already re-exports that barrel, and `DECAF_MENU_CONFIG` / `provideDecafMenu` join the existing barrels for constants and providers |
| demo app | `src/app/app.component.html` keeps its `ion-menu` list. Swapping it is not part of this change |
| stored data | nothing to migrate |

## Relations

None - no stored-data shape change.

## Surface

None - nothing consumed outside over the network. The TypeScript contract that apps consume is
recorded as doors in `Landing`.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| 1. Route menu key | `export interface DecafRoute extends Route { menu?: DecafRouteMenu; children?: DecafRoute[] }` with `DecafRouteMenu = { label?: string; icon?: string; color?: string; separator?: boolean; activeWhen?: string[] }`. Apps type their table as `DecafRoute[]` | `data: { menu }` - Angular-native, but it breaks the shape both reference apps already use (`menu` at route level) and loses typing, because `data` is `Record<string, any>` |
| 2. Component identity | selector `ngx-decaf-menu`, class `DcfMenuComponent`, `@Dynamic()` + standalone, implements `IDecafComponent`. Inputs: `items`, `handlers`, `handleBuild`, `handleAuth`, `handleRefresh`, `collapsible` (default `true`), `className`. Models: `collapsed`, `fixed`. Output: `navigateEvent`. Inputs also: `breakpoint` (px, default `1200`). Content slot: `[menuHeader]`. Keyboard: `handleKeyDown(event: KeyboardEvent): void`. Public method: `refresh(): Promise<void>`. Window event on every collapse change: `SidebarToggle` with `{ collapsed }` via `windowEventEmitter` | Splitting it into `menu` + `menu-item` public components - the recursion is an internal template concern, and exposing it freezes a second selector |
| 3. Optional provider | `export const DECAF_MENU_CONFIG = new InjectionToken<DecafMenuConfig>('DECAF_MENU_CONFIG')`, `DecafMenuConfig = { handlers?: DecafMenuHandlers }`, `provideDecafMenu(config): EnvironmentProviders`. The component injects it with `{ optional: true }` | A mandatory `IAppConfig`-style global object that holds routes - it duplicates `Router.config` and forces a wrapper around `provideRouter` |
| 4. Handler signatures | `type DecafMenuAuthHandler = (route: DecafRoute) => boolean \| Promise<boolean>`, `type DecafMenuBuildHandler = (routes: DecafRoute[], auth?: DecafMenuAuthHandler) => IMenuItem[] \| Promise<IMenuItem[]>`, `type DecafMenuRefreshHandler = (refresh: () => Promise<void>) => void \| (() => void)`, `interface DecafMenuHandlers { build?: DecafMenuBuildHandler; auth?: DecafMenuAuthHandler; refresh?: DecafMenuRefreshHandler }`, plus `export function buildMenuFromRoutes(routes: DecafRoute[], auth?: DecafMenuAuthHandler): Promise<IMenuItem[]>` so a custom build can reuse and post-process the default | An Observable-returning builder - rebuild is driven by `refresh()`, and a stream contract adds subscription lifecycle for no current consumer |
| 5. Item tree | `IMenuItem` + `children?: IMenuItem[]; separator?: boolean; activeWhen?: string[]; expanded?: boolean`. `url` is absolute (`/a/b`) | A flat list with a `depth` field - it cannot express collapse per subtree without re-deriving parentage |
| 6. Label rule | `label = menu.label ?? path`, used raw (never prefixed or concatenated), then rendered through `translate` | Auto-building i18n keys (`menu.<parent>.<path>`) - this is the behaviour being removed, and keys become unpredictable |

- Nothing else in this change is hard to reverse

## Criteria

### S1: A route table becomes a nested menu tree (P1)

The default builder turns `menu`-tagged routes into an `IMenuItem[]` of any depth.

**Acceptance Criteria**

1. WHEN a route has a `menu` key THEN the system SHALL emit one `IMenuItem` for it whose `label` is `menu.label` when defined, else the route `path`, with no prefix and no concatenation.
2. WHEN a route has no `menu` key THEN the system SHALL emit no item for it and SHALL lift its `menu`-tagged descendants into the parent's item list (transparent grouping, e.g. `path: ''` with `children`).
3. WHEN a `menu` route has `children` containing `menu` routes THEN the system SHALL emit those as that item's `children`, recursively, with no depth limit (a 4-level fixture yields 4 levels).
4. The system SHALL set each item's `url` to `'/' + ` the non-empty path segments of all its ancestors and itself, joined by `/` (`admin` > `users` gives `/admin/users`; an empty-path ancestor adds no segment; a non-separator item with no segments at all, such as a top-level `path: ''` with `menu`, gets `url` `/`).
5. IF a route's path is `**` or the route has `redirectTo` THEN the system SHALL emit no item for it.
6. IF any segment of a route's path starts with `:` or equals one of the CRUD values `OperationKeys.CREATE`, `OperationKeys.READ`, `OperationKeys.UPDATE` or `OperationKeys.DELETE` THEN the system SHALL emit no item for it, so `products`, `products/:operation` and `products/:operation/:modelId` yield only `products`.
7. IF two items with a defined `url` resolve to the same `url` THEN the system SHALL keep only the first in declaration order. Items without `url` (separators, dropdowns) are never deduplicated.
8. WHEN a route has `menu.separator: true` THEN the system SHALL emit an item with `separator: true` and no `url`.
9. The system SHALL copy `icon`, `color` and `activeWhen` from `menu` onto the item unchanged.

**Independent test:** call `buildMenuFromRoutes(fixture)` in a spec and compare it to the expected tree.

### S2: The menu renders leaves, separators and dropdowns (P1)

`<ngx-decaf-menu />` shows the tree with the three node kinds.

**Acceptance Criteria**

10. WHEN the menu has no `items`, no handler input and no provider THEN the system SHALL render the tree that `buildMenuFromRoutes(Router.config)` returns.
11. WHEN an item has no `children` THEN the system SHALL render it as an anchor with `routerLink` equal to its `url`, showing its icon (`ngx-decaf-icon`) and its label passed through `translate`.
12. WHEN an item has `separator: true` THEN the system SHALL render a subheading button (uppercase `text-xs` label, chevron) that toggles the visibility of its children, with `aria-expanded` reflecting the state. IF a separator has no children (for example all denied by auth) THEN the system SHALL render it as a plain, non-interactive heading with no `aria-controls`.
13. WHEN an item has `children` and is not a separator THEN the system SHALL render a dropdown button with its icon, label and a chevron that rotates 180 degrees when open. Clicking it SHALL toggle its children and SHALL NOT navigate.
14. The system SHALL let any number of dropdowns and separators stay open at the same time (not an accordion).
15. The system SHALL render separators open and dropdowns closed by default, unless rule 16 opens them.
16. WHEN the resolved tree is empty THEN the system SHALL render an empty `<nav>` with no items and no error.
17. The system SHALL wrap the menu in `<nav>` with an `aria-label`, and SHALL set `aria-controls` on every toggle button to the id of the group it controls.

**Independent test:** a Storybook story with a 3-level fixture, where toggling each node kind works.

### S3: The active route is highlighted and revealed (P1)

The user always sees where they are.

**Acceptance Criteria**

18. WHEN a `NavigationEnd` event fires THEN the system SHALL mark as active the leaf whose `url` equals the current URL path (query and fragment ignored), or, only when no leaf matches exactly, the first leaf whose `activeWhen` contains the current path's first segment, and SHALL open every ancestor dropdown and separator of that leaf.
19. WHILE a leaf is active the system SHALL give it `aria-current="page"` and the active classes, and SHALL give each ancestor dropdown the "contains active" classes.
20. IF no leaf matches the current URL THEN the system SHALL mark no item active and SHALL leave the open state unchanged.

**Independent test:** navigate the story or the test router to `/admin/users`. `Users` is active and `Admin` is open and highlighted.

### S4: Apps can replace how the menu is built and filtered (P2)

Permission filtering and custom sources stay in the app.

**Acceptance Criteria**

21. WHEN the `items` input is set THEN the system SHALL render exactly those items and SHALL NOT call any build or auth handler.
22. WHEN a build handler is resolved THEN the system SHALL call it once with `Router.config` and the resolved auth handler, and render its result, awaiting it when it returns a Promise.
23. The system SHALL resolve `build` and `auth` independently, each with the precedence loose input (`handleBuild` / `handleAuth`) > `handlers` input > provider `handlers` > default. Setting only `handlers.auth` keeps the default build.
24. WHEN the default build runs with an auth handler THEN the system SHALL call `auth(route)` for every visited route and SHALL omit a route that resolves `false`, together with its whole subtree (transparent parents included).
25. WHEN `refresh()` is called THEN the system SHALL re-run build (and auth) and re-render with the new result.
26. WHERE a refresh handler is resolved (`handleRefresh` > `handlers.refresh` > provider) the system SHALL call it once after the first render with a function that runs `refresh()`, and SHALL call the teardown it returns when the component is destroyed.
27. IF the build or auth handler throws or rejects THEN the system SHALL keep the previously rendered items and SHALL log the error once through `getLogger(this)` (`src/lib/shared/helpers.ts`).
28. IF two builds overlap (for example `refresh()` is called while a build is pending) THEN the system SHALL render only the result of the latest call.

**Independent test:** a spec sets `handleAuth` to a fake-role predicate, calls `refresh()` after changing the role and asserts the item set.

### S5: Collapsed rail (P2)

The same menu fits an icon-only sidebar.

**Acceptance Criteria**

29. WHILE `collapsed` is `true` and the panel is neither hovered nor `:focus-within` the system SHALL hide item labels, chevrons and child groups, SHALL render separators as a thin divider, and SHALL expose each hidden label as the item's `title` and `aria-label`. The hover/focus expansion (AC 38) reveals labels, chevrons and open child groups again, exactly as the expanded mode shows them.
30. The system SHALL never change any group's open state when `collapsed` or `fixed` changes: collapsing only hides groups through CSS, so expanding shows the same groups open as before.

**Independent test:** toggle `collapsed` in the story. Only icons remain, and expanding restores the groups.

### S5b: Header slot, collapse button and keyboard (P2)

The menu owns its header area, the collapse control and keyboard navigation. It covers the states of the ew-frontend shell (`app.component`: `handleCollapseMenu`, `handleDebounceHover`, `SidebarToggle`), but does not copy its implementation. What CSS can do, CSS does.

State model: `collapsed` means "rail mode" and `fixed` means "pinned open". The temporary expansion on hover or focus is a **visual** state driven by CSS, not by the models. This replaces ew-frontend's JS debounce (`timer(200)` open / `timer(1000)` close over `mouseenter`/`mouseleave`) with `transition-delay`, and adds keyboard parity through `:focus-within`.

**Acceptance Criteria**

31. The system SHALL project content marked `[menuHeader]` above the item list, and SHALL render it in both collapsed and expanded modes.
32. The system SHALL accept a `breakpoint` input in px, default `1200`, and SHALL track it with `window.matchMedia('(min-width: <breakpoint>px)')` change events. It SHALL NOT poll or listen to `resize`, and SHALL remove the listener on destroy.
33. WHILE the viewport is narrower than `breakpoint` the system SHALL keep `collapsed = false` and `fixed = false` and SHALL NOT render the collapse button.
34. WHEN the viewport crosses to `breakpoint` or wider WHILE `fixed` is `false` THEN the system SHALL set `collapsed = true`. On first render at that width with `fixed = false` it SHALL start collapsed.
35. WHILE the viewport is `breakpoint` or wider and `collapsible` is `true` the system SHALL render the collapse control as a native `<button type="button">` with the icon `ti-layout-sidebar-left-collapse` (size `large` while collapsed), one constant visible label `menu.fixed` (through `translate`), whose state is carried only by `aria-pressed`, and `aria-pressed` equal to `fixed`.
36. WHEN the collapse button is activated WHILE `collapsed` is `true` THEN the system SHALL set `collapsed = false` and `fixed = true` (a keyboard user pins in one action, which improves on ew-frontend, where expanding and pinning took two presses).
37. WHEN the collapse button is activated WHILE `fixed` is `true` THEN the system SHALL set `fixed = false` and `collapsed = true`.
38. WHILE `collapsed` is `true` and `fixed` is `false` the system SHALL expand the panel visually on `:hover` and on `:focus-within`, entering after a 200ms `transition-delay` and leaving after a 1000ms delay, without changing `collapsed` and without JavaScript event listeners for hover.
39. WHEN `collapsed` changes THEN the system SHALL dispatch the window event `SidebarToggle` once with `{ collapsed }` via `windowEventEmitter`.
40. WHEN a key is pressed inside the menu THEN `handleKeyDown(event: KeyboardEvent): void`, bound in the template on the `<nav>`, SHALL apply the ARIA disclosure-navigation keys over the visible items: `ArrowDown`/`ArrowUp` move focus to the next/previous visible item (no wrap), `Home`/`End` to the first/last, `ArrowRight` on a closed group opens it (on an open one it focuses the first child), `ArrowLeft` on an open group closes it (on a child it focuses the parent group), and `Escape` closes the group that contains focus and returns focus to its toggle. `Enter`/`Space` keep native button and anchor behaviour.
41. The system SHALL render only native elements and library components: no `@ionic/angular` component, directive or `ion-*` element in the template or the `imports` of the menu.
42. The system SHALL give every interactive element a visible `focus-visible` ring, SHALL disable its transitions under `prefers-reduced-motion` (`motion-reduce:transition-none`), and SHALL keep the text contrast of the Tailwind reference tokens in both light and dark themes.

**Independent test:** in the story at 1440px wide, the menu starts as a rail. Hover or Tab into it expands it after ~200ms, and leaving collapses it after ~1s. The button pins it open and then back to the rail. At 390px there is no button. Arrow keys walk the tree.

### S6: Navigation is observable to the shell (P2)

43. WHEN a leaf is clicked THEN the system SHALL emit `navigateEvent` once with that `IMenuItem`, so a shell can close a mobile drawer.

**Independent test:** a spec clicks a leaf and asserts one emission with the item.

## Out of scope

| Excluded | Why |
| --- | --- |
| Knowing roles, namespaces or sessions | The menu is agnostic. Apps decide access in their `auth` handler (S4) |
| Off-canvas drawer, backdrop, sidebar width, collapsing on a click in the page content | Shell/layout concerns, not the menu's |
| Flyout of children while collapsed | TailAdmin has none either. Add it when a real shell needs it |
| Badges (`new`, `pro`, counters) | No consumer asked for them |
| Routes declared with `loadChildren` | Their children are not in `Router.config` until loaded. Apps declare menu routes with inline `children` (documented on the component) |
| Replacing the demo app's `ion-menu` | A separate change once the component lands |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Dropdown open policy | Several open at once | Nested trees need per-node state anyway. An accordion hides context at depth | y - user delegated (2026-09-21) |
| Dropdown parent with its own page | Toggle only, never navigates | One click has one meaning. A parent page can be a child leaf | y - user delegated (2026-09-21) |
| Collapsed-mode interaction | Icon rail only, no flyout | Matches the reference. Keeps the component small | y - user delegated (2026-09-21) |
| Collapse states | Behaviour parity with ew-frontend `app.component` (read: rail by default on wide screens, hover expands with 200ms/1000ms debounce, button pins/unpins, narrow viewport forces expanded and hides the button, `SidebarToggle` on change). Implementation improved: CSS `:hover`/`:focus-within` + `transition-delay` instead of RxJS debounce, `matchMedia` instead of a resize observer, and one-press pin from the rail. Collapse on a click in page content, and on `NavigationEnd` while unpinned, stay in the shell | User direction: same behaviour, freedom to optimise, CSS over JS | y |
| App-provided `collapsed` on a wide screen | The breakpoint always wins: at `breakpoint` or wider with `fixed = false` the menu starts collapsed, even if the app bound `collapsed = false` | User decision (option B, 2026-09-21) | y |
| Collapse button label | One constant label (`menu.fixed`), with the state carried by `aria-pressed` only. A switching label plus `aria-pressed` announces contradictory states | User decision (2026-09-21), from code review | y |
| Menu footer / secondary items | None. A shell or layout component owns footer content | User direction (point 1) | y |
| Styling source | Tailwind utilities in the template, values adapted from `refs/tailwind-angular` (`menu-item*`, `menu-dropdown-item*`), using the repo's palette tokens and dark variants | User direction. L-006/L-007 still hold: no host bindings, no inline `styles` | y |
| Active match | Exact path match plus `activeWhen` on the first segment | Mirrors the reference app's `activeWhen` semantics | y - user delegated (2026-09-21) |
| Expand/collapse animation | CSS `grid-template-rows` 0fr to 1fr transition, no `scrollHeight` measuring | Measuring goes stale with nested levels | y - user delegated (2026-09-21) |
| Story mock | The Storybook story builds its route fixture from this repo's own Storybook sidebar: each title prefix (`Components`, `Form Elements`, `Pages`, `Primitives`) is a separator, each component is a dropdown, and each exported story is a leaf. Placeholder titles (`name`, `Category 1`) are skipped | User direction: realistic 3-level data that exercises every node kind | y |
| "Expand all" action on separators | Not included | Not needed for a first version. Easy to add | y - user delegated (2026-09-21) |

**Open questions:** none - all resolved or logged above.

## Observable

| Surface | Decision | Landing |
| --- | --- | --- |
| screen `ngx-decaf-menu` | empty state | AC 16 |
| screen `ngx-decaf-menu` | loading state | n/a - no spinner. An async handler keeps the prior items (AC 27) and renders on resolve (AC 22) |
| screen `ngx-decaf-menu` | error state | AC 27 |
| screen `ngx-decaf-menu` | unauthorised state | denied routes are omitted, never shown disabled (AC 24) |
| screen `ngx-decaf-menu` | density and ordering | route declaration order is kept. Indentation per level comes from the reference utilities |
| screen `ngx-decaf-menu` | destructive action confirms | n/a - the menu only navigates. A `logout` route is the app's page |
| screen `ngx-decaf-menu` | accessibility | AC 12, 17, 19, 29, 35, 38, 40, 42 |

## Sources

- User direction in the planning session (2026-09-21): route-driven, agnostic, label rule, infinite depth, separator vs dropdown, optional provider.
- `refs/tailwind-angular/src/app/shared/layout/app-sidebar/` and `src/styles.css` - visual reference for dropdown and item classes.
