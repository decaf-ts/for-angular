# Renderer & engine architecture

Reference for the `decaf-angular-renderer` skill: how `DcfRendererComponent` and `NgxRenderingEngine`
work, how they compare with upstream `for-angular`, and the known gaps. Upstream reference:
`/home/demerson/development/pdm/decaf/decaf-ts/for-angular` (read-only).

Verified against the current implementation on 2026-10-09. Links point at files, not lines —
re-read the source before relying on a detail.

## Summary

The local implementation consolidates the two upstream public rendering entry points
(`ModelRendererComponent` and `ComponentRendererComponent`) into `DcfRendererComponent`. It accepts
a decorated model (instance or registered name), a direct component selector/type, or a
pre-resolved definition, and routes all three through the unified `NgxRenderingEngine`
request/node pipeline ([renderer.component.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/renderer/renderer.component.ts), [rendering.types.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/types.ts)).

The renderer extends `DcfRenderableComponentDirective`, which extends `DcfModelDirective`.
Model/repository resolution and read/create refresh are inherited. The renderer selects and
materializes requests; the renderable directive owns session teardown and connects events to the
inherited model handler. `DcfModelDirective` dispatches events and delegates default submit work
to `NgxTransactionHandler`; a matching submit handler owns persistence and calls
`this.submit(event)`. Pages provide the shell and custom actions.

Principal architectural improvement: explicit per-render-tree ownership. Upstream relies on
engine-wide mutable state (`_model`, `_operation`, `_instance`, `_parentProps`); local uses a
`RenderSession` shared only by one root and its descendants, while the component registry stays
static/shared.

## Upstream end-to-end flow

```text
route
  -> page / NgxModelPageDirective
  -> Model and Repository resolution
  -> read / Model.build
  -> ModelRendererComponent
  -> model.render(...)
  -> NgxRenderingEngine.toFieldDefinition
  -> NgxRenderingEngine.fromFieldDefinition
  -> static component registry lookup
  -> dynamic Angular component creation
  -> output subscriptions/events
  -> page handleEvent / CRUD submit / repository operation / navigation
```

- `NgxModelPageDirective` derives the model name from `modelName` or the model constructor,
  resolves the registered constructor, creates a repository via `Repository.forModel`, establishes
  the pk and creates a model instance. For read/update/delete `refresh()` → `handleRead()` reads by
  pk. The same directive owns submit and maps create/update/delete to repository calls.
- The upstream model page renders a list when no operation exists, otherwise
  `ngx-decaf-model-renderer` with globals `{ operation, operations, modelId, allowClear }` —
  page and renderer are adjacent but distinct.
- `ModelRendererComponent.render()` builds a model from a name, calls `model.render()`, stores the
  result and subscribes to events. Upstream `render()` stores the active model, calls
  `toFieldDefinition`, creates a root form parent for form operations, recursively calls `fromFieldDefinition`, then
  destroys engine state.
- `fromFieldDefinition()` resolves the component through the registry, reflects inputs, applies
  hidden/read-only rules, injects model/children inputs, creates the component, registers child
  controls and recurses.
- `NgxRenderableComponentDirective` scans the dynamic instance for `EventEmitter`s and routes them
  to `handleEvent`; the model-page directive invokes a matching handler and returns, or delegates
  an unhandled submit to its transaction pipeline.

Upstream `ModelRendererComponent` vs `ComponentRendererComponent`:

| Concern    | `ModelRendererComponent`                                                | `ComponentRendererComponent`                                               |
| ---------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Source     | Model instance or registered model name                                 | Explicit registered `tag`                                                  |
| Resolution | Builds/parses the model, then `model.render()`                          | Looks up tag, reflects inputs, filters unmapped props, `createComponent()` |
| Metadata   | Model decorators become a field-definition tree                         | Caller/global props and explicit children are the definition               |
| Operation  | Read from globals after rendering; visibility uses mutable `_operation` | No model-derived selection                                                 |
| Children   | Produced by `toFieldDefinition`/`fromFieldDefinition`                   | Passed as `children` or projected content                                  |
| Events     | Inherited subscription and page/CRUD handling                           | Own subscription and parent handling                                       |

## Local end-to-end flow

