---
name: decaf-angular-pages
description: Project rules for demo/app pages under src/app/pages (file layout, route + menu wiring, i18n menu keys, dynamic-component providers, container shell, and building the page content with our own library components instead of native elements). ALWAYS use it, before writing anything, whenever you are about to create, scaffold, redo, redesign or edit a page. Triggers - "criar pagina", "nova pagina", "refaz a pagina", "pagina de demo", "page.html", "page.ts", "src/app/pages", "usar nossos componentes", "trocar button/input/checkbox/h2 nativo", "adicionar rota", "menu lateral", "AppRoutes.ts" - and any page template that contains a native button, input, checkbox, label, h1-h6, hint paragraph or hand-styled box. Also use it when a hosted component renders nothing because its dynamic dependencies are not registered. Do NOT use for library components under src/lib/components (use decaf-angular-component) or pure styling (use decaf-angular-styling).
---

# decaf-angular-pages

## Required global skills — invoke before any edit

| Skill     | Why                                             |
| --------- | ----------------------------------------------- |
| `angular` | Standalone pages, signals, routing conventions. |

Follow the global naming rules in full: page class `XPage`, selector `app-x`, file `<name>.page.ts`
(`.html`/`.scss` siblings when the template/style grows; small pages keep an inline `template`),
`ChangeDetectionStrategy.OnPush`, `handle*` method prefix, i18n keys for every user-visible string.

## Page template

**Every new page starts from [`template.md`](./template.md) (this folder), derived from `dashboard.page.ts`: copy its three blocks, replace the `<name>`/`<Name>`/`<Title>` placeholders and delete the OPTIONAL sections you do not use.** The template is the single place to adjust when the page skeleton evolves — never re-derive the shell from an existing page by memory. Page scss is born EMPTY (no page-level layout); hosted library components go in `imports` only and are never listed in `providers` (they self-register through `@Dynamic()`); an app component rendered by tag goes once in the route model's `static ngxProviders`.

## Page content: our components first

Decided while redoing `src/app/pages/scrum/scrum.page.html` (2026-11-19). A page is built from library
components; a native element or a hand-styled box needs a reason. Each component's API, bindings and gotchas
live in ITS OWN `README.md` (`src/lib/components/<name>/README.md`): read it before binding, and record any new
gotcha there, not here.

| Instead of                                  | Use                                                                         |
| ------------------------------------------- | --------------------------------------------------------------------------- |
| `<button>`                                  | `ngx-decaf-button`                                                          |
| `<input type="search">`                     | `ngx-decaf-searchbar`                                                       |
| `<input type="checkbox">` + `<label>`       | `ngx-decaf-checkbox`                                                        |
| `<output>` / status text                    | `ngx-decaf-badge`                                                           |
| `<h2>` section headings                     | `ngx-decaf-card-title` (`ariaLevel="2"`; the page title keeps the default level 1. Never pass `role`: the component has no such input and ignores it) |
| hint `<p>` / empty message                  | `ngx-decaf-empty-state`                                                     |
| hand-styled bordered/rounded/background box | `ngx-decaf-card` (never a new card style; see `decaf-code-smells` S1)       |
| loading indicator                           | `ngx-decaf-spinner` (the overlay `ngx-decaf-loading` is a different thing)  |

Page-level rules:

- **Page SCSS stays empty.** Layout is Tailwind utility classes in the template. Tailwind compiles only the classes it
  finds, so a new utility may need `core.css` rebuilt.
- **Imports** are the component constructors, listed in the page `imports` in the same change as the template, with the
  deep-path style the existing pages use (`'../../../lib/components/<name>/<name>.component'`).
- **Keep every `data-testid`** when restyling; they are the stable hooks for specs and probes.
- **Do not rewrite the page logic** when only the template changes: handlers, signals and outputs in the `.ts` stay.
- **Verify** with `npx ng build for-angular-app --configuration development` (template errors only show there; `tsc` does not check
  templates) and, when a spec exists, `ng test for-angular-app --include`. Say plainly if the page was not opened in the browser.
- `decaf-code-smells` lists the recurring smells (hand-rolled card surface, bracketed literals, theme strings) to check
  before and after writing a template.

## Page contract

