# Menu checks

Profile: light
Plan: `workdocs/ai/specs/features/menu/plan.md`

43 checks in 7 slices · 6 one-way doors · 0 open, of which 0 block

Proof convention: every test title starts with its check id followed by a colon (`C1: ...`), so
`--filter` selects exactly one check. `<menu-specs>` stands for
`--include 'src/lib/components/menu/**/*.spec.ts'`. All proofs run through the Angular unit-test
builder (`npx ng test app --no-watch ...`), never `npx vitest` (L-002).

## Checks

### S1 - Route table to nested tree · ~4 files · ~40 KB · ~10k

**C1** - A route with `menu.label: 'Home'` and `path: 'dashboard'` yields `label === 'Home'`. The same route without `menu.label` yields `label === 'dashboard'`. Neither is prefixed nor concatenated with its parent's path (AC 1, door 6)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C1:"`

**C2** - A route with no `menu` key produces no item, and its `menu`-tagged children appear at the parent's level. `{ path: '', children: [a, b] }` yields `[a, b]` at the root (AC 2)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C2:"`

**C3** - A 4-level fixture, with `menu` at every level, yields an item tree of depth 4, where `items[0].children[0].children[0].children[0]` exists (AC 3, door 5)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C3:"`

**C4** - `url` is the absolute join of the non-empty ancestor segments. `admin` > `users` gives `/admin/users`, `''` > `users` gives `/users`, and top-level `dashboard` gives `/dashboard` (AC 4)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C4:"`

**C5** - Routes with `path: '**'` or with `redirectTo` produce no item, even when they carry `menu` (AC 5)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C5:"`

**C6** - `menu.separator: true` yields `separator === true` and `url === undefined` (AC 8)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C6:"`

**C7** - `icon`, `color` and `activeWhen` from `menu` are deep-equal on the item (AC 9)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C7:"`

**C8** - `products`, `products/:operation` and `products/:operation/:modelId`, all with `menu`, yield exactly one item, `/products`. Routes with a segment equal to any of `OperationKeys.CREATE`/`READ`/`UPDATE`/`DELETE` (asserted by iterating those constants, not literals) yield no item (AC 6)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C8:"`

**C9** - Two `menu` routes that resolve to `/a` yield one item, the first declared. Three separators (`Components`, `Form Elements`, `Pages`), all without `url`, all survive (AC 7)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C9:"`

### S2 - Rendering the three node kinds · ~5 files · ~50 KB · ~13k

**C10** - With no `items`, no handler input and no provider, the rendered leaf labels equal the labels from `buildMenuFromRoutes(router.config)` for the test router's routes, in order (AC 10)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C10:"`

**C11** - A leaf renders an `<a>` whose `href` ends with the item's `url` and which contains one `ngx-decaf-icon` with `name` equal to the item's `icon`. Its text is the translated label: with the translate key `'Home'` mapped to `'Início'`, the text is `Início` (AC 11)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C11:"`

**C12** - A separator renders a `<button>` whose label element has the classes `uppercase` and `text-xs`. It starts with `aria-expanded="true"` and its children visible. One click sets `aria-expanded="false"` and hides its children group (AC 12, 15)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C12:"`

**C13** - A dropdown renders a `<button>` (not an `<a>`) that starts with `aria-expanded="false"` and its children hidden. One click sets `aria-expanded="true"`, shows its children, gives the chevron `rotate-180`, and leaves `router.url` unchanged (AC 13, 15)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C13:"`

**C14** - Opening dropdown A and then dropdown B leaves both with `aria-expanded="true"` (AC 14)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C14:"`

**C15** - With a builder that returns `[]`, the component renders one `<nav>` with zero item elements and throws nothing (AC 16)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C15:"`

**C16** - The root is a `<nav>` with a non-empty `aria-label`. Every toggle button's `aria-controls` equals the `id` of an element in the DOM, and that element is the group it toggles (AC 17)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C16:"`

### S3 - Active route · ~2 files · ~30 KB · ~8k

**C17** - After navigating to `/admin/users?x=1#f`, the `Users` leaf has `aria-current="page"` and the active classes, and its ancestor dropdown `Admin` has `aria-expanded="true"` plus the "contains active" classes (AC 18, 19)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C17:"`

