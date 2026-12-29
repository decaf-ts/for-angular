# DcfIMenuComponent (`ngx-decaf-imenu`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Ionic-native variant of the navigation menu: extends `DcfMenuComponent` and hosts the same
TailAdmin-style sidebar inside an `ion-menu` shell, gaining swipe gestures, overlay/reveal/
push transitions, side placement, split-pane integration and menu-controller control. All
menu pipeline behavior (route-driven tree, dropdowns, rail collapsing, pinning, keyboard
navigation) is inherited unchanged. Registered via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-imenu
  contentId="main-content"             <!-- required: id of the main ion-content/outlet -->
  [(collapsed)]="isCollapsed"          <!-- two-way rail state (inherited, redeclared) -->
  [(fixed)]="isPinned"                 <!-- two-way pinned state (inherited, redeclared) -->
  [items]="menuItems"                  <!-- explicit IMenuItem[]; omit to build from routes -->
  [filterHandler]="routeFilter"        <!-- filter input; omit to keep every route -->
  [menuId]="'my-menu'"                 <!-- ion-menu id; defaults to the instance id -->
  [type]="'overlay'"                   <!-- 'overlay' | 'reveal' | 'push' -->
  [side]="'start'"                     <!-- 'start' | 'end' -->
  [swipeGesture]="true"
  [disabled]="false"
  [autoCloseOnNavigate]="true"         <!-- close drawer on leaf navigation (mobile) -->
  [glassEffect]="false"                <!-- glass on the hover/focus-opened menu over the page (host class dcf-imenu-glass) -->
  [collapsible]="true"
  [breakpoint]="1200"
  [collapseButtonPosition]="'inline'"   <!-- 'inline' (default) | 'below' -->
  (navigateEvent)="onNavigate($item)"
>
  <div menuHeader class="p-4 font-bold">App Brand</div>
  <!-- Optional: renders above the item list inside the nav -->
  <div menuTop class="px-3">Top content</div>
  <!-- Optional: replaces the item list when present -->
  <div menuMain class="px-3">Custom content</div>
  <!-- Optional: replaces fallback footer: true items when present -->
  <div menuFooter class="px-4 py-2 text-xs">Custom Footer</div>
