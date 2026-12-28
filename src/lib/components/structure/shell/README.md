# DcfShellComponent

`DcfShellComponent` (`ngx-decaf-shell`) renders the shared app shell: Ionic split pane, route-driven
`ngx-decaf-imenu`, shared header, and router outlet. It contains no `ion-app`; the application root
owns the single Ionic root element.

## Current app wiring

The demo shell is rendered by `src/app/app.component.ts` / `src/app/app.component.html`, outside the `AppRoutes` route table.
`AppRoutes` contains only route declarations decorated with `@uiroutes()` and `@uipage()` (plus optional `@uiguard()`). Do not
describe the shell as a route parent. The shell component remains available to applications that
choose to host it around their outlet. The demo passes
`new ShellModel({ inset: true, menu: new ShellMenu({ hoverable: false }) })`.

## Inputs and behavior

`model` accepts a `ShellModel` instance or registered name; `modelId` can request a repository
record; `className` adds classes to the content column. `ShellModel.inset` (default `false`)
switches the desktop split pane to the inset panel mode described below. The resolved `shellModel()` feeds nested
menu/header/logo inputs. `ShellLogo.iconSrc`, `logoSrc` and `logoSrcDark` are optional with no default: when absent, `ngx-decaf-logo` uses the `logo` of the environment given to `provideDecafEnvironment`, then the built-in Decaf assets (see the logo README). ShellMenu fields `fixedOnly`, `hoverable` (`true` default), `collapseButtonPosition` (`'inline'` default, `'below'`) and `borders` (`'all'` default, `'all' | 'none' | 'top' | 'bottom'`; inline resolves `all` to `bottom`) forward
to the hosted `ngx-decaf-imenu` menu. `NgxMenuService.visible()` controls the menu, while
`NgxMenuService.headerVisible()` controls the header independently. Route `showMenu` and
`showHeader` flags resolve from the deepest active route that defines each flag; both default to
visible, and `showHeader` does not depend on `showMenu`.

The header buttons follow `NgxMenuService.operation()` and `modelId()`, read from the active route:

- An operation (`:operation` param or a fixed `data.operation`) shows the back button. The menu
  button is hidden with it, except on `read` without an id.
- The menu button shows only below `ShellMenu.when`.

`ShellHeader({ mobileOnly: true })` hides the header while the side menu is always visible
(`ShellMenu.when`), keeping it on small screens for the menu toggle. Theme and language buttons are
hidden with it on large screens, and so is the back button.

A `modelId` read pins the inherited operation to `read`. If no repository resolves, the model
class defaults remain. Async writes stop after destruction.

`NgxMenuService.collapsed()` / `fixed()` persist the explicit user choice (pin cycle and header
toggle) in `NgxStorage` (`dcf-menu-state`) and restore it after a reload at desktop widths, also
with `hoverable: false` and on the way back from the mobile drawer. Hover,
focus, navigation auto-collapse, below-breakpoint resets and start-up defaults never overwrite the
saved choice; `fixedOnly` is unaffected.

On desktop the content clears the collapsed rail through `--dcf-sidebar-width` (see the imenu
README, `## Tokens`); override the menu colours and widths with tokens, no shell CSS needed.

## Inset mode

`ShellModel.inset: boolean = false` (default off: DOM classes, styles and measures are unchanged).
When on, and only while the split pane shows the desktop menu (`ShellMenu.when`, 1200px by
default; below it the mode does not exist and the page takes the whole screen):

- The split pane paints the frame (`--dcf-shell-inset-frame-color`: light gray-50, one palette
  step below the white page; dark gray-950, darker than the gray-900 panel) and carries
  `dcf-shell-inset`. The menu takes the same frame colour with no vertical edge (the horizontal
  `borders` lines stay); a consumer `--dcf-menu-background` still wins for the menu. A menu
  placed inside the page keeps the page background: the frame colour belongs to the side menu
  only.
- The page column (`.dcf-shell`, holding the header and the content outlet) becomes the panel:
  one gap around it (`--dcf-shell-inset-gap`, 0.5rem), page background, `--dcf-shell-inset-radius`
  (0.5rem) and a 1px ring in `--dcf-border-color`, clipped around the header. A faint dark shadow
  shows on the light palette only: on dark the ring and the lighter panel set it apart from the
  frame (owner decision: no light-coloured shadow there). Forced-colors mode drops the ring, so the
  panel gets a 1px `CanvasText` outline there.
