---
name: decaf-angular-renderer
description: Project rules for using the public DcfRendererComponent unified rendering API, including model, explicit tags, definition recursion, RenderSession ownership, dynamic component registration, globals, and runtime model-builder previews. Use when rendering decorated models or dynamic Angular components through ngx-decaf-renderer, wiring recursive definitions, or documenting renderer/page boundaries. Use when the user asks "ajusta o renderer", "subscribeEvents" or "evento do form". Do NOT use for app route/menu wiring (use decaf-angular-pages), component internals (use decaf-angular-component), or styling (use decaf-angular-styling).
---

# decaf-angular-renderer

## Public contract

`DcfRendererComponent` (`ngx-decaf-renderer`) is the single public entry point for dynamic rendering. It unifies the former model-renderer and direct component-renderer paths:

- Prefer `[model]` for decorated model-driven rendering. The value may be a model instance or a registered model name.
- Prefer `[tag]` for an intentionally self-contained component selected by selector/tag or Angular `Type`.
- Use `[definition]` for a pre-resolved node, especially recursive children rendered by a composite component.

Source selection. The operation is `[operation]`, else `globals.operation`. The **engine owns
model decoration consumption** through `NgxRenderingEngine.resolveModelComponent`; consumers do
not read `Metadata` or `UIKeys` directly. `@uilistmodel` marks list mode (its tag decorates the
item; the container is `ngx-decaf-list`). A form-only model has no list mode.

| Inputs          | No operation                                                     | CRUD operation                          |
| --------------- | ---------------------------------------------------------------- | --------------------------------------- |
| `tag` only      | explicit tag                                                     | explicit tag                            |
| `model` only    | model decoration (`@uilistmodel` → list; form-only → `@uimodel`) | model decoration                        |
| `tag` + `model` | explicit tag                                                     | model source with explicit tag override |

The explicit tag override does not replace the model source; the selected model supplies its
repository for load and submit. Normal application pages let a root renderer own its session;
pass `[session]` only for a child definition in an existing render tree.

Canonical implementation references:

- [`DcfRendererComponent`](file:///home/demerson/development/saaskit/angular/src/lib/components/renderer/renderer.component.ts)
- [`RenderRequest` and `RenderSession`](file:///home/demerson/development/saaskit/angular/src/lib/engine/types.ts)
- [`NgxRenderingEngine`](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts)
- [Renderer & engine architecture reference](file:///home/demerson/development/saaskit/angular/workdocs/ai/skills/decaf-angular-renderer/references/renderer-architecture.md)
- [Decorators → engine contract (verified, with proofs)](file:///home/demerson/development/saaskit/angular/workdocs/ai/skills/decaf-angular-renderer/references/decorators-engine-contract.md) — **read before touching decorators, `@uichild`, layouts or the engine**: one table of what each decorator produces, how `@uichild` replaces a child's class `tag`/`props`, selection precedence and current differences from upstream, each pinned by a spec in `src/lib/engine/contract/`.
- [Handler-driven component state (model routes)](file:///home/demerson/development/saaskit/angular/workdocs/ai/skills/decaf-angular-renderer/references/handler-driven-state.md) — **read before moving a page's signals/actions into a handler**: unbound handler members, the `handlers`/`events` registry precondition, `model()` vs `input()`, `propsMapperFn` limits and event routing.
- [Contract ground truth & decisions](file:///home/demerson/development/saaskit/angular/workdocs/ai/skills/decaf-angular-renderer/references/contract-ground-truth.md) — **read before changing any renderer input** (`globals`, `props`, `operation`, `model`/`tag`): verified ui-decorators/upstream semantics, parity gaps and the D1–D4 decisions. Non-regression: whatever upstream expresses through `globals` must keep working through `globals`.

## Choose the source deliberately

### Model-driven rendering

Use `[model]` when decorators define the component tree, fields, operation visibility, and model metadata. The engine converts the decorated model into a field-definition tree, selects the model decoration or explicit tag, creates form state for form operations, and materializes descendants. READ and DELETE renders have no form group unless the caller supplies `parentForm`.

```html
<ngx-decaf-renderer
  [model]="modelInstance"
  [operation]="'update'"
  [modelId]="id"
  [globals]="{ operation: 'update', allowClear: false }"
  (listenEvent)="handleRendererEvent($event)"
/>

<ngx-decaf-renderer [model]="'UserModel'" [operation]="'create'" />
```

Never duplicate model metadata in `props` or a hand-built definition merely to force direct mode. If a model is the source of truth, keep model-driven rendering; if a component must be selected explicitly, use `[tag]` and provide only the props that component needs.

### Direct component rendering

Use `[tag]` for a self-contained component chosen explicitly by selector/tag or `Type`.

```html
<ngx-decaf-renderer
  [tag]="'ngx-decaf-crud-form'"
  [props]="{ showCancelButton: true }"
  [children]="fieldDefinitions"
/>
```

Direct tag sources render the selected component. The selected component still receives the original
`operation`, so explicit selection does not remove operation context.
With both `tag` and `model` and no operation, the explicit tag takes the direct-component path; the
model's `@uihandlers` are not applied.

### Definition recursion

Use `[definition]` for prepared child nodes, not as a second public model API. Recursive renderers must preserve the owning tree context:

```html
<ngx-decaf-renderer
  [definition]="child.definition"
  [session]="session()"
  [operation]="operation()"
  [parentForm]="parentForm()"
  (listenEvent)="handleEvent($event)"
/>
```

A standalone definition without a supplied session creates a new root context and does not inherit the broad request context of a model/component request. Prefer nested session reuse, or make the definition self-contained. A session reference is an ownership capability, not an effect trigger; changing only `[session]` does not rerender the tree.

## Operation and tag selection

`operation` is execution context. The engine selects the model decoration unless the caller supplies
an explicit `tag`. The selected model remains the source of repository operations.

```html
<ngx-decaf-renderer [model]="model" [operation]="'read'" [tag]="'ngx-decaf-read-form'" />
```

## Route views, no-operation models and probe caveat

Views/handlers/no-operation recipes live in `../decaf-angular-pages/references/route-views-and-handlers.md`. Engine facts: a child's declared
`@uichild` `operation` wins over the root (ui-decorators reapplies the declared props last); an array-valued `@uichild` is handled by
`NgxRenderingEngine.definitionModel` (schema from a shallow copy, collection forwarded as `_data`). When a probe reads a node's operation or
props from `window.ng.getComponent` after render, remember `renderNode` reassigns `fieldDef.props`: the value read is not the origin value.

## Globals and child inheritance

One precedence for every branch (D3): **decorator props < globals < props**. The renderer
normalizes `context = { ...globalSiblings, ...(globals.props ?? globals.item), item, ...props }` once
(upstream wrapper contract: `globals.props`/`globals.item` are unwrapped, so a nested fieldset keeps its
`multiple` and the form tree gets a `FormArray`); a component source receives it as root
props, a model source (lone or dual) as the `toFieldDefinition` globals. `[globals]` is the
canonical channel (ui-decorators `render(model, globalProps)` and the upstream renderers only use
`globals`); `[props]` is a local shortcut for root-only inputs.

- Globals override decorator props **only at the root** (`Object.assign({}, <@uimodel/@uilayout
props>, globals, { handlers })`). Field props (`@uielement`) are never overridden.
- Model `@uihandlers` are applied last inside `toFieldDefinition`: `globals.handlers` cannot
  replace them. The default page's top-level route `handlers` use the dedicated render-request
  field and merge afterward, so route keys replace matching model keys.
- A model-route list root without an explicit tag receives its model `@uihandlers`; an explicit
  list tag uses the direct-component path and does not apply model `@uihandlers`. Dedicated route
  handlers merge after `toFieldDefinition` and replace matching keys. CRUD roots keep that precedence.
- Child nodes inherit linked-model class `@uihandlers`; declared `@uichild` `handlers` replace them wholesale (shallow props merge). Parent handlers do not propagate. A child's own `@uion*` decorators write `props.events` and remain unaffected.
- Only `locale`, `theme` and `context` flow to descendants; child-local props win.

```html
<!-- CRUD page: operation travels inside globals, no [operation] binding -->
<ngx-decaf-renderer
  tag="ngx-decaf-list"
  [model]="model()"
  [globals]="globals()"
  (listenEvent)="handleEvent($event)"
/>
```

## RenderSession ownership

`RenderSession` is a transient per-render-tree ownership and context object. It is not a browser session, authentication session, repository transaction, or navigation state. It scopes the operation policy, injector, model, optional root form group, inherited props/globals, event sink, component references, subscriptions, and teardown.

- The root renderer creates and owns the session.
- Descendant renderers share the exact root session and must not destroy it.
- Root teardown destroys subscriptions, component references, embedded views, callbacks, and clears the session's form group reference idempotently.
- Nested definitions reuse the session and parent form when form state exists so controls land in one root form group. Event hookup and teardown live in the inherited
  renderable directive, not a second renderer subscription.
- Do not create one independent root renderer per child, page, or FormArray item.

For form operations, `FormArray` roots are created when the root request uses `multiple` or `pages`. Child definitions must remain attached to that root session and parent form. Do not echo `multiple` or `pages` into root definition props unintentionally: children without page metadata cannot register into that array root.

## Dynamic component registration

Dynamic lookup is a static selector/tag registry, not a module loader or route resolver. `@Dynamic()` registers a component when its module is evaluated; a list that references a component has no registry effect, it only keeps the value import alive (TypeScript drops an unused import). Every tag a render tree uses needs ONE evaluated import before materialization.

- Library components (`Dcf*` / `ngx-decaf-*`) are never listed by a consumer: evaluating `@decaf-ts/for-angular` registers the primary entry; a secondary entry (`/kanban`, `/camera`, `/scanner`, ...) registers when the app imports from it.
- An APP component rendered by tag string (`@uielement('app-x')`, `item: { tag }`, a modal opened by tag) is declared once, in the model that renders it: `static ngxProviders = [AppXComponent];`. The engine does NOT read `ngxProviders`; the reference only keeps the import alive so evaluating the model module runs `@Dynamic()`. Always prefer a lazy route model loader: the route lists nothing and the loaded chunk registers the components at route resolution. The eager form stays valid: `model: XPageModel` plus `providers: [...XPageModel.ngxProviders]` (a loader cannot spread, the class is not loaded at declaration); there the registry effect comes from the model module being evaluated with the route table, while the route `providers` key only feeds Angular's route injector and has no effect on the selector registry. Never list it twice (`app.config.ts` plus a model, two models of one route, or under a component that already imports it); static template children are not listed.
- `app.config.ts`: `{ provide: CPTKN, useValue: provideDecafDynamicComponents(...) }` lists only components rendered outside every route (none is fine). The function (`src/lib/shared/dynamic-components.ts`) boots the engine and always merges `DcfRendererComponent`, `DcfPageComponent`, `DcfToastComponent`, `DcfLoadingComponent` first, without duplicates.
- Inside the library, a component that materializes other components keeps its renderable catalog in its own `providers` (model-builder does this through `CPTKN`).
- Never call `NgxRenderingEngine.instance().registerComponent(...)` in constructors, field initializers, or page code.

Missing registration commonly produces `No Component registered under <selector>` and can appear as an empty render under zoneless change detection. Lazy registry coverage is therefore part of the renderer contract, not an optional optimization.

For imperative overlay/host creation:

- `NgxRenderingEngine.environment` is captured once at bootstrap (`provideDecafEnvironment`/`provideDecafRoutes`) or on the first `renderNode` call when unset, and is never replaced by later session injectors (BUG-20-10-2026-02).
- `NgxRenderingEngine.injectProviders(component, injector?)` resolves the explicit `injector`, else `NgxRenderingEngine.environment`, else `RenderSession.currentDispatch()?.injector` (throwing `InternalError` if none), and returns `createEnvironmentInjector([component], injector)`. It registers the provider without instantiating it (instantiating broke `DcfToastComponent` with `NG0201` for `ElementRef`) and never overwrites `NgxRenderingEngine.environment`.
- `attachHost` (used by `createHostComponent` and detached `materializeDefinition` when `vcr` is omitted) appends the created host element to `ngx-decaf-shell`, else `ion-app`, else `document.body`. Callers and specs must destroy created hosts (`destroyHostComponent` or `session.destroy()`; L-244).

## Runtime model-builder preview

A runtime model builder decorates a generated class, builds and instantiates the model, then previews it through the same `[model]` renderer path. Before assigning the built model or triggering preview, register the complete component catalog in the builder's `providers`. The hosting page registers the model-builder component separately.

The builder does not create a second rendering API. Its preview is a normal model-backed render with the same operation, session, component registry, optional form group, and event rules.

## Page boundaries and event semantics

The agnostic default page is `DcfPageComponent`, loaded lazily by `toAngularRoutes` for routable
leaves without an explicit page. Route declarations accept `views: { list, crud }` and top-level
`list` / `crud` shorthands. The transformer merges them into one `views` object; shorthand fields
win by key and nested props merge. The page chooses list mode without an operation or CRUD mode
with one, then forwards the active view's `tag`, `model`, and globals. View props override the
page defaults. A CRUD view model is also the renderer's repository model; with no view model, the
route model remains in use. The renderer stays independent of page routing.

Top-level route `handlers` are forwarded by the page and merged over root `@uihandlers` after
`toFieldDefinition`; route keys win per key and decorator-only keys remain.

The shared inheritance chain is `DcfBaseDirective` → `DcfRepositoryDirective` →
`DcfModelDirective`, branching into `DcfPageDirective` and `DcfRenderableComponentDirective`.
`DcfRendererComponent` extends the renderable branch, so model CRUD does not require a page
listener. Preserve these responsibilities:

- **Engine:** model decoration, selection, materialization, one output subscription per node
  (both Angular `output()` and `EventEmitter`), tracked by the render session.
- **Renderable directive:** insertion/projection anchors, owned session teardown and
  `subscribeEvents(session)`, which connects `session.sink` to inherited `handleEvent`.
  Do not add another output subscription or a separate renderer `attachSink`.
- **Renderer:** input snapshot, request source selection, engine invocation and automatic
  `refresh(modelId)` for model CRUD. Its refresh key identifies model name/operation/id and
  is stored before awaiting; assigning the loaded model must not start the same read again.
  `initialized` tracks lifecycle initialization; `refreshing` tracks a pending request. Neither
  substitutes for the request key. Globals operation is mirrored to inherited `activeOperation`
  when no explicit operation is supplied.
- **Model directive:** event dispatch and the default submit path. A matching handler with a role
  runs bound to the renderer's model directive by the default sink and returns without bubbling.
  `handleEvent(evt, repository?, instance?)` permits a caller to choose another binding target. A submit handler owns
  persistence and calls `this.submit(event)`; without one, submit delegates to
  `NgxTransactionHandler`. Unhandled non-submit events bubble through `listenEvent`. A modal child that persists through `this.submit` gets one outcome emitted on `listenEvent` by `NgxTransactionHandler.finish` (saved record -> the modal confirms; failure or veto -> `data` undefined, the modal cancels). Preserve the
  component payload's `name`/`role`/`handlers` instead of assuming the output property's name
  alone defines the action.
- **Page:** shell, route configuration and optional custom actions on bubbled events.

For read/update/delete, bind `[modelId]` on the renderer itself; passing an id only in globals
supplies component context but does not trigger the renderer's automatic refresh. A create
navigation omits the id (`DcfBaseDirective.changeOperation`).

Lazy route models (`model: () => import(...)` in `@uipage`) resolve through a router
`resolve.modelName` before the page activates (2026-10-06): the module evaluates, `@model()`
registers the class and the page receives a plain `modelName`. The page has no `modelLoader`
input. Guards still run before resolvers, so they see no `modelName`. The legacy `onPageParams`
subscription stays commented out in `DcfPageDirective.initialize()`.

A model with `@uimodel` and no `@uilistmodel` and no operation resolves to **CREATE** through
`NgxRenderingEngine.resolveOperation` (used by `renderRequest`, the renderer and the page's
`globals`/`isList`). Never hand list props (`type: 'infinite'`, `createButton`) to a form render as
globals: they override every field's `type`.

Canonical page reference: [`model.page.ts`](file:///home/demerson/development/saaskit/angular/src/app/pages/model/model.page.ts) and [`model.page.html`](file:///home/demerson/development/saaskit/angular/src/app/pages/model/model.page.html).

## Gotchas checklist

- Form group ownership is the form directive's, not the engine's: a component that owns a collection
  (`multiple` fieldset, nested wizard) resolves its group with `DcfFormDirective.resolveOwnFormGroup(parentForm,
  childOf, multiple)`, which returns `undefined` instead of an ancestor; never `disable()`/`enable()` a group the
  component does not own (a multiple fieldset once disabled the root form). The consumer reads `dist/lib`: run
  `npm run build:lib` and restart its dev server before judging a `src/lib` change.
- `model` + `tag` together select by operation (`[operation]` ?? `globals.operation`): no
  operation uses the tag; CRUD keeps the model source and treats the tag as an explicit override.
- Decoration is the engine's job: never read `Metadata`/`UIKeys` outside `uidecorators/readers.ts`
  and the `NgxRenderingEngine` statics; `resolveModelComponent` is the selection authority.
- Form-only model (`@uimodel`, no `@uilistmodel`): no list mode exists; without an operation it
  resolves to CREATE and renders the `@uimodel` tag (login pattern, 2026-10-02).
- A list row and a table row share ONE mapper (TICKET-14-10-2026-01, spec `list-row-mapper`):
  `NgxRenderingEngine.toItemDefinition(model).mapper` holds the plain string `'property'` or an object
  `{ property?, sequence?, valueParserFn? }`. The object exists only for a declared `valueParserFn`, or for a
  `sequence` on a name equal to the property key (a table column); everything else stays the string. Any code
  that reads a mapper entry goes through `mapperProperty(entry, key)` (`shared/helpers.ts`), never `entry` as a
  string. `valueParserFn(component, propName, value, record)` FORMATS the value (async allowed, a throw falls
  back to the raw value with one warning); the list directive runs it in `mapResults`, the item stays a
  synchronous computed. Upstream `for-angular` uses `valueParserFn` in a list as a slot resolver
  `(list, key) => slot`; that meaning is not ported. Declare it as `@uilistprop('info', { valueParserFn })` with
  typed parameters (the installed `props` type is `Record<string, any>`, so untyped parameters fail with
  TS7006); the shorthand `@uilistprop('info', fn)` needs the ui-decorators release that carries it.
- Precedence is decorator props < globals < props on every branch; a lone `model` receives `props`.
- Upstream `globals.props` / `globals.item` unwrapping on component sources is NOT implemented
  locally — use `[props]` (known parity gap).
- Direct `[tag]` bypasses operation-based component selection.
- A node rendered as a `@uichild` keeps its own `model` and explicitly declared `operation`; absent
  values inherit from the root session. Read-only propagation also preserves a declared child
  operation (`child-model-contract.spec.ts`, BUG-07-10-2026-03).
- `@uionrender(() => Class)` and `async () => Class` resolve through the engine (`NgxRenderingEngine.bindRegistries`,
  BUG-07-10-2026-02 fixed), as do `@uihandlers` classes (member named like the key, else `handle`) and `@uionclick`
  (the handler replaces the instance `handleClick`). Stacking two `@uion*` on one property overwrites `events`: use
  separate properties or `@uion({ ... })`. The library does not rerun render hooks when a cached Ionic page is
  re-entered through the menu; this was closed as wontfix on 2026-10-13 (TICKET-07-10-2026-02). The cached page
  keeps its state, while upstream only refreshes the model in `ionViewWillEnter`; browser popstate reruns remain.
  Details in the references file.
- Handler-driven state (a model route replacing a page's signals): handler members are called bound to the rendered
  component, so never use `this` and keep state in statics (and never name a static `apply`: `Function.apply`
  collides); a `render` hook fires only on components that carry `handlers`/`events` registries (add them as
  `model()` to components outside `DcfBaseDirective`); a handler can only write `model()` signals, not `input()`;
  `propsMapperFn` runs once at init and is not a subscription; non-submit outputs bubble on `listenEvent` and do
  not reach handlers by name (the sink also spreads a string payload into indexed keys), so subscribe to the output
  in the render hook. Full recipe: [`references/handler-driven-state.md`](./references/handler-driven-state.md).
- Reuse the parent `session` and `parentForm` for definition recursion. The session carries a root form group for form operations; READ and DELETE have none unless supplied explicitly.
- A definition rendered without a session lacks the normal root request context.
- Keep `multiple`/`pages` and FormArray children under one root session; do not create independent child roots.
- Give every tag one evaluated import before materialization: app components once in the rendering model's `static ngxProviders` (lazy route model always preferred; an eager route only spreads that list); library components never listed.
- Do not duplicate model metadata to force direct mode.
- Route model CRUD through inherited `DcfModelDirective`; pages handle shell/custom actions.
- Verify payload names/roles in `DcfModelDirective.handleEvent`; the engine forwards envelopes.

## Related local skills

- [`decaf-angular-component`](file:///home/demerson/development/saaskit/angular/workdocs/ai/skills/decaf-angular-component/SKILL.md) for component implementation and dynamic provider ownership.
- [`decaf-angular-pages`](file:///home/demerson/development/saaskit/angular/workdocs/ai/skills/decaf-angular-pages/SKILL.md) for page route, menu, and hosted-component wiring.
- [`decaf-angular-testing`](file:///home/demerson/development/saaskit/angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md) for validation and renderer behavior tests.
