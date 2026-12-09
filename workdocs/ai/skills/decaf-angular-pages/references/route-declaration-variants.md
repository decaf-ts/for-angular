# Route declaration variants

One route-declaration matrix for every model-driven route. The model metadata and active view
select the rendered component; route transformation does not pin a renderer component.

## Decoration is the engine's job

`NgxRenderingEngine.modelSupport`, `resolveOperation` and `toItemDefinition` are the decoration
readers. `modelSupport` identifies form/list support; operation resolution and item-definition
lookup stay in the engine. Routes do not read decorators or choose a component:

- `@uimodel(tag)` declares the CRUD component.
- `@uilistmodel(itemTag)` declares list mode and the item tag; the list container is the fixed
  `ngx-decaf-list`.
- A model with `@uimodel` but no `@uilistmodel` has no list mode; its decoration renders the form.
- To pin a view tag, use `views.list.tag` or `views.crud.tag` (or the `list` / `crud` shorthand).
  The tag overrides model component selection for that view.
- `transformRoute` does not pin a component. `page: { component }`, `data.component`, a page
  `component` input and a component pin by entity type are not part of this API.

## Variant matrix

| # | Form | Declaration | When to use |
| --- | --- | --- | --- |
| 1 | Form-only, lazy (default) | `model: () => import('../forms/XModel').then((m) => m.XModel)` plus `isCrud: false` | The preferred form: the module loads at route resolution. `isCrud: false` is required because a loader's decoration is unreadable at declaration. |
| 2 | Form-only, eager | `model: XModel` plus `providers: [...XModel.ngxProviders]` when the model declares app components | Valid supported form when the route needs the class at declaration (CRUD inference without `isCrud: false`, a decorated fixed operation, `blockOperations` from `@BlockOperations`) or an eager screen is wanted; the model module is evaluated with the route table. |
| 3 | Entity (list + CRUD) | `model: () => import('../models/XModel').then((m) => m.XModel)` for an `XModel` with `@uimodel` and `@uilistmodel` | Standard entity; customize list/form views with `views.list` / `views.crud`. Eager alternative: `model: XModel` plus `providers: [...XModel.ngxProviders]` (CRUD children inferred from the decoration). |
| 4 | Fixed operation | `operation: OperationKeys.CREATE` | The route owns the operation for this model. |
| 5 | Dedicated page | `loadComponent: () => import('./pages/x/x.page').then((m) => m.XPage)` | Use a custom page for behavior the default shell cannot provide. |
| 6 | Explicit view tag | `views.list.tag` or `views.crud.tag` | Override the decorated tag for that view while retaining the model source. |
| 7 | Component model (no form, no list) | Lazy `model` loader for an `XPageModel` whose `@uimodel('<tag>', { ...inputs })` carries a component tag and its inputs, plus `isCrud: false`, `title` and `menu`; app components it renders by tag go in `XPageModel`'s `static ngxProviders` | Render an existing component through the default page without writing a page; see the example below. |
| 8 | Component model, eager | `model: XPageModel` plus `providers: [...XPageModel.ngxProviders]` (when it declares any), `title` and `menu`; no `isCrud: false` needed, the decoration is readable | Same screen as row 7 when the route needs the class at declaration or an eager screen is wanted. |

Rows compose: entity routes use row 3 (lazy or eager); fixed operation routes may also set a view tag.
`isCrud: true` forces CRUD child expansion and `isCrud: false` suppresses it.

## Model declaration forms

| Form | Registration | Caveat |
| --- | --- | --- |
| Loader (`model: () => import(...).then(...)`) — preferred | Resolver awaits it before page activation; the model module and its own imports (handlers, the components in `ngxProviders`) are evaluated then, from its own chunk | Guards run first and do not see the resolved `modelName`; CRUD children expand unless `isCrud: false` or `operation`. |
| Constructor (`model: XModel`) + `providers: [...XModel.ngxProviders]` | Eager: the model module is evaluated with the route table (its `ngxProviders` references keep the component imports alive, which is what registers them) | Valid supported form when the route needs the class at declaration (CRUD inference without `isCrud: false`, a decorated fixed operation, `blockOperations` derived from `@BlockOperations`) or the owner wants an eager screen; the model module joins the route-table chunk. |
| String (`model: 'XModel'`) | Uses a registered model name | Requires an external import guarantee; otherwise it is not registered. |

Always prefer lazy loading: loaders for models, `loadComponent: () => import(...)` for custom pages,
static imports of models, forms and page components in the route table are the exception, not the default. The eager
constructor form (with its `ngxProviders` spread) stays documented and supported for a route that needs the class at
declaration or an eager screen; use a string only when something else guarantees the model module was imported.
A route-level `model` must not be an instance (`assertValidModel` throws); view-level models may be.

## Component registration

- A component is declared once, in the model that renders it. An APP component rendered by tag
  string (`@uielement('app-x')`, `item: { tag }`, a modal opened by tag) needs one evaluated import:
  list it in that model's `static ngxProviders`. A lazy loader route lists nothing (the loaded chunk
  registers the components). An eager constructor route spreads the model's list:
  `providers: [...XModel.ngxProviders]`. A loader cannot use the spread: the class is not loaded when
  the route is declared. The spread references the model's list; it is not a second declaration.