```text
DcfRendererComponent inputs
  -> RenderRequest (model or component source)
  -> NgxRenderingEngine.renderRequest()
  -> RenderSession creation
  -> model name -> buildModelInstance, or direct component/definition
  -> toFieldDefinition / prepared RenderDefinition
  -> explicit tag or model-decoration selection
  -> form creation/parent-form alias
  -> materializeDefinition()
  -> input application and component creation
  -> child preparation and recursive <ngx-decaf-renderer [definition] [session]>
  -> hydration + event binding
  -> renderable directive subscribeEvents(session) sink
  -> inherited DcfModelDirective.handleEvent
  -> matching handler returns (submit handlers call this.submit(event) to persist)
  -> otherwise submit -> NgxTransactionHandler.process -> finish
  -> otherwise unhandled non-submit -> listenEvent
  -> session-owned teardown
```

- The renderer reads all render inputs in one `effect` and re-renders through its private `render` method,
  clearing only its own previous session and view container.
- `renderRequest()` creates the session, builds a model instance from a registered name when
  needed, converts metadata to a field definition, merges globals/direct props, selects the
  explicit tag or model decoration, preserves the operation as component state,
  creates the session form parent for form operations and materializes the root. READ and DELETE keep
  `formGroup` undefined unless the request supplies `parentForm`. `renderNode()` materializes a
  prepared definition with a supplied or new session.
- `prepareChildren()` carries read-only state, pages, inheritable globals and form controls into
  descendants; the parent never propagates handlers. A child gets handlers from its linked model
  class and its declared `@uichild` props. `materializeDefinition()` resolves a node's explicit tag or model decoration,
  applies visibility/read-only, reflects metadata, injects model/children/form inputs and returns
  pending child definitions.
- Layout is the concrete recursive use: each column renders a child definition through
  `DcfRendererComponent`, passing the owning session, operation and optional parent form, and
  shares the root event sink; descendants do not install another sink.

## Parity matrix

| Capability                 | Upstream                                  | Local                                                                  | Assessment                                                                    |
| -------------------------- | ----------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Model instance rendering   | `ModelRendererComponent.render(model)`    | `[model]` → `renderRequest`                                            | Full parity; explicit and typed                                               |
| Model name rendering       | `Model.build({}, name)`                   | `buildModelInstance(name)` → `Model.get` → `new`                       | Equivalent; clearer failure                                                   |
| Direct component rendering | `ComponentRendererComponent.tag`          | `[tag]` selector or `Type`                                             | Full parity, plus type input                                                  |
| Pre-resolved definition    | Internal `fromFieldDefinition` recursion  | Public `[definition]` → `renderNode`                                   | Local more explicit/reusable                                                  |
| Decorator metadata         | `toFieldDefinition`                       | Same conversion                                                        | Full parity (the former local `designType` annotation was removed 2026-09-28) |
| Dynamic registry           | Static `_components`                      | Static map; provider/decorator registration                            | Same lookup; provider-friendly registration                                   |
| Operation visibility       | Hidden arrays in `fromFieldDefinition`    | Hidden arrays in `materializeDefinition`                               | Full parity                                                                   |
| Explicit tag selection     | Explicit tag or model decoration          | `[tag]` overrides model-decoration selection                           | Operation remains execution context                                           |
| Forms                      | Registry form per render; static cleanup  | Session carries the root form parent                                   | Parity with safer ownership                                                   |
| Recursive children         | `fromFieldDefinition` recursion           | `prepareChildren` + nested renderer sharing session                    | Parity; better lifecycle isolation                                            |
| Projected content          | `TemplateRef`/nodes passed to creation    | Renderer wraps projected content; engine tracks embedded-view teardown | Improved ownership                                                            |
| Events                     | `EventEmitter` scans + inherited handlers | Generic subscribable/output scan + session sink                        | Equivalent intent; payload stays component-defined                            |
| Concurrent trees           | Mutable singleton state can collide       | Session isolates operation/model/injector/refs/subscriptions           | Improvement                                                                   |
| Teardown                   | Global engine destroy                     | Root owns idempotent session destroy                                   | Improvement                                                                   |
| Model CRUD                 | Model-page handler runs repository calls  | `NgxTransactionHandler` owns submit pipeline through inherited directive | Does not require a page submit listener                                       |

## Usage patterns

```html
<!-- model instance, or registered model name -->
<ngx-decaf-renderer
  [model]="model"
  [operation]="'update'"
  [globals]="{ operation: 'update', modelId: id, allowClear: false }"
  (listenEvent)="onRendererEvent($event)"
/>
<ngx-decaf-renderer [model]="'UserModel'" [operation]="'create'" />

<!-- direct selector (or a Type in TS); merges globals+props and overrides model decoration -->
<ngx-decaf-renderer
  [tag]="'ngx-decaf-crud-form'"
  [props]="{ showCancelButton: true }"
  [children]="fieldDefinitions"
/>

<!-- pre-resolved definition inside a composite: reuse the owning session/form -->
<ngx-decaf-renderer
  [definition]="child.definition"
  [session]="session()"
  [operation]="operation()"
  [parentForm]="parentForm()"
  (listenEvent)="handleEvent($event)"
/>

<!-- globals: only locale/theme/context propagate to descendants; child props win -->
<ngx-decaf-renderer
  [model]="model"
  [globals]="{ locale: 'en', theme: 'dark', context: 'admin', operation: 'create' }"
/>
```

