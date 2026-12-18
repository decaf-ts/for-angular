# DcfPageComponent

`DcfPageComponent` (`ngx-decaf-page`) is the lazy default page for routes produced by
`toAngularRoutes`. It hosts one renderer and selects a route view. Model and tag resolution stay in
the renderer and engine. Its root wrapper inside `<ion-content>` is a `<div data-testid="decaf-page">`
rather than `<main>` because Ionic 9 assigns `role="main"` to `<ion-content>` (WCAG 1.3.1,
BUG-08-12-2026-04).

## Route views

Routes accept either `views: { list, crud }` or top-level `list` and `crud` shorthands. The
transformer merges both into one `views` object; shorthand fields win key by key, and nested
`props` merge with shorthand values winning. Each view accepts an optional `tag`, `model`, and
`props`.

```ts
{
  path: 'fieldset',
  model: () => import('./models/FieldSetModel').then((m) => m.FieldSetModel),
  list: { model: () => import('./models/CategoryModel').then((m) => m.CategoryModel) },
  crud: { model: 'FieldSetModel', props: { allowClear: false } },
}
```

A view `model` accepts a registered name, model class, instance, or lazy constructor loader
(prefer the loader; the route-level `model` rejects instances). The page
selects `list` when no operation is active and `crud` otherwise. A list model becomes the
renderer model and repository source in list mode. A CRUD model becomes the renderer model and
repository source in CRUD mode, so load and submit use the same model. When a view omits its
model, the route model is used.

View `props` merge over page defaults. The list path remains the default `route` used by its
create button. `page.props` is separate and still reaches the renderer's `[props]` input.

The active view's `tag`, `model`, and globals go to `ngx-decaf-renderer`. The renderer stays
usable independently from the page. Without a tag override the engine chooses the component from
the model's decorations; with a tag, that view's tag is explicit.

## Other inputs

| Input                                        | Source                              | Effect                                                                   |
| -------------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------ |
| `modelName`, `model`, `modelId`, `operation` | Route data and params               | Route model identity, loaded record, target id, and current operation.   |
| `views`                                      | Merged route views                  | Active list or CRUD renderer configuration.                              |
| `route`                                      | `page.route` or absolute route path | Page navigation and list item links.                                     |
| `props`                                      | `page.props`                        | Renderer props, merged after globals.                                    |
| `handlers`                                   | Route `handlers`                    | Engine resolves them like `@uihandlers`; route values win per key.       |
| `title`                                      | Route `title`                       | Resolves the page title and browser tab title.                           |
| `fullscreen`                                 | `page` config                       | `true` switches the container to its fullscreen mode; default `false`.   |
| `size`                                       | `page` config or two-way model      | Container size; defaults to `expand` and exposes `sizeChange`.           |
| `className`                                  | `page` config                       | Extra classes appended to the `ngx-decaf-container` root, in both modes. |

`ion-content` is always rendered with `[fullscreen]="true"`; the `fullscreen` input does not drive
it. With `fullscreen: true` the container receives `[fullscreen]="true"` (its content box is at
least the viewport height) and the card still wraps the content with its `card` size; only the card
title is omitted (`size`, `card` and `className` keep their effect; the browser tab title still
resolves from `title`).

The title is translated when `translatable` is true and re-resolved when its
value or locale changes. A slower, older translation result is ignored.
The tab title is `<app name> - <page title>` when both are available, or the
available value alone.

Every `page` config key becomes same-named route data for the default page. `page.model` becomes
`modelName`, not the loaded-record `model` input.

Route handlers are merged into the renderer's root definition and dispatched by its model
directive; matching handlers are bound to that directive and do not bubble. A route-level
`submit` handler owns persistence and must call `this.submit(event)`; without one,
the transaction handler handles the submit. That handler also owns direct and wrapper reads,
before/after hooks and transaction-model construction. Unhandled non-submit events bubble through
`listenEvent`.

## Tests

`views-route-contract.spec.ts` covers list model sources, CRUD tag and model overrides, list to
CRUD renderer reuse, and repository selection. `route-data-precedence-contract.spec.ts` covers
both route config shapes and shorthand precedence. `page.component.spec.ts` and
`page.directive.spec.ts` cover renderer forwarding and page state.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-page [theme]="{ root: 'custom-class' }">…</ngx-decaf-page>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
