# Analysis — declarative routes `@UiRoutes` / `@uipage` + `provideDecafRoutes` (2026-09-28, updated 2026-09-29)

> **Current state is §5** (2026-09-29). §1–§4 are the original design; entries superseded by §5 are marked.

Split from `.specs/features/engine/analisys.md` (renderer decisions D1–D4 live there).
Code lives in the engine (user, 2026-09-29): `UiRoute`/`recordedUiRoutes`/`UIROUTE_METADATA_KEY` in `src/lib/engine/decorators.ts`, `provideDecafRoutes` in `providers.ts`, `toAngularRoutes` + private transform helpers + `DEFAULT_LIST_COMPONENT` in `helpers.ts`, types in `types.ts` (now exported by the engine barrel), spec `src/lib/engine/routes.spec.ts`. `src/app/routes/` removed.

## 1 Decisions

- Page config is declared **on the route**, not on the model (the model may come from a read-only
  package) nor per page class. Lives in the local lib; **no ui-decorators change**.
- **One property decorator `@UiRoute(config)`** on the fields of a plain class. **No class
  decorator** (`@UiRoutes` rejected): property decorators already record routes in declaration
  order.
- **`provideDecafRoutes(routes, options)`** reads the class metadata, transforms it and returns the
  complete `EnvironmentProviders`.
- **Agnostic page component `DcfPageComponent`** (lib): extends `DcfPageDirective`, template =
  `ion-content` + one `<ngx-decaf-renderer>`, no page-specific chrome. Used by default when a
  routable route has no `loadComponent`. Different visuals = a different page/component via
  `loadComponent`.
- Always `loadComponent` with dynamic `import()` — never `component: X` nor
  `loadComponent: () => X` (static import pulls the page into the main bundle).
- Page-specific behavior goes to handlers: form actions via `@uihandlers` on the model; page
  persistence hooks via route `handlers` → `data.handlers` → the page's existing `handlers` input.
- `showMenu: false` on a route hides the lateral menu; `showHeader: false` independently hides the
  shell header. Each flag uses the deepest defined active-route value and defaults to `true`.
  (it will be replaced).

## 2 Declaration shape

```ts
export class AppRoutes {
  @UiRoute({ path: '', redirectTo: 'dashboard', pathMatch: 'full' })
  root!: DecafRoute;

  @UiRoute({
    path: 'Categories',
    model: 'CategoryModel',                          // registered name or constructor, never an instance
    menu: { label: 'menu.categories', icon: 'ti-tag' },
    canActivate: [AuthGuard],
    views: {
      list: { tag: 'ngx-decaf-list', props: { type: 'infinite', createButton: true } },
      crud: { tag: 'app-category-form', props: { allowClear: false } },
    },
  })
  categories!: DecafRoute;

  @UiRoute({ path: 'login', model: 'LoginForm', operation: 'create', showMenu: false })
  login!: DecafRoute;

  @UiRoute({ path: '**', loadComponent: () => import('...').then((m) => m.DcfNotFoundComponent) })
  notFound!: DecafRoute;
}

// app.config.ts
provideDecafRoutes(AppRoutes, { menu: { ... }, features: [withPreloading(PreloadAllModules)] })
```

## 3 Expected behaviors

Decorator:

1. `@UiRoute(config)` on a class field records `config` in the class metadata; order = field
   declaration order.
2. `config` accepts every Angular `Route` / `DecafRoute` field (`path`, `redirectTo`, `pathMatch`,
   `loadComponent`, `canActivate`, `children`, `menu`, `data`, ...) plus `model`, `views`,
   `operation`, `handlers`, `showMenu`, `showHeader`.

Transformation (inside `provideDecafRoutes`):

3. **Plain route** (no `model`): kept as a `DecafRoute`; extra keys (`showMenu`, `showHeader`, `handlers`,
   `operation`) move into `data`.
4. **CRUD route** (`model` present, no fixed `operation`): expands to a component-less parent and
   three children:
   - parent: `path`, `menu`, guards, resolvers, `providers` and `data`;
   - children: `''`, `:operation`, `:operation/:modelId`, each with the route's `loadComponent`
     or the default page loader.
5. **Fixed-operation model route** (`model` + `operation`, e.g. login): one route, no children.
   `data.operation` carries the operation.
