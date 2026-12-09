# API map — legacy upstream → new library

Read top to bottom; every consumer compile error maps to one row. Names are the library's public
API (they are the migration vocabulary and are kept verbatim on purpose).

## 1. Class topology — the fact that explains half the errors

One shared presentation/data chain, with two specialized branches (verified 2026-10-04):

```text
LoggedClass → DcfBaseDirective → DcfRepositoryDirective → DcfModelDirective
                                                        ├→ DcfPageDirective → DcfPageComponent
                                                        └→ DcfRenderableComponentDirective → DcfRendererComponent
```

- Repository/model/page directives inherit `translate`, `uid`, `className`, `route`, `locale`,
  `modelId`, `operation`, `initialized`, presentation services and navigation from the base.
  Do not redeclare these solely to work around the obsolete sibling-chain description.
- `DcfModelDirective` adds `currentOperation`, `refresh(uid?)`, submit/transaction handling and
  errors. `DcfPageDirective` adds the `views` input, `list` / `crud` / `view` computeds,
  `resolvedOperation`, `isList`, `pageTitle`, `allowedOperations` and `resolveState`.
- `DcfRenderableComponentDirective` adds render anchors, globals, parent form and owned-session
  lifecycle; its `subscribeEvents(session)` connects engine outputs to inherited model handling.
- `DcfBaseDirective` alone has no repository or model CRUD submit pipeline. Choose the actual
  base by responsibility and check its source before adding a local substitute.

## 2. Constructor contract

- Every base directive now takes **zero constructor arguments**. `TS2554: Expected 0 arguments,
but got 1` on `super(...)` = drop the args.
- The legacy pattern `super(localeRoot, disabledOperations, accessControlRole)` moves to:
  - keep the consumer base class constructor signature so downstream pages keep compiling;
  - call `super()`; store the args as fields;
  - in `initialize()`: `this.locale.set(this.localeRoot)` (locale is a writable `model()` on
    `DcfPageDirective`) and filter `allowedOperations`.
- `CPTKN` is still exported and has a root factory `() => ''` — injection never fails.
- In `app.config.ts`, `{ provide: CPTKN, useValue: provideDecafDynamicComponents(...) }` stays but lists only
  components rendered outside every route (none is fine; the library base components are always merged in). Drop every
  `Dcf*` entry from the legacy list (they self-register through `@Dynamic()`) and move each app component rendered by
  tag to the `static ngxProviders` of the model that renders it, once (see `decaf-angular-pages`, route declaration
  variants). Always prefer lazy route models (`model: () => import(...)`); the model chunk carries that import and
  the route lists nothing. The eager form stays valid: `model: XModel` plus `providers: [...XModel.ngxProviders]`.

## 3. Signal discipline

| Kind                                   | Declaration               | Read       | Write                            | Typical error when violated                                                           |
| -------------------------------------- | ------------------------- | ---------- | -------------------------------- | ------------------------------------------------------------------------------------- |
| Writable signal (`model()`/`signal()`) | `model<T>(default)`       | `this.x()` | `this.x.set(v)`                  | TS2740/TS2322 assigning `this.x = v`; TS2339 `.length/.includes` on the signal object |
| Readonly input (`input()`)             | `input<T>(default)`       | `this.x()` | never (not even in the subclass) | TS2540 "read-only property"; TS2322 in overrides                                      |
| Readonly input with transform          | `input(d, { transform })` | `this.x()` | never                            | route writes `undefined` → transform restores the default (L-076 pattern)             |

Writable members on the page chain: `locale`, `route`, `model`, `_data`, `modelId`, `modelName`,
`pk`, `indexes`, `initialized`, `errorMessage`, `activeOperation` (protected), `refreshing`.
Readonly inputs on the page chain: `title`, `translatable`, `notification`, `operation`,
`operations`, `limit`, `start`, `sortBy`, `sortDirection`, `filter`, `filterBy`, `handlers`,
`transactionHandler`.

`pageTitle` is a getter: `title()` when set, else `` `${locale()}.${operation()}` `` or
`` `${locale()}.title` ``. Delete every legacy `this.title = \`${locale}...\``assignment and set`locale` instead.

