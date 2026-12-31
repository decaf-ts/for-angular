# Route declaration variants

One route-declaration matrix for every model-driven route. Model metadata and active view select rendered component; route transformation does not pin renderer component.

## Decoration is the engine's job

`NgxRenderingEngine.modelSupport`, `resolveOperation` and `toItemDefinition` are the decoration readers. `modelSupport` identifies form/list support; operation resolution and item-definition lookup stay in engine. Routes do not read decorators or choose component:

- `@uimodel(tag)` declares CRUD component.
- `@uilistmodel(itemTag)` declares list mode and item tag; list container is fixed `ngx-decaf-list`.
- Model with `@uimodel` but no `@uilistmodel` has no list mode; its decoration renders form.
- To pin view tag, use `views.list.tag` or `views.crud.tag` (or `list` / `crud` shorthand). Tag overrides model component selection for that view.
- `transformRoute` does not pin component. `page: { component }`, `data.component`, page `component` input and component pin by entity type are not part of this API.

## Variant matrix

| # | Form | Declaration | When to use |
| --- | --- | --- | --- |
| 1 | Form-only, lazy (default) | `model: () => import('../forms/XModel').then((m) => m.XModel)` plus `isCrud: false` | Preferred form: module loads at route resolution. `isCrud: false` is required because loader's decoration is unreadable at declaration. |
| 2 | Form-only, eager | `model: XModel` plus `providers: [...XModel.ngxProviders]` when model declares app components | Valid supported form when route needs class at declaration (CRUD inference without `isCrud: false`, decorated fixed operation, `blockOperations` from `@BlockOperations`) or eager screen is wanted; model module is evaluated with route table. |
| 3 | Entity (list + CRUD) | `model: () => import('../models/XModel').then((m) => m.XModel)` for `XModel` with `@uimodel` and `@uilistmodel` | Standard entity; customize list/form views with `views.list` / `views.crud`. Eager alternative: `model: XModel` plus `providers: [...XModel.ngxProviders]` (CRUD children inferred from decoration). |
| 4 | Fixed operation | `operation: OperationKeys.CREATE` | Route owns operation for this model. |
| 5 | Dedicated page | `loadComponent: () => import('./pages/x/x.page').then((m) => m.XPage)` | Use custom page for behavior default shell cannot provide. |
| 6 | Explicit view tag | `views.list.tag` or `views.crud.tag` | Override decorated tag for that view while retaining model source. |
| 7 | Component model (no form, no list) | Lazy `model` loader for `XPageModel` whose `@uimodel('<tag>', { ...inputs })` carries component tag and its inputs, plus `isCrud: false`, `title` and `menu`; app components it renders by tag go in `XPageModel`'s `static ngxProviders` | Render existing component through default page without writing page; see example below. |
| 8 | Component model, eager | `model: XPageModel` plus `providers: [...XPageModel.ngxProviders]` (when it declares any), `title` and `menu`; no `isCrud: false` needed, decoration is readable | Same screen as row 7 when route needs class at declaration or eager screen is wanted. |

Rows compose: entity routes use row 3 (lazy or eager); fixed operation routes may also set view tag. `isCrud: true` forces CRUD child expansion and `isCrud: false` suppresses it.

## Model declaration forms

| Form | Registration | Caveat |
| --- | --- | --- |
| Loader (`model: () => import(...).then(...)`) — preferred | Resolver awaits it before page activation; model module and its own imports (handlers, components in `ngxProviders`) are evaluated then, from own chunk | Guards run first and do not see resolved `modelName`; CRUD children expand unless `isCrud: false` or `operation`. |
| Constructor (`model: XModel`) + `providers: [...XModel.ngxProviders]` | Eager: model module is evaluated with route table (its `ngxProviders` references keep component imports alive, which is what registers them) | Valid supported form when route needs class at declaration (CRUD inference without `isCrud: false`, decorated fixed operation, `blockOperations` derived from `@BlockOperations`) or owner wants eager screen; model module joins route-table chunk. |
| String (`model: 'XModel'`) | Uses registered model name | Requires external import guarantee; otherwise it is not registered. |

