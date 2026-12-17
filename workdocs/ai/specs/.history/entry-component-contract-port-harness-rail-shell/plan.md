# Entry component contract port — harness-ui slice: rail and shell

**Approved**: 2026-12-16 - user: "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap rows 91 and 92 of the shared `entry-component-contract-port` inventory,
the first two `pending` in-scope rows in roadmap order after rows 89-90 (both `in spec`):
`HarnessRailComponent` (`ngx-decaf-harness-rail`) and `HarnessShellComponent`
(`ngx-decaf-harness-shell`), both added 2026-12-09 in `38baefae` and both in the `harness-ui`
entry's shared `shell/` folder. Together they are 486 lines (174 + 312), below the program's
1144-line solo benchmark, and they share no product file, so they take one spec with two
sequential component slices plus the shared-prose slice.

- `HarnessRailComponent` at `src/harness-ui/shell/harness-rail.component.ts` (174 lines; flat in
  the shared `shell/` folder): imports at 1-2 (`HarnessRailItem` from `'../types'`), class JSDoc at
  4-19, selector at 21, `OnPush` already declared at 23, inline template at 24-53, inline styles
  at 54-152 (13 blocks: `:host { display: block; height: 100% }` at 56-59, the rail/list/item/
  button/hover/focus/active/disabled/glyph/badge rules at 60-134, a `@media (max-width: 768px)`
  block at 135-145 and a `@media (prefers-reduced-motion: reduce)` block at 146-150), the class at
  154-174 with `items` at 156 (default `[]`), `label` at 158 (default `'Primary'`), the
  `itemActivated` output at 161 and the `activate` method at 168-173. The active state is the
  `[class.is-active]` binding at 32 with its rule at 108. No `.html`, no `.scss`, no `theme.ts`, no
  README, no `@Dynamic()`, no `IDecafComponent`, no testid. 15 `--dcf-alias-*` references with
  Canvas/CanvasText/Highlight/ActiveText fallbacks, 4 `color-mix` literals, no off-palette hex; no
  translated key (one English `label` input).
- `HarnessShellComponent` at `src/harness-ui/shell/harness-shell.component.ts` (312 lines; flat in
  the same `shell/` folder): selector at 23, `OnPush` already declared at 25, `host` metadata at
  26-35 (`class: 'harness-ui'`, `data-testid="harness-shell"`, the `data-sidebar`/`data-inspector`
  attributes and the `harness-shell--sidebar-hidden`/`--inspector-hidden`/`--inspector-drawer-open`/
  `--dock-hidden` state classes), inline template at 36-81 (the six projected regions, the
  `id="harness-shell-inspector"` inspector at 50-61, and the `@if (showInspector())` mobile
  backdrop/close/toggle block at 65-79 with the one existing testid `inspector-toggle` at 70),
  inline styles at 82-288 (23 blocks: `:host` with `display: block; height: 100%; color: var(...)`
  at 84-88, the grid at 89-107, the six region rules at 108-154, the four hidden-state host rules
  at 155-174, a `@media (max-width: 1280px)` overlay block at 175-197, a `@media (max-width:
  1024px)` rail-width block at 198-202 and a `@media (max-width: 768px)` drawer block at 203-286),
  the class at 290-312 with `showSidebar` at 292, `showInspector` at 294, `showDock` at 296 (all
  default `true`), `sidebarLabel` at 298 (`'Context'`), `inspectorLabel` at 300 (`'Inspector'`),
  `inspectorCloseLabel` at 301 (`'Close inspector'`, undocumented), the `mobileInspectorOpen` signal
  at 303 and the `toggleMobileInspector`/`closeMobileInspector` methods at 305-311. No `.html`, no
  `.scss`, no `theme.ts`, no README, no `@Dynamic()`, no `IDecafComponent`. 44 `--dcf-alias-*`
  references with Canvas/CanvasText fallbacks, 6 `color-mix` literals, no off-palette hex; no
  translated key (three English label inputs).
- Rail spec `harness-rail.component.spec.ts` (100 lines, 5 tests; imported from the barrel
  `@decaf-ts/for-angular/harness-ui`) selects `.harness-rail__button` at 25, `.harness-rail` at
  43/63, `.harness-rail__glyph` at 46, `.harness-rail__badge` at 51 and the `is-active` class at
  71. Shell spec `harness-shell.component.spec.ts` (260 lines, 13 tests) reads the inline
  stylesheet through `componentStyles()` at 43-45, selects `.harness-shell__*` at 77-82, 89-90,
  96-97, 177, 186, 195, 211 and 229, asserts the host classes `harness-ui`/`harness-shell--*` at
  104-107 and 117-147, the grid/breakpoint rules read from the source at 157-171, the toggle
  contract at 173-197, the drawer open/close and backdrop at 199-243 and the mobile style block at
  245-259.
