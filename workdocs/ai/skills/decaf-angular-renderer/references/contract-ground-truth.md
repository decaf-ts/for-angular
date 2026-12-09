# Renderer contract — ground truth and decisions

Read this before proposing any change to the `ngx-decaf-renderer` inputs (`globals`, `props`,
`operation`, `model`, `tag`). It records what the upstream contracts actually do, so the
same questions are not re-investigated. Non-regression bar: everything the ui-decorators contract
and the upstream `for-angular` renderers support must keep working locally.

Verified 2026-09-28 against:

- ui-decorators: `/home/demerson/development/pdm/decaf/decaf-ts/ui-decorators/src/ui/Rendering.ts`
  (`RenderingEngine.toFieldDefinition`, abstract `render`), `src/ui/DecafComponent.ts`.
- upstream for-angular: `src/lib/components/model-renderer/model-renderer.component.ts`,
  `src/lib/components/component-renderer/component-renderer.component.ts`, app page templates.

Both repos are read-only references. Re-verify when their versions change.

## ui-decorators contract (`RenderingEngine`)

- `render(model, globalProps, ...args)` is the abstract rendering contract. There is no separate
  `props` channel: `globalProps` is the only caller-supplied context.
- `toFieldDefinition(model, globalProps)` builds the root props as
  `Object.assign({}, <@uimodel/@uilayout props>, globalProps, { handlers })`.
  **Globals override the decorator props.**
- `globalProps.operation` filters children whose `hidden` includes that operation.
- `globalProps.namespace` / `globalProps.namespaces` drive the `hideFor` / `showFor` filters.
- `globalProps.inheritProps` is stripped from the globals and overrides the model's class-level
  `tag` and `props` (used when a nested component inherits its parent's definition).
- `DecafComponent.props` is a **component field** parsed by `parseProps` at runtime — not a
  renderer input. Do not confuse it with the renderer's `props`.

## Upstream renderers (`for-angular`)

- Both renderers take **only `globals`**. Neither has an `operation` input.
- `ModelRendererComponent.render()` calls `model.render(this.globals, vcr, injector, ...)` and
  reads the operation back with `const { operation } = this.globals`.
- `ComponentRendererComponent.createComponent(tag, globals)` unwraps `globals.props` (or
  `globals.item`), spreads the remaining sibling keys as inputs, drops keys the component does not
  declare as inputs, and sets `children`, `parentForm` and `className`.
- Upstream templates therefore write `[globals]="{ props: child.props, operation }"` (layout,
  switcher, modal) and pages pass `{ operation, operations, modelId, allowClear: false }`.

## Local renderer vs upstream

| Concern                            | Upstream                                                        | Local                                                             | Status                                                                                                         |
| ---------------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Operation source                   | `globals.operation` only                                        | `[operation]` input, else `globals.operation` (renderer + engine) | Parity (D2)                                                                                                    |
| Caller context                     | `globals`                                                       | `globals`                                                         | Parity                                                                                                         |
| Root-only inputs                   | `globals.props` / `globals.item` unwrapped (component renderer) | local-only `[props]` input (component sources)                    | **Gap**: local does not unwrap `globals.props`/`globals.item` — a ported upstream template silently loses them |
| `props` on model sources           | n/a (no `props` input)                                          | merged over globals (D3)                                          | Local extension                                                                                                |
| Globals inheritance to descendants | via `toFieldDefinition` recursion                               | only `locale`/`theme`/`context`                                   | Local narrowing, deliberate                                                                                    |

## Decisions — 2026-09-28 contract, updated against current source 2026-10-04

| #   | Decision                                                                                                                                                                                                    |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | Explicit `tag` overrides model decoration selection for either list or CRUD. Without it, the model's `@uilistmodel`/`@uimodel` metadata selects the component. The renderer is independent of page routing. |
| D2  | Operation = `[operation]` ?? `globals.operation`, resolved by the renderer before choosing the source. Explicit input wins. Upstream parity.                                                                |
| D3  | One precedence everywhere: decorator props < globals < props. `context = { ...globals, ...props }`; component source → root props, model source (lone or dual) → request globals.                           |
| D4  | Route `views` select the page's active view; the page forwards its model, tag and merged globals to the renderer. The renderer does not know about route configuration.                                     |
| D5  | Public direct-source input is `tag`; route-owned component pins and operation renderer maps are not part of the API. Angular's actual `Route.component` remains a route passthrough.                        |
| D6  | Renderer inherits CRUD from the model directive via the renderable directive. Engine binds outputs; renderable `subscribeEvents` connects/owns the session sink. Pages need not forward submit.             |

Route configuration accepts `views: { list, crud }` or top-level `list` / `crud` shorthands.
The route transformer merges them into one `views` object; shorthand fields override nested fields,
and nested props merge key by key. The page chooses the active view and passes the resulting
`tag`, model and globals to the standalone renderer. CRUD view models select the renderer's model
and repository; absent view models use the route model.

Page template:

```html
<ngx-decaf-renderer
  [tag]="view().tag"
  [model]="view().model"
  [globals]="view().globals"
  (listenEvent)="handleEvent($event)"
/>
```

Still open: upstream `globals.props` / `globals.item` unwrapping on component sources (parity gap;
no local template depends on it).

## Rules that follow

- Before adding or changing a renderer input, check it against the tables above. A capability the
  upstream expresses through `globals` must stay reachable through `globals` locally.
- Never remove a behavior the ui-decorators `toFieldDefinition` gives globals (override of decorator
  props, operation `hidden` filter, namespaces, `inheritProps`).
- Record new renderer-contract decisions in this file's Decisions table, not only in an analysis doc.
