# Decaf Angular Engine — Upstream Contract Reference

> Durable reference for how the rendering engine, the page decorator and the list/form components
> are supposed to behave. Source of truth: the upstream library at
> `~/development/pdm/decaf/decaf-ts/for-angular` (read-only port reference). Every divergence
> found after 2026-10-03 should be checked against this document before patching.

## 1. The engine's role

The engine is the translator between two worlds that do not know each other: the data domain
(decorated `@decaf-ts` models) and the presentation layer (Angular components).

Practical pipeline (memorize this shape):

```
1. READ metadata      (@model, @uimodel, @uilistmodel, @uielement, @uilayoutprop, @uilayout)
2. TRANSFORM into props  → definition tree: each node = { tag, props, children }
3. RESOLVE the component → tag matched against the component registry
4. HYDRATE               → component instantiated with its props bag
```

- The engine knows NO component; it knows tags and props.
- Props are a 1:1 translation of metadata. The engine does not INVENT properties.
- `hydrate()` discards unknown props against the component's declared inputs
  (`NgxRenderingEngine.createComponent`/`setInputs`) — an extra prop is dropped with a
  dev-mode warning (`Unmapped input properties for component X: ...`). Prop leakage is
  therefore INVISIBLE in production unless looked for.

## 2. Who owns what (the contract)

| Concern | Owner | Upstream reference |
|---|---|---|
| List vs form view | Model decoration (`@uilistmodel` present = list mode; otherwise the `@uimodel` tag, even with no operation) | `NgxRenderingEngine.resolveModelComponent` |
| Fields, labels, validation | Model decoration → `toFieldDefinition` → `ValidatorFactory` | `NgxRenderingEngine.toFieldDefinition` |
| Row navigation (read/edit/delete) | The LIST ITEM itself (`router.navigateByUrl(route/action/id)`) | `list-item.component.ts handleAction` → `redirect` (for-angular :586) |
| Record loading by id | The RENDERER chain (`NgxRenderableComponentDirective extends NgxModelPageDirective`; `ionViewWillEnter → refresh(modelId)`) | for-angular `NgxModelPageDirective:91` |
| Event wiring | The renderer subscribes to every `EventEmitter` of the created instance | `NgxRenderableComponentDirective.subscribeEvents` |
| Page | Passive shell: maps route `operation`/`modelId` onto the renderer. Nothing else | upstream `app/pages/model/model.page.ts` |
| Routes | FLAT paths upstream (`model/:name/:operation`, same page repeated). Our port expands CRUD children instead (`''`, `:operation`, `:operation/:modelId`) — that expansion is OURS, not upstream | for-angular `app/app.routes.ts` |
| Menu | Derived from route metadata (never a parallel constant) | user rule 2026-09-27 |

## 3. The port's implementation of that contract

- `DcfRendererComponent` absorbed the upstream renderer-directive role: a CRUD operation with a
  `modelId` whose instance carries no pk triggers a repository load and re-enters the render
  (renderer.component.ts, `loadAndRender`). A model NAME is left alone — name-only sources are
  the host page's loading contract.
- `list-item` falls back to the current URL base (trailing operation/id segments stripped) when
  its `route` input is absent, and still emits instead when `emitEvent` or a modal context
  opts out (list-item.component.ts `handleAction`/`baseRouteFromUrl`).
- The engine stamps list `operations` (all CRUD minus `@BlockOperations`) when no `operations`
  prop is supplied — pages pass `operations` only to NARROW the derivation
  (NgxRenderingEngine `renderRequest`, list-branch stamp).
- `@uipage`/`isCrud: true` forces the CRUD children expansion without a `model` declaration.
  With an explicit page (`loadComponent`), the page becomes the CHILDREN's page and the parent
  turns into a component-less group — otherwise parent+child would both instantiate and the
  child would never mount (a page owns no nested outlet).

## 4. Page decorator = metadata conveyor

`@uipage` does not decorate or reinterpret the model; it carries the decorated model reference
into route `data` (`modelName`/`modelLoader`) so the engine can read the same decorations at
render time. The transformation may PEEK at the decorations early (constructor case) to stamp
`views` keys, and must NOT when the model is a lazy loader (decoration unreadable before import).

Ownership split (enforced since 2026-10-03, commit `7e28488`):

| Assigne | Keys |
|---|---|
| Route object | `path`, `children` (CRUD expansion), `menu`, guards (`@uiguard`), `blockOperations`, `redirectTo` |
| Page contract (`data`) | `modelName`/`modelLoader`, `route` (base path), `locale`, fixed `operation`/`modelId`, explicit `views.list`/`views.crud` pass-throughs (`component`/`renderers`/`listProps`/`formProps`), `handlers`, page inputs |

Removed as "magic": the auto list-component pin (`DEFAULT_LIST_TAG`) — the engine resolves the
list through the decoration — and the page-computed list props bag
(`model/operations/type/createButton/route`) — operations derive from metadata, the list
navigates itself, `createButton`/`type` are explicit view choices (upstream list defaults:
`createButton = false`, `type = paginated`).

## 5. Gotchas that shaped this contract (do not regress)

- **L-076**: with `withComponentInputBinding`, route-bound inputs the URL does not carry read
  `undefined` at runtime — input defaults need `transform: (v) => v ?? default` or the route
  erases them.
- **`uilayoutprop(col, row)`** — FIRST argument is the COLUMN, second is the ROW
  (ui-decorators `decorators.js`).
- **Stacked Ionic pages and router events**: the outlet keeps deactivated pages alive. Never
  route URL parsing through shared subscriptions that match by string prefix — the upstream
  pattern (bound inputs + `ionViewWillEnter` refresh) exists precisely to avoid that race.
  (BUG-03-10-2026-01 history.)
- **The renderer must not be re-entered while loading**: the load fork re-enters
  `renderTree` with the loaded instance (pk present → fork skipped). Loading inside the render
  effect itself would loop.
- **Grid widths**: per-row column count derives from the row's own children
  (`getRowColsLength`), not a global `cols` input — global defaults collapse every row to
  `1-1`.

## 6. Where things live in the port

| Piece | Path |
|---|---|
| Engine (metadata→props→component) | `src/lib/engine/NgxRenderingEngine.ts` |
| Route transformation | `src/lib/engine/helpers.ts` (`toAngularRoutes`, `crudChildRoutes`) |
| Renderer (self-resolving host) | `src/lib/components/renderer/renderer.component.ts` |
| List item (self-navigating) | `src/lib/components/list/list-item/list-item.component.ts` |
| Page directive (shell contract) | `src/lib/directives/page/page.directive.ts` |
| Reference pages | `src/app/pages/category/category.page.ts` (dedicated/passive) |
| Engine specs | same folders, `*.spec.ts` |

Commits: `154508c` (popstate render fix), `6385dfd` (Part 1 — renderer contract),
`7e28488` (Part 2 — uipage ownership split).
