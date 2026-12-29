# Menu components (`ngx-decaf-menu`)

Guide for LLM agents using these components. Read this before writing consumer code or
touching the component internals.

This folder ships three pieces: `DcfMenuComponent` (`ngx-decaf-menu`, the sidebar menu),
`DcfMenuListComponent` (the internal recursive tree renderer, not exported), and
`builMenu` (route table → `IDcfMenuItem[]` builder). The Ionic-native variant lives
in `../imenu` and extends `DcfMenuComponent`.

`fixedOnly` keeps the menu open and pinned on large screens and hides the pin button (shell:
`new ShellMenu({ fixedOnly: true })`). Small screens keep the drawer.

## What it is

Route-driven navigation menu. By default the tree is built from the Angular router config
(`builMenu`: label/icon/`activeWhen`/`separator` from `menu` route data; missing labels fall
back to the route path; a menu route with children defaults to a separator unless
`separator: false`; absolute URL join;
wildcard/redirect/parameterized/CRUD-segment routes excluded; duplicate URLs deduped
first-declared-wins). Explicit `items` bypass the router entirely. Supports
separators, dropdowns, leaf links, active-route highlighting, collapsed icon rail, pinning,
`menuHeader`, `menuTop`, `menuMain` and `menuFooter` content projection, sticky footer items (`footer: true`), and
ARIA keyboard disclosure navigation. Registered via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-menu
  [items]="menuItems"                  <!-- explicit IMenuItem[]; omit to build from routes -->
  [breakpoint]="1200"                  <!-- viewport where rail mode activates -->
  [collapsible]="true"                 <!-- exposes the pin/collapse control -->
  [(collapsed)]="isCollapsed"          <!-- two-way rail state -->
  [(fixed)]="isPinned"                 <!-- two-way pinned state -->
  [buildHandler]="buildFn"             <!-- optional route-to-menu builder -->
  [filterHandler]="routeFilter"        <!-- optional route filter; omit to keep every route -->
  [refreshHandler]="refreshFn"         <!-- optional refresh subscription -->
  [className]="'extra'"
  (navigateEvent)="onNavigate($event)" <!-- IMenuItem, leaf clicks only -->
>
  <div menuHeader class="p-4 font-bold">App Brand</div>
  <!-- Optional: renders above the item list inside the nav -->
  <div menuTop class="px-3">Top content</div>
  <!-- Optional: replaces the item list when present -->
  <div menuMain class="px-3">Custom content</div>
  <!-- Optional: replaces fallback footer: true items when present -->
  <div menuFooter class="px-4 py-2 text-xs">Custom Footer</div>