**C18** - A leaf with `url: '/products'` and `activeWhen: ['batches']` is active after navigating to `/batches/create` (AC 18)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C18:"`

**C19** - After navigating to a URL that no leaf matches, no element has `aria-current`, and every group keeps the `aria-expanded` it had before the navigation (AC 20)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C19:"`

### S4 - Replaceable build and auth · ~3 files · ~30 KB · ~8k

**C20** - With the `items` input set, and spy `build`/`auth` handlers passed as loose inputs, in `handlers` and through the provider, the rendered labels equal `items` and no spy is called (AC 21)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C20:"`

**C21** - With `handleBuild` returning a Promise of `[{ label: 'X', url: '/x' }]`, the menu renders `X` once the Promise resolves, and the handler was called once with `router.config` as its first argument (AC 22)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C21:"`

**C22** - Build precedence: with spies at all three levels, `handleBuild` wins. Without it, `handlers.build` wins over the provider. With only `provideDecafMenu({ handlers: { build } })`, the provider's build is used. With none of them, the default is used, as C10 proves (AC 23, door 3)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C22:"`

**C23** - Auth precedence and independence: `handleAuth` wins over `handlers.auth`, which wins over the provider's auth. The winning auth is the second argument the build handler receives. With only `handlers: { auth }` set, the default build runs and applies that auth (AC 22, 23)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C23:"`

**C24** - The default build with `auth = (r) => r.path !== 'admin'` omits `admin` and all its descendants. With auth denying a transparent `path: ''` parent, none of its children appear. An async auth that returns `Promise<false>` omits the route the same way (AC 24)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C24:"`

**C25** - An auth handler that allows `A` and then allows both `A` and `B` renders `A` first and `A`, `B` after `await refresh()` (AC 25)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C25:"`

**C26** - When a build that succeeded once then rejects on `refresh()`, the previous items stay rendered and the logger's `error` is called exactly once. The same holds when the auth handler throws (AC 27)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C26:"`

**C27** - With build 1 pending, `refresh()` starts build 2. Build 2 resolves first, then build 1. The rendered items are build 2's (AC 28)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C27:"`

**C28** - `handleRefresh` wins over `handlers.refresh`, which wins over the provider's refresh. The winner is called once after the first render with a function. Calling that function re-runs the build, and on destroy the returned teardown is called exactly once (AC 26)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C28:"`

### S5 - Collapsed rail · ~2 files · ~25 KB · ~6k

**C29** - With `collapsed = true`, every label, chevron and child-group element carries the collapsed-hidden class together with its `group-hover:`/`group-focus-within:` reveal variant, each separator renders as a divider, and each leaf and dropdown has `title` and `aria-label` equal to its translated label (AC 29)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C29:"`

**C30** - Dropdown A is opened. Toggling `collapsed` and `fixed` through every combination leaves A's open state and `aria-expanded="true"` untouched (AC 30)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C30:"`

### S5b - Header slot, collapse, keyboard, accessibility · ~3 files · ~35 KB · ~10k

**C31** - Content with the `menuHeader` attribute renders before the item list with `collapsed` both `true` and `false` (AC 31)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C31:"`

**C32** - `matchMedia` is called with `(min-width: 1200px)` by default and with `(min-width: 900px)` when `breakpoint = 900`. Its change listener is removed on destroy, and no `resize` listener is added to `window` (AC 32)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C32:"`

**C33** - With the media query mocked as not matching: `collapsed === false`, `fixed === false`, and no collapse button in the DOM (AC 33)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C33:"`

**C34** - With the media query changing to matching while `fixed === false`, `collapsed` becomes `true`. On a first render with the query already matching, `collapsed` starts `true` (AC 34)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C34:"`

**C35** - While matching, the control is a `<button type="button">` with an icon `ti-layout-sidebar-left-collapse` (size `large` while collapsed), the same label `menu.fixed` in both states, and `aria-pressed` equal to `fixed` (AC 35)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C35:"`

**C36** - Collapsed: one activation sets `collapsed` false and `fixed` true. The next sets `fixed` false and `collapsed` true (AC 36, 37)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C36:"`

