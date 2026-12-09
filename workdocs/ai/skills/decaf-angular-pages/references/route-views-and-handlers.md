# Route views, route handlers and no-operation models

Verified 2026-10-08 (commits 5ecc882, ee0f4f3, 7645a78). Source: `src/lib/engine/routes.ts`, `src/lib/directives/page/page.directive.ts`.

## Views contract

A route declares `views: { list, crud }` and/or top-level `list` / `crud` shorthands. Each view is `{ tag?, model?, props? }`.
The route helper merges everything into ONE `views` object (shorthand wins by key, nested `props` merge key by key). The page directive only
knows `views`: it exposes `list()` / `crud()` computeds and one active view (list without an operation, crud with one).

- `tag` is optional. The model decoration already resolves the tag; set it only to override. NEVER pass `ngx-decaf-list`: it is the default
  list container (`NgxRenderingEngine.LIST_CONTAINER_TAG`).
- View `model` is a class, an instance, a lazy loader or a registered name; always prefer the lazy loader (its `static ngxProviders` travel in its chunk); an eager class view model's list may be spread into the route `providers` next to the route model's; never repeat a component already in the route model's list. The route-level
  `model` rejects instances (see the variants matrix).
- `props` take effect (they used to be dead `listProps` / `formProps` keys).
- `crud.model`: the page passes it to the renderer as `[model]`; the renderer loads and persists through the repository directive. The page
  never uses `modelName` for it.
- REMOVED, do not reintroduce: `renderers`, `OperationRendererMap`, `ignoreOperation`, route data `component` / page `component` input,
  `DEFAULT_LIST_COMPONENT`, `listProps`, `formProps`, `formGlobals`. Angular's own `Route.component` is untouched.

```ts
// list shorthand overrides the list tag and props; crud carries its own props and model
@uipage<DcfPageComponent>({
  path: 'Categories',
  model: () => import('./models/CategoryModel').then((m) => m.CategoryModel),
  list: { tag: 'ngx-decaf-table', props: { showSearchbar: false } },
  crud: {
    props: { helperText: 'demo.overrides.formHint' },
    model: () => import('./models/FieldSetModel').then((m) => m.FieldSetModel),
  },
})
categories!: IDcfUiRouteConfig;
```

Real declarations: `src/app/AppRoutes.ts` (overrides ~144-152; spec `src/app/AppRoutes.spec.ts`).

## Route handlers

Top-level `handlers` act like `@uihandlers`: page -> `ngx-decaf-renderer [handlers]` -> render request -> merged into root `props.handlers`
after `toFieldDefinition`. The route wins per key. Decorator-only handlers remain on CRUD roots and
model-route list roots; explicit list tags use the direct-component path and do not apply model
`@uihandlers`. A `@uichild` child inherits its linked model class `@uihandlers`; declared
`@uichild` handlers replace them wholesale (shallow props merge), while parent handlers do not propagate. Route handlers replace matching keys on
model-driven roots. Do not call a decorator
from the page. A matching route handler runs bound to the renderer's model directive and does not bubble. A
`submit` handler owns persistence and must call `this.submit(event)`; an unhandled non-submit event
bubbles through `listenEvent`. Demo: `/handlers/route`.

## No-operation models

`@uimodel` without `@uilistmodel` = no list, no CRUD children, `resolveOperation` defaults to CREATE, standard form submit persists
(`src/app/models/NoOperationDemoModel.ts`). Another operation: declare `operation` in the model's own `@uimodel` props. `@uimodel` declares the
render component, not necessarily a form. `@hideOn` on a property REQUIRES a `@uielement` on the same property, otherwise `RenderingError`
'@uielement no found in "id"...'.