## 4. Lifecycle hooks

- `DcfBaseDirective` declares `initialize()` and `ngOnDestroy`; derived model/page/renderable
  classes inherit them. `DcfPageDirective` declares `resolveState` and `ionViewWillLeave`.
- The current page directive has no active `ngOnInit`, `ngOnChanges`, `ionViewWillEnter` or
  `ngAfterViewInit`. Declare missing hooks as plain methods, without `override`/`super` calls.
  A concrete component may declare additional hooks; check the exact base you extend.
- `DcfPageDirective.initialize()` currently delegates to super; its router-parameter subscription
  is commented out. Lazy route models (`model: () => import(...)`) resolve through a router
  `resolve.modelName`; the page has no `modelLoader` input.
- `override` policy: TS4112/TS4113 → remove it when the base lacks the member; TS4114 → add it.
- Consumer teardown overrides must call `super.ngOnDestroy()` so inherited resources are released.

## 5. Renames

| Legacy                                           | New                                                                                                                                              |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `NgxSvgDirective`                                | `DcfSvgDirective`                                                                                                                                |
| `CrudFieldComponent`                             | `DcfCrudFieldComponent`                                                                                                                          |
| `ModalComponent`                                 | `DcfModalComponent`                                                                                                                              |
| `LayoutComponent`                                | `DcfLayoutComponent`                                                                                                                             |
| `FieldsetComponent`                              | `DcfFieldsetComponent`                                                                                                                           |
| `ListComponent`                                  | `DcfListComponent<T>` (generic)                                                                                                                  |
| `FileUploadComponent`                            | `DcfFileUploadComponent`                                                                                                                         |
| `ListItemComponent`                              | `DcfListItemComponent` (readonly inputs only — re-base items on `DcfBaseDirective` + local `@Input()`s)                                          |
| `<ngx-decaf-model-renderer>`                     | `<ngx-decaf-renderer>` (inputs `model`/`tag`/`props`/`globals`; keep `[tag]`, use `[modelId]` for record identity and `[uid]` for host identity) |
| `<ngx-decaf-component-renderer>` (never existed) | `<ngx-decaf-renderer>`                                                                                                                           |
| card `subtitle` input                            | card `description` input                                                                                                                         |
| list `disablePages` input                        | `disablePaginationPages`                                                                                                                         |
| list `enableFilter` input                        | removed (no equivalent)                                                                                                                          |

## 6. Legacy members — reuse inherited members or declare missing ones

| Legacy member                                             | Current contract                                                                                                  |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `enableCrudOperations(disabled[])`                        | override `allowedOperations: CrudOperations[]` and reassign after auth check                                      |
| `hasMenu`                                                 | `hasMenu = signal<boolean>(false)` on the consumer base (shell + pages toggle it)                                 |
| `destroySubscriptions$`                                   | `takeUntilDestroyed(this.destroyRef)` (destroyRef is protected on the repository directive)                       |
| `currentRoute`                                            | private getter: `this.router.url.split('?')[0].replace(/^\//, '')`                                                |
| `changeOperation(op, id?)`                                | Inherited from `DcfBaseDirective`; CREATE omits the id, other operations use the explicit id or `modelId()`       |
| `titleAligment`                                           | local `@Input()` on the header component                                                                          |
| `menuController`                                          | `inject(MenuController)` locally                                                                                  |
| `mediaService` (page chain)                               | Inherited protected service from `DcfBaseDirective`; do not shadow it                                             |
| host element (`this.component?.nativeElement`)            | `viewComponent()` — signal viewChild on `DcfBaseDirective` (renamed from `component`; returns ElementRef)         |
| `operations` (page templates)                             | `allowedOperations` — the `operations()` input is clobbered to `undefined` by `withComponentInputBinding` (L-076) |
| `uid` (page chain)                                        | Inherited signal from `DcfBaseDirective`                                                                          |
| `readonly`/`options`/`label` runtime writes from handlers | local writable mirrors on the consumer component, or `propsMapperFn` metadata — never assign a readonly input     |

## 7. Handler contract