</ngx-decaf-imenu>
```

For a persistent desktop sidebar, place it inside an `ion-split-pane`. The shared header
button drives it via `NgxMenuService` (`toggleExpanded()` by instance id).

### Route filter sources and precedence

The inherited `buildHandler`, `filterHandler`, and `refreshHandler` inputs configure menu behavior.
Without a filter, every route is kept. A standalone imenu does not read global
`provideDecafMenu({ handlers })` configuration.
The component applies the filter to routes before calling the build handler. Custom build
handlers receive already-filtered routes and never see the filter. No filter means routes pass
through unchanged.

```typescript
// Applied by DcfShellComponent; standalone menus ignore this provider.
provideDecafMenu({ handlers: { filter: routeFilter } });
```

```html
<!-- Standalone imenu -->
<ngx-decaf-imenu contentId="main-content" [filterHandler]="routeFilter" />
```

The shell reads global `provideDecafMenu({ handlers })` configuration and binds each handler to
the matching input. `ShellModel.menu.filterHandler` takes precedence over the global filter. The
model filter is a runtime function, so it requires a `ShellModel` instance; repository records
cannot serialize it.

```typescript
const shellModel = new ShellModel({ menu: new ShellMenu({ filterHandler: routeFilter }) });
```

```html
<ngx-decaf-shell [model]="shellModel" />
```

### Behavior contracts

- **Two modes split by `breakpoint`** (`matchMedia min-width`, default 1200): below it the
  component is a drawer — leaf clicks and completed navigations (`NavigationEnd`, history
  popstate included) close it through `MenuController.close` when `autoCloseOnNavigate`;
  header-toggle requests call `MenuController.toggle`. At/above it the inherited rail
  pipeline runs: pane-mode effect keeps the menu open in place (`open(false)`), and the
  pin/collapse/hover behavior applies.
- **Pin control runs the 3-state cycle** (inherited `toggleCollapse`): expanded-unpinned →
  pinned → collapsed rail → expanded-unpinned.
- **Desktop hover and keyboard focus behavior** (unpinned rail only): `mouseenter` expands after
  `IMENU_HOVER_OPEN_DELAY` (200 ms) by writing the real `collapsed` state; `mouseleave`
  collapses after `IMENU_HOVER_CLOSE_DELAY` (1000 ms) only when `relatedTarget` is set —
  leaving the window keeps the rail open. The close timer does not collapse while a
  `:focus-visible` element inside the panel holds focus (a text box does; a clicked button does
  not), and pointer re-entry cancels a pending close. Keyboard `focusin` on the collapsed rail
  expands immediately (ignoring pointer clicks so the 3-state pin cycle stays intact), and
  `focusout` leaving the panel collapses it back unless the pointer is hovering over it; when
  focus is lost without a target the decision waits one zero-delay timer tick, so an element removed by a
  panel content swap schedules the hover close instead of collapsing at once.
- **The scrollbar of the item list and of the footer** is transparent until the menu is hovered or
  holds keyboard focus; its space stays reserved so the icons do not move. Touch devices and
  forced-colors mode keep it visible. Size and shape come from `assets/main.no-core.scss`.
- **A completed navigation collapses the hover/focus-expanded rail** even with the pointer still
  over the panel — expansion writes real state, not CSS.
- **Collapsed rail renders every group** (no `inert`), so all icons stay clickable. Depth-0
  groups render a `...` dots marker carrying the translated group label; their children stay as
  icon rows. Nested dropdowns keep their own icon; any item without an icon shows
  `MENU_FALLBACK_ICON` (`ti-file`) in the collapsed rail and no icon while the menu is open.
- **Slots**: `menuHeader` projects into the header brand row; `menuTop` projects above the item
  list; `menuFooter` projects into the
  sticky bottom footer area, falling back to `footer: true` items from the single route/item
  tree whenever `menuFooter` is unprojected or conditionally off (or omitted entirely when empty).
- **`menuTop`**: content at the top of the scrolling `<nav>` (before the item list and before
  `menuMain` when both are given). Its `data-menu-top` wrapper carries `menuTheme.top`
  (`contents`) and never counts as projected main content, so the item list stays; its controls
  keep their own keys.
- **`menuMain`**: content between header and footer that replaces the item list (footer items
  stay); nothing given, or an `@if` that is off, keeps the list. It sits inside the scrolling
  `<nav>` (labelled "main navigation"), so it scrolls like the list and the footer stays pinned.
  Menu arrow/Home/End keys ignore it: its controls keep their own keys and Tab order. The rail
  does not hide or restyle it (`--dcf-sidebar-width`, 48px, horizontal overflow clipped): the content reads
  `NgxMenuService.collapsed()` / `fixed()` (bridged by the shell; a standalone menu uses its own
  `[(collapsed)]` / `[(fixed)]`) or styles with `:host-context(.dcf-collapsed)`.
- **Footer items & shell config**: items/routes marked `footer: true` (top-level or nested,
  lifting nested items out and dropping groups left empty) render in the sticky
  footer area, stay visible while main items scroll, collapse to icon-only in the rail (revealing
  labels on hover/focus), track active routes, honor `filterHandler`, participate in `nav`/footer
  ARIA keyboard navigation (while projected `menuFooter` controls keep their own keys), and emit
  `navigateEvent` + mobile drawer auto-close. In
  `DcfShellComponent`, `provideDecafMenu({ footer: MyFooterComponent })` renders a custom
  component via `ngComponentOutlet` inside `menuFooter`, replacing fallback items.
- **`hoverable`** (default `true`; shell: `new ShellMenu({ hoverable: false })`): `false` removes the
  hover and focus expansion. The desktop menu is then only open (pinned, pushing the page) or closed
  (48px rail, in the flow), switched by the button. It starts open unless a saved choice says closed, which also holds after a reload and on the way back from the drawer.
  Rail items keep their `title` and `aria-label`. The mobile drawer does not change and `fixedOnly` wins.
  With `hoverable: false` the button icon points left when open and right in the closed rail.
- **Collapse button position** (`collapseButtonPosition`, default `inline`): `inline` keeps the
  icon-only button on the logo row when open (pinned or expanded) and, in the 48px rail, places
  it over the logo's place — the pointer does not reveal it, it fades in as the menu opens; keyboard focus does, and on devices
  without hover the button stays visible. `below` keeps the stacked labelled button under the
  logo. The header keeps one height in the rail and when open; `fixedOnly` and the mobile
  drawer render no button.
- **Borders** (`borders`, default `all`): `top` is the line under the logo, `bottom` the line above
  the footer, `all` both, `none` neither; the vertical edge between menu and page always stays,
  except in the shell inset mode.
  With `collapseButtonPosition = 'inline'`, `all` resolves to `bottom` (the line under the logo
  would not align with the page header); an explicit `top` is respected. A hidden line turns
  transparent without removing its width, so items and footer never move.
- **Outputs**: `navigateEvent: IMenuItem` on leaf click (inherited).
- **Shipped structural CSS**: the package's `assets/main.scss` carries the split-pane
  pane/drawer/collapsed rules a Tailwind-first consumer needs (no Ionic global stylesheets):
  desktop pane as fixed overlay (min-width 1200px), `--dcf-sidebar-width` (48px) collapsed rail, `--dcf-sidebar-width-mobile` (288px) drawer,
  rail label/chevron hiding and icon centering. While collapsed the split-pane main page
  clears the rail with its own margin (`:has`-keyed, with the rail easing); pinned
  pushes the content in the flow and the expanded unpinned pane stays an overlay, so neither
  reserves a margin. Every rule is scoped under `ngx-decaf-imenu`
  inside `ion-split-pane`, and every state rule keys on the classes this component binds on the
  `ion-menu` (`dcf-collapsed`, `dcf-fixed`) — never on a consumer-side class.

## Gotchas (do not regress)

- **Parent-declared signal inputs are redeclared on purpose** (`refreshing`, `collapsed`,
  `fixed`, `items`, `filterHandler`): the compiled subclass def only carries inputs declared in its own
  source, so Angular silently drops template bindings for parent-declared inputs. Removing
  the overrides breaks every two-way binding on this component.
- **Never close the ion-menu on the desktop pane**: Ionic hides closed menus by parking
  their content off-screen, which empties the rail. All controller `close` calls are gated
  by `!isMatchingBreakpoint()` (asserted by C5.1).
- **The pane-mode effect opens with `open(false)`** (no animation) — a desktop pane must
  never slide in from the closed park position on load.
- **`contentId` binding is `[contentId]="uid() || contentId()"`** in the template — the
  instance `uid` wins when set; be aware when debugging shell wiring (C1 asserts the
  consumer-supplied `contentId` reaches the ion-menu when `uid` is empty, the default).
- **`toggleExpanded` below the breakpoint never touches `collapsed`/`fixed`** — it only
  toggles the drawer via the controller (asserted by C12).

## Tokens

The look is token-driven (`DESIGN.md`, side menu paragraph); override a value on `:root` or any
ancestor, never with CSS over the component.

- Colours (read where used, so any ancestor works): `--dcf-menu-background` (default
  `--dcf-background-color`), `--dcf-menu-text` (default `--dcf-text-color`; focus ring and strong
  text), `--dcf-menu-hover` (default text at 5%), `--dcf-menu-active` (default text at 9%). Resting
  rows and icons take 72% of the text over the background.
- Widths (set on `:root` or above the split pane: the page margin and the host `--width` read them):
  `--dcf-sidebar-width` (48px rail), `--dcf-sidebar-width-expanded` (240px open), `--dcf-sidebar-width-mobile`
  (288px drawer below 1200px).
- In the shell inset mode (`ShellModel.inset`, desktop only) the docked menu takes
  `--dcf-shell-inset-frame-color` instead of `--dcf-background-color` and loses its vertical edge; a
  `--dcf-menu-background` you set still wins.
- Sizes derive from `--dcf-control-height` (36px): rows 8/9 (footer rows at least 1), header
  button and rail item 1, row icon and arrows 7/18, header and rail icon 4/9, logo 2/3; labels
  are `text-sm`; separator group titles are `text-xs` and take `mt-3` above every group except
  the first entry of its list (shared menu list renderer).

## Glass, rail and theme change

- `glassEffect` shows glass only on the collapsed menu opened over the page by hover or keyboard focus (clear,
  `blur(14px) saturate(1.2)`); with `--dcf-menu-background` set it is a 60% mix of it, still see-through. Docked beside the page (pinned or rail) the menu is flat and opaque, filled with
  `--dcf-menu-background` (default `--dcf-background-color`). The drawer below the breakpoint keeps its 85% tint.
- The rail reserves the same scrollbar space on both sides (4px bar), so its items sit on the logo axis, also
  while the list scrolls. Firefox scrolls the rail without a bar.
- The panel and the `ion-menu` animate only width, margin and transform; colours change with the theme at once.
  `NgxMediaService` crossfades the whole page when the user changes the theme.

## Testing

Spec: `imenu.component.spec.ts` (C1–C12) — ion-menu shell wiring, inherited tree rendering
through `ngx-decaf-menu-list`, `menuHeader` projection, leaf click → navigate + controller
close (and its opt-out), desktop never-closes rule, collapsed two-way bridge
(`w-[var(--dcf-sidebar-width)]`/`w-[var(--dcf-sidebar-width-expanded)]`), navigation drawer close below breakpoint, hover debounce open/
close rules, navigation auto-collapse of the hover-expanded rail, collapsed-rail icon
groups + separator dots, and header-toggle split by breakpoint, plus the shipped-CSS contract
tests (the pane/drawer/collapsed rules in `assets/main.scss`). Run:

```bash
npm run test:fast -- --include="**/imenu.component.spec.ts"
```

Story: `src/lib/components/imenu/imenu.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-imenu [theme]="{ panel: 'custom-class' }">…</ngx-decaf-imenu>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.

Slot notes: icon slots (`itemIcon`, `railIcon`, `topIcon`, `chevron`, `separatorChevron`) carry the
font size and the glyph is `1em`, so a size override is a text-size utility. The rail uses
`railIcon` and the header collapse button `topIcon`, so `itemIcon` does not reach them. `itemsInset`
is the horizontal inset of the main and footer lists while open, `nestedList` the inset of nested
lists (no guide line), and `railItem` makes a row square and centred in the collapsed rail.