- Rail story `src/stories/harness-ui/harness-rail.stories.ts` (78 lines, 4 exports - `Default` 48,
  `States` 50, `Empty` 55, the closing `Dark mode` 60-78; no play). Shell story
  `src/stories/harness-ui/harness-shell.stories.ts` (143 lines, 7 exports - `Default` 82,
  `SidebarHidden` 86, `InspectorHidden` 92, `DockHidden` 98, `CustomLabels` 104, `MobileDrawer`
  114-126 with the only play, the closing `Dark mode` 128-143); the `MobileDrawer` play selects
  host class `harness-shell--inspector-drawer-open` at 122 and
  `.harness-shell__inspector-drawer-close` at 123. Each story has a 3-test story spec (45 and 50
  lines) imported from the barrel.
- No in-repo production consumer: the only references to the tags and classes are
  `src/harness-ui/public-api.ts` (exports at lines 1-2), the two stories and their story specs.
  There is no app page hosting either component.

Neither component can be themed through the shared class-slot contract, registered through the
decaf dynamic registry, or follow the media service's dark palette like every other
contract-compliant component; the rail keeps a per-component reduced-motion block that the
styling skill replaces with the global guard; the shell keeps its layout state in `host` metadata
that the component skill forbids and its responsive rules in an inline stylesheet no theme slot
can reach; and their specs select the internal `.harness-rail__*`/`.harness-shell__*` classes.

When this ships, both components live in their own folder with the six contract artifacts, their
looks come from `theme.ts` slots with palette-only Tailwind classes in light and dark, they
register and react to the dark palette like the rest of the library, the shell's layout state is
an observable DOM contract (data attributes plus stable testids) instead of host metadata, their
specs prove the theme through the DOM and the breakpoints through the theme constant, their
stories keep every export with the closing `Dark mode`, the entry re-exports both from the folder
paths, and both READMEs document the API, behavior rules and gotchas.

## Shape

This reuses the contract pattern already implemented in `src/lib`, in the `agent` entry and in
every harness-ui slice delivered or in flight before this one (`workspaces/harness-file-preview/`,
`chat/harness-rewind-confirm/`, `chat/session-activities/`,
`providers/harness-provider-manager/`, `memory/` + `recovery/`, `chat/harness-decisions/` +
`chat/harness-plan-table/`, `projects/harness-scoped-credentials/` +
`projects/harness-scoped-integrations/`, `projects/harness-workspace-picker/`, `studio/`,
`workflow/`, `board/`, `graph/graph-canvas/` and the in-flight `shell/harness-breadcrumb/`):
external template and styles, `theme.ts` class slots, `IDecafComponent`, `@Dynamic()`, README and
the canonical story with the closing `Dark mode` story. The closest analogs are the delivered
`workspaces/harness-file-preview/` (theme contract, spec patterns) and `graph/graph-canvas/`
(responsive breakpoints as `max-[900px]:`/`max-[480px]:` utilities in the theme, asserted from the
theme constant because jsdom evaluates no media query). No new abstraction is introduced. The
rules that change an outcome stay in the component classes: the rail's disabled-item guard and
emission, the shell's visibility inputs and the mobile drawer state machine.

1. `HarnessRailComponent` (exists, flat) moves into `src/harness-ui/shell/harness-rail/` and
   renders through `harness-rail/harness-rail.component.html` (new), which binds the slots of
   `harness-rail/theme.ts` (new) and the `elementClass()` root string; its
   `harness-rail/harness-rail.component.scss` (new) holds only the current `:host` block
   (`display: block; height: 100%`).
2. `HarnessShellComponent` (exists, flat) moves into `src/harness-ui/shell/harness-shell/` and
   renders through `harness-shell/harness-shell.component.html` (new), which binds the slots of
   `harness-shell/theme.ts` (new), the `elementClass()` root string and the root state attributes
   that replace the `host` metadata; its `harness-shell/harness-shell.component.scss` (new) holds
   only the current `:host` block's layout (`display: block; height: 100%`; the text colour moves
   to the root slot).
3. `src/harness-ui/public-api.ts` (exists) re-exports lines 1-2 from the folder paths; line 3
   (breadcrumb) belongs to the in-flight rows 89-90 and is never touched here.