</ngx-decaf-menu>
```

The menu exposes three individual handler inputs: `buildHandler`, `filterHandler`, and
`refreshHandler`. It does not read `DECAF_MENU_CONFIG`. The shell reads `provideDecafMenu`
configuration and binds its build and refresh handlers to their matching inputs.

### Route filter sources and precedence

The `filterHandler` input controls menu filtering. Without a filter, every route is kept. The standalone menu
does not read global `provideDecafMenu({ handlers })` configuration.
The component applies the filter to routes before calling the build handler. Custom build
handlers receive already-filtered routes and never see the filter. No filter means routes pass
through unchanged.

```typescript
// Applied by DcfShellComponent; standalone menus ignore this provider.
provideDecafMenu({ handlers: { filter: routeFilter } });
```

```html
<!-- Standalone menu -->
<ngx-decaf-menu [filterHandler]="routeFilter" />
```

The shell reads global `provideDecafMenu({ handlers })` configuration and binds each handler to
the matching menu input. `ShellModel.menu.filterHandler` takes precedence over the global filter.
The model filter is a runtime function, so it requires a `ShellModel` instance; repository records
cannot serialize it.

```typescript
const shellModel = new ShellModel({ menu: new ShellMenu({ filterHandler: routeFilter }) });
```

```html
<ngx-decaf-shell [model]="shellModel" />
```

The header toggle reaches the menu via `NgxMenuService.register`
(`toggle(instanceId)` → `toggleExpanded()`).

### Behavior contracts

- **Active route tracking** (`applyActiveRoute`): exact leaf-URL match first (query/hash
  stripped), then `activeWhen` first-segment prefix match; the active leaf gets
  `aria-current="page"`, ancestors expand and carry the "contains active" classes. No match
  clears `aria-current` without touching group expansion.
- **Rail collapse** (at/above `breakpoint`, `collapsible` on): the control button runs the
  3-state cycle — collapsed rail → expanded unpinned → pinned → collapsed
  (`toggleCollapse`). Collapsed mode hides labels/chevrons via collapsed-hidden classes +
  group-hover reveal variants. Depth-0 groups render the `...` dots marker and put their
  translated label in `title` (never `aria-label`: the marker is a role-less decorative div);
  their children stay as clickable icon rows. Depth-0
  leaves and nested dropdowns keep their own icons; any item without an icon (leaf or dropdown)
  shows `MENU_FALLBACK_ICON` (`ti-file`) in the collapsed rail, and no icon while the menu is open.
- **Navigation auto-collapse**: at desktop width, an expanded unpinned rail collapses on
  `NavigationEnd` (covers history back/forward too); pinned or below-breakpoint menus are
  untouched; gated off with `collapsible: false`.
- **`toggleExpanded`** (header toggle): never pins. Expands a collapsed rail; collapses an
  expanded unpinned rail, releasing the pin.
- **Dropdowns are independent** — opening B does not close A. Collapsed/fixed toggles never
  touch dropdown open state.
- **Footer area (`footer: true`, `menuFooter`, `provideDecafMenu({ footer })`)**:
  - Keeping one `menuTree()` (build, filter, active route, group state, ids), items with
    `footer: true` (top-level or nested inside a group, or routes with `menu.footer: true`, copied
    by `builMenu`) lift into the sticky footer area (`menuTheme.footer`, capped at 50% panel height
    with internal scroll) while `mainItems()` scroll in `<nav>`; any group left with no children
    disappears.
  - Projecting content with the `menuFooter` attribute replaces the fallback `footer: true` item
    list; when `menuFooter` content is absent or conditionally off (`@if (x) { <div menuFooter> }`
    with `x` false), the footer falls back to `footer: true` items, and when neither exists, no
    footer area is rendered.
  - Through `DcfShellComponent`, `provideDecafMenu({ footer: MyFooterComponent })` projects the
    component via `ngComponentOutlet` into `menuFooter` (taking precedence over `footer: true`
    items). When `footer` is omitted, the shell renders fallback `footer: true` items.
- **`menuTop`**: content rendered at the top of the scrolling `<nav>`, before the item list and
  before `menuMain` when both are given. Its `data-menu-top` wrapper carries `menuTheme.top`
  (`contents`) so the content sits directly in the nav layout. Nothing given, or an `@if` that is
  off, leaves an empty wrapper that never counts as projected main content, so the item list
  stays. Keyboard navigation ignores it: its controls keep their own keys.
- **`menuMain`**: content that replaces the item list inside the scrolling `<nav>`; header and
  footer stay. Nothing given, or an `@if` that is off, keeps the list (checked on the rendered
  DOM, after each render). Menu keys ignore it; the rail (90px, widening on hover by CSS without
  changing `collapsed()`) does not restyle it.
- **Keyboard nav** (ARIA disclosure): applies only when focus is on a menu item (projected
  `menuFooter` controls keep their own arrow/Home/End keys). ArrowDown/Up move between visible
  items across main and footer and stop at the ends; Home/End jump across both; ArrowRight
  opens/focuses first child; ArrowLeft closes/focuses parent toggle; Escape closes the containing
  group.
- **Every `collapsed` change emits one `SidebarToggle` window event** with
  `detail.collapsed`.
- **Media handling**: `matchMedia('(min-width: <breakpoint>px)')`; below it
  `collapsed`/`fixed` reset to false and the collapse button disappears.
- **Borders**: the panel edge, header and footer lines use `border-gray-200 dark:border-gray-800`,
  matching the shell header bottom border in both palettes.
- **Framework-agnostic**: zero `ion-*` elements or `@ionic/angular` imports (asserted).

## Gotchas (do not regress)

- **Async builds are sequence-guarded** (`buildSeq`): a slower stale build must never
  overwrite a newer one's tree (C27), and a failed refresh keeps the previous items and logs
  exactly once (C26). Do not remove the guards.
- **`isInitialized` gates handler-change rebuilds**: handler inputs swapped before first
  init are just recorded; after init a change triggers `refresh()` only while `items` is
  unset. Explicit `items` always bypass the build pipeline (C20).
- **Expansion state initializes per item**: `expanded: true/false` wins; otherwise
  separators default open, dropdowns default closed.
- **Focus ring + motion-reduce classes are contract-tested** (C41) — keep them on new
  interactive elements.
- **No window resize listener** — viewport awareness is exclusively the `matchMedia`
  effect, torn down on destroy (C32).
- **The imenu subclass redeclares `items`/`filterHandler`/`collapsed`/`fixed`/`refreshing`** because
  Angular drops parent-declared signal inputs from the compiled subclass def — see the
  imenu README before touching those fields.

## Tokens

The look is token-driven (`DESIGN.md`, side menu paragraph); override a value on `:root` or any
ancestor, never with CSS over the component.

- Colours: `--dcf-menu-background`, `--dcf-menu-text`, `--dcf-menu-hover`, `--dcf-menu-active`
  (defaults: page background and text, hover text at 5%, active text at 9%; resting rows 72% of the
  text). Hover and active rows share the same wash as the imenu.
- Widths: `--dcf-sidebar-width-expanded` (240px open, hover and focus-within expansion included).
  This component keeps its own 90px rail (`w-[90px]`).
- Sizes derive from `--dcf-control-height` (36px): rows 8/9 (footer rows at least 1), collapse
  button height 1, row icon and arrows 7/18, header icon 4/9; labels are `text-sm`. Separator
  group titles (`separatorButton`, `separatorHeading`) are one step down (`text-xs`, derived from
  `--dcf-font-size` exactly like `text-sm`) and take `mt-3` above every group except the first
  entry of its list; `separatorSection` carries no own margin, so the collapsed rail marker keeps
  its spacing. Row height, weight, colour, chevron and paddings stay unchanged.

## Testing

Specs: `menu.component.spec.ts` (C7–C46: rendering, a11y wiring, active-route rules, handler
precedence, async/error/sequence guards, refresh subscription teardown, collapse states,
hover classes, keyboard nav, public-API/engine registration), `menu-footer.spec.ts` (footer
items including nested `footer: true` extraction, `builMenu` flag copy, empty omission,
conditional `menuFooter` fallback, projected-control key passthrough, active route, keyboard
traversal on both `menu` and `imenu`, rail focus label reveal, filtering, navigation, projection
override, shell config component), `menu.builder.spec.ts` (C1–C9:
route tree transformation rules). Run:

```bash
npm run test:fast -- --include="**/menu.component.spec.ts" --include="**/menu-footer.spec.ts" --include="**/menu.builder.spec.ts"
```

Stories: `src/lib/components/menu/menu.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-menu [theme]="{ panel: 'custom-class' }">…</ngx-decaf-menu>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.

Slot notes: icon slots (`itemIcon`, `railIcon`, `topIcon`, `chevron`, `separatorChevron`) carry the
font size and the glyph is `1em`, so a size override is a text-size utility. The rail uses
`railIcon` and the header collapse button `topIcon`, so `itemIcon` does not reach them. `itemsInset`
is the horizontal inset of the main and footer lists, `nestedList` the inset of nested lists (no
guide line), and `railItem` makes a row square and centred in the collapsed rail. `header` keeps the
open inline padding (`px-3`); an override replaces it (in the imenu rail it is set back to 0).
