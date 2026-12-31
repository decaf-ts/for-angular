# DcfHeaderComponent (`ngx-decaf-header`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Structural top-bar header for the app shell, built exclusively from this library's own
primitives — menu-toggle (via `NgxMenuService`), optional back button, title, `start`/`end`
projection slots, searchbar (hidden below a breakpoint), theme toggle and language toggle.
No Ionic component or service is imported. Implements `IDecafComponent` (no
`DcfBaseDirective` chain). Registered via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-header
  [title]="'Dashboard'"                <!-- rendered between the projection points -->
  [(showMenuButton)]="show"            <!-- model, default true -->
  [showBackButton]="true"              <!-- default false -->
  [(showThemeButton)]="showTheme"      <!-- model, default true -->
  [showLangButton]="'icon'"            <!-- false | 'icon' | 'full', default 'icon' -->
  [(showSearch)]="showSearch"          <!-- model, default true -->
  [searchBreakpoint]="'xl'"            <!-- 'always' | 'lg' | 'xl', default 'xl' -->
  [menuId]="'my-menu'"                 <!-- id passed to NgxMenuService.toggle; unset = sole menu -->
  [backButtonLink]="'/home'"           <!-- string route | function | unset (Location.back()) -->
  [className]="'extra'"
>
  <button slot="start">...</button>
  <button slot="end">...</button>
</ngx-decaf-header>
```

Built-in DOM order (fixed): menu toggle → back button → `slot="start"` → title →
`slot="end"` content → search → theme toggle → lang toggle. Note the search/theme group
renders before the projected `slot="end"` content.

### Behavior contracts

- **Menu toggle** delegates to `NgxMenuService.toggle(menuId())`; with no id registered the
  service toggles the sole registered menu. `DcfMenuComponent` registers itself under its
  instance id and exposes `toggleExpanded` — the button never decides pin state.
- **Inside a visible `ion-split-pane`** the menu toggle is hidden: at that width the side menu has
  its own pin button (and hover expansion when the menu is `hoverable`). A split pane with no side
  menu loses the toggle too.
- **Shell wiring**: `DcfShellComponent` drives both buttons from the active route operation
  (`NgxMenuService.operation()` / `modelId()`): any CRUD operation shows the back button and hides
  the menu button, except `read` without an id, which shows both.
- **Back button** resolves `backButtonLink` by type: function invoked as-is, string
  navigated via `Router.navigateByUrl`, unset restores the previous history entry via
  `Location.back()`.
- **Search visibility**: `hidden` below the chosen breakpoint (`xl` default matches the
  TailAdmin header, `lg` from 1024px, `always` renders at every width for narrow
  containers like docs canvases or split panes); capped at 430px width from `xl` up.
- **Lang toggle modes**: `false` hides it, `'icon'` renders the icon-only toggle,
  `'full'` renders a button showing the active language label; renders after the theme
  toggle.
- **Theming**: every color comes from the light/dark Tailwind tokens — the spec forbids
  hex/rgb literals and out-of-set Tailwind color utilities in the SCSS/HTML (C22).

## Gotchas (do not regress)

- **Do not reintroduce Ionic** — zero `ion-*` imports/elements is a design constraint of
  this structure component (sibling primitives own all interaction).
- **The searchbar inside the header ships with `showShortcutBadge` enabled** — the ⌘K
  behavior comes from the searchbar, not the header.
- **Projection order is load-bearing**: C25 asserts the full DOM order with both slots
  projected; inserting new built-ins requires updating that contract.
- **`backButtonLink` as a string must go through the Router**, not `Location` — the three
  modes are separately asserted (C11–C13).
- **In-flight changes**: this folder is under active work in another session — re-read the
  sources before editing internals.

## Testing

Spec: `header.component.spec.ts` (C1–C25 + theme contracts + one E2E-style case) — menu
button default/removal/toggle delegation, `NgxMenuService` registration semantics
(single/missing/second-call), back button default and link modes, title rendering, theme/
search toggles, slot ordering, color-literal ban, `IDecafComponent` shape, barrel exports,
and header theme slots. Run:

```bash
npm test -- --include="**/header.component.spec.ts"
```

Story: `src/lib/components/structure/header/header.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-header [theme]="{ header: 'custom-class' }">…</ngx-decaf-header>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