Runtime model builder: `DcfModelBuilderComponent` decorates a generated class, builds and
instantiates it, and previews it through the same unified renderer; its `providers` list registers the
dynamic form/field catalog before preview rendering.

## Dynamic registry

The registry is a static engine lookup keyed by selector/tag — not a module loader, DI session or
repository registry. `@Dynamic()` registers a component when its module is evaluated; a
reference in a list has no registry effect, it only keeps a value import alive. Library components
register when their entry module is evaluated and are never listed by consumers. An app component
rendered by tag is declared once, in the model that renders it (`static ngxProviders`); the engine
never reads that property, so the model module's evaluation is what registers it: at route resolution
for a lazy loader (always preferred; the route lists nothing), with the route table for an eager
constructor `model`, whose route spreads `providers: [...XModel.ngxProviders]` (valid reference form;
a loader cannot spread because the class is not loaded at declaration). A route's `providers` key only
feeds Angular's route injector and has no effect on the selector registry.
`app.config.ts` lists in `provideDecafDynamicComponents(...)` only components rendered outside every
route; the function always merges the base renderer, page, toast and loading components.
Sequence: module evaluation runs `@Dynamic()` → registry receives constructors → later metadata
(tag, model decorator, definition) does a static lookup. Inside the library, a component keeps the
catalog it renders in its own `providers`; never imperative engine calls. Same rule for overlay
helpers used by a directive (e.g. `providers: [DcfToastComponent]` on `DcfModelDirective`).

## Permanent injector, `injectProviders` and host attachment

- **`NgxRenderingEngine.environment`**: permanent root `EnvironmentInjector` set at bootstrap by
  `provideEngineEnvironment()` (in `provideDecafEnvironment` / `provideDecafRoutes`) or captured once
  on the first `renderNode` call when unset (`if (!NgxRenderingEngine.environment)`). Later
  `renderRequest`, `renderNode` and `injectProviders` calls never replace it with transient page or
  session injectors (BUG-20-10-2026-02).
- **`NgxRenderingEngine.injectProviders(component, injector?)`**: resolves explicit `injector`,
  else `NgxRenderingEngine.environment`, else `RenderSession.currentDispatch()?.injector`; throws
  `InternalError` when none exists. Returns `createEnvironmentInjector([component], injector)` — it
  only registers the provider and never instantiates the component (instantiating broke
  `DcfToastComponent` with `NG0201` for `ElementRef`) and never overwrites
  `NgxRenderingEngine.environment`.
- **Host attachment (`attachHost`)**: both `createHostComponent` and detached
  `materializeDefinition` (when `vcr` is omitted) append the created host `<div>` to the first
  available root: `ngx-decaf-shell`, else `ion-app`, else `document.body`, and attach the host view
  to `ApplicationRef` when available. `destroyHostComponent` (for `createHostComponent`) and
  `session.destroy()` (for detached `materializeDefinition`) detach and remove the host; specs must
  destroy created hosts so none leak across files (L-244).

## Improvements over upstream

1. One public renderer contract instead of two components with different lifecycles.
2. Source vs execution separation: an explicit tag picks a component; execution still receives the
   original operation.
3. Per-tree isolation through `RenderSession` (model, operation policy, injector, form group, refs,
   subscriptions, sink, teardown).
4. Safe nested rendering: descendants share exactly the root session.
5. Deterministic, idempotent teardown (subscriptions, refs child-first, embedded views, callbacks,
   session form reference).
6. Injector-scoped routing: event dispatch tracks the originating session, so `router()` resolves
   from that tree's injector.