<!-- prettier-ignore -->
| Rule                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Notes                                                                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Root shell**: `IonContent` with a stable `data-testid` (`<name>-page`), content wrapped in `<ngx-decaf-container>` → `<ngx-decaf-card>` → `h1` with `data-testid="<name>-title"` (the card+title is the standard page header block)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Reference: `dashboard.page.ts` + `dashboard.page.html` (user-set pattern, 2026-09-26)                                                                                            |
| **Template and styles live in files**: pages that host anything beyond a trivial line use `templateUrl` + `styleUrl`, never an inline `template:` string. New page SCSS starts empty; the shared container/card own shell layout, following `template.md`. Preserve existing page-specific styles unless a visual change is requested.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Reference: `dashboard.page.ts`/`.scss`                                                                                                                                           |
| **Declare an app component once, in the model that renders it**: an APP component rendered by tag string (`@uielement('app-x')`, `item: { tag }`, a modal opened by tag) needs ONE evaluated import. List it once, in the model of the route that renders it: `static ngxProviders = [AppXComponent];`. Always prefer a lazy model loader: the route lists nothing and the model module (and its imports) is evaluated at route resolution from its own chunk. The eager form stays valid: a constructor `model: XPageModel` plus `providers: [...XPageModel.ngxProviders]` (the spread references the model's list, it is not a second declaration; a loader cannot use it because the class is not loaded when the route is declared). Never declare it twice: not in `app.config.ts` and a model, not in two models of one route (route model and view models), and not when another listed component already imports or renders it. Components used only as static template children are not listed. | The rendering engine does NOT read `ngxProviders` (nothing in `src/lib` reads it): the reference only keeps the component's value import alive, so evaluating the model module runs its `@Dynamic()` and registers the selector. Remove the property (or keep only an unused named import) and TypeScript drops the import: the component never loads (`No Component registered under <selector>`) |
| **Route**: add the entry in `src/app/AppRoutes.ts` with `menu: { label: 'menu.<key>', icon: 'ti-*' }`. Prefer `DcfPageComponent` as the route type for pages handled by the default shell; use a real dynamic `import()` in `loadComponent` only for custom page components. Do not statically import a custom page and wrap it in `Promise.resolve()`. The label is an i18n KEY, never prose.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | `menu` metadata feeds the route-driven menu builder; default pages stay lazy through route transformation                                                                        |
| **Lateral menu**: the app root renders `DcfShellComponent`, whose imenu uses the route-driven menu service. Declare menu metadata on the route; there is no `MENU_PREVIEW_ITEMS` constant in the current app root. For sticky footer items (`menu.footer: true`) or a custom `provideDecafMenu({ footer })` component, see [`references/menu-footer.md`](./references/menu-footer.md). | Check route menu metadata and visibility rules in `NgxMenuService` |
| **i18n**: page/menu/app strings go ONLY in the APP catalogs — `src/assets/i18n/en.json` + `src/assets/i18n/pt.json` (en and pt always together). NEVER add page or menu keys to `src/lib/i18n/data/*.json`: that catalog holds COMPONENT translations only (owner rule, 2026-11-18). At runtime the lib catalog is the merge BASE and the app catalog is layered on top (`I18nLoader.getTranslation`), so a key present in both is duplication, not mirroring. | `src/lib/i18n/Loader.ts` |
| **Library components are never listed**: `Dcf*` / `ngx-decaf-*` components register themselves through `@Dynamic()` when their library module is evaluated (any import from `@decaf-ts/for-angular` evaluates the primary entry; a secondary entry such as `/kanban`, `/camera` or `/scanner` is evaluated by any app import from it, e.g. an app component's `imports`). Do not put them in `ngxProviders` or `app.config.ts` lists. The route `providers` key is unrelated to registration: the route transformation forwards it verbatim to Angular's `Route.providers` (`src/lib/engine/routes.ts` `RouteReservedKeys`), which only feeds the route injector. `app.config.ts` keeps `{ provide: CPTKN, useValue: provideDecafDynamicComponents(...) }` and lists only components rendered outside every route (none is fine: `provideDecafDynamicComponents()` still boots the engine and always merges the base `DcfRendererComponent`, `DcfPageComponent`, `DcfToastComponent`, `DcfLoadingComponent`). Never boot or register the rendering engine imperatively in page or component code. | `src/lib/shared/dynamic-components.ts`; symptom of a missing import: `No Component registered under <selector>` |
| **A component needed ONLY by the app is created in the app, never in the library**: when a page or model route needs a helper component that no consumer of the library would use (a host that makes a decorated tag swappable, a controls row, a text block for one demo page), create it under `src/app/components/<name>/` with an `app-` selector (`app-chart-family`, `app-chart-controls`), an `App<Name>Component` class, `theme.ts` for its classes, a README and a spec, following `card-title` and `switcher` there. Do NOT add it to `src/lib` or to a secondary entry point (`src/charts`, `src/calendar`, ...): the library is external to the application and an application page must not change it to get composed. First look for a kit component that fits; when the kit has a GENERIC gap (for example `ngx-decaf-card-description` had no `content` input while `ngx-decaf-card-title` did), fix the kit component generically and backward compatibly instead of cloning it in the app. Backward-compatible registries (`handlers`/`events` `model()`) and `input()` to `model()` switches on an existing kit component are the established model-route pattern and stay in the library. If in doubt where a new component belongs, ask the owner before creating it (owner rule, 2026-11-24: four host components first landed in `src/charts` and had to be moved). | Symptom of breaking this: library entry points grow demo-only components that flow back upstream at the merge; the commit that moves them is `67823d49` |
| **Read-only dirs**: never touch `dist/`, `www/`, `node_modules/`, `.angular/` while wiring pages.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | AGENTS.md read-only list                                                                                                                                                         |
| **Page-model routes**: `@uipage({ path, model })` uses the model's `@uimodel` / `@uilistmodel` metadata unless the active route view supplies a `tag` or `model`. A form-only model has no list mode; a model declaring an operation stays fixed-operation. View configuration accepts `views: { list, crud }` and top-level `list` / `crud` shorthands; shorthand fields override nested view fields, and nested `props` merge key by key. | The route emits one merged `data.views`; DcfPageDirective selects list or CRUD and forwards it to the independent renderer. |
| **Default page `fullscreen`**: `page: { fullscreen: true }` mounts the renderer directly, with no padding: no width container, no card wrapper, no title. Default `false` (container + card + optional title). `ion-content` is always fullscreen; the input no longer drives it. | `src/lib/components/page/page.component.html` |
| **Forms are models with handlers**: a screen's form is a decaf model (`@uimodel('ngx-decaf-crud-form', ...)`, `@uielement`, `@uichild`, `@uilayout`, `@uionrender`) plus an `NgxEventHandler` subclass holding the behaviour, not a hand-written component full of template HTML. Keep a component only for what the library cannot express in a model (a live ref such as the camera and its `capture()`, switching steps on one screen). When a hand-written form becomes a model, pixel-compare the page before and after (same viewport). | `src/app/forms/LoginForm.ts` + `src/app/handlers/LoginHandler.ts`; consumer app: `KioskForms` + `KioskIdentifyHandler` / `KioskHandler` |
| **Route `model` forms — always prefer lazy loading**: ① loader (`model: () => import('./models/XPageModel').then((m) => m.XPageModel)`) — DEFAULT; the module loads at route resolution, its own imports (handlers, the components in `ngxProviders`) travel in its chunk so nothing is declared in the route or `app.config.ts`, and the transformed route resolver resolves `modelName` before page activation; guards run before resolvers and see no resolved `modelName`; the decoration is unreadable when the route is declared, so CRUD children expand: a form-only or component model needs `isCrud: false` (or an `operation`); ② constructor (`model: XPageModel`) plus `providers: [...XPageModel.ngxProviders]` — eager, a valid supported form when the route needs the class at declaration (CRUD inference without `isCrud: false`, a decorated fixed operation, `blockOperations` derived from the model's `@BlockOperations`) or the owner wants an eager screen; the model module is evaluated with the route table, which is what registers its components (its `ngxProviders` references keep their imports alive); the route `providers` key goes to Angular's route injector and has no effect on the engine's selector registry; ③ plain string (`model: 'XModel'`) — safe ONLY if something else imports the module (L-115). Prefer lazy loading for forms and custom pages too (`loadComponent: () => import(...)`): static imports of models, forms and page components in the route table are the exception, not the default. **Full variant matrix (all route declaration forms + what the transformation emits per model shape): [`references/route-declaration-variants.md`](./references/route-declaration-variants.md)** | Reference: `NgxRenderingEngine.getDecoratedOperation`/`isModelLoader` in `src/lib/engine/routes.ts` |

## Current route and shell wiring

The current route API is `@uiroutes()` on the route table class and `@uipage(config)` on each
route field, plus optional `@uiguard(config)` for app-guard keys or its third-argument callback handler (see `decaf-angular-route-access`). A bare handler function selects `canActivate`; slot decorators delegate to `@uiguard`. `toAngularRoutes` reads class metadata and each field's `design:type`; a component
type selects that page, while `Object` falls back to `loadComponent` or lazy `DcfPageComponent`.
`@UiRoute` and `recordedUiRoutes` are retired. Route `data` keys bind directly to matching routed
component inputs through `withComponentInputBinding`; do not expect a page override bag or
automatic ActivatedRoute data reader.

The app root renders `src/lib/components/structure/shell/shell.component`; it is not nested in `AppRoutes`. The table
contains only its decorated fields. A CRUD `model` route expands into a parent and children at
`''`, `:operation`, and `:operation/:modelId`. `page.model` becomes `modelName`; other `page` keys
are routed as same-named inputs. Route view configuration accepts both `views: { list, crud }` and top-level `list` / `crud` shorthands; shorthand fields win by key and nested props merge. The transformer emits only merged `views`, never `component`, `listProps`, `formProps` or `renderers`. The page selects the active view and forwards its tag, model and globals; view props override page defaults. CRUD view models also select the renderer repository. Top-level route `handlers` are forwarded and merged after `toFieldDefinition`; matching route keys win. Model-driven root `ngx-decaf-list` receives model `@uihandlers`; an explicit `tag` plus `model` uses the direct-component path and applies no model handlers. Route handlers merge after and win per key.

Redirects and component-less grouping parents do not receive the default page loader. Other routes
without a component use lazy `DcfPageComponent`.

Full views/handlers/no-operation contract with a list-shorthand example: [`references/route-views-and-handlers.md`](./references/route-views-and-handlers.md). `tag` is an optional override and is never `ngx-decaf-list`.

### Route examples

Use `DcfPageComponent` as the route type when the default page shell handles the route:

```ts
@uipage<DcfPageComponent>({
  path: 'Categories',
  model: () => import('./models/CategoryModel').then((m) => m.CategoryModel),
})
categories!: IDcfUiRouteConfig;
```

To render an existing component with no page of its own, point the route at a bare `@uimodel('<component-tag>', { ...inputs })` model and pass `title` unless the model renders its own `ngx-decaf-card-title` (an i18n key; without it the default page shows no header, and `'key | translate'` is not valid). A library component is never listed; an app component goes once in the model's `static ngxProviders`. With the preferred lazy loader the route lists nothing; with an eager constructor `model` the route spreads `providers: [...XPageModel.ngxProviders]`. Full example (`kanban-model`): [`references/route-declaration-variants.md`](./references/route-declaration-variants.md#example-component-model-route-kanban-board).

To rebuild an existing hand-written page as a `-model` route (section layout, `@uichild` blocks, handler-driven state), follow [`references/model-version-of-a-page.md`](./references/model-version-of-a-page.md). The decisive rules: a `@uichild` replaces its linked model's class props wholesale, so `className`/`flexMode`/section knobs go on the `@uichild` props; and the page's signals and actions move to a static handler class (renderer skill, `handler-driven-state.md`), which can only drive hosted-component properties that are `model()`.

For a custom page component, use a real dynamic import:

```ts
@uipage({
  path: 'dashboard',
  loadComponent: () =>
    import('./pages/dashboard/dashboard.page').then(({ DashboardPage }) => DashboardPage),
})
dashboard!: IDcfUiRouteConfig;
```

For a model-driven route, omit `loadComponent`: the route transformer supplies a lazy default
`DcfPageComponent`, while CRUD children reuse the same loader. Avoid this eager pattern:

```ts
import { DashboardPage } from './pages/dashboard/dashboard.page';

loadComponent: () => Promise.resolve(DashboardPage); // not lazy: import already ran
```

- `npx ng build for-angular-app --configuration development` compiles.
- Open the route live and confirm the page AND the sidebar entry render.
- If the page hosts a dynamic component, exercise the flow that materializes the dynamic tree
  (build/submit/preview) before calling it done — an empty render is a missing evaluated import
  (see "Register an app component once").