**C37** - While collapsed and unfixed, the panel element carries the hover/focus-within expansion classes (`group-hover:` and `group-focus-within:` width/label variants) plus `delay-1000` and `group-hover:delay-200`. Dispatching `mouseenter` leaves `collapsed === true`, and the component source registers no `mouseenter`/`mouseleave` listener (AC 38)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C37:"`

**C38** - Each change of `collapsed` dispatches exactly one `SidebarToggle` window event whose `detail.collapsed` equals the new value (AC 39)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C38:"`

**C39** - `handleKeyDown` over a 3-level fixture: `ArrowDown`/`ArrowUp` move `document.activeElement` to the next/previous visible item and stop at the ends. `Home`/`End` go to the first/last. `ArrowRight` opens a closed group and then focuses its first child. `ArrowLeft` closes an open group, and on a child focuses its parent. `Escape` closes the containing group and focuses its toggle (AC 40)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C39:"`

**C40** - The rendered menu contains no element whose tag starts with `ION-`, and the component's `imports` metadata contains nothing from `@ionic/angular` (AC 41)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C40:"`

**C41** - Every `button` and `a` in the menu carries a `focus-visible:` ring class, and every element with a `transition` class also carries `motion-reduce:transition-none` (AC 42)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C41:"`

### S6 - Navigation event and public surface · ~4 files · ~20 KB · ~5k

**C42** - Clicking a leaf emits `navigateEvent` exactly once with that `IMenuItem`, and clicking a dropdown or a separator emits nothing (AC 43)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C42:"`

**C43** - The public API exports `DcfMenuComponent`, `buildMenuFromRoutes`, `provideDecafMenu`, `DECAF_MENU_CONFIG` and the `DecafRoute`/`DecafRouteMenu`/`DecafMenuHandlers`/`DecafMenuBuildHandler`/`DecafMenuAuthHandler`/`DecafMenuRefreshHandler`/`DecafMenuConfig` types from `src/lib/public-apis.ts`. The component's selector is `ngx-decaf-menu`, and `NgxRenderingEngine.components('ngx-decaf-menu')` resolves (`@Dynamic()`) (doors 1-5)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C43:"`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| node kinds (3) | leaf C11 · separator C12 · dropdown C13 | - |
| build source precedence (5) | `items` C20 · `handleBuild` C22 · `handlers.build` C22 · provider C22 · default C10 | - |
| refresh source precedence (3) | `handleRefresh` C28 · `handlers.refresh` C28 · provider C28 | - |
| collapse states (5) | narrow viewport C33 · wide rail C34 · visual hover/focus expand C37 · fixed C36 · unfix to rail C36 | - |
| collapse triggers (5) | media query change C34 · button activation C36 · hover C37 · focus-within C37 · custom breakpoint C32 | - |
| keyboard keys (8) | `ArrowDown` C39 · `ArrowUp` C39 · `Home` C39 · `End` C39 · `ArrowRight` C39 · `ArrowLeft` C39 · `Escape` C39 · `Enter`/`Space` native C36 | - |
| auth source precedence (4) | `handleAuth` C23 · `handlers.auth` C23 · provider C23 · none (allow all) C10 | - |
| auth outcome (4) | allow C24 · deny leaf/subtree C24 · deny transparent parent C24 · async deny C24 | - |
| routes excluded (6) | no `menu` C2 · `**` C5 · `redirectTo` C5 · `:param` segment C8 · CRUD segment C8 · duplicate url C9 | - |
| label source (2) | `menu.label` C1 · `path` fallback C1 | - |
| url segments (3) | nested C4 · empty-path ancestor C4 · top-level C4 | - |
| active match (4) | exact path C17 · query/fragment ignored C17 · `activeWhen` C18 · no match C19 | - |
| build outcome (5) | sync C10 · async C21 · reject C26 · auth throws C26 · overlap C27 | - |
| Landing doors (6) | 1 route key C1 · 2 component identity C43 · 3 provider C22 · 4 handler signatures C21 · C23 · 5 item tree C3 · 6 label rule C1 | - |
| public exports (11) | `DcfMenuComponent` C43 · `buildMenuFromRoutes` C43 · `provideDecafMenu` C43 · `DECAF_MENU_CONFIG` C43 · `DecafRoute` C43 · `DecafRouteMenu` C43 · `DecafMenuHandlers` C43 · `DecafMenuBuildHandler` C43 · `DecafMenuAuthHandler` C43 · `DecafMenuRefreshHandler` C43 · `DecafMenuConfig` C43 | - |
| startup config: menu provider (2 assemblies) | with `provideDecafMenu` C22 · without provider C10 | - |

