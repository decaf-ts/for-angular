# DcfRendererComponent (`ngx-decaf-renderer`)

The standalone renderer turns a model or explicit tag into a component tree through
`NgxRenderingEngine`. The page is only one caller; renderer selection and model/repository work
remain usable independently.

## Inputs

```html
<!-- Decorated model; engine selects its component. -->
<ngx-decaf-renderer [model]="myModel" [operation]="operation" />

<!-- Direct tag, or an explicit tag override for a model operation. -->
<ngx-decaf-renderer [tag]="'ngx-decaf-crud-form'" [props]="props" />
<ngx-decaf-renderer [model]="myModel" [tag]="'app-custom-form'" [operation]="'update'" />

<!-- Prepared child definition shares its parent's render session. -->
<ngx-decaf-renderer [definition]="childDefinition" [session]="parentSession" />
```

`tag` accepts a registered selector or Angular component type. `model` accepts a model instance or
registered name. `globals` carries tree context; `props` overrides it for the root. `handlers`,
`operation`, `modelId`, `parentForm`, `children`, `definition`, `session` and `listenEvent` retain
their renderer-level contracts. Parent definitions do not pass handlers to children; each child
inherits handlers from its linked model class, with declared `@uichild` handlers replacing them wholesale (shallow props merge).

## Consumer migration: `theme` global renamed to `colorScheme`

The engine global context key `theme` was renamed to `colorScheme` (no alias): every library
component now declares a public `theme` input for partial theme overrides, so forwarding a global
named `theme` would collide with it. Only `locale`, `colorScheme` and `context` flow to
descendants. Consumers passing `globals: { theme: 'dark' }` must migrate to
`globals: { colorScheme: 'dark' }`; a `theme` global is no longer forwarded to any input.

## Selection and data

- A lone `tag` renders that component.
- A lone `model` uses the model's `@uimodel` or `@uilistmodel` decoration. List models use the
  `ngx-decaf-list` container when no operation is active.
- With both `model` and `tag`, the explicit tag uses the direct-component path and does not apply
  model `@uihandlers`. The selected model remains available for repository reads and submissions.
- Model-driven list roots without an explicit tag and CRUD roots receive model `@uihandlers`; route
  `handlers` merge afterward and win per key. Child nodes inherit linked-model class `@uihandlers`;
  parent handlers do not propagate.
- Operation comes from `[operation]`, then `globals.operation`. Form-only models default to
  CREATE through engine metadata.
- Props precedence is **decorator props < globals < props**.
- READ/UPDATE/DELETE load by `modelId`; CREATE initializes the selected model. A view-level CRUD
  model supplied by a page is the renderer's model and repository source.

The renderer uses one effect for all render inputs. Input changes tear down and rebuild the
owned tree. Descendants share the parent `session`; they do not install a second event sink or
destroy the parent's tree.

## Injector and host attachment

- `NgxRenderingEngine.environment` is captured once at bootstrap or on the first `renderNode` call
  when unset, and is never replaced by later session injectors (BUG-20-10-2026-02).
- `NgxRenderingEngine.injectProviders(component, injector?)` resolves explicit `injector`, else
  `NgxRenderingEngine.environment`, else `RenderSession.currentDispatch()?.injector` (throws
  `InternalError` if none), and returns `createEnvironmentInjector([component], injector)` without
  instantiating the component (avoiding `NG0201` on DOM-injected components such as
  `DcfToastComponent`) or overwriting `NgxRenderingEngine.environment`.
- Detached `materializeDefinition` (no `vcr`) and `createHostComponent` attach the host `<div>` via
  `attachHost` to `ngx-decaf-shell`, else `ion-app`, else `document.body`. Specs creating host
  components or detached sessions must destroy them (`destroyHostComponent` / `session.destroy()`).

## Events and tests

The engine resolves and binds node handlers before subscribing to outputs. A matching handler
runs bound to the renderer's model directive and the event does not bubble. A `submit` handler
owns persistence and calls `this.submit(event)`; without a submit handler, the model directive runs
the transaction handler. That handler also owns direct and wrapper reads, before/after hooks and
transaction-model construction; event-provided handlers override captured handlers per key. An
output dispatches to a same-named resolved component handler, called as `(node, event, name)`
(for example, `handlers: { rowAction: RowActionHandler }`); unmatched outputs bubble through
`listenEvent`, and `clickEvent` stays on the existing click path. The node's `name`, `handlers` and
`events` are read through `NgxRenderingEngine.readCurrent`, which unwraps any Angular signal
(`model()` or read-only `input()`) and reports an unset `input.required()` as `undefined` so
hydration can still set it. The root renderer owns its render session,
subscriptions, dynamic component references, and teardown.

Specs: `renderer.component.spec.ts`, `NgxRenderingEngine.spec.ts`, and engine contract specs.
Story examples live in `src/lib/components/renderer/renderer.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-renderer [theme]="{ base: 'custom-class' }">…</ngx-decaf-renderer>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