4. Both components gain the contract surface: `@Dynamic()`, `IDecafComponent` (`className`,
   `uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), the media-service dark toggle
   inside `untracked`, and the additive stable testids; the rail's `is-active` state class becomes
   the `buttonActive` theme slot; the shell's host state classes become `data-sidebar`,
   `data-inspector`, `data-dock` and `data-drawer` attributes on the root element.
5. The shell's responsive layout becomes theme utilities: the four-column grid (rail 64px,
   sidebar 264px, main flexible, inspector 336px; rows 52px/1fr/auto, the regions placed with
   explicit grid lines) with the literal inclusive-boundary `max-[1281px]:` (three columns,
   inspector a fixed overlay), `max-[1025px]:` (56px rail) and `max-[769px]:` (single column
   topbar/main/rail) variants; the sidebar and inspector track widths are the literal custom
   properties `--dcf-harness-shell-sidebar-width`/`--dcf-harness-shell-inspector-width` (with
   their current fallbacks, the 1280-and-below sidebar column reading the property so the
   collapse still applies) read by the grid, and the hidden inputs zero them through the state
   slots while the region itself renders `hidden`.
6. out: the same selectors, inputs, outputs, signals, computed and method surfaces, the same
   projection selectors, ARIA roles and wiring, DOM order and English input defaults; the additive
   testids, the `dcf-` hook classes, the state attributes and the folder paths are the new
   observable surface.

```mermaid
flowchart LR
    A["HarnessRailComponent (exists, moves)"] --> B["shell/harness-rail/harness-rail.component.html (new)"]
    B --> C["shell/harness-rail/theme.ts (new)"]
    A --> D["shell/harness-rail/harness-rail.component.scss (new)"]
    E["HarnessShellComponent (exists, moves)"] --> F["shell/harness-shell/harness-shell.component.html (new)"]
    F --> G["shell/harness-shell/theme.ts (new)"]
    E --> H["shell/harness-shell/harness-shell.component.scss (new)"]
    I["src/harness-ui/public-api.ts (exists)"] --> A
    I --> E
    J["stories/harness-ui/harness-rail.stories.ts (exists)"] --> A
    K["stories/harness-ui/harness-shell.stories.ts (exists)"] --> E
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - the selectors, the rail's `items`/`label` inputs, `itemActivated` output and `activate` method, and the shell's `showSidebar`/`showInspector`/`showDock` inputs, three label inputs, `mobileInspectorOpen` signal and toggle/close methods keep their names, types and behavior; only the file locations, the styling source and the hook surface change |
| stored data | nothing to migrate - both components are presentational projections over caller-supplied `HarnessRailItem` arrays and projected content regions; no shape changes |
| readers | `src/harness-ui/public-api.ts` re-exports both components from their folder paths (lines 1-2); the moved specs, the shell story's `MobileDrawer` play and the two story specs select the new testids and state attributes instead of the old classes; the stories keep their export sets and the closing `Dark mode` |

Data: none - both components render caller-supplied data and projected content; the only stored
shape is `HarnessRailItem` in `src/harness-ui/types.ts`, which does not change.

## Surface

None - nothing is consumed outside: no route, service, fetch or persisted shape is added. The
selectors `ngx-decaf-harness-rail` and `ngx-decaf-harness-shell`, the exported class names, every
input/output/signal/method and the rendered behavior keep their names and types. The only
public-contract detail that moves is the module path of both classes, which the entry re-exports
unchanged and every in-repo importer reaches through the barrel; the additive testids, the state
attributes and the `dcf-` hook classes are the new hook surface.

## Landing

None - no persisted schema, no new dependency and no package-naming change; the `theme.ts`
pattern, `@Dynamic()`, `IDecafComponent`, the secondary entry, the state-attribute convention and
the stable-testid convention already exist in the repository.

## Criteria

### S1: HarnessRailComponent (P1)

The rail reaches the contract layout, styling source and registration contract without changing
its behavior, and its spec and story select stable hooks.

**Acceptance Criteria**

1. The system SHALL place `HarnessRailComponent` in `src/harness-ui/shell/harness-rail/` with
   `harness-rail.component.ts`, `harness-rail.component.html`, `harness-rail.component.scss`,
   `theme.ts`, `harness-rail.component.spec.ts` and `README.md`; the flat
   `src/harness-ui/shell/harness-rail.component.{ts,spec.ts}` SHALL be gone and
   `src/harness-ui/public-api.ts:2` SHALL export the class from
   `./shell/harness-rail/harness-rail.component`.
2. The component SHALL render through `templateUrl` and `styleUrl` and SHALL carry no inline
   `template:` or `styles:` property and no `host` metadata; the `.scss` SHALL hold only the
   current `:host` block (`display: block; height: 100%`) and no component class rule, media query,
   keyframes block or colour declaration; the media rules the template needs SHALL live in
   `theme.ts` as `max-[769px]:` utilities (the inclusive 768px boundary; Tailwind's `max-[Npx]`
   variant is strict, so the boundary carries one pixel above it).
3. The `theme.ts` module SHALL expose `IHarnessRailTheme` and `harnessRailTheme`
   (`as const satisfies`) with the 7 scalar slots `root`, `list`, `item`, `button`,
   `buttonActive`, `glyph` and `badge`; every hook class SHALL carry the `dcf-harness-rail` prefix
   (`dcf-harness-rail`, `dcf-harness-rail__button`, `dcf-harness-rail__button--active`, ...);
   `buttonActive` SHALL repeat every base class of `button`, keep the active surface on hover
   (`hover:bg-primary-50 dark:hover:bg-primary-500/[0.12]`) and add the active weight; the
   component SHALL expose `protected readonly theme: IHarnessRailTheme = harnessRailTheme`; the
   component spec SHALL walk every slot through the rendered DOM, reading each class string from
   the theme constant and never hardcoding it.
4. The component SHALL keep its public contract: selector `ngx-decaf-harness-rail`; the `items`
   input (default empty array) and the `label` input (default `'Primary'`); the `itemActivated`
   output of `HarnessRailItem`; the `activate(item)` method; the kept `OnPush` strategy (already
   declared, never added or removed by this port); the class and member JSDoc SHALL stay current;
   and the 5 existing behavior tests SHALL stay.
5. The rail's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values, zero
   `color-mix` literals, zero Canvas, CanvasText, Highlight, ActiveText, GrayText, Mark or
   LinkText keywords, zero `--dcf-alias-*` fallbacks, zero project-authored `is-active` class and
   zero relative `src/lib` imports; every colour SHALL be a Tailwind palette utility with its
   `dark:` counterpart in the same class string, muted text the AA-safe
   `text-gray-500 dark:text-gray-400` pairing, the surface `bg-white dark:bg-white/[0.03]`, the
   border `border-gray-200 dark:border-gray-700`, the active item the brand pair
   `bg-primary-50 text-primary-500 dark:bg-primary-500/[0.12] dark:text-primary-400`; the buttons
   SHALL keep the 44px square hit area and
   `focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2
   focus-visible:outline-primary-500 dark:focus-visible:outline-primary-400`; the per-component
   `prefers-reduced-motion` block SHALL be deleted (the global guard owns it) while the colour
   transition stays; the narrow layout SHALL stay horizontal and space-around via
   `max-[769px]:` utilities (the inclusive 768px boundary).
6. The template SHALL keep the labelled `nav [attr.aria-label]="label()"`, the `ul role="list"`,
   one `li` per item, the `button type="button"` with `[disabled]="item.disabled"`,
   `[attr.aria-current]="item.active ? 'page' : null"`,
   `[attr.aria-label]="item.ariaLabel || item.label"` and the click handler, the `aria-hidden`
   glyph showing `item.icon` or the label's first letter (uppercase via CSS), and the badge shown
   only when it is neither `null`, `undefined` nor `''`; SHALL add the 6 static testids
   `harness-rail` (nav), `harness-rail-list`, `harness-rail-item` (every item),
   `harness-rail-button` (every button), `harness-rail-glyph` and `harness-rail-badge`; the active
   state SHALL be the `buttonActive` slot instead of `is-active`; no project-authored id exists,
   so no `dcf-` id work.
7. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
   defaulting to `dcf-harness-rail-<generated value>`, a `locale` model, a `refreshing` model, an
   `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining the root
   slot with caller classes; the component SHALL carry `@Dynamic()`; and it SHALL toggle
   `AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()` inside
   `untracked`; the spec SHALL add the theme-contract, `IDecafComponent`-surface and dark-mode
   tests (analog: `harness-file-preview.component.spec.ts:69-82`, `:86-92` and `:214-303`).
8. The system SHALL update the rail's consumers and docs: the moved spec SHALL select the new
   testids instead of `.harness-rail__*` and assert the active state through the `buttonActive`
   slot; `src/stories/harness-ui/harness-rail.stories.ts` SHALL keep its 4 exports (`Default`,
   `States`, `Empty`, `DarkMode` with the closing `Dark mode`) and its 3-test story spec SHALL
   stay unchanged; no file SHALL import the flat path; and the folder SHALL carry `README.md`
   documenting what it is, the Consumer API, the behavior contracts, the data-testid contract, the
   English `label` default (no library translation key is added), gotchas and the scoped spec
   command.

### S2: HarnessShellComponent (P1)

The shell reaches the contract layout, styling source and registration contract without changing
its regions, visibility behavior or mobile drawer, and its spec and story select stable hooks.

9. The system SHALL place `HarnessShellComponent` in `src/harness-ui/shell/harness-shell/` with
   `harness-shell.component.ts`, `harness-shell.component.html`,
   `harness-shell.component.scss`, `theme.ts`, `harness-shell.component.spec.ts` and
   `README.md`; the flat `src/harness-ui/shell/harness-shell.component.{ts,spec.ts}` SHALL be gone
   and `src/harness-ui/public-api.ts:1` SHALL export the class from
   `./shell/harness-shell/harness-shell.component` while the breadcrumb line 3 stays untouched.
10. The component SHALL render through `templateUrl` and `styleUrl` and SHALL carry no inline
    `template:` or `styles:` property and no `host` metadata; every state class and attribute the
    host carried SHALL be bound on the template root; the `.scss` SHALL hold only the current
    `:host` layout (`display: block; height: 100%`) and no component class rule, media query,
    keyframes block or colour declaration (the host text colour moves to the root slot).
11. The `theme.ts` module SHALL expose `IHarnessShellTheme` and `harnessShellTheme`
    (`as const satisfies`) with the 13 scalar slots `root`, `sidebarTrackHidden`,
    `inspectorTrackHidden`, `rail`, `topbar`, `sidebar`, `main`, `inspector`, `inspectorDrawer`,
    `dock`, `toggle`, `close` and `backdrop`; every hook class SHALL carry the
    `dcf-harness-shell` prefix; the `root` slot SHALL carry the literal four-column/three-row grid
    reading `var(--dcf-harness-shell-rail-width, 64px)`,
    `var(--dcf-harness-shell-sidebar-width, 264px)`,
    `var(--dcf-harness-shell-inspector-width, 336px)` and
    `var(--dcf-harness-shell-topbar-height, 52px)`, with the literal inclusive-boundary
    `max-[1281px]:`, `max-[1025px]:` and `max-[769px]:` variants (one pixel above 1280/1024/768,
    since Tailwind's `max-[Npx]` variant is strict) for three columns plus the fixed inspector
    overlay, the 56px rail and the single column topbar/main/rail with sidebar, inspector and dock
    hidden and the toggle visible; the 1280-and-below sidebar column SHALL read
    `var(--dcf-harness-shell-sidebar-width, minmax(220px, 248px))` so the collapse works at every
    width; `sidebarTrackHidden`/`inspectorTrackHidden` SHALL zero their track through the same
    custom property; `inspectorDrawer` SHALL repeat the base `inspector` classes without the
    mobile hide; the component SHALL expose `protected readonly theme: IHarnessShellTheme =
    harnessShellTheme`; the spec SHALL walk every slot through the rendered DOM from the theme
    constant and SHALL assert the three breakpoint variant literals from the constant (jsdom
    evaluates no media query; the `graph-canvas.component.spec.ts:530-531` precedent).
12. The component SHALL keep its public contract: selector `ngx-decaf-harness-shell`; the inputs
    `showSidebar`, `showInspector` and `showDock` (default `true`), `sidebarLabel` (`'Context'`),
    `inspectorLabel` (`'Inspector'`) and `inspectorCloseLabel` (`'Close inspector'`); the
    projection selectors `[harnessRail]`, `[harnessTopbar]`, `[harnessSidebar]`, the default
    content in the `main` region, `[harnessInspector]` and `[harnessDock]`; the
    `mobileInspectorOpen` signal and the toggle/close methods; the kept `OnPush` strategy (already
    declared, never added or removed by this port); the class and member JSDoc SHALL stay current
    (`inspectorCloseLabel` gains its missing one); and the 13 existing behavior tests SHALL stay.
13. The shell SHALL preserve its layout behavior in the theme utilities: at widths above 1280px
    the four-column grid with the rail spanning all rows, the topbar spanning the remaining
    columns, and the dock spanning the remaining columns; at 1280px and below three columns with
    the inspector a fixed overlay; at 1024px and below a 56px rail; at 768px and below the single
    column topbar/main/rail with the sidebar, inspector and dock hidden; `showSidebar=false` and
    `showInspector=false` SHALL collapse the matching track to zero and hide the region, and the
    three inputs SHALL compose in any combination like today; `showDock=false` SHALL hide the
    footer and collapse its row; the inspector toggle SHALL render only when `showInspector` is
    true, carry `aria-controls="harness-shell-inspector"` and an `aria-expanded` that follows the
    drawer, and SHALL open/close the drawer at 768px and below only; the drawer SHALL close from
    the close button and from the `aria-hidden` backdrop.
14. The shell's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values,
    zero `color-mix` literals, zero Canvas, CanvasText, Highlight, ActiveText, GrayText, Mark or
    LinkText keywords, zero `--dcf-alias-*` fallbacks and zero relative `src/lib` imports; every
    colour SHALL be a Tailwind palette utility with its `dark:` counterpart in the same class
    string (canvas `bg-gray-50 dark:bg-gray-950`, chrome regions
    `bg-white dark:bg-white/[0.03]`, borders `border-gray-200 dark:border-gray-700`, text
    `text-gray-900 dark:text-white`, the mobile backdrop `bg-black/40` as in
    `harness-rewind-confirm`); the toggle and close button SHALL carry the
    `focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2
    focus-visible:outline-primary-500 dark:focus-visible:outline-primary-400` ring and the 44px
    toggle hit area; no per-component `prefers-reduced-motion` block is added.
15. The template SHALL keep the six projected regions in their current order with the same
    semantic elements (`nav` rail wrapper, `header` topbar, `aside sidebar` with its aria label,
    `main` default content, `aside inspector` with its aria label and the
    `id="harness-shell-inspector"`, `footer dock`), the close button with
    `[attr.aria-label]`/`[attr.title]` from `inspectorCloseLabel()`, the `aria-hidden` backdrop
    and the toggle block inside `@if (showInspector())`; SHALL add the 9 static testids
    `harness-shell` (root), `harness-shell-rail`, `harness-shell-topbar`, `harness-shell-sidebar`,
    `harness-shell-main`, `harness-shell-inspector`, `harness-shell-dock`,
    `harness-shell-inspector-close`, `harness-shell-inspector-backdrop` and keep the existing
    `inspector-toggle` (10 hooks in total); the root SHALL carry `data-sidebar`/`data-inspector`/`data-dock`
    (`'open' | 'closed'`) and `data-drawer` (`'open' | 'closed'`) replacing the
    `harness-shell--*` host state classes; the `harness-ui` marker class SHALL be dropped (nothing
    else references it); no project-authored id beyond the existing inspector id is added.
16. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
    defaulting to `dcf-harness-shell-<generated value>`, a `locale` model, a `refreshing` model,
    an `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining the
    root slot, the active track-collapse slots and caller classes; the component SHALL carry
    `@Dynamic()`; and it SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from
    `NgxMediaService.isDarkModeSignal()` inside `untracked`; the spec SHALL add the
    theme-contract, `IDecafComponent`-surface and dark-mode tests.
17. The system SHALL update the shell's consumers and docs: the moved spec SHALL select the new
    testids and state attributes instead of `.harness-shell__*` classes and the host classes, and
    SHALL stop reading the component source (`componentStyles()` is removed); the
    `MobileDrawer` play in `src/stories/harness-ui/harness-shell.stories.ts` SHALL keep its
    gestures, re-pointing `.harness-shell__inspector-drawer-close` to
    `harness-shell-inspector-close` and the host class assertion to `data-drawer="open"`; the
    story SHALL keep its 7 exports and its closing `Dark mode`, and its 3-test story spec SHALL
    stay unchanged; no file SHALL import the flat path; and the folder SHALL carry `README.md`
    documenting what it is, the Consumer API, the region and state contracts, the data-testid
    contract, the English label defaults (no library translation key is added), gotchas and the
    scoped spec command.

### S3: entry README, evidence, roadmap and gates (P1)

The two components are proven by the contract gate, the deterministic specs and the recorded gate
commands, with the shared prose files and the series guide kept current.

18. The entry `src/harness-ui/README.md` SHALL name `HarnessRailComponent`
    (`shell/harness-rail/`) and `HarnessShellComponent` (`shell/harness-shell/`) among the
    components converted to the `theme.ts` contract while keeping the remaining-inline parity
    statement true; the edit SHALL be additive on this slice's sentence and SHALL NOT reword or
    revert another slice's statement.
19. The evidence index SHALL record the scoped lib unit run, lint, the spec typecheck, the lib
    typecheck, both contract-gate modes and the parent roadmap gate with their exit status at the
    reviewed HEAD.
20. The shared roadmap rows 91 and 92 SHALL read
    `in spec entry-component-contract-port-harness-rail-shell` in `roadmap.md` (status and spec
    column) and in `evidence/inventory.tsv` (status column); row 90 SHALL stay the
    command-palette/breadcrumb spec's, row 93 SHALL stay outside this spec, and at the reviewed
    HEAD
    `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` and
    `node workdocs/ai/specs/features/entry-component-contract-port-harness-rail-shell/check-harness-rail-shell-contract.mjs`
    SHALL exit 0 in default mode and in `--contract` mode.
21. The scoped lib unit run SHALL pass the moved rail and shell specs (18 behavior tests plus the
    theme-contract, `IDecafComponent`-surface and dark-mode tests) and their two 3-test story
    specs, and the lint gate and the two TypeScript gates SHALL pass.

## Out of scope

| Excluded | Why |
| --- | --- |
| gen-ui rows (102-104, 110-121) and every other harness-ui or gen-ui row | They follow from the roadmap; this is the last harness-ui slice and the next spec continues with the first pending gen-ui row |
| Rows 89-90 (`HarnessCommandPaletteComponent`, `HarnessBreadcrumbComponent`) and their spec | In flight; this spec never edits their export line, spec folder or files |
| The graph editor rows (`src/diagrams/components/graph/**`) | Program scope excludes the graph editor (owner decision 2026-12-16, "nao pow, nao inclui graph!") |
| Renaming the selectors, class names, inputs, outputs, signals or methods | They are the proven public contract |
| Changing `HarnessRailItem` or `src/harness-ui/types.ts` | The port preserves the type contracts |
| Changing `shell/harness-destinations.ts` or `shell/session-grouping.ts` | Pure helper modules with their own specs; not components |
| Adding i18n catalog keys | Neither component translates; the label inputs keep their English defaults and no `harness.*` key is added |
| Adding `ChangeDetectionStrategy.OnPush` | Both components already declare it; POLICY 2026-12-16 keeps it optional and this port keeps it |
| Any app page or route | Neither component has an app consumer; nothing in `src/app` is touched |
| Running the full lib suite, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped lib run, lint and the two typechecks settle this delivery |
| Screenshots or capture files | POLICY 2026-12-16: no before/after screenshots |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Two components in this spec | Rows 91 and 92 only (486 lines combined) | Rows 91 and 92 are the next two `pending` in-scope rows and both sit below the program's 1144-line solo benchmark; they share no product file | n |
| Folder layout | Both flat components move into their own folders under `shell/` (`shell/harness-rail/`, `shell/harness-shell/`) | The roadmap rule moves a flat component into `<area>/<name>/`; `harness-destinations.ts` and `session-grouping.ts` stay flat in `shell/` | n |
| Theme shape | Rail 7 scalar slots (`root`, `list`, `item`, `button`, `buttonActive`, `glyph`, `badge`); shell 13 (`root`, `sidebarTrackHidden`, `inspectorTrackHidden`, `rail`, `topbar`, `sidebar`, `main`, `inspector`, `inspectorDrawer`, `dock`, `toggle`, `close`, `backdrop`); no record and no union-keyed map | Derived rule by rule from the two current stylesheets (rail 13 blocks, shell 23 blocks); the rail's hover/focus/disabled rules fold into `button`, `is-active` becomes `buttonActive`; the shell's hidden-state host rules become two track slots, the drawer becomes one variant slot, and no colour or layout is keyed on a union | n |
| Layout track collapse | Literal geometry custom properties (`--dcf-harness-shell-*`) read by the root grid, zeroed by the track-hidden slots | Composes the three independent inputs without an 8-entry layout record duplicating the breakpoint variants in every entry; the custom properties are geometry only and carry a `dcf-` prefix | n |
| Brand colour mapping | Canvas/CanvasText/ActiveText and the alias fallbacks map to `gray-*` surfaces/text, `primary-*` focus and the active brand pair; no new colour | Settled from code precedent (delivered rows 80-88, `harness-rewind-confirm`, `graph-canvas`) and the styling skill's palette; no owner question | y |
| Additive testids | Rail 6, shell 10 (the existing `inspector-toggle` is kept); no dynamic testid | The specs and the shell story play select the old classes today; stable testids keep every gesture proven | n |
| Shell state contract | `data-sidebar`/`data-inspector`/`data-dock`/`data-drawer` on the root replace the `harness-shell--*` host state classes and the `harness-ui` marker | The component skill forbids `host` metadata and the `dcf-` prefix rule retires project-authored `harness-*` selectors; nothing outside the shell spec and story reads those classes | n |
| Responsive proof | The spec asserts the three breakpoint variant literals from the theme constant | jsdom evaluates no media query and the contract forbids reading the component source; `graph-canvas.component.spec.ts:530-531` is the delivered precedent | n |
| `@decaf-ts/for-angular` counterpart | None with source | The reference checkout was searched on 2026-12-16 for both classes and tags; no component source exists (the roadmap records `saaskit: none`) | y |
| No neighbour gate relaxation | No neighbouring spec's gate pins row 91, row 92, row 93 or a rail/shell importer path | Every `check-*.mjs` was scanned and run on 2026-12-16: the only occurrence is the command-palette/breadcrumb gate's neighbour list `[88, 91]`, which requires only that row 91 is not assigned to *that* spec, and the assignment keeps it true | y |
| Translation keys | None added; the rail's `label` and the shell's three labels keep their English defaults | Neither component uses `DcfTranslatePipe` or a `harness.*` key today; adding keys would invent copy the consumer does not supply | y |

**Parallel safety.** The slice runs in this checkout, where rows 85-86 are being implemented (the
project-settings move and the projects-page edit are in the working tree) and rows 83-90 have
their specs written or in flight; S1 touches `shell/harness-rail/`, S2 touches
`shell/harness-shell/` plus `src/harness-ui/public-api.ts` lines 1-2, and S3 touches
`src/harness-ui/README.md` and the spec folder. Every shared-file edit is additive on this spec's
own lines and never rewords, reorders or reverts another slice's line.

**Open questions:** none blocking - the pairing, the folder layout, the theme shapes, the
track-collapse mechanism, the testids and the state attributes are recorded above and do not stop
the deliverable.

## Differences from the source

None - no visual design source binds this change; the current components are the evidence, and the
contract in `decaf-angular-component` plus the styling skill's palette define the target.

## Sources

- Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".
- Program scope, 2026-12-16: only harness-ui and gen-ui entries; the graph editor is excluded (owner: "nao pow, nao inclui graph!").
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate plus deterministic specs and the recorded gate commands; `OnPush` is not required on an existing component; the graph editor is excluded.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` rows 91-92, `evidence/inventory.tsv` rows 91-92, `check-roadmap.mjs`); the freshest sliced templates `entry-component-contract-port-harness-command-palette-breadcrumb/` (rows 89-90) and `entry-component-contract-port-harness-workspaces-page/` (row 88).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract, secondary-entry rules, no `[style.*]`, `references/theme-example.md`), `decaf-angular-styling` (the `dcf-` selector prefix, palette, dark, the global reduced-motion guard, the text-field focus pattern), `decaf-angular-storybook` (closing `Dark mode`, module JSDoc characteristics, plays), `decaf-angular-testing` (theme slot proof through the DOM).
- Current state: `src/harness-ui/shell/harness-rail.component.ts` (174 lines; imports 1-2, selector 21, `OnPush` 23, template 24-53, styles 54-152 with 13 blocks at 56, 60, 70, 79, 82, 100, 104, 108, 112, 116, 121, 135 and 146, class 154-174; `items` 156, `label` 158, `itemActivated` 161, `activate` 168-173; `is-active` 32/108; 4 `color-mix`; 15 `--dcf-alias-*`; Canvas 3, CanvasText 5, Highlight 2, ActiveText 1; no hex; no testid; no translated key), spec (100 lines, 5 tests; class queries 25, 43, 46, 51, 63, 71), story (78 lines, 4 exports; `Dark mode` 60-78; no play) and its 3-test story spec.
- Current state: `src/harness-ui/shell/harness-shell.component.ts` (312 lines; selector 23, `OnPush` 25, host metadata 26-35, template 36-81, styles 82-288 with 23 blocks at 84, 89, 108, 115, 125, 133, 139, 147, 155, 158, 161, 164, 167, 172, 175, 198, 203, 223, 242, 246, 258, 275 and 279, class 290-312; inputs 292/294/296, labels 298/300/301, `mobileInspectorOpen` 303, toggle 305-307, close 309-311; one testid `inspector-toggle` 70; 6 `color-mix`; 44 `--dcf-alias-*`; Canvas 7, CanvasText 8; no hex; no translated key), spec (260 lines, 13 tests; `componentStyles()` 43-45; class queries 77-97, 177, 186, 195, 211, 229; host-class assertions 104-147; media assertions 157-171 and 245-259), story (143 lines, 7 exports; `MobileDrawer` 114-126; `Dark mode` 128-143) and its 3-test story spec.
- Consumers: `src/harness-ui/public-api.ts:1` (shell export, moves) and `:2` (rail export, moves); the story modules (barrel imports); no app page, route or service imports either component.
- Unchanged dependencies: `src/harness-ui/types.ts:6` (`HarnessRailItemId`), `:13` (`HarnessRailItem`); `src/harness-ui/shell/harness-destinations.ts:163` (`buildHarnessRailItems`); `src/harness-ui/shell/session-grouping.ts`; `src/harness-ui/testing/harness-ui-testing.ts:54` (`createTranslateStub`), `:151` (`mountHarness`), `:168` (`harnessRoot`).
- Shared contracts and helpers: `src/lib/shared/interfaces.ts:187` (`IDecafComponent`); `src/lib/services/media/media.service.ts:39` (`NgxMediaService`, `isDarkModeSignal`, `toggleClass`); `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS: 'dcf-palette-dark'`); `src/lib/shared/helpers.ts:352` (`generateRandomValue`).
- Story utilities: `src/stories/utils/dark-mode.ts:1` (`darkModeTemplate`), `src/stories/utils/story-meta.ts:34` (`getStoryMeta`).
- Contract analogs: `src/harness-ui/workspaces/harness-file-preview/` (component `:346` `@Dynamic()`, `:352-353` template/style, `:355` interface, `:357` theme property, `:370-384` the contract members, `:387-390` the dark effect; spec `:69-82` media provider, `:86-92` `expectSlotRendered`, `:214-303` theme-contract/contract-surface/dark-mode tests); `src/harness-ui/graph/graph-canvas/theme.ts:22` and `:138`/`:168` (breakpoint variants as `max-[900px]:`/`max-[480px]:` utilities) with `graph-canvas.component.spec.ts:530-531` asserting them from the theme constant; `src/harness-ui/chat/harness-rewind-confirm/` (theme/HTML/testid/backdrop pattern).
- i18n catalogs: neither component renders a translated key today, so `src/lib/i18n/data/en.json` and `pt.json` are not touched; the rail `label` and the shell's three label inputs keep their English defaults.
- `@decaf-ts/for-angular` reference checkout: searched on 2026-12-16 for `HarnessRail`, `HarnessShell`, `harness-rail` and `harness-shell` across the checkout; no component source, matching the roadmap's `saaskit: none`.
