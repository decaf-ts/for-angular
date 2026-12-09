# Renderer contract — part 2 analysis (working draft) — 2026-09-28

Working analysis for part 2 of the directive-chain/renderer plan. Consolidated into the
`decaf-angular-renderer` skill (`references/contract-ground-truth.md` + `SKILL.md`) only at the end
of the planning round. Parent analysis:
[directive-chain-and-engine-analysis-2026-09-28.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/analisys/directive-chain-and-engine-analysis-2026-09-28.md) §6.1.

Non-regression bar: every current `<ngx-decaf-renderer>` usage keeps its behavior, and everything
the ui-decorators contract / upstream renderers express through `globals` keeps working.

## Decisions agreed so far (user, 2026-09-28)

| # | Decision |
| - | -------- |
| D1 | **Option B kept — the model wins over the tag when there is an operation.** `component` + `model`: no operation renders `component`; a CRUD operation renders the model (`renderers[op]`, else `@uimodel`). A lone `component` always renders; a lone `model` behaves as today. |
| D2 | The operation may travel inside `globals`: `operation = [operation] ?? globals.operation`. Explicit input wins. The page template drops `[operation]`. Upstream parity (`ModelRendererComponent` reads `globals.operation`). |
| D3 | One property precedence for every branch: **decorator props < globals < props**. The renderer normalizes `context = { ...globals, ...props }` once; component sources get it as root props, model sources get it as `toFieldDefinition` globals. A lone `model` stops dropping `props`. |

| D4 | `ignoreOperation` never affects the source choice (component vs model); it only skips the `renderers[op]` selection inside the model branch. Confirms part 1 flag 3 and D1 ("the model wins"). |

Part 1 landed (report: `.specs/features/engine/report-part1-page-state-cleanup-single-renderer.md`):
D1 implemented; template still binds `[operation]="currentOperation()"`; lone `model` still drops
`props`; page CPTKN registers `DcfListComponent` + `DcfCrudFormComponent`; gates green
(1279/1279, lint, tsc). **Not verified live** — run the L-079 CRUD script before commit and before
part 2 builds on it.

Rejected alternatives (do not reopen without new evidence):

- **Tag always wins / tag implies `ignoreOperation`** — breaks the page contract (the list would
  render on create/update).
- **Option C (`renderers.list` key)** — works, but moves the list out of `component`; no gain over B
  once the rule is documented.
- **`component` as `string | { list, crud }` with defaults** — more surface (default CRUD tag vs
  `@uimodel`, model injection into forced tags); B covers the same cases with existing inputs.

## Selection rule

```ts
const context = { ...(globals ?? {}), ...(props ?? {}) };                 // props > globals
const operation = sources.operation ?? (context['operation'] as string | undefined);
const useComponentSource = !model || (!!component && !operation);
```

| Inputs | No operation | CRUD operation |
| ------ | ------------ | -------------- |
| `component` only | tag | tag |
| `model` only | `@uimodel` (today) | `renderers[op]`, else `@uimodel` |
| `component` + `model` | **tag** | **model** (`renderers[op]`, else `@uimodel`) |

How to customize each side:

- List side → `component`.
- CRUD side, per operation → `renderers` (keeps the model-generated children).
- CRUD side, whole form → `@uimodel` on the model.
- A tag for every operation → omit `model`; pass the context through `globals`.

## Examples

```html
<!-- 1. CRUD page (scenario 1) -->
<ngx-decaf-renderer component="ngx-decaf-list" [model]="model()" [globals]="globals()" (listenEvent)="handleEvent($event)" />

<!-- 2. custom list, CRUD from @uimodel -->
<ngx-decaf-renderer component="app-category-grid" [model]="model()" [globals]="globals()" />

<!-- 3. custom read view only -->
<ngx-decaf-renderer component="ngx-decaf-list" [model]="model()" [globals]="globals()" [renderers]="{ read: 'app-category-detail' }" />

<!-- 4. tag for every operation: no model -->
<ngx-decaf-renderer component="app-custom-editor" [globals]="{ operation: 'update', modelId: id, model: 'CategoryModel' }" />

<!-- 5. model only (login, model-builder, modal) — unchanged -->
<ngx-decaf-renderer [model]="model" [operation]="'update'" [globals]="{ allowClear: false }" />
```

Scenario 1 by route (`globals()` from `DcfPageDirective`):