Always prefer lazy loading: loaders for models, `loadComponent: () => import(...)` for custom pages, static imports of models, forms and page components in route table are exception, not default. Eager constructor form (with its `ngxProviders` spread) stays documented and supported for route that needs class at declaration or eager screen; use string only when something else guarantees model module was imported. Route-level `model` must not be instance (`assertValidModel` throws); view-level models may be.

## Component registration

- Component is declared once, in model that renders it. APP component rendered by tag string (`@uielement('app-x')`, `item: { tag }`, modal opened by tag) needs one evaluated import: list it in that model's `static ngxProviders`. Lazy loader route lists nothing (loaded chunk registers components). Eager constructor route spreads model's list: `providers: [...XModel.ngxProviders]`. Loader cannot use spread: class is not loaded when route is declared. Spread references model's list; it is not second declaration.
- Rendering engine does NOT read `ngxProviders`; nothing in library reads model property of that kind. Reference only keeps component's import alive, so evaluating model module runs component's `@Dynamic()` and registers its selector. Remove property, or keep only unused named import, and TypeScript drops import: component does not load.
- Never declare it twice: not in `app.config.ts` and a model, not in two models of one route, not when another listed component already imports or renders it. Static template children are not listed.
- What registers component is its module being evaluated (`@Dynamic()` side effect), wherever import sits. Importing it in route table works too, but that import is static, so component lands in initial bundle and route stops being lazy. Keep import in model: model chunk loads at route resolution and carries registration with it (lazy-load reason, always preferred). Route `providers` key is forwarded verbatim to Angular's `Route.providers` (`RouteReservedKeys` in `src/lib/engine/routes.ts`) and feeds route injector; in eager form registration comes from model module being evaluated with route table, and spread of `ngxProviders` is supported reference form.
- Which components are listed in `static ngxProviders` (owner rule, 2026-12-11): `@Dynamic()` registers a component when its module is evaluated. NEVER list what is already served: everything exported by `src/lib/components/index.ts` (the boot barrel, evaluated because `dynamic-components.ts` imports from it), the `DECAF_DYNAMIC_COMPONENTS` defaults, and what `provideDecafDynamicComponents(...)` receives in `app.config.ts`. LIST in the route root model's `static ngxProviders` everything else the route renders by tag, including tags used by child models: library components OUTSIDE that barrel, secondary entry points (`src/barcode`, `src/scrum`, ...) and app components. Imports are named value imports (`import { DcfKanbanBoardComponent } from '@decaf-ts/for-angular/kanban'`): no side-effect `import '...'` for components, no `src/**`. (Inside the library repository: relative path to the defining file.) Declare once per route even when a child model uses the tag; never list a component another listed component already imports and renders. A side-effect import that is not a component registration (e.g. a palette catalog) stays.
- View models (`list: { model }`, `crud: { model }`) carry own `static ngxProviders` (eager class view model's list is spread into route `providers` too); no component may appear in lists of two models of one route.

```ts
// src/app/models/ClockPageModel.ts
@uimodel('ngx-decaf-section', {})
@model()
export class ClockPageModel extends Model {
  static ngxProviders = [AppClockPanelComponent]; // keeps the import alive; the engine never reads it
  @uielement('app-clock-panel', {})
  panel!: string;
}

// src/app/AppRoutes.ts — lazy (always preferred): nothing listed, the model chunk carries the import
{ path: 'clock', model: () => import('./models/ClockPageModel').then((m) => m.ClockPageModel), isCrud: false },

// src/app/AppRoutes.ts — eager (valid reference form): constructor plus the model's list spread
{ path: 'clock', model: ClockPageModel, providers: [...ClockPageModel.ngxProviders] },

// src/app/app.config.ts — only components rendered outside every route; none is fine
{ provide: CPTKN, useValue: provideDecafDynamicComponents() },
```

## Writing a route in `AppRoutes.ts`

Real file: `AppRoutes.ts`; contract specs: `src/app/AppRoutes.spec.ts`. Types: `IDcfUiRouteConfig` (`src/lib/engine/interfaces.ts`), menu `IDcfRouteOptionsMenu` (`src/lib/shared/interfaces.ts`).

### Shape of the file

```ts
@uiroutes()                                  // class = route table; app.config turns it into Angular routes
export class AppRoutes {
  @uipage({ ... })                           // one decorated field per top-level route or group
  fieldName!: IDcfUiRouteConfig;             // field type: IDcfUiRouteConfig (Object at runtime -> lazy page)
}
```

- `@uipage<DcfPageComponent>({...})` only types the `page` key against the default page inputs; it imports nothing (keep `import type { DcfPageComponent }`).
- A field typed with a real component class makes that class the page EAGERLY. Never do that: use `loadComponent`.
- Children are plain objects inside `children: [...]` (same keys as `@uipage`), or a `@uiroutes()` class (`children: AccessRoutes`) when they need `@uiguard`.
- The route decorators are Decoration-API definitions under the lowercase keys `uiroutes`, `uipage`, and `uiguard`. External packages may register `.extend()` hooks on those keys; hooks run after the base metadata is written and should add separate metadata keys rather than altering `ui.uiroutes` or `ui.properties.<prop>.*`. See `src/lib/engine/uidecorators/README.md`.

### Keys

| Key | Where it goes | Use |
| --- | --- | --- |
| `path` | Angular route | URL segment. A group WITHOUT `path` mounts its children at the parent level and only groups the menu. |
| `model` | page `modelName` (resolver for loaders) | Loader `() => import(...).then((m) => m.X)` (default), class (eager), or registered name string. |
| `isCrud` | transformation | `false`: no CRUD children (required with a loader for page models and forms). `true`: force CRUD children. |
| `operation` | route data | Fixed operation (`OperationKeys.CREATE`, `READ`): no CRUD children. |
| `loadComponent` | Angular route | Custom page class (Ionic page). Always dynamic `import()`. |
| `title` | Angular `title` + page header | i18n key. Default page shows `ngx-decaf-card-title` only when set. Omit when the model renders its own title. |
| `menu` | menu builder | `{ label, icon?, color?, separator?, activeWhen?, footer? }`. `label` is an i18n key; `icon` a Tabler name (`ti-*`). Without `menu` the route has no sidebar entry (detail routes such as `graph/read/:workflowId`). Group separator: `menu.separator` (defaults to `true` for a group with menu children). |
| `page` | default page inputs | `{ card?: 'blank' \| size, fullscreen?: boolean, size?, className?, props? }`. `card: 'blank'` drops the card frame; `fullscreen: true` gives a viewport-height container; `props` go to the rendered root. |
| `locale` | page input | Translation prefix for model labels (`locale: 'category'`). |
| `views`, `list`, `crud` | merged `data.views` | Per-view `{ tag?, model?, props? }`; shorthand wins by key. See [`route-views-and-handlers.md`](./route-views-and-handlers.md). |
| `handlers` | merged after `@uihandlers` | Route-level handlers; class must be imported EAGERLY at the top of `AppRoutes.ts` (no lazy form). |
| `showMenu`, `showHeader` | shell | `false` hides the lateral menu / the header for this route (login). Deepest defined value wins. |
| `providers` | Angular `Route.providers` | Only the eager spread `[...XModel.ngxProviders]`. Never component registration otherwise. |
| `data` | Angular route data | Extra data for a custom page (`data: { operation: OperationKeys.READ }`). |
| `redirectTo`, `pathMatch`, `canActivate`, `resolve`, ... | Angular route, verbatim | Standard Angular keys (`RouteReservedKeys` in `src/lib/engine/routes.ts`). |

Access control (`@uiguard`, `requires`, `roles`, `*visibleWhen`): skill `decaf-angular-route-access`.

### Recipes (copied from `AppRoutes.ts`)

```ts
// Redirect
@uipage({ path: '', redirectTo: 'login', pathMatch: 'full' })
root!: IDcfUiRouteConfig;

// Page model (type A, our default) — lazy, inside a group's children (demo: the `features` group)
{
  path: 'scrum',
  model: () => import('./models/ScrumPageModel').then((m) => m.ScrumPageModel),
  isCrud: false,
  title: 'menu.features.scrum',
  menu: { label: 'menu.features.scrum', icon: 'ti-layout-kanban' },
},

// Page model without card frame / full screen
{
  path: 'dashboard',
  model: () => import('./models/BuilderDashboardModel').then((m) => m.BuilderDashboardModel),
  isCrud: false,
  operation: OperationKeys.CREATE,
  page: { card: 'blank', fullscreen: true },
  menu: { label: 'menu.builder', icon: 'ti-tool' },
},

// Page model, eager (only when the class is needed at declaration)
// import { KanbanPageModel } from './models/KanbanPageModel';
{ path: 'kanban', model: KanbanPageModel, providers: [...KanbanPageModel.ngxProviders], title: 'menu.features.kanban' },

// Entity CRUD (list + create/read/update/delete children generated)
{
  path: 'categories',
  model: () => import('./models/CategoryModel').then((m) => m.CategoryModel),
  locale: 'category',
  menu: { label: 'menu.demos.categories' },
},

// Entity with view overrides
{
  path: 'overrides',
  model: () => import('./models/EmployeeModel').then((m) => m.EmployeeModel),
  list: { tag: 'ngx-decaf-table', props: { showSearchbar: false } },
  views: { crud: { props: { helperText: 'demo.overrides.formHint' } } },
  menu: { label: 'menu.demos.overrides' },
},

// List from one model, forms from another
{
  path: 'fieldsetCrud',
  model: () => import('./models/CategoryModel').then((m) => m.CategoryModel),
  crud: { model: () => import('./models/FieldSetModel').then((m) => m.FieldSetModel) },
  menu: { label: 'menu.demos.fieldsetCrud' },
},

// Form-only model with explicit CRUD tag
@uipage<DcfPageComponent>({
  path: 'login-form',
  model: () => import('./forms/LoginForm').then((m) => m.LoginForm),
  isCrud: false,
  views: { crud: { tag: 'ngx-decaf-crud-form' } },
})
loginForm!: IDcfUiRouteConfig;

// Route-level handlers (eager import of the handler at the top of the file)
{
  path: 'route',
  model: () => import('./models/HandlersDemoModel').then((m) => m.HandlersDemoModel),
  handlers: { [ComponentEventNames.Submit]: RouteHandlersDemoHandler },
  menu: { label: 'menu.handlers.route', icon: 'ti-route' },
},

// Ionic page class (type B, accessory), no menu nor header
@uipage({
  path: 'login',
  loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage),
  showMenu: false,
  showHeader: false,
})
login!: IDcfUiRouteConfig;

// Custom page reused with route data and params (no menu entry)
{
  path: 'graph/read/:workflowId',
  loadComponent: () => import('./pages/graph/graph.page').then((m) => m.GraphPage),
  data: { operation: OperationKeys.READ },
},

// Menu group: parent with path + children; guard on the group
@uipage<DcfPageComponent>({
  path: 'demos',
  menu: { label: 'menu.demos.label', icon: 'color-swatch' },
  children: [ /* routes above */ ],
})
@uiguard({ roles: ['unit.reader'], namespaces: ['unit'] }, ['roles', 'namespaces'])
demos!: IDcfUiRouteConfig;

// Menu group WITH a path: the feature page models live under /features
@uipage<DcfPageComponent>({
  path: 'features',
  menu: { label: 'menu.features.label', icon: 'components' },
  children: [ /* page models */ ],
})
features!: IDcfUiRouteConfig;

// Fallback: always the LAST field of the class
@uipage({
  path: '**',
  loadComponent: () =>
    import('@decaf-ts/for-angular').then((m) => m.DcfNotFoundComponent),
})
notFound!: IDcfUiRouteConfig;
```

Placement: put a new route inside the `children` of the group whose menu it belongs to; a new top-level field goes before `notFound` (Angular matches in order). Add `menu.<key>` to `src/assets/i18n/en.json` and `pt.json`.

## What the transformation emits

| Model shape | `data` keys | CRUD children | Component selection |
| --- | --- | --- | --- |
| Form-only constructor | `modelName`, `route`, page inputs | none | Model decoration selects form. |
| Entity constructor | `modelName`, `route`, page inputs, merged `views` if configured | expanded | Engine selects list or CRUD; active view tag can override. |
| Fixed operation | `modelName`, `operation`, `route` | none | Engine selects from model decoration and operation. |
| Loader | `route` plus configured view data | inferred conservatively | Resolver supplies `modelName`; engine selects at render time. |
| Registered string | `modelName`, `route`, configured view data | inferred conservatively | Engine selects at render time. |

Default `DcfPageComponent` selects active `list` or `crud` view and forwards its model, tag and globals to renderer.

## Example: component model route (kanban board)

Bare root model carries component tag and its inputs as `@uimodel` props; default `DcfPageComponent` materializes it through renderer, so no local page is needed (same shape as `LoginForm`, `ModelBuilderPageModel`).

```ts
// src/app/models/KanbanPageModel.ts
import { DcfKanbanBoardComponent } from '@decaf-ts/for-angular/kanban';
@uimodel('ngx-decaf-kanban-board', {
  items: TASKS,
  config: { id: (t: KanbanTask) => t.id, title: (t: KanbanTask) => t.title, status: (t: KanbanTask) => t.status, columns: [/* ... */] },
})
@model()
export class KanbanPageModel extends Model {
  static ngxProviders = [DcfKanbanBoardComponent];
  constructor(args: ModelArg<KanbanPageModel> = {}) { super(args); }
}

// src/app/AppRoutes.ts (inside the `features` group children, URL /features/kanban)
{
  path: 'kanban',
  model: () => import('./models/KanbanPageModel').then((m) => m.KanbanPageModel),
  isCrud: false,
  title: 'menu.features.kanban',
  menu: { label: 'menu.features.kanban', icon: 'ti-layout-board' },
},

// Eager alternative (valid; lazy is preferred): no `isCrud: false`, the decoration is readable.
// The spread keeps the eager form registering the board (model module is evaluated with the route table).
{
  path: 'kanban',
  model: KanbanPageModel,
  providers: [...KanbanPageModel.ngxProviders],
  title: 'menu.features.kanban',
  menu: { label: 'menu.features.kanban', icon: 'ti-layout-board' },
},
```

- `title` is what makes page header render: default page shows `ngx-decaf-card-title` only when `title` is set. It is plain i18n key, translated in view while `translatable` (default `true`) holds. Never write `'key | translate'`: pipe syntax is template-only and string is looked up literally.
- `menu.label` is its own i18n key; point both at existing keys (`en.json` and `pt.json`).
- `ngx-decaf-kanban-board` lives in the `src/kanban` entry, not in the boot barrel (`src/lib/components/index.ts`), so it is not served at boot: `KanbanPageModel` lists it in `static ngxProviders`, and the eager form spreads `providers: [...KanbanPageModel.ngxProviders]`. Verify the selector's file against that barrel before calling any tag served.
- `isCrud: false`: lazy loader's decoration is unreadable at declaration, so without it route expands CRUD children. Eager form infers it from `@uimodel` without `@uilistmodel`.
- Board is controlled component: model route has no host owning `items`, so it renders board and its events only. Use dedicated page (variant 5) when host must own state.
- The model route sits in the `features` group (`/features/kanban`); the retired hand-written page is gone.

## Demo reference

`src/app/AppRoutes.ts` and `src/app/AppRoutes.spec.ts` exercise route forms and emitted data; `login-form` is lazy form-only example (`isCrud: false`). Demo routes still predate registration rules (`static providers` instead of `ngxProviders`, library components in model and route `providers`): follow this file, not them.