7. Signals-aware re-rendering: inputs are effect dependencies; teardown/materialization untracked.
8. Public definition recursion for layouts/composites.
9. Import-driven registration: one evaluated import per tag (model `ngxProviders`, a library component's own `CPTKN` catalog).

## Gaps and caveats

1. **Definition branch has narrower propagation.** Model/component requests carry `globals`,
   `parentForm` and the projected template; the definition branch only carries the
   definition plus operation/model unless a parent `session` is supplied.
2. **`session` is not an effect dependency.** Changing only the session reference does not
   re-render a nested renderer.
3. **An explicit tag overrides model-decoration selection** — the model remains the data source.
4. **Root `multiple`/`pages` ⇒ FormArray root.** Nested definition renderers must share the root
   session and parent form; one root renderer per child/page splits form ownership (see L-056).
5. **Event semantics stay component-defined.** The engine forwards `{ component, name, event }`;
   the renderable directive merges the payload into inherited `handleEvent`. A matching handler
   runs and returns without bubbling. Submit handlers own persistence and call `this.submit(event)`;
   an unhandled submit uses `NgxTransactionHandler`, while unhandled non-submit events emit
   `listenEvent`.
6. **Model and explicit tag can be combined.** The tag selects the component for list and CRUD;
   the model remains the repository source. Decorator props < globals < props in both branches.
7. **Automatic refresh can write an effect dependency.** The renderer snapshots `model` and
   `modelId`; `refresh` writes the loaded model. Keep the stable model-name/operation/id key set
   before awaiting so that assignment rerenders without repeating the same request.

## RenderSession

A per-render-tree transient ownership/context object: one root render and all its descendants. Not
a browser/login session, persistence object, repository transaction or navigation state.

| Field                             | Meaning                                                            |
| --------------------------------- | ------------------------------------------------------------------ |
| `operation`                       | Original operation for execution, inherited by descendants         |
| `injector`                        | Injector for component creation and scoped service lookup          |
| `model`                           | Model of a model-backed tree                                       |
| `formGroup`                       | Optional root form parent; absent for READ/DELETE unless supplied   |
| `parentProps`                     | Transient inherited parent props (page/layout context)             |
| `globals`                         | Root globals; only the allowed subset flows down, child props win  |
| `sink`                            | Root event sink receiving all descendant outputs                   |
| `componentRefs` / `subscriptions` | Created refs (destroyed in reverse order) and output subscriptions |
| `destroyed`                       | Idempotent lifecycle flag                                          |

`track`/`untrack` manage refs, `addSubscription`/`addTeardown` record cleanup, `destroy()` tears
everything down and clears the session's form group reference. The root renderer creates the session; its inherited renderable directive stores
`ownedSession`, connects the sink through `subscribeEvents`, and destroys the owned session
on `ngOnDestroy` or before re-render.
Descendants share it and never destroy it. `[session]` exists for nested definition rendering;
pages almost never pass it.

## Gotchas and recommended usage

- Choose model-only, tag-only, or model + tag when overriding decoration selection.
- Register every selector used by decorator metadata before materialization.
- Treat `operation` as execution context, independent of tag selection.
- For nested definitions reuse the parent `session` and `parentForm`.
- `globals` inheritance is limited to `locale`, `theme`, `context`.
- Destroying a renderer tears down only its own session.
- Recommended: `DcfRendererComponent` is the sole public dynamic-rendering entry point; `[model]`
  for model-driven forms, `[tag]` for an explicit component; model/repository/CRUD handling
  lives in inherited model directives; pass the original operation even when forcing a default component;
  let the root create the session; register the full catalog before model-builder previews; verify
  event payloads at the model handler and custom actions at the page boundary.

## Evidence index

Local: [rendering.types.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/types.ts) (RenderSession contract) ·
[NgxRenderingEngine.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts) (`RenderSession`, `renderRequest`, `renderNode`, `prepareChildren`, `materializeDefinition`, event binding) ·
[renderer.component.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/renderer/renderer.component.ts) ·
[layout.component.html](file:///home/demerson/development/saaskit/angular/src/lib/components/layout/layout.component.html) ·
[model.page.ts](file:///home/demerson/development/saaskit/angular/src/app/pages/model/model.page.ts) ·
[login.page.ts](file:///home/demerson/development/saaskit/angular/src/app/pages/login/login.page.ts) ·
[model-builder.component.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/builders/model/model-builder.component.ts) ·
[providers.ts](file:///home/demerson/development/saaskit/angular/src/lib/shared/providers.ts).

Upstream: [model-renderer.component.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/model-renderer/model-renderer.component.ts) ·
[component-renderer.component.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/component-renderer/component-renderer.component.ts) ·
[NgxModelPageDirective.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/engine/NgxModelPageDirective.ts) ·
[NgxRenderableComponentDirective.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/engine/NgxRenderableComponentDirective.ts) ·
[NgxRenderingEngine.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/engine/NgxRenderingEngine.ts) ·
[NgxPageDirective.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/engine/NgxPageDirective.ts) ·
[model.page.html](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/app/pages/model/model.page.html).