| Route | `globals()` | Renders |
| ----- | ----------- | ------- |
| `/Categories` | `{ model: 'CategoryModel', operations, type, createButton, route }` | `ngx-decaf-list` |
| `/Categories/create` | `{ operation: 'create', operations, modelId: '', allowClear: false }` | `ngx-decaf-crud-form` from `@uimodel` |
| `/Categories/update/3` | `{ operation: 'update', operations, modelId: '3', allowClear: false }` | `ngx-decaf-crud-form` with record 3 |

## Current state (after part 1) vs target

- `renderer.component.ts` `renderTree`: `useComponentSource` reads only `sources.operation` →
  without `[operation]` the list always renders. Target: D2 fallback.
- Model-source merge `{ ...globals, ...props }` only when `component` is also present; lone
  `model` drops `props`. Target: D3, one merge.
- Engine `renderRequest` already falls back to `request.globals.operation` — no engine change.

## Regression audit (all `<ngx-decaf-renderer>` usages in `src`)

| Usage | Branch | Effect |
| ----- | ------ | ------ |
| model-builder, builder-dashboard, login, model.page | `model` + explicit `[operation]` | none (explicit wins; none pass `props`) |
| modal (model) | `model` + `globals` | none |
| modal (tag), list items | `component` + `props` | none (merge unchanged) |
| layout | `definition` | not in this path |
| category.page | `component` + `model` | starts working without `[operation]` |

## Part 2 work

1. `renderTree`: `context` + operation fallback + single merge (~3 lines).
2. `category.page.html`: drop `[operation]`.
3. Renderer spec: operation only in globals → model; globals without operation → tag; explicit
   `[operation]` beats `globals.operation`; lone `model` receives `props`.
4. Validation: full `ng test app`, lint, tsc, live CRUD script (L-079).
5. **`provideDecafDbAdapter` → `EnvironmentProviders`** (user, 2026-09-28: do it in part 2). Today it
   returns `(Provider | EnvironmentProviders)[]` (same as upstream) — token + environment
   initializer that captures the injector. Wrap both in `makeEnvironmentProviders([...])`, change
   the return type, drop the `...` spread in `src/app/app.config.ts`, and fix every other caller
   (Storybook app config, specs — grep `provideDecafDbAdapter`). Keep the call-time adapter
   instantiation and the "already registered" reuse untouched. Aligns with `provideDecafMenu` /
   `provideDecafDarkMode` / `provideDecafEnvironment`. Divergence from upstream → note it.

## Out of scope / known gaps

- Upstream `globals.props` / `globals.item` unwrapping on component sources — no local template
  depends on it; the engine forwards a whole `props` object to components with a `props` input
  (~line 1031), so adding it now is risk without benefit. Track as a parity gap.
- Update view re-renders once when `load(pk)` replaces `model()` (empty instance → record); page may
  guard with `@if (!refreshing())` if the flash matters.
- Page `CPTKN` must declare every hosted tag (`DcfListComponent` + the CRUD form) — verify part 1 did.

## Part 1 live validation (2026-09-28, codex gpt-5.6-luna + orchestrator re-check)

Screenshots `part1-*.png` at repo root. List, create form (no list behind it), create → toast +
redirect + item listed, update form hydrated, hard reload keeps hydration, update → toast
("Successfully updated item with CategoryModel 3.", visible in `part1-06`) + redirect + list
refreshed, read view, back/forward: **PASS**. Delete: the list trash icon routes to the
`/Categories/delete/:id` confirmation view (by design); its **Delete** button deletes, toasts
("Successfully deleted item with CategoryModel 3."), redirects and removes the row — **PASS**
(orchestrator re-check, `part1-09-after-confirm-delete.png`). Codex's FAIL on h/f were probe
artifacts (never clicked the confirm button; missed the update toast in its observer).

Findings (outside part 2 scope, track separately):

- Console error on every list render: `<ion-refresher> must be used inside ion-content.` —
  `category.page.html` has no `ion-content` (already so at HEAD, commented-out wrapper); the list's
  refresher expects one.
- Titles render raw i18n keys (`Category.title`, `Category.delete`) — missing translations.
- `src/app/app.config.ts` is modified (adds `provideDecafPageTransition()`, import reorder) — not
  by part 1 (not in its report) nor by the codex run (no patch in its log); origin unknown, confirm
  with the user before committing.

## D5 — route decorator + `provideDecafRoutes` (user, 2026-09-28)