6. `data` keys:

   | Key | From | Rule |
   | --- | ---- | ---- |
   | `modelName` | `model` | string as-is; constructor → `constructor.name` (L-086: the runtime registered name) |
   | `component` | `views.list.tag` | default `'ngx-decaf-list'` on CRUD routes |
   | `renderers` | `views.crud.tag` | `{ create, read, update, delete: tag }`; only when the tag is given (else `@uimodel`) |
   | `listProps` | `views.list.props` | plus `route: '/<full path>'` |
   | `formProps` | `views.crud.props` | as-is |
   | `operation` | `operation` | fixed-operation routes only |
   | `handlers` | `handlers` | binds to the page's `handlers` input |
   | `showMenu` | `showMenu` | only when defined; deepest active route controls menu visibility |
   | `showHeader` | `showHeader` | only when defined; independently controls header visibility, default `true` |

   A caller-supplied `data` is merged underneath (generated keys win). No key named `globals`
   (withComponentInputBinding binds `data` keys to same-named inputs; the page's `globals` is a
   computed).
7. **Default page**: a routable route without `loadComponent`/`component` gets the default page
   loader (`DcfPageComponent`, lazy). **Exceptions**: routes with `redirectTo`, and component-less
   parents that only group `children` (including the generated CRUD parent). Angular rejects a
   component on a redirect, and a group parent would wrap children in a page with no outlet.
8. `children` declared by hand are transformed recursively with the same rules; `listProps.route`
   uses the full path.

Provider:

9. Returns `EnvironmentProviders`:
   `provideRouter(expanded, withComponentInputBinding(), ...features)` + `RouteReuseStrategy`
   (default `IonicRouteStrategy`; `reuseStrategy: false` omits it) + `provideDecafMenu(menu)` when
   `menu` is given.
10. `withComponentInputBinding()` is always on — no opt-out (pages depend on `data.modelName` →
    input).
11. Accepts a decorated class **or** a plain `DecafRoute[]` (gradual migration, simple specs).
12. Validates and throws `InternalError`: `'**'` not last at its level; duplicate `path` at the same
    level; `model` given as an instance.
13. JSDoc warns: never call `provideRouter` alongside it.

Consumers (later prompts of the routes spec):

14. `DcfPageComponent` (agnostic default page).
15. ~~`DcfPageDirective` reads `data`~~ (superseded by §5.4) (`modelName`, `component`, `renderers`, `listProps`,
    `formProps`, `operation`). Precedence: page override > route data > directive defaults. The
    page's `basePath` override becomes optional.
16. `NgxMenuService.visible()` resolves the deepest defined `data.showMenu` (default `true`);
    `headerVisible()` independently resolves `data.showHeader` (default `true`), walking the
    active route branch.
17. **Done (§5.6).** No in-place migration (user, 2026-09-29): build a parallel app in `src/app/shell/` (`app.component` = `<ion-app><ion-router-outlet/></ion-app>`, `app.routes.ts` = `AppRoutes` class with `@UiRoute` and `DcfShellComponent` as layout route, `app.config.ts` with `provideDecafRoutes`), reusing existing `src/app/pages` and `src/app/models`. Only `src/main.ts` switches its two imports to `./app/shell/...`; the current `src/app/app.*` stays intact until the user validates and overwrites it. Update the page schematic
    (`tools/src/schemas/page`, `addRouteToAppRoutes`).
18. `CPTKN` registration for custom tags coming from `views` must stay lazy (a route-level static
    import breaks lazy loading) — to be designed with `DcfPageComponent`.

## 4 Rejected alternatives

- Decorator on the model wrapping `@uimodel`/`@uilistmodel`: puts app routing in the domain model,
  cannot decorate read-only external models, needs a ui-decorators release (npm 0.20.9 here vs
  source 0.21.0) and hits L-055.
- Decorator on each page class: one config per page; the route form lets one generic page serve
  many models.
- ~~`@UiRoutes` + `@UiRoute` + `@UiPage` trio: one decorator covers all cases.~~ **Superseded (§5):** class
  `@UiRoutes` + property `@uipage` (+ future `@uiguard`, ...) adopted so decorations accumulate like ui-decorators.
- Warning when a CRUD route omits `model`: unnecessary (user).
- Changing the renderer `renderers` input to `{ list, crud }`: the route decorator transforms
  `views` into the existing inputs instead.
