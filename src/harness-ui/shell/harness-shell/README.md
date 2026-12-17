# HarnessShellComponent (`ngx-decaf-harness-shell`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Presentational application shell for the harness workspace (`src/harness-ui`, entry
`@decaf-ts/for-angular/harness-ui`). It projects content into six named regions (rail, topbar,
sidebar, main, inspector, dock) over a CSS grid that collapses to a topbar/main/rail layout on
narrow viewports. The sidebar, inspector and dock visibility are inputs; the mobile inspector is a
drawer toggled by a labelled button, closed from its close button and its backdrop. Styling comes
from `harnessShellTheme` (`theme.ts`); the component implements `IDecafComponent`, carries
`@Dynamic()` and OnPush, and follows the media service's dark palette.

## Consumer API

```html
<ngx-decaf-harness-shell
  [showSidebar]="true"                 <!-- sidebar region on/off; default true -->
  [showInspector]="true"               <!-- inspector region and mobile toggle; default true -->
  [showDock]="true"                    <!-- dock region on/off; default true -->
  [sidebarLabel]="'Context'"           <!-- sidebar accessible name; default 'Context' -->
  [inspectorLabel]="'Inspector'"       <!-- inspector and toggle label; default 'Inspector' -->
  [inspectorCloseLabel]="'Close inspector'"  <!-- close button label; default 'Close inspector' -->
  [className]="extra"                  <!-- appended to the root slot -->
  [enableDarkMode]="true"              <!-- follows NgxMediaService.isDarkModeSignal() when true -->
>
  <nav harnessRail>...</nav>
  <header harnessTopbar>...</header>
  <aside harnessSidebar>...</aside>
  <main>...</main>                      <!-- default projection -->
  <aside harnessInspector>...</aside>
  <footer harnessDock>...</footer>
</ngx-decaf-harness-shell>
```

| Member | Kind | Contract |
| --- | --- | --- |
| `showSidebar` / `showInspector` / `showDock` | inputs, default `true` | Each hides its region and collapses its grid track (inspector also renders the mobile toggle). |
| `sidebarLabel` / `inspectorLabel` / `inspectorCloseLabel` | inputs | English accessible names applied to the regions, the toggle and the close button. |
| `mobileInspectorOpen` | protected signal | Drawer state; the template exposes it as `data-drawer`. |
| `toggleMobileInspector` / `closeMobileInspector` | protected methods | Drawer open/close used by the toggle, the close button and the backdrop. |

`uid` defaults to `dcf-harness-shell-<generated value>`, and `locale`, `refreshing` and
`enableDarkMode` complete the `IDecafComponent` surface. The only project-authored id is the
stable `harness-shell-inspector` the toggle targets with `aria-controls`.

## Region and state contracts (do not regress)

- Region order and elements stay: `div` rail wrapper (`nav` is the projected content), `header`
  topbar, labelled `aside` sidebar, `main` default content, labelled `aside` inspector with
  `id="harness-shell-inspector"`, `footer` dock.
- The root carries `data-sidebar`, `data-inspector`, `data-dock` and `data-drawer` as
  `'open' | 'closed'`; they replace the old `harness-shell--*` state classes. There is no
  `harness-ui` marker class.
- `showSidebar=false` / `showInspector=false` zero their grid track through
  `--dcf-harness-shell-sidebar-width` / `--dcf-harness-shell-inspector-width` and render the region
  `hidden`; `showDock=false` renders the dock `hidden`. The three inputs compose.
- The grid tracks read `--dcf-harness-shell-rail-width` (64px, 56px at 1024px and below, with a
  `var()` fallback), `--dcf-harness-shell-sidebar-width` (264px), `--dcf-harness-shell-inspector-width`
  (336px) and `--dcf-harness-shell-topbar-height` (52px); a consumer may override the properties,
  the fallbacks keep the current layout.
- Above 1280px: four columns (rail spans all rows; topbar and dock span the remaining columns).
  At 1280px and below: three columns with the inspector a fixed overlay; the sidebar column reads
  `var(--dcf-harness-shell-sidebar-width, minmax(220px, 248px))`, so `showSidebar=false` collapses
  it at every width. At 1024px and below: 56px rail. At 768px and below: single column
  topbar/main/rail, sidebar/inspector/dock hidden, toggle visible.
- **Breakpoints are inclusive at 1280 / 1024 / 768px** and are expressed as the `max-[1281px]:`,
  `max-[1025px]:` and `max-[769px]:` utilities: Tailwind's `max-[Npx]` variant is strict
  (`width < Npx`), so each boundary carries one pixel above it. Never rewrite them to
  `max-[1280px]:` and friends — that switches the responsive layout one pixel early.
- The toggle renders only when `showInspector()`, carries `aria-controls="harness-shell-inspector"`
  and an `aria-expanded` that follows the drawer; the drawer closes from the close button and from
  the `aria-hidden` backdrop.

## Data-testid contract

Static testids only; no dynamic testid and no id beyond the inspector's:

- `harness-shell` (root), `harness-shell-rail`, `harness-shell-topbar`, `harness-shell-sidebar`,
  `harness-shell-main`, `harness-shell-inspector`, `harness-shell-dock`, `inspector-toggle`,
  `harness-shell-inspector-close`, `harness-shell-inspector-backdrop`.

## English defaults and translation

`sidebarLabel`, `inspectorLabel` and `inspectorCloseLabel` keep their English defaults. The
component renders no library translation key: no `translate` pipe is used and no `harness.*`
catalog key is added. A consumer that needs another language binds the three inputs itself.

## Gotchas

- **Hook classes are the `dcf-` contract**: `dcf-harness-shell` and its `__*` slots live in
  `theme.ts`; the old flat classes and flat file path are gone. Import the class from the entry
  (`@decaf-ts/for-angular/harness-ui`) or
  `harness-ui/shell/harness-shell/harness-shell.component`.
- **The backdrop exists only while the drawer is open**: its slot keeps the `hidden` /
  `max-[768px]:block` pair, so presence is gated on `mobileInspectorOpen()` instead of stacking a
  display reset with a display state. Do not always-render it.
- **The inspector switches class sets**: closed is `theme.inspector` (mobile hide), open is
  `theme.inspectorDrawer` (no mobile hide). Never merge both strings on one binding.
- **No `src/lib` relative imports** in production code; import library symbols from
  `@decaf-ts/for-angular`.

## Spec

`harness-shell.component.spec.ts` proves the 13 behaviors (six-region projection, labels,
visibility inputs, state attributes, grid and breakpoint utilities, toggle, drawer open/close and
backdrop), every theme slot through the DOM, the `IDecafComponent` surface and the dark-palette
reaction; the story spec proves the seven stories.

```bash
npm run test:fast -- --include='**/shell/harness-shell/harness-shell.component.spec.ts' --include='**/harness-shell.stories.spec.ts'
```