- Claims naming a DOM attribute or class: C11, C12, C13, C16, C17, C29, C31, C35, C37, C40, C41. Each proof queries the rendered DOM
- No other check claims more than the single case its proof exercises

## Swept

- validation: C5, C8, C9 (excluded and duplicate routes), C1 (label fallback when `menu.label` is absent)
- failure modes: C26
- idempotency: n/a - building is a pure function of the route table and auth. `refresh()` replaces the items and never appends (C25 asserts the exact list)
- authorization: C24 (the app's auth handler decides; the menu only omits denied subtrees), C23 (resolution)
- concurrency: C27
- data lifecycle: n/a - nothing is stored
- dependency failure: C26 (the app-supplied build and auth handlers are the only external dependencies)
- state transitions: C12, C13, C14, C30, C33-C37 (open/closed per group, collapsed/expanded rail)
- observability: C26 (logger), C38 (`SidebarToggle` event) (a single logger error on build failure)

## Handoff

- S1-S6 (7 slices incl. S5b) = ~125k tokens: ~63k reading (`wc -c` = 251 KB over `shared/interfaces.ts`, `types.ts`, `constants.ts`, `helpers.ts`, `engine/providers.ts`, `components/index.ts`, `primitives/icon`, `services/media.service.ts`, `refs/tailwind-angular` sidebar + `styles.css`, the ew-frontend `app.component.ts`, and these spec files) + ~20k writing (~80 KB: component ts/html/scss, a 43-test spec, a story, types) + ~40k for test/validation iterations. Under the 150k budget, but close - one builder. Proposed cut if it overruns: S5b as batch 2
- Mechanism: one builder (fits, no ask)
- Story (not a gate, manual feedback): `src/stories/menu.stories.ts` builds its route fixture from this repo's Storybook sidebar. Title prefixes are separators, components are dropdowns, and story exports are leaves. Placeholder titles (`name`, `Category 1`) are skipped. Variants: default, collapsed, with `handleAuth` hiding one group
- Boundary: `src/lib/` (`components/menu`, `shared`, `engine/providers`, `i18n`) and `src/stories/menu.stories.ts`. `src/app/` is untouched.
- Settled mid-build: `DynamicComponentEntry` resolves through `.constructor` property; `window.matchMedia` mocked with `matches: true` in rail-specific tests C29 and C37; `TestMenuHostComponent` uses signal for `collapsed` input in zoneless environment; `ToastColor` type union in `types.ts` simplified to `ElementColor | string` for JSDoc catharsis parser compatibility.
- Abandoned: None
- Boundary (fix round 1): `src/lib/components/menu/**`, `src/stories/menu.stories.ts`, `src/tailwind.css` (menu utilities only), `src/lib/i18n/data/{en,pt}.json` (`menu.*` only), `src/lib/shared/types.ts` (`ToastColor` revert only), `workdocs/ai/specs/features/menu/checks.md` (Handoff lines only), `workdocs/ai/specs/features/menu/REPORT.md`.
- Settled mid-build (fix round 1): Reverted `ToastColor` to `ElementColor | (string & Record<never, never>)` and restored `@typedef {string} ToastColor`; outer `.group` wrapper element resolves F1 panel hover/focus delay and width expansion; `openGroupIds` set avoids input item mutation (R11); childless separator renders plain non-interactive heading (R12); single constant `menu.fixed` label with `aria-pressed` (R14); separated route builder specs into `menu.builder.spec.ts` (C1-C9) and component specs into `menu.component.spec.ts` (C10-C43).
- Abandoned (fix round 1): None.