- Route data key names `props` / `crud`: collide with the ui-decorators `DecafComponent.props`
  field if the directive chain ever extends `DecafComponent`. Kept `listProps` / `formProps`.

## 5 Current state (2026-09-29, parts 3–4 on branch `refs#1_routeDecoration`)

Reports: `REPORT-route-decorators.md` (repo root, parts 3–4), `report-routes-part2-page-shell-app.md`.

### 5.1 Decorators (user decisions)

- **Class `@UiRoutes()` + property `@uipage(config)`**, future `@uiguard`, ... Naming: class decorators PascalCase,
  property decorators all-lowercase (like ui-decorators).
- They follow `@decaf-ts/ui-decorators` exactly: class → `metadata(Metadata.key(REFLECT, <CLASS_KEY>))`; property →
  `propMetadata(Metadata.key(REFLECT, DecorationKeys.PROPERTIES, prop, <KEY>))`, which also records the field's
  `design:type`; readers walk `REFLECT.PROPERTIES` and collect every decoration of a field, so new property decorators
  accumulate on the same field without a parallel registry.
- Location: `src/lib/engine/uidecorators/` (`constants`, `decorators`, `readers`, `types`, `index`, spec) with **no
  Angular imports** — it will move into `@decaf-ts/ui-decorators`. The Angular side (routes, loaders,
  `provideDecafRoutes`) stays in the engine and only consumes the readers.
- The old `@UiRoute`/`recordedUiRoutes` and the Map-registry draft (`uiroute-metadata.ts` → `metadata.ts`) are
  **commented out**, not deleted.

### 5.2 The field type is the page

`categories!: DcfPageComponent;` — `design:type` a component class → route component (eager: the class is imported);
`import type` (design type `Object`) + `loadComponent` → lazy; nothing → default lazy `DcfPageComponent`. `page` props
are typed via the explicit generic `@uipage<DcfPageComponent>({...})` (a property decorator cannot infer the field type).

### 5.3 Parser rules (`transformRoute`)

- `model` at the root **or inside `page`** drives CRUD expansion and becomes `modelName`, at **any level, with or
  without `children`** — the library never restricts it (each menu entry is a page; a parent without `model` only
  groups).
- For the default/field-type page, `page` keys become same-named route `data` keys (bound to inputs by
  `withComponentInputBinding`): `route` (absolute path, overridable by `page.route`), `title`, `size`, `fullscreen`, ...;
  `page.model` is excluded (it is `modelName`; the page's `model` input holds the loaded record).
- `pageComponent` option is only an optional override; the default page loader is built in.

### 5.4 Page

- `DcfPageComponent` is dumb: inputs → one `ngx-decaf-renderer` (`component="ngx-decaf-list"`,
  `[model]="model() || modelName()"`, `[globals]="globals()"`). The renderer picks list vs form by operation.
- Removed (part 3 prompt, user): `pageOverrides`, `IDcfPageOverrides`, `pageRouteData`, `pageComponent`,
  `pageRenderers`, `pageFormProps`, `pageModel`, `pageGlobals`, reading `ActivatedRoute` in the page. `basePath` →
  `route` input.
- Components it renders are listed **directly in `providers`** (no `CPTKN` wrapper); standalone imports use
  `CommonModule`.

### 5.5 Results (verified 2026-09-29)

Categories (list, row click → READ, create, update, delete, toasts) and Login (default page, no menu/header,
`LoginHandler` submit) work in the browser. tsc lib/app/spec clean, `ng lint lib` ok, `ng test app` 1345/1345,
`storybook:build` ok.

### 5.6 App

`src/app/shell/`: `AppComponent` renders `<ngx-decaf-shell>` (the shell is the root, not a layout route);
`AppRoutes.ts` uses `@UiRoutes`/`@uipage` (Login, Categories; other routes commented); `src/main.ts` points to it.

### 5.7 Open

- `views` → `renderers`/`listProps`/`formProps` are generated by the parser but **not consumed** by the default page.
- TODO above `transformRoute`: carry only a reference on the route and let the page resolve the full config from the
  metadata instead of copying fields into `data`.
- Review flags in `REPORT-route-decorators.md` §10 (shared `REFLECT = 'ui'`, Login loses the card/logo wrapper,
  `model: LoginForm` constructor needed to register it, explicit generic on `@uipage`).
- Page schematic (`tools/src/schemas/page`) not updated to the new decorators.
