---
name: decaf-angular-renderer
description: Project rules for using the public DcfRendererComponent unified rendering API, including model, explicit tags, definition recursion, RenderSession ownership, dynamic component registration, globals, and runtime model-builder previews. Use when rendering decorated models or dynamic Angular components through ngx-decaf-renderer, wiring recursive definitions, or documenting renderer/page boundaries. Use when the user asks "ajusta o renderer", "subscribeEvents" or "evento do form". Do NOT use for app route/menu wiring (use decaf-angular-pages), component internals (use decaf-angular-component), or styling (use decaf-angular-styling).
---
# decaf-angular-renderer

## Public contract

`DcfRendererComponent` (`ngx-decaf-renderer`) is the single public entry point for dynamic rendering. Unifies former model-renderer and direct component-renderer paths:

- Prefer `[model]` for decorated model-driven rendering. Value may be model instance or registered model name.
- Prefer `[tag]` for intentionally self-contained component selected by selector/tag or Angular `Type`.
- Use `[definition]` for pre-resolved node, especially recursive children rendered by composite component.

Source selection. Operation is `[operation]`, else `globals.operation`. **Engine owns model decoration consumption** through `NgxRenderingEngine.resolveModelComponent`; consumers do not read `Metadata` or `UIKeys` directly. `@uilistmodel` marks list mode (its tag decorates item; container is `ngx-decaf-list`). Form-only model has no list mode.

| Inputs | No operation | CRUD operation |
| --- | --- | --- |
| `tag` only | explicit tag | explicit tag |
| `model` only | model decoration (`@uilistmodel` → list; form-only → `@uimodel`) | model decoration |
| `tag` + `model` | explicit tag | model source with explicit tag override |

Explicit tag override does not replace model source; selected model supplies its repository for load and submit. Normal application pages let root renderer own its session; pass `[session]` only for child definition in existing render tree.

Canonical implementation references:

- [`DcfRendererComponent`](file:///home/demerson/development/saaskit/angular/src/lib/components/renderer/renderer.component.ts)
- [`RenderRequest` and `RenderSession`](file:///home/demerson/development/saaskit/angular/src/lib/engine/types.ts)
- [`NgxRenderingEngine`](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts)
- [Renderer & engine architecture reference](file:///home/demerson/development/saaskit/angular/workdocs/ai/skills/decaf-angular-renderer/references/renderer-architecture.md)
- [Decorators → engine contract (verified, with proofs)](file:///home/demerson/development/saaskit/angular/workdocs/ai/skills/decaf-angular-renderer/references/decorators-engine-contract.md) — **read before touching decorators, `@uichild`, layouts or engine**: one table of what each decorator produces, how `@uichild` replaces child's class `tag`/`props`, selection precedence and current differences from upstream, each pinned by spec in `src/lib/engine/contract/`.
- [Handler-driven component state (model routes)](file:///home/demerson/development/saaskit/angular/workdocs/ai/skills/decaf-angular-renderer/references/handler-driven-state.md) — **read before moving page's signals/actions into handler**: unbound handler members, `handlers`/`events` registry precondition, `model()` vs `input()`, `propsMapperFn` limits and event routing.
- [Contract ground truth & decisions](file:///home/demerson/development/saaskit/angular/workdocs/ai/skills/decaf-angular-renderer/references/contract-ground-truth.md) — **read before changing any renderer input** (`globals`, `props`, `operation`, `model`/`tag`): verified ui-decorators/upstream semantics, parity gaps and D1–D4 decisions. Non-regression: whatever upstream expresses through `globals` must keep working through `globals`.

## Choose the source deliberately

### Model-driven rendering

Use `[model]` when decorators define component tree, fields, operation visibility and model metadata. Engine converts decorated model into field-definition tree, selects model decoration or explicit tag, creates form state for form operations, materializes descendants. READ and DELETE renders have no form group unless caller supplies `parentForm`.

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

Never duplicate model metadata in `props` or hand-built definition merely to force direct mode. If model is source of truth, keep model-driven rendering; if component must be selected explicitly, use `[tag]` and provide only props that component needs.

### Direct component rendering

Use `[tag]` for self-contained component chosen explicitly by selector/tag or `Type`.

```html
<ngx-decaf-renderer
  [tag]="'ngx-decaf-crud-form'"
  [props]="{ showCancelButton: true }"
  [children]="fieldDefinitions"
/>
```

Direct tag sources render selected component. Selected component still receives original `operation`, so explicit selection does not remove operation context. With both `tag` and `model` and no operation, explicit tag takes direct-component path; model's `@uihandlers` are not applied.

### Definition recursion

Use `[definition]` for prepared child nodes, not as second public model API. Recursive renderers must preserve owning tree context:

```html
<ngx-decaf-renderer
  [definition]="child.definition"
  [session]="session()"
  [operation]="operation()"
  [parentForm]="parentForm()"
  (listenEvent)="handleEvent($event)"
/>
```

Standalone definition without supplied session creates new root context and does not inherit broad request context of model/component request. Prefer nested session reuse, or make definition self-contained. Session reference is ownership capability, not effect trigger; changing only `[session]` does not rerender tree.

## Operation and tag selection

`operation` is execution context. Engine selects model decoration unless caller supplies explicit `tag`. Selected model remains source of repository operations.

```html
<ngx-decaf-renderer [model]="model" [operation]="'read'" [tag]="'ngx-decaf-read-form'" />
```

## Route views, no-operation models and probe caveat

Views/handlers/no-operation recipes live in `../decaf-angular-pages/references/route-views-and-handlers.md`. Engine facts: child's declared `@uichild` `operation` wins over root (ui-decorators reapplies declared props last); array-valued `@uichild` is handled by `NgxRenderingEngine.definitionModel` (schema from shallow copy, collection forwarded as `_data`). When probe reads node's operation or props from `window.ng.getComponent` after render, remember `renderNode` reassigns `fieldDef.props`: value read is not origin value.

## Globals and child inheritance

One precedence for every branch (D3): **decorator props < globals < props**. Renderer normalizes `context = { ...globalSiblings, ...(globals.props ?? globals.item), item, ...props }` once (upstream wrapper contract: `globals.props`/`globals.item` are unwrapped, so nested fieldset keeps its `multiple` and form tree gets `FormArray`); component source receives it as root props, model source (lone or dual) as `toFieldDefinition` globals. `[globals]` is canonical channel (ui-decorators `render(model, globalProps)` and upstream renderers only use `globals`); `[props]` is local shortcut for root-only inputs.

- Globals override decorator props **only at root** (`Object.assign({}, <@uimodel/@uilayout
props>, globals, { handlers })`). Field props (`@uielement`) are never overridden.
- Model `@uihandlers` are applied last inside `toFieldDefinition`: `globals.handlers` cannot replace them. Default page's top-level route `handlers` use dedicated render-request field and merge afterward, so route keys replace matching model keys.
- Model-route list root without explicit tag receives its model `@uihandlers`; explicit list tag uses direct-component path and does not apply model `@uihandlers`. Dedicated route handlers merge after `toFieldDefinition` and replace matching keys. CRUD roots keep that precedence.
- Child nodes inherit linked-model class `@uihandlers`; declared `@uichild` `handlers` replace them wholesale (shallow props merge). Parent handlers do not propagate. Child's own `@uion*` decorators write `props.events` and remain unaffected.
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

`RenderSession` is transient per-render-tree ownership and context object. It is not browser session, authentication session, repository transaction, or navigation state. Scopes operation policy, injector, model, optional root form group, inherited props/globals, event sink, component references, subscriptions, teardown.

- Root renderer creates and owns session.
- Descendant renderers share exact root session and must not destroy it.
- Root teardown destroys subscriptions, component references, embedded views, callbacks, and clears session's form group reference idempotently.
- Nested definitions reuse session and parent form when form state exists so controls land in one root form group. Event hookup and teardown live in inherited renderable directive, not second renderer subscription.
- Do not create one independent root renderer per child, page, or FormArray item.

For form operations, `FormArray` roots are created when root request uses `multiple` or `pages`. Child definitions must remain attached to that root session and parent form. Do not echo `multiple` or `pages` into root definition props unintentionally: children without page metadata cannot register into that array root.

## Dynamic component registration

Dynamic lookup is static selector/tag registry, not module loader or route resolver. `@Dynamic()` registers component when its module is evaluated; list that references component has no registry effect, only keeps value import alive (TypeScript drops unused import). Every tag render tree uses needs ONE evaluated import before materialization.

- Library components (`Dcf*` / `ngx-decaf-*`) are never listed by consumer: `@Dynamic()` runs when the component file is evaluated. No bare barrel or entry imports (owner rule): register through providers, and when an import is needed, import the defining component/module file directly by relative path (never `@decaf-ts/for-angular` or `@decaf-ts/for-angular/<entry>`).
- APP component rendered by tag string (`@uielement('app-x')`, `item: { tag }`, modal opened by tag) is declared once, in model that renders it: `static ngxProviders = [AppXComponent];`. Engine does NOT read `ngxProviders`; reference only keeps import alive so evaluating model module runs `@Dynamic()`. Always prefer lazy route model loader: route lists nothing and loaded chunk registers components at route resolution. Eager form stays valid: `model: XPageModel` plus `providers: [...XPageModel.ngxProviders]` (loader cannot spread, class is not loaded at declaration); there registry effect comes from model module being evaluated with route table, while route `providers` key feeds Angular's route injector. Registering through import placed in route table also works, but it is static import (eager bundle): keep registration in model so route stays lazy. Never list it twice (`app.config.ts` plus a model, two models of one route, or under component that already imports it); static template children are not listed.
- `app.config.ts`: `{ provide: CPTKN, useValue: provideDecafDynamicComponents(...) }` lists only components rendered outside every route (none is fine). Function (`src/lib/shared/dynamic-components.ts`) boots engine and always merges `DcfRendererComponent`, `DcfPageComponent`, `DcfToastComponent`, `DcfLoadingComponent` first, without duplicates.
- Inside library, component that materializes other components keeps its renderable catalog in its own `providers` (model-builder does this through `CPTKN`).
- Never call `NgxRenderingEngine.instance().registerComponent(...)` in constructors, field initializers, or page code.

Missing registration commonly produces `No Component registered under <selector>` and can appear as empty render under zoneless change detection. Lazy registry coverage is therefore part of renderer contract, not optional optimization.

For imperative overlay/host creation:

- `NgxRenderingEngine.environment` is captured once at bootstrap (`provideDecafEnvironment`/`provideDecafRoutes`) or on first `renderNode` call when unset, and is never replaced by later session injectors (BUG-20-10-2026-02).
- `NgxRenderingEngine.injectProviders(component, injector?)` resolves explicit `injector`, else `NgxRenderingEngine.environment`, else `RenderSession.currentDispatch()?.injector` (throwing `InternalError` if none), and returns `createEnvironmentInjector([component], injector)`. It registers provider without instantiating it (instantiating broke `DcfToastComponent` with `NG0201` for `ElementRef`) and never overwrites `NgxRenderingEngine.environment`.
- `attachHost` (used by `createHostComponent` and detached `materializeDefinition` when `vcr` is omitted) appends created host element to `ngx-decaf-shell`, else `ion-app`, else `document.body`. Callers and specs must destroy created hosts (`destroyHostComponent` or `session.destroy()`; L-244).

## Runtime model-builder preview

Runtime model builder decorates generated class, builds and instantiates model, then previews it through same `[model]` renderer path. Before assigning built model or triggering preview, register complete component catalog in builder's `providers`. Hosting page registers model-builder component separately.

Builder does not create second rendering API. Its preview is normal model-backed render with same operation, session, component registry, optional form group and event rules.

## Page boundaries and event semantics

Agnostic default page is `DcfPageComponent`, loaded lazily by `toAngularRoutes` for routable leaves without explicit page. Route declarations accept `views: { list, crud }` and top-level `list` / `crud` shorthands. Transformer merges them into one `views` object; shorthand fields win by key and nested props merge. Page chooses list mode without operation or CRUD mode with one, then forwards active view's `tag`, `model` and globals. View props override page defaults. CRUD view model is also renderer's repository model; with no view model, route model remains in use. Renderer stays independent of page routing.

Top-level route `handlers` are forwarded by page and merged over root `@uihandlers` after `toFieldDefinition`; route keys win per key and decorator-only keys remain.

Shared inheritance chain is `DcfBaseDirective` → `DcfRepositoryDirective` → `DcfModelDirective`, branching into `DcfPageDirective` and `DcfRenderableComponentDirective`. `DcfRendererComponent` extends renderable branch, so model CRUD does not require page listener. Preserve these responsibilities:

- **Engine:** model decoration, selection, materialization, one output subscription per node (both Angular `output()` and `EventEmitter`), tracked by render session.
- **Renderable directive:** insertion/projection anchors, owned session teardown and `subscribeEvents(session)`, which connects `session.sink` to inherited `handleEvent`. Do not add another output subscription or separate renderer `attachSink`.
- **Renderer:** input snapshot, request source selection, engine invocation and automatic `refresh(modelId)` for model CRUD. Its refresh key identifies model name/operation/id and is stored before awaiting; assigning loaded model must not start same read again. `initialized` tracks lifecycle initialization; `refreshing` tracks pending request. Neither substitutes for request key. Globals operation is mirrored to inherited `activeOperation` when no explicit operation is supplied.
- **Model directive:** event dispatch and default submit path. Matching handler with role runs bound to renderer's model directive by default sink and returns without bubbling. `handleEvent(evt, repository?, instance?)` permits caller to choose another binding target. Submit handler owns persistence and calls `this.submit(event)`; without one, submit delegates to `NgxTransactionHandler`. Unhandled non-submit events bubble through `listenEvent`. Modal child that persists through `this.submit` gets one outcome emitted on `listenEvent` by `NgxTransactionHandler.finish` (saved record -> modal confirms; failure or veto -> `data` undefined, modal cancels). Preserve component payload's `name`/`role`/`handlers` instead of assuming output property's name alone defines action.
- **Page:** shell, route configuration and optional custom actions on bubbled events.

For read/update/delete, bind `[modelId]` on renderer itself; passing id only in globals supplies component context but does not trigger renderer's automatic refresh. Create navigation omits id (`DcfBaseDirective.changeOperation`).

Lazy route models (`model: () => import(...)` in `@uipage`) resolve through router `resolve.modelName` before page activates (2026-10-06): module evaluates, `@model()` registers class and page receives plain `modelName`. Page has no `modelLoader` input. Guards still run before resolvers, so they see no `modelName`. Legacy `onPageParams` subscription stays commented out in `DcfPageDirective.initialize()`.

Model with `@uimodel` and no `@uilistmodel` and no operation resolves to **CREATE** through `NgxRenderingEngine.resolveOperation` (used by `renderRequest`, renderer and page's `globals`/`isList`). Never hand list props (`type: 'infinite'`, `createButton`) to form render as globals: they override every field's `type`.

Canonical page reference: [`model.page.ts`](file:///home/demerson/development/saaskit/angular/src/app/pages/model/model.page.ts) and [`model.page.html`](file:///home/demerson/development/saaskit/angular/src/app/pages/model/model.page.html).

## Gotchas checklist

- Form group ownership is form directive's, not engine's: component that owns collection
(`multiple` fieldset, nested wizard) resolves its group with `DcfFormDirective.resolveOwnFormGroup(parentForm, childOf, multiple)`, which returns `undefined` instead of an ancestor; never `disable()`/`enable()` a group the component does not own (multiple fieldset once disabled root form). Consumer reads `dist/lib`: run `npm run build:lib` and restart its dev server before judging a `src/lib` change.
- `model` + `tag` together select by operation (`[operation]` ?? `globals.operation`): no operation uses tag; CRUD keeps model source and treats tag as explicit override.
- Decoration is engine's job: never read `Metadata`/`UIKeys` outside `uidecorators/readers.ts` and `NgxRenderingEngine` statics; `resolveModelComponent` is selection authority.
- Form-only model (`@uimodel`, no `@uilistmodel`): no list mode exists; without operation it resolves to CREATE and renders `@uimodel` tag (login pattern, 2026-10-02).
- A list row and table row share ONE mapper (TICKET-14-10-2026-01, spec `list-row-mapper`): `NgxRenderingEngine.toItemDefinition(model).mapper` holds plain string `'property'` or object `{ property?, sequence?, valueParserFn? }`. Object exists only for declared `valueParserFn`, or for `sequence` on name equal to property key (table column); everything else stays string. Any code that reads mapper entry goes through `mapperProperty(entry, key)` (`shared/helpers.ts`), never `entry` as string. `valueParserFn(component, propName, value, record)` FORMATS value (async allowed, throw falls back to raw value with one warning); list directive runs it in `mapResults`, item stays synchronous computed. Upstream `for-angular` uses `valueParserFn` in list as slot resolver `(list, key) => slot`; that meaning is not ported. Declare it as `@uilistprop('info', { valueParserFn })` with typed parameters (installed `props` type is `Record<string, any>`, so untyped parameters fail with TS7006); shorthand `@uilistprop('info', fn)` needs ui-decorators release that carries it.
- Precedence is decorator props < globals < props on every branch; lone `model` receives `props`.
- Upstream `globals.props` / `globals.item` unwrapping on component sources is NOT implemented locally — use `[props]` (known parity gap).
- Direct `[tag]` bypasses operation-based component selection.
- A node rendered as `@uichild` keeps its own `model` and explicitly declared `operation`; absent values inherit from root session. Read-only propagation also preserves declared child operation (`child-model-contract.spec.ts`, BUG-07-10-2026-03).
- `@uionrender(() => Class)` and `async () => Class` resolve through engine (`NgxRenderingEngine.bindRegistries`, BUG-07-10-2026-02 fixed), as do `@uihandlers` classes (member named like key, else `handle`) and `@uionclick` (handler replaces instance `handleClick`). Stacking two `@uion*` on one property overwrites `events`: use separate properties or `@uion({ ... })`. Library does not rerun render hooks when cached Ionic page is re-entered through menu; was closed as wontfix on 2026-10-13 (TICKET-07-10-2026-02). Cached page keeps its state, while upstream only refreshes model in `ionViewWillEnter`; browser popstate reruns remain. Details in references file.
- Handler-driven state (model route replacing page's signals): handler members are called bound to rendered component, so never use `this` and keep state in statics (and never name static `apply`: `Function.apply` collides); `render` hook fires only on components that carry `handlers`/`events` registries (add them as `model()` to components outside `DcfBaseDirective`); handler can only write `model()` signals, not `input()`; `propsMapperFn` runs once at init and is not a subscription; non-submit outputs bubble on `listenEvent` and do not reach handlers by name (sink also spreads string payload into indexed keys), so subscribe to output in render hook. Full recipe: [`references/handler-driven-state.md`](./references/handler-driven-state.md).
- Reuse parent `session` and `parentForm` for definition recursion. Session carries root form group for form operations; READ and DELETE have none unless supplied explicitly.
- Definition rendered without session lacks normal root request context.
- Keep `multiple`/`pages` and FormArray children under one root session; do not create independent child roots.
- Give every tag one evaluated import before materialization: app components once in rendering model's `static ngxProviders` (lazy route model always preferred; eager route only spreads that list); library components never listed.
- Do not duplicate model metadata to force direct mode.
- Route model CRUD through inherited `DcfModelDirective`; pages handle shell/custom actions.
- Verify payload names/roles in `DcfModelDirective.handleEvent`; engine forwards envelopes.

## Related local skills

- [`decaf-angular-component`](file:///home/demerson/development/saaskit/angular/workdocs/ai/skills/decaf-angular-component/SKILL.md) for component implementation and dynamic provider ownership.
- [`decaf-angular-pages`](file:///home/demerson/development/saaskit/angular/workdocs/ai/skills/decaf-angular-pages/SKILL.md) for page route, menu, and hosted-component wiring.
- [`decaf-angular-testing`](file:///home/demerson/development/saaskit/angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md) for validation and renderer behavior tests.