- The rendering engine does NOT read `ngxProviders`; nothing in the library reads a model property of
  that kind. The reference only keeps the component's import alive, so evaluating the model module
  runs the component's `@Dynamic()` and registers its selector. Remove the property, or keep only an
  unused named import, and TypeScript drops the import: the component does not load.
- Never declare it twice: not in `app.config.ts` and a model, not in two models of one route, not
  when another listed component already imports or renders it. Static template children are not listed.
- The route `providers` key has no effect on the engine's selector registry: the transformation forwards
  it verbatim to Angular's `Route.providers` (`RouteReservedKeys` in `src/lib/engine/routes.ts`); it only
  feeds the route injector. In the eager form the registry effect comes from the model module being
  evaluated with the route table and its `ngxProviders` references keeping the component imports alive.
  Never hand-write a component in route `providers` outside that spread.
- Library components (`Dcf*` / `ngx-decaf-*`) are never listed: `@Dynamic()` registers them when
  their entry module is evaluated. A secondary entry (`/kanban`, `/camera`, `/scanner`, ...) is
  evaluated by any app value import from it; when only a tag string references it, add
  `import '@decaf-ts/for-angular/<entry>';` to the model module (the package declares `sideEffects: true`).
- View models (`list: { model }`, `crud: { model }`) carry their own `static ngxProviders` (an eager class
  view model's list is spread into the route `providers` too); no component may appear in the lists of two
  models of one route.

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

## What the transformation emits

| Model shape | `data` keys | CRUD children | Component selection |
| --- | --- | --- | --- |
| Form-only constructor | `modelName`, `route`, page inputs | none | Model decoration selects the form. |
| Entity constructor | `modelName`, `route`, page inputs, merged `views` if configured | expanded | Engine selects list or CRUD; an active view tag can override. |
| Fixed operation | `modelName`, `operation`, `route` | none | Engine selects from model decoration and operation. |
| Loader | `route` plus configured view data | inferred conservatively | Resolver supplies `modelName`; engine selects at render time. |
| Registered string | `modelName`, `route`, configured view data | inferred conservatively | Engine selects at render time. |

The default `DcfPageComponent` selects the active `list` or `crud` view and forwards its model, tag
and globals to the renderer.

## Example: component model route (kanban board)

A bare root model carries the component tag and its inputs as `@uimodel` props; the default
`DcfPageComponent` materializes it through the renderer, so no local page is needed (the same
shape as `LoginForm`, `ModelBuilderPageModel`).

```ts
// src/app/models/KanbanPageModel.ts
import '@decaf-ts/for-angular/kanban'; // only if no other app file imports the /kanban entry
@uimodel('ngx-decaf-kanban-board', {
  items: TASKS,
  config: { id: (t: KanbanTask) => t.id, title: (t: KanbanTask) => t.title, status: (t: KanbanTask) => t.status, columns: [/* ... */] },
})
@model()
export class KanbanPageModel extends Model {
  constructor(args: ModelArg<KanbanPageModel> = {}) { super(args); }
}

// src/app/AppRoutes.ts (inside the `features` children)
{
  path: 'kanban-model',
  model: () => import('./models/KanbanPageModel').then((m) => m.KanbanPageModel),
  isCrud: false,
  title: 'menu.features.kanban',
  menu: { label: 'menu.features.kanban', icon: 'ti-layout-board' },
},

// Eager alternative (valid; lazy is preferred): no `isCrud: false`, the decoration is readable.
// No spread here: KanbanPageModel declares no `ngxProviders` (it renders a library component only).
{
  path: 'kanban-model',
  model: KanbanPageModel,
  title: 'menu.features.kanban',
  menu: { label: 'menu.features.kanban', icon: 'ti-layout-board' },
},
```

- `title` is what makes the page header render: the default page shows `ngx-decaf-card-title`
  only when `title` is set. It is a plain i18n key, translated in the view while `translatable`
  (default `true`) holds. Never write `'key | translate'`: the pipe syntax is template-only and
  the string is looked up literally.
- `menu.label` is its own i18n key; point both at existing keys (`en.json` and `pt.json`).
- No `ngxProviders`: `ngx-decaf-kanban-board` is a library component and registers itself. Had the
  model rendered an APP component by tag, it would go in `KanbanPageModel`'s `static ngxProviders`
  (and, in the eager form, the route would spread `providers: [...KanbanPageModel.ngxProviders]`).
- `isCrud: false`: a lazy loader's decoration is unreadable at declaration, so without it the route
  expands CRUD children. The eager form infers it from `@uimodel` without `@uilistmodel`.
- The board is a controlled component: a model route has no host owning `items`, so it renders
  the board and its events only. Use a dedicated page (variant 5) when the host must own state.
- Do not touch the dedicated `KanbanPage`; the two routes coexist (`kanban`, `kanban-model`).

## Demo reference

`src/app/AppRoutes.ts` and `src/app/AppRoutes.spec.ts` exercise the route forms and emitted data;
`login-form` is the lazy form-only example (`isCrud: false`). The demo routes still predate the
registration rules (`static providers` instead of `ngxProviders`, library components in model and
route `providers`): follow this file, not them.