- Every menu state keeps the gap: pinned (menu in the flow, gap on the four sides), collapsed
  rail (panel beside the rail with the same gap), hover-opened overlay (still the glass menu
  over the panel), `NgxMenuService.visible()` false (equal gap on the four sides), `fixedOnly`,
  `hoverable: false` and the small-screen drawer (which resets to the plain layout). The
  `margin-left` transition continues as before.
- The header stays inside the panel (including `mobileOnly` and hidden header); the `main` place
  and the default outlet render inside it. Modals, popovers, toasts and offcanvas overlays are
  unaffected (they render outside the split pane / in the top layer).

Override the three tokens on `:root` or above the split pane; no shell CSS is needed:

```scss
:root {
  --dcf-shell-inset-gap: 0.5rem;
  --dcf-shell-inset-radius: 0.5rem;
  --dcf-shell-inset-frame-color: var(--dcf-color-gray-0);
}
```

The frame is decoration (CSS paint only). Menu text and resting rows (72% of the text mixed over
the frame) keep at least 4.5:1 against the frame colour in both palettes (contract spec).

## Content places

```html
<ngx-decaf-shell>
  <div menuTop>Application bar above the menu list</div>
  <div menuMain>Application panel in the side menu</div>
  <div main class="flex h-full">
    <div class="relative flex-1"><ion-router-outlet /></div>
    <aside>Details</aside>
  </div>
</ngx-decaf-shell>
```

- `menuTop` reaches the hosted `ngx-decaf-imenu` and renders above its item list (and before
  `menuMain` when both are given); the item list stays, and it never lands in the main content.
- `menuMain` reaches the hosted `ngx-decaf-imenu` and replaces its item list, with or without a
  configured menu footer; an `@if` that is off brings the list back (see the imenu README).
- `main` replaces the content below the header. The application brings its own
  `ion-router-outlet` (import `IonRouterOutlet`); the shell then creates none. The outlet needs a
  positioned, sized parent. Unlike `menuMain`, an `@if` around `main` that is off does NOT bring
  the shell outlet back (Angular content fallback): keep the `main` element always present and
  put conditions inside it.
- The `main` attribute is not the `main` landmark. Keep it on a `div`: the routed `ion-content`
  already has `role="main"`, and `<main main>` would nest two landmarks.
- Both must be direct children of `ngx-decaf-shell`.

## Menu route filter

The shell reads global config from `provideDecafMenu({ handlers })` and binds `build`, `filter`, and
`refresh` to the three individual menu inputs. `ShellModel.menu.filterHandler` takes precedence over
the global filter. A standalone menu does not read global config. The shell model filter is a
runtime function, so it requires a `ShellModel` instance passed through `[model]`; repository
records cannot serialize it. The menu applies the filter before the build handler. Custom build
handlers receive filtered routes.

```typescript
// The shell binds these config handlers to individual menu inputs.
provideDecafMenu({ handlers: { filter: routeFilter } });
```

```html
<!-- Standalone menu configuration; global config is not read -->
<ngx-decaf-imenu contentId="main-content" [filterHandler]="routeFilter" />
```

```typescript
const shellModel = new ShellModel({
  menu: new ShellMenu({ filterHandler: routeFilter }),
});
```

```html
<ngx-decaf-shell [model]="shellModel" />
```

## Menu footer

`provideDecafMenu({ footer: MyFooterComponent })` renders `MyFooterComponent` via
`ngComponentOutlet` inside the menu's `menuFooter` slot (replacing any `footer: true` route items).
When `footer` is omitted, the shell leaves `menuFooter` unprojected so `footer: true` route items
render as fallback content. The footer component receives no inputs; inject `NgxMenuService` (for
`collapsed()` / `fixed()`) or style via `:host-context(.dcf-collapsed)`.

## Theme and specs

`shellTheme` defines `shell`, `shellFull`, `header`, and `content` slots. The shell spec asserts the
rendered structure, model updates, visibility bridge, state bridge, and each slot. Route visibility
resolution lives in `src/lib/services/menu/menu.service.spec.ts`; route shape lives in
`src/app/AppRoutes.spec.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-shell [theme]="{ shell: 'custom-class' }">…</ngx-decaf-shell>
```

The inset mode is a model option (`new ShellModel({ inset: true })`), not a theme slot; it adds
`dcf-shell-inset` to the split pane and rests on the `--dcf-shell-inset-*` tokens.

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
