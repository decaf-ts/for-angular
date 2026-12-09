# Analysis — `DcfShellComponent` (app shell layout) — living document

Started 2026-09-28. Update this file as the design evolves; prompts in this folder build from it.
Related: `.specs/features/uiroutes/analysis-uiroutes-2026-09-28.md` (the shell is the layout route of
`@UiRoute`), reference app `/home/demerson/development/pdm/decaf/decaf-ts/web-page` (read-only).

## 1. Reference: how web-page does it

- `WebApp` model (`@uimodel('app-web-app')`) holds the chrome configuration (locale, logo, nav);
  records are seeded per locale in a repository (`SiteService`).
- `WebAppLayoutComponent` is the **routed** layout (route parent `''` with `children`): reads the
  `WebApp` model and draws the chrome with its **own template** + `<router-outlet>`. It does not go
  through the renderer.
- All child routes load the same agnostic page component.

## 2. Decisions

1. **Shell = routed layout component** in the lib: `DcfShellComponent`
   (`src/lib/components/structure/shell/`, selector `ngx-decaf-shell`). It is the component of the
   `@UiRoute` layout parent (`loadComponent` + `children`). Template file (`templateUrl`), not inline.
2. **Configuration is a model, not inputs scattered in the app**: `ShellModel` with nested
   `ShellMenu` and `ShellHeader` models. Field names mirror the inputs of the components they
   drive, so the template maps them 1:1.
3. **Menu items stay route-driven** (`DecafRoute.menu` → `buildMenuFromRoutes`). The model holds only
   configuration, never the item list (difference from web-page's `nav: Section[]`).
4. **The outlet lives in the shell's own template** (`<ion-router-outlet>`), never inside a component
   created by the renderer (a dynamically created outlet depends on the route injector — avoidable
   risk).
5. **`ion-app` stays outside**, in `app.component` (`<ion-app><ion-router-outlet /></ion-app>`): single
   Ionic root, wraps the root outlet, hosts overlays (modal/toast/popover/menu). The shell is loaded
   inside that outlet.
6. **Model source**: no `modelId` → `new ShellModel()` with class defaults (no persistence needed);
   with `modelId` (route `data.modelId`) → read from the repository (per tenant/locale, like web-page).
   Seeds are never generated (project rule).
7. **Menu visibility per route**: `showMenu: false` in route data hides the lateral menu inside the
   shell. `NgxMenuService.visible()` resolves the deepest defined `data.showMenu` of the active route
   (default `true`), walking `router.routerState.snapshot` from the root (L-069: a root service must
   not inject `ActivatedRoute`).
8. With `children`, a `@UiRoute` never expands as CRUD: there `model`/`modelId` are the layout's
   configuration (rule to add to the uiroutes provider).

## 3. Model shape (target)

One file `src/lib/components/structure/shell/ShellModel.ts` holds `ShellModel` and its nested classes
(`ShellMenu`, `ShellHeader`, `ShellLogo`) — no separate model files (user, 2026-09-28). Logo is a nested `ShellLogo`, not flat fields (user, 2026-09-28). `DcfShellComponent` extends `DcfModelDirective` (user, 2026-09-29).

| Model | Field | Default | Drives |
| ----- | ----- | ------- | ------ |
| `ShellModel` | `id` (pk) | `'main'` | record identity when read from a repository |
| | `menu` | `new ShellMenu()` | imenu + split pane |
| | `header` | `new ShellHeader()` | `ngx-decaf-header` |
| | `logo` | `new ShellLogo()` | `ngx-decaf-logo` (`logoSrc`, `logoSrcDark`, `iconSrc`, `title`, `subtitle`) |
| `ShellMenu` | `when` | `'(min-width: 1200px)'` | `ion-split-pane [when]` |
| | `glassEffect` | `true` | `ngx-decaf-imenu [glassEffect]` |
| `ShellHeader` | `showSearch` | `true` | header `[showSearch]` |
| | `showThemeButton` | `true` | header `[showThemeButton]` |
| | `showLangButton` | `'icon'` | header `[showLangButton]` |
| | `searchBreakpoint` | `'xl'` | header `[searchBreakpoint]` |

Collapsed/fixed rail state stays in `NgxMenuService` (`collapsed`, `fixed` signals) — runtime state,
not configuration.

## 4. Expected behaviors

1. Renders split pane → imenu (with logo in `menuHeader`) + content column (header on top, outlet
   below), matching today's `app.component` shell visually (same layout rules as
   `src/app/app.component.scss`).
2. Without a model input/`modelId`, uses `ShellModel` defaults; every default equals today's shell.
3. Model fields reach the matching inputs; changing the model re-renders.
4. `NgxMenuService.visible()` false → imenu not rendered, content takes full width; true (default)
   → rendered.
5. Imenu `collapsed`/`fixed` two-way bound to `NgxMenuService` (as today).
6. Zero page-specific chrome; no `ion-app` inside.

## 5. Open points

- Repository-backed shell config per locale (web-page style) — needs a composite id or a
  locale-filtered read; deferred.
- Applying: replacing `app.component`'s inline shell with the routed `DcfShellComponent` depends on the
  uiroutes provider (`provideDecafRoutes`) — separate step.
- The current `app.component` `isLogged()` is ignored (will be replaced).

## 6. Log

- 2026-09-28 — created; prompt 1 = component + models + `NgxMenuService.visible()`, not applied.
- 2026-09-29: shell part 2 — `DcfShellComponent extends DcfModelDirective` (barrel cycle fixed in
  `model.directive.ts` by importing the toast directly). The shell is rendered by the root `AppComponent`
  (`src/app/shell/app.component.html` = `<ngx-decaf-shell>`), not as a layout route. With `showMenu: false`
  (`NgxMenuService.visible()` false) the shell hides both the imenu and the header (login).
