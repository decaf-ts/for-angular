---
name: decaf-angular-pages
description: 'How to create ANY page or screen with Decaf in Angular. Use it for every page request, even a short one: "create a page", "create a dog breeds page", "new page", "new screen", "add a screen for X", "add a route", "add it to the menu", "side menu", "AppRoutes.ts". DEFAULT: a Decaf page model (model in src/app/models/<Name>PageModel.ts + handler in src/app/handlers + route in src/app/AppRoutes.ts, no page class); an Ionic page class (src/app/pages/<name>/<name>.page.ts) only when the user literally says Ionic. Covers page types, route keys and recipes, menu, i18n, component registration (static ngxProviders). Do NOT use for library components (decaf-angular-component) or pure styling (decaf-angular-styling).'
---
# decaf-angular-pages

## Default — no extra words needed

"Create a page X" means: **Decaf page model** (type A). Do not ask which pattern. Steps:

1. Copy [`references/page-model-template.md`](./references/page-model-template.md): smallest page (block 1) or page with sections (block 2), handler, route, i18n.
2. Write `src/app/models/<Name>PageModel.ts` (decorators: [`model-decorators.md`](../decaf-angular-renderer/references/model-decorators.md)).
3. If the page has state or actions: `src/app/handlers/<Name>Handler.ts` ([`handler-driven-state.md`](../decaf-angular-renderer/references/handler-driven-state.md)).
4. Add the route in the `children` of the menu group it belongs to in `src/app/AppRoutes.ts` (the demo feature routes live under the `features` group, so their URL is `/features/<name>`; [`route-declaration-variants.md` → Writing a route](./references/route-declaration-variants.md#writing-a-route-in-approutests)).
5. Add `menu.<key>` and every string to `src/assets/i18n/en.json` + `pt.json`.
6. Open the route live.

A form (model without repository): copy [`references/form-template.md`](./references/form-template.md). A model with repository (entity, CRUD): [`references/model-template.md`](./references/model-template.md). A modal: [`references/modal-template.md`](./references/modal-template.md).

Ionic page class (`src/app/pages/<name>/`) when the user says "Ionic", or when the page is too complex for a page model:

**When to use an Ionic page instead of a page model:** pages with very complex logic, that leave the engine patterns, or that need heavy customization are built as an Ionic page (`src/app/pages/<name>/`), so the library is not bent by override logic. Do not force them into a page model with handlers that work around the engine. The Ionic page still uses library components and models (render the model with `ngx-decaf-renderer` or bind a component such as `ngx-decaf-list` directly). Data shown by the page that must persist (list, create, edit) is a Decaf model + CRUD route (type C), still no page class.

## Required global skills — invoke before any edit

| Skill | Why |
| --- | --- |
| `angular` | Standalone pages, signals, routing conventions. |

Follow global naming rules in full: page class `XPage`, selector `app-x`, file `<name>.page.ts` (`.html`/`.scss` siblings when template/style grows; small pages keep inline `template`), `ChangeDetectionStrategy.OnPush`, `handle*` method prefix, i18n keys for every user-visible string.

## Page types — choose first

**Before anything else read [`references/page-types.md`](./references/page-types.md)**: three page types (A page model with no class, our default; B Ionic page class, accessory; C CRUD/form model route), where each piece lives, and runnable examples. **Type A (page model) is our default**; Ionic is an accessory (type B). The template below is type B only.

## Page template (type B, Ionic page class — accessory)

**A page model (type A) is copied from [`page-model-template.md`](./references/page-model-template.md). An Ionic page class starts from [`template.md`](./references/template.md): copy its three blocks, replace the `<name>`/`<Name>`/`<Title>` placeholders and delete OPTIONAL sections you do not use.** Template is the single place to adjust when page skeleton evolves — never re-derive shell from existing page by memory. Page scss born EMPTY (no page-level layout); hosted library components go in `imports` only, never listed in `providers` (self-register through `@Dynamic()`); app component rendered by tag goes once in route model's `static ngxProviders`.

## Page content: our components first

Decided while redoing `src/app/pages/scrum/scrum.page.html` (2026-11-19). Page built from library components; native element or hand-styled box needs a reason. Each component's API, bindings and gotchas live in ITS OWN `README.md` (`src/lib/components/<name>/README.md`): read before binding, record any new gotcha there, not here.

| Instead of | Use |
| --- | --- |
| `<button>` | `ngx-decaf-button` |
| `<input type="search">` | `ngx-decaf-searchbar` |
| `<input type="checkbox">` + `<label>` | `ngx-decaf-checkbox` |
| `<output>` / status text | `ngx-decaf-badge` |
| `<h2>` section headings | `ngx-decaf-card-title` (`ariaLevel="2"`; page title keeps default level 1. Never pass `role`: component has no such input, ignores it) |
| hint `<p>` / empty message | `ngx-decaf-empty-state` |
| hand-styled bordered/rounded/background box | `ngx-decaf-card` (never a new card style; see `decaf-code-smells` S1) |
| loading indicator | `ngx-decaf-spinner` (overlay `ngx-decaf-loading` is a different thing) |

Page-level rules:

- **Page SCSS stays empty.** Layout is Tailwind utility classes in template. Tailwind compiles only classes it
finds, so a new utility may need `core.css` rebuilt.
- **Imports** are component constructors, listed in page `imports` in same change as template. Import library symbols from the package: `@decaf-ts/for-angular` for the core library, `@decaf-ts/for-angular/<entry>` for a secondary entry (`/kanban`, `/scrum`, `/charts`...). (Inside the library repository itself, which has no package to import from, use the relative path to the defining file.)
- **Keep every `data-testid`** when restyling; stable hooks for specs and probes.
- **Do not rewrite page logic** when only template changes: handlers, signals and outputs in `.ts` stay.
- **Verify** with `npx ng build for-angular-app --configuration development` (template errors only show
there; `tsc` does not check templates) and, when a spec exists, `ng test for-angular-app --include`. Say plainly if page not opened in browser.
- `decaf-code-smells` lists recurring smells (hand-rolled card surface, bracketed literals, theme strings)
to check before and after writing a template.

## Page contract

<!-- prettier-ignore -->
| Rule | Notes |
| --- | --- |
| **Root shell**: `IonContent` with stable `data-testid` (`<name>-page`), content wrapped in `<ngx-decaf-container>` → `<ngx-decaf-card>` → `h1` with `data-testid="<name>-title"` (card+title is standard page header block) ||
| **Template and styles live in files**: pages hosting anything beyond a trivial line use `templateUrl` + `styleUrl`, never an inline `template:` string. New page SCSS starts empty; shared container/card own shell layout, following `template.md`. Preserve existing page-specific styles unless a visual change is requested. ||
| **Declare an app component once, in model that renders it**: APP component rendered by tag string (`@uielement('app-x')`, `item: { tag }`, modal opened by tag) needs ONE evaluated import. List it once, in model of route that renders it: `static ngxProviders = [AppXComponent];`. Always prefer a lazy model loader: route lists nothing, model module (and its imports) evaluated at route resolution from its own chunk. Eager form stays valid: constructor `model: XPageModel` plus `providers: [...XPageModel.ngxProviders]` (spread references model's list, not a second declaration; loader cannot use it because class not loaded when route declared). Never declare it twice: not in `app.config.ts` and a model, not in two models of one route (route model and view models), not when another listed component already imports or renders it. Components used only as static template children are not listed. | Rendering engine does NOT read `ngxProviders` (nothing in `src/lib` reads it): reference only keeps component's value import alive, so evaluating model module runs its `@Dynamic()` and registers selector. Remove property (or keep only an unused named import) and TypeScript drops import: component never loads (`No Component registered under <selector>`) |
| **Route**: add entry in `src/app/AppRoutes.ts` with `menu: { label: 'menu.<key>', icon: 'ti-*' }`. Prefer `DcfPageComponent` as route type for pages handled by default shell; use real dynamic `import()` in `loadComponent` only for custom page components. Do not statically import a custom page and wrap it in `Promise.resolve()`. Label is i18n KEY, never prose. | `menu` metadata feeds route-driven menu builder; default pages stay lazy through route transformation |
| **Lateral menu**: app root renders `DcfShellComponent`, whose imenu uses route-driven menu service. Declare menu metadata on route; no `MENU_PREVIEW_ITEMS` constant in current app root. Groups that belong to the primary navigation (e.g. the builders group) sit in the MAIN menu block with NO `footer: true`. The sticky footer holds the app's `AppMenuFooterComponent` (logout, always visible — no auth service, login writes the `loggedUser` window key via `setOnWindow` in `src/app/handlers/LoginHandler.ts` and the button clears it and navigates to `/login`), wired once through `provideDecafMenu({ footer, handlers })` in `src/app/app.config.ts`. For sticky footer items (`menu.footer: true`) or a custom `provideDecafMenu({ footer })` component, see [`references/menu-footer.md`](./references/menu-footer.md). | Check route menu metadata and visibility rules in `NgxMenuService` |
| **i18n**: page/menu/app strings go ONLY in APP catalogs — `src/assets/i18n/en.json` + `src/assets/i18n/pt.json` (en and pt always together). NEVER add page or menu keys to `src/lib/i18n/data/*.json`: that catalog holds COMPONENT translations only (owner rule, 2026-11-18). At runtime lib catalog is merge BASE, app catalog layered on top (`I18nLoader.getTranslation`), so key present in both is duplication, not mirroring. | `src/lib/i18n/Loader.ts` |
| **Import paths**: never `src/**` paths. Import library symbols from the package: `@decaf-ts/for-angular` for the core library, `@decaf-ts/for-angular/<entry>` for a secondary entry (`/kanban`, `/scrum`, `/charts`...). (Inside the library repository itself, which has no package to import from, use the relative path to the defining file.) | `npx tsc -p tsconfig.app.json --noEmit` |
| **Which components go in `static ngxProviders`** (owner rule, 2026-12-11): a tag needs ONE evaluated import to run its `@Dynamic()`. NEVER list what is already served: everything exported by `src/lib/components/index.ts` (the boot barrel, evaluated because `dynamic-components.ts` imports from it), the `DECAF_DYNAMIC_COMPONENTS` defaults, and whatever `provideDecafDynamicComponents(...)` receives in `app.config.ts`. LIST in the route root model's `static ngxProviders` everything else the route renders by tag — including tags used by child models: library components OUTSIDE that barrel, secondary entry points (`src/barcode`, `src/scrum`, `src/charts`, ...) and app components. Imports are named value imports (`import { DcfKanbanBoardComponent } from '@decaf-ts/for-angular/kanban'`): no side-effect `import '...'` for components, no `src/**`. (Inside the library repository: relative path to the defining file.) Declare once per route, in the route root model, even when a child model uses the tag; never list a component another listed component already imports and renders. A side-effect import that is not a component registration (e.g. a palette catalog) stays. Route `providers` key is unrelated to registration: route transformation forwards it verbatim to Angular's `Route.providers` (`src/lib/engine/routes.ts` `RouteReservedKeys`), which feeds route injector; keep registration in the model so the route stays lazy. `app.config.ts` keeps `{ provide: CPTKN, useValue: provideDecafDynamicComponents(...) }` and lists only components rendered outside every route (none is fine: `provideDecafDynamicComponents()` still boots engine and always merges base `DcfRendererComponent`, `DcfPageComponent`, `DcfToastComponent`, `DcfEmptyStateComponent`, `DcfLoadingComponent`). Never boot or register rendering engine imperatively in page or component code. | `src/lib/shared/dynamic-components.ts`; `src/lib/components/index.ts`; symptom of missing import: `No Component registered under <selector>` |
| **A component needed ONLY by app is created in app, never in library**: when a page or model route needs a helper component no consumer of library would use (host that makes a decorated tag swappable, controls row, text block for one demo page), create it under `src/app/components/<name>/` with `app-` selector (`app-chart-family`, `app-chart-controls`), `App<Name>Component` class, `theme.ts` for its classes, README and spec, following `card-title` and `switcher` there. Do NOT add it to `src/lib` or to a secondary entry point (`src/charts`, `src/calendar`, ...): library is external to application and application page must not change it to get composed. First look for a kit component that fits; when kit has a GENERIC gap (for example `ngx-decaf-card-description` had no `content` input while `ngx-decaf-card-title` did), fix kit component generically and backward compatibly instead of cloning it in app. Backward-compatible registries (`handlers`/`events` `model()`) and `input()` to `model()` switches on existing kit component are established model-route pattern and stay in library. If in doubt where new component belongs, ask owner before creating it (owner rule, 2026-11-24: four host components first landed in `src/charts`, had to be moved). | Symptom of breaking this: library entry points grow demo-only components that flow back upstream at merge; commit that moves them is `67823d49` |
| **Read-only dirs**: never touch `dist/`, `www/`, `node_modules/`, `.angular/` while wiring pages. | AGENTS.md read-only list |
| **Page-model routes**: `@uipage({ path, model })` uses model's `@uimodel` / `@uilistmodel` metadata unless active route view supplies `tag` or `model`. Form-only model has no list mode; model declaring an operation stays fixed-operation. View configuration accepts `views: { list, crud }` and top-level `list` / `crud` shorthands; shorthand fields override nested view fields, nested `props` merge key by key. | Route emits one merged `data.views`; DcfPageDirective selects list or CRUD and forwards it to independent renderer. |
| **Default page `fullscreen`**: `page: { fullscreen: true }` switches the width container to its fullscreen mode (`[fullscreen]="true"`, at least the viewport height); the card still wraps the renderer with its `card` size, only the card title is omitted. Default `false` (container + card + optional title). `page.className` is appended to the container in both modes. `ion-content` always fullscreen; input no longer drives it. | `src/lib/components/page/page.component.html` |
| **Forms are models with handlers**: screen's form is a decaf model (`@uimodel('ngx-decaf-crud-form', ...)`, `@uielement`, `@uichild`, `@uilayout`, `@uionrender`) plus an `NgxEventHandler` subclass holding behaviour, not a hand-written component full of template HTML. Keep a component only for what library cannot express in a model (live ref such as camera and its `capture()`, switching steps on one screen). When a hand-written form becomes a model, pixel-compare page before and after (same viewport). | `src/app/forms/LoginForm.ts` + `src/app/handlers/LoginHandler.ts`; consumer app: `KioskForms` + `KioskIdentifyHandler` / `KioskHandler` |
| **Models vs forms, and where they live**: MODEL has repository link and `@pk()`/`@id()` (persisted) and lives in `src/app/models` (Alfred domain models in `src/app/models/alfred`); FORM has no `@pk()`/`@id()` (no repository) and lives in `src/app/forms`, class named like file in PascalCase (`UserDataForm`, not `user-data-form`). `src/app/**` never imports from `src/alfred`: model the app needs is moved or created under `src/app/models`. | Owner rule, 2026-12-09 (move of `AIModel`, `AIVendor`, `Country`... and of `UserDataForm`, commit `fe0c3ec1`). Re-declared audit fields (`createdAt`/`updatedAt`) kept when moving a model, so rendering does not change. |
| **Route `model` forms — always prefer lazy loading**: ① loader (`model: () => import('./models/XPageModel').then((m) => m.XPageModel)`) — DEFAULT; module loads at route resolution, its own imports (handlers, components in `ngxProviders`) travel in its chunk so nothing is declared in route or `app.config.ts`, and transformed route resolver resolves `modelName` before page activation; guards run before resolvers and see no resolved `modelName`; decoration is unreadable when route declared, so CRUD children expand: form-only or component model needs `isCrud: false` (or an `operation`); ② constructor (`model: XPageModel`) plus `providers: [...XPageModel.ngxProviders]` — eager, valid supported form when route needs class at declaration (CRUD inference without `isCrud: false`, decorated fixed operation, `blockOperations` derived from model's `@BlockOperations`) or owner wants an eager screen; model module is evaluated with route table, which is what registers its components (its `ngxProviders` references keep their imports alive); route `providers` key goes to Angular's route injector (import placed in route table also registers a component, but it is static and makes route eager: keep it in model); ③ plain string (`model: 'XModel'`) — safe ONLY if something else imports module (L-115). Prefer lazy loading for forms and custom pages too (`loadComponent: () => import(...)`): static imports of models, forms and page components in route table are exception, not default. **Full variant matrix (all route declaration forms + what transformation emits per model shape): [`references/route-declaration-variants.md`](./references/route-declaration-variants.md)** | Reference: `NgxRenderingEngine.getDecoratedOperation`/`isModelLoader` in `src/lib/engine/routes.ts` |

## Current route and shell wiring

**Writing a route: every key, groups, lazy/eager and recipes copied from `AppRoutes.ts` live in [`references/route-declaration-variants.md` → Writing a route](./references/route-declaration-variants.md#writing-a-route-in-approutests).** Guards: skill `decaf-angular-route-access`. Decorators used by models: [`model-decorators.md`](../decaf-angular-renderer/references/model-decorators.md) (usage) and [`decorators-engine-contract.md`](../decaf-angular-renderer/references/decorators-engine-contract.md) (engine output).

Current route API: `@uiroutes()` on route table class and `@uipage(config)` on each route field, plus optional `@uiguard(config)` for app-guard keys or its third-argument callback handler (see `decaf-angular-route-access`). Bare handler function selects `canActivate`; slot decorators delegate to `@uiguard`. `toAngularRoutes` reads class metadata and each field's `design:type`; component type selects that page, `Object` falls back to `loadComponent` or lazy `DcfPageComponent`. `@UiRoute` and `recordedUiRoutes` retired. Route `data` keys bind directly to matching routed component inputs through `withComponentInputBinding`; do not expect page override bag or automatic ActivatedRoute data reader.

These decorators are defined through `@decaf-ts/decoration` on the lowercase keys `uiroutes`, `uipage`, and `uiguard`. External packages can register `.extend()` decorators on those keys to add separate metadata after the base decorator runs (for example `@decaf-ts/integrations/sentry/angular` adds `ui.sentry.*` keys) without changing route declarations or base metadata; see `src/lib/engine/uidecorators/README.md`.

App root renders `src/lib/components/structure/shell/shell.component`; not nested in `AppRoutes`. Table contains only its decorated fields. CRUD `model` route expands into parent and children at `''`, `:operation`, and `:operation/:modelId`. `page.model` becomes `modelName`; other `page` keys routed as same-named inputs. Route view configuration accepts both `views: { list, crud }` and top-level `list` / `crud` shorthands; shorthand fields win by key, nested props merge. Transformer emits only merged `views`, never `component`, `listProps`, `formProps` or `renderers`. Page selects active view and forwards its tag, model and globals; view props override page defaults. CRUD view models also select renderer repository. Top-level route `handlers` forwarded and merged after `toFieldDefinition`; matching route keys win. Model-driven root `ngx-decaf-list` receives model `@uihandlers`; explicit `tag` plus `model` uses direct-component path and applies no model handlers. Route handlers merge after and win per key.

Redirects and component-less grouping parents do not receive default page loader. Other routes without a component use lazy `DcfPageComponent`.

Full views/handlers/no-operation contract with list-shorthand example: [`references/route-views-and-handlers.md`](./references/route-views-and-handlers.md). `tag` is an optional override, never `ngx-decaf-list`.

### Route examples

Use `DcfPageComponent` as route type when default page shell handles route:

```ts
@uipage<DcfPageComponent>({
  path: 'Categories',
  model: () => import('./models/CategoryModel').then((m) => m.CategoryModel),
})
categories!: IDcfUiRouteConfig;
```

To render an existing component with no page of its own, point route at bare `@uimodel('<component-tag>', { ...inputs })` model and pass `title` unless model renders its own `ngx-decaf-card-title` (i18n key; without it default page shows no header, and `'key | translate'` is not valid). Components not served at boot (app components, and library components outside the `src/lib/components/index.ts` barrel) go once in model's `static ngxProviders`. With preferred lazy loader route lists nothing; with eager constructor `model` route spreads `providers: [...XPageModel.ngxProviders]`. Full example (`kanban` board): [`references/route-declaration-variants.md`](./references/route-declaration-variants.md#example-component-model-route-kanban-board).

Worked example — the dashboard builder route is a component-model route (`BuilderDashboardModel`, `src/app/models/BuilderDashboardModel.ts`): the lazy model's `static ngxProviders` lists the builder (named import of `../../builders/dashboard/builder-dashboard.component`) and its `../dashboard-palette` side-effect import (palette catalog, not a component registration) stays, so the builder and its palette stay out of the initial bundle (route: `model: () => import('./models/BuilderDashboardModel').then((m) => m.BuilderDashboardModel)` + `isCrud: false` + `operation: CREATE`, because the loader's decoration is unreadable at declaration). Route-level `handlers` stay EAGER (`handlers/route` statically imports its handler in `AppRoutes.ts`): route handlers need the handler class at declaration time and no lazy form exists.

To rebuild an existing hand-written page as a `-model` route (section layout, `@uichild` blocks, handler-driven state), follow [`references/model-version-of-a-page.md`](./references/model-version-of-a-page.md). Decisive rules: `@uichild` replaces its linked model's class props wholesale, so `className`/`flexMode`/section knobs go on `@uichild` props; page's signals and actions move to a static handler class (renderer skill, `handler-driven-state.md`), which can only drive hosted-component properties that are `model()`.

For a custom page component, use real dynamic import:

```ts
@uipage({
  path: '<name>',
  loadComponent: () =>
    import('./pages/<name>/<name>.page').then((m) => m.<Name>Page),
})
<name>!: IDcfUiRouteConfig;
```

Real example: the `login` route (`./pages/login/login.page`). A model-driven route (the default, e.g. `/features/cron-selector` with `CronSelectorPageModel`) omits `loadComponent`: route transformer supplies lazy default `DcfPageComponent`, CRUD children reuse same loader. Avoid this eager pattern:

```ts
import { <Name>Page } from './pages/<name>/<name>.page';

loadComponent: () => Promise.resolve(<Name>Page); // not lazy: import already ran
```

- `npx ng build for-angular-app --configuration development` compiles.
- Open route live and confirm page AND sidebar entry render.
- If page hosts a dynamic component, exercise flow that materializes dynamic tree
(build/submit/preview) before calling it done — empty render is missing evaluated import (see "Register an app component once").