**Dispatch** (updated 2026-10-07): the engine resolves handler CLASSES when it creates the node
(`NgxRenderingEngine.bindRegistries`): a class becomes its member named like the key (`submit`, `login`,
`beforeCreate`, `render`...), else its `handle`. The resolved method is called bound to its selected
target: form events as `(event, data, instance, role)` (the model directive intercepts the form's
`submitEvent` and calls `handler.bind(target)(event, data, target, role)`), transaction hooks as
`(model, repository, modelId)`, `render` as `(component, name, value)`, `@uionclick` as
`(component, event, prop, uid, model)`. For rendered events, `this` is the renderer's model
directive; the default sink calls `handleEvent` without an alternate instance. The handler class
is not instantiated per event any more.

**Persistence ownership (upstream contract)**: a handler mapped to `submit` (or falling back to `handle`) OWNS
persistence. The model directive runs the handler and returns; it persists only when no handler exists. So the
handler captures the event and, after its own preparation (loading, model bootstrap, payload flattening), persists
through `this.submit(event ...)` (`this` is the model directive). The old ew-frontend `ProductHandler.handle` did
exactly this with `this.submit(event, false)`.

**`submit` parameter order is a deliberate local divergence** (owner decision 2026-10-09): local
`DcfModelDirective.submit(event, repository?, redirect = false)`, upstream `NgxModelPageDirective.submit(event,
redirect = false, repo?, pk?)`. There is no `pk` parameter; read the key from the repository. Port consumer calls
as: `this.submit(event, false)` → `this.submit(event)` (same effect, `redirect` already defaults to `false`);
`this.submit(event, true)` → `this.submit(event, undefined, true)`; `this.submit(event, redirect, repo)` →
`this.submit(event, repo, redirect)`. A raw `this.submit(event, true)` would pass `true` as the repository.

**Current state (TICKET-07-10-2026-03 item f, done 2026-10-09):** the local crud-form no longer re-dispatches the handler
and has no `handleEvent` override. A handler runs once per submit, and nothing bubbles through `listenEvent` when a
handler exists, so a `submit` handler that does not call `this.submit` persists NOTHING. A consumer handler written for
the earlier bubbling behavior (it prepared and let the event bubble) must now call `this.submit(event)` itself.

**Binding target**: `DcfModelDirective.handleEvent(evt, repository?, instance?)` binds the handler to `instance || this`
and passes that same object as the third argument, so a caller can choose the binding target. The default page
passes itself only for events it receives through the renderer's `listenEvent` output. Handlers that emit follow-up
events do it with `instance.listenEvent.emit({ name, data })`.

**Submit inside a modal (owner decision 2026-10-13, TICKET-13-10-2026-01):** a form that persists through `this.submit(event)` while it is a modal child (`event.isModalChild` or the `isModalChild` input) notifies its host: `NgxTransactionHandler.finish` emits ONE `listenEvent` outcome. On success `data` is the persisted record and `DcfModalComponent.handleEvent` confirms (`dismiss(data, 'confirm')`); on persistence failure or a vetoing `before` hook `data` is `undefined` (with `success: false` and the `message`) and the modal cancels (`dismiss(undefined, 'cancel')`), so the opener decides what the user does next. Outside a modal nothing is emitted. A custom modal handler that does NOT call `this.submit` keeps the default behavior: it emits the raw form event and the opener persists. Do not add your own close or `listenEvent` emission after `this.submit` in a modal handler, or the host would be notified twice.

**Transaction pipeline**: `DcfModelDirective.submit(event, repository?, redirect?)` delegates to
`NgxTransactionHandler.process(event, redirect, ctx)`. The handler owns repository/payload
resolution, operation selection, transaction hooks, persistence, outcome mapping, redirect,
translation, logging and notifications. Extend `getTransactionContext(event, ctx)` to choose a
repository or payload; it may return a promise. Override `read(uid, ctx)` for direct or
layout-wrapper reads. The overridable `transactionBegin`, `transactionEnd` and
`buildTransactionModel` methods own before/after hook dispatch and model construction; event-level
`handlers` override context handlers per key. Hooks run bound to the model directive as
`handler.bind(instance)(model, repository, modelId)`; return transformed data, a primary key
(DELETE), or falsy to cancel. Extend `finish(outcome)` to own the returned outcome and feedback.