Page config (model, static globals, menu, guards) is declared **on the route**, not on the model
(the model may come from a read-only package, e.g. Alfred core) nor on each page class (the page
stays generic). Lives in the local lib (`src/lib`, next to `DecafRoute`, the route-driven menu
builder and `providers.ts`); **no ui-decorators change**. Renderer selection (D1–D4) unchanged: the
route only feeds `globals()`.

```ts
export class AppRoutes {
  @UiRoute({ path: '', redirectTo: 'dashboard', pathMatch: 'full' })
  root!: DecafRoute;

  @UiRoute({
    path: 'Categories',
    loadComponent: () => import('./pages/alfred/category.page').then((m) => m.CategoryPage),
    model: 'CategoryModel',                 // presence of model => CRUD expansion
    menu: { label: 'menu.categories', icon: 'ti-tag' },
    canActivate: [AuthGuard],
    page: { locale: 'Category', list: { type: 'infinite', createButton: true }, form: { allowClear: false } },
  })
  categories!: DecafRoute;

  @UiRoute({ path: '**', loadComponent: () => import('...').then((m) => m.DcfNotFoundComponent) })
  notFound!: DecafRoute;
}

// app.config.ts
provideDecafRoutes(AppRoutes, { menu: { ... }, features: [withPreloading(PreloadAllModules)] })
```

Decided:

- **One property decorator, `@UiRoute`.** With `model` it expands to the CRUD route: parent with
  `data: { modelName, page }` (+ `menu`, guards, ...) and children `''`, `:operation`,
  `:operation/:modelId` (the commented `alfredModelRoute` in `app.routes.ts` is the template).
  Without `model` the route passes through as a plain `DecafRoute` (redirect, login, `**`, ...).
  **No warning** when a CRUD page omits `model` (user: unnecessary).
- **No `@UiRoutes` class decorator.** Property decorators already record routes in declaration
  order; `provideDecafRoutes` reads the class metadata. Class-level defaults (shared guard, path
  prefix) are YAGNI until asked.
- **`provideDecafRoutes(routes, options)` returns the complete `EnvironmentProviders`:**
  `provideRouter(expanded, withComponentInputBinding(), ...features)` (input binding is always
  on — pages depend on `data.modelName` → input; no opt-out), `RouteReuseStrategy` (default
  `IonicRouteStrategy`, `false` = Angular default), `provideDecafMenu(menu)` when `menu` is given.
  Accepts a decorated class **or** a plain `DecafRoute[]` (gradual migration, simple specs).
  Validates: `**` last, no duplicate `path` at the same level. Documented: never also call
  `provideRouter`.
- **`DcfPageDirective` reads `data.page`** and builds `listProps` / `formGlobals` / `globals` from it.
  Precedence: page override > route `data.page` > directive defaults. `route` for the list comes
  from the route path, so the page's `basePath` override becomes optional.

Constraints:

1. `loadComponent`, never `page: SomePage` (eager import breaks lazy chunks; L-058 cycle risk).
2. `model` is a registered name or constructor, never an instance (a route-level instance is
   created at boot and shared across navigations; `load()` writes into it).
3. `data.page` holds only static config; operation and pk keep coming from the URL.
4. The data key must not be `globals` (withComponentInputBinding binds data keys to same-named
   inputs; the page's `globals` is a computed) — use `page`.
5. Update the page schematic `tools/src/schemas/page` (`addRouteToAppRoutes`) to emit the new form.

Rejected (do not reopen without new evidence):

- **Decorator on the model wrapping `@uimodel`/`@uilistmodel`** — feasible (they only write
  metadata) but puts app routing in the domain model and cannot decorate read-only external models;
  would also require a ui-decorators release (npm 0.20.9 here vs source 0.21.0) and hits L-055.
- **Decorator on the page class** — works, but one config per page class; the route form lets one
  generic page serve many models.
- **Separate `@UiRoutes` + `@UiRoute` + `@UiPage`** — one decorator covers all cases.

Sequence: after part 2 (own part/spec).

## Open questions

_none_

## Consolidation checklist (end of planning round)

- [x] Rewrite skill `references/contract-ground-truth.md` Decisions table: its D3 still says
      "`globals` canonical + unwrap `globals.props`" — superseded by D3 above.
- [x] Update `SKILL.md` "Globals and child inheritance" + gotchas with the selection rule, the
      precedence (decorators < globals < props) and "to force a tag for every operation, omit `model`".
- [x] Keep the ui-decorators / upstream ground-truth facts in the reference file.
- [ ] Afterwards, delete this analysis or mark it consolidated; keep the parent §6.1 pointer valid.