Register an app-wide class extending `NgxTransactionHandler` with
`provideDecafModelTransactionHandler(MyHandler)` in `app.config.ts`; the type system enforces that
the class extends `NgxTransactionHandler`. The class is instantiated
once per model directive with that directive as its host. The `transactionHandler` input instance
takes precedence; without either override the directive uses `NgxTransactionHandler`.

**Render hook**: the engine calls resolved `render` hooks in `NgxRenderingEngine.bindRegistries`
when it creates each node (`render(instance, name, value)`). The base directive does not own hook
resolution. Signal inputs are never assignable — runtime mirrors live on the consumer component.

**Handler sources and precedence**: a `@uichild` child inherits `@uihandlers` from its linked model
class. Declared `@uichild` `handlers` replace that entire object (the props merge is shallow, not
per key); the parent never propagates its handlers. A root model-driven `ngx-decaf-list` receives
its model `@uihandlers`. An explicit `tag` plus `model` selects the direct-component path and applies
no model handlers. Route `handlers` merge after model handlers and win per key. ew-frontend needs no
handler migration for these rules.

Two `@uion*` decorators on one property overwrite its `events`; use separate properties or one
`@uion({ ... })`. The library does not rerun render hooks when a cached Ionic page is re-entered
through the menu; this was closed as wontfix on 2026-10-13 (TICKET-07-10-2026-02). The cached page
keeps its state; upstream only refreshes the model in `ionViewWillEnter`. Browser popstate reruns
remain as they are.

## 8. Exported types and helpers

`KeyValue`, `IDcfMenuItem`, `SelectOption`, `IWindowResizeEvent`, `IComponentProperties`,
`RenderDefinition`, `UIModelMetadata`, `CPTKN`, `NgxMediaService`, `NgxRouterService`,
`getOnWindow`, `getOnWindowDocument`, `generateRandomValue`, `AngularEngineKeys`,
`WindowColorSchemes`, `DB_ADAPTER_PROVIDER_TOKEN` are all exported from the package root —
`import type` for pure types.

## 9. Page data loading — first load and list views

- `activatedRoute.url` subscriptions DO NOT emit on the initial navigation — per-page loads
  living inside them never run on a direct URL open. Extract `loadRows()/loadRecord()` and call
  it in `ngOnInit` after `super.initialize()`; keep the subscription for re-entries.
- `resolveState('')` (list views) clears `model()` BY DESIGN. Never gate list content with
  `@if(model())`; bind tables/lists to a stable page-owned instance (`listModel`) and key the
  empty-state branch off the data (`@if(rows.length)`).
- Layout-wrapper pages (model is a non-repository wrapper like `ProductLayout`): set
  `this.modelName.set('ProductLayout')` in `ngOnInit` — wrapper read/submit machinery keys off it.
- `DcfTableComponent.deriveColumnsFromModel()` derives columns from the model's `@uitablecol`
  metadata when no `[mapper]` is bound; `[modelName]` binding still required for wrappers.

## 10. Renderer / table operation binding

- An explicit `[operation]="operation()"` remains valid but is no longer required: the renderer
  mirrors `[operation] ?? globals.operation` into `activeOperation`.
- `operations()` (the input) is clobbered to `undefined` by `withComponentInputBinding` (L-076):
  templates use `allowedOperations`.

## 11. Dark mode is opt-in

Without `provideDecafDarkMode` in the consumer providers, `NgxMediaService` resolves LIGHT
unconditionally (`darkModeAllowed` gate; the prefers-color-scheme listener only runs when
allowed). Component-level `dcf-palette-dark` toggles (base directive, card, spinner, cron
builder) follow the same gate — a dark webview behind a transparent canvas means the CONSUMER
owes a `body` background, not a component fix.

## 12. Deliberately NOT exported (do not re-export)

`DecafFakerRepository` stays internal: it statically imports `@faker-js/faker`, and a public
barrel export pulls that import into the built FESM, forcing every consumer to install faker.
Tree-shaking removes unreferenced classes from the bundle. See packaging-wiring.md for the
optional-peer declaration.
