# UI route decorators

This folder records route declarations in the same metadata layout as `@decaf-ts/ui-decorators`.
It has no Angular imports in its readers. Decorators are lowercase (`uiroutes`, `uipage`,
`uiguard`, `uicanactivate`, `uicanactivatechild`, `uicanmatch`, `uicandeactivate`); keys live in
`RouteKeys` and `RouteActivationHandlerKeys`.

## Usage

```ts
@uiroutes()
class AppRoutes {
  @uipage({ path: 'categories', model: 'CategoryModel' })
  @uiguard({ roles: ['admin'], requires: 'categories.manage' }, ['roles'])
  @uicanactivate(appGuard)
  categories!: DcfPageComponent;
}
```

`@uiroutes()` marks a class as a route table (`toAngularRoutes` throws `InternalError` for a class
without it). Each `@uipage(config)` marks one route property. The property's `design:type` selects
a component page when it is an Angular component; `Object` or an unknown type uses explicit
`loadComponent` or the default lazy `DcfPageComponent`.

## `@uiguard(config?, inheritKeys?, handler?)` — application keys and callbacks

`@uiguard` stores application access keys, such as `roles`, `namespaces`, `requires`,
`blockOperations`, and app-specific keys. These keys stay at the top level of the declaring route
for the app guard. The resolved `blockOperations` value is also copied to `route.data.blockOperations`
for page input binding. Roles remain the app's responsibility; the library does not interpret them.
The optional third argument accepts a bare function (recorded as `canActivate`) or an
`IUiGuardSlots` object with one or more Angular guard callbacks. The interfaces are declared in
`interfaces.ts`.

The `inheritKeys` argument controls build-time inheritance:

- Omitted: `true`; inherit every eligible defined key from the parent route.
- An array: add the named keys to that list. Arrays accumulate down the current branch.
- `true`: inherit every defined eligible key from the parent route.
- `false`: reset before the route receives parent keys, then start an empty list for descendants.
  A lower route may choose an array or `true` to begin inheritance again.

For each generated CRUD child or declared child, each effective key absent from the child is copied
from its already-resolved parent. A child's own value wins, including `[]` and `''`. Default keys
are `blockOperations`, `canActivate`, `canDeactivate`, `runGuardsAndResolvers`, and `requires`.
The inheritance mode itself is never written to the Angular route.

In `true` mode, inherited keys exclude route structure and Angular guard slots:
`path`, `children`, `loadComponent`, `component`, `loadChildren`, `outlet`, `resolve`, `menu`,
`data`, `redirectTo`, `pathMatch`, `providers`, `canActivate`, `canActivateChild`, `canMatch`,
and `canDeactivate`.

Props containing `canActivate`, `canActivateChild`, `canMatch`, `canDeactivate`, or `inheritKeys`
throw `InternalError` during route construction. Use a slot decorator or the second `inheritKeys`
argument. No deprecated mixed-object overload is supported.

## Guard callbacks — one decorator per Angular slot

Use a named decorator to choose each Angular router slot. Every callback becomes a one-element array;
each slot decorator delegates to `@uiguard(undefined, true, { slot: fn })`. The slot decorator wins
over that same property in `@uipage` passthrough.

```ts
@uipage({ path: 'reports', model: 'ReportModel' })
@uiguard({ requires: 'reports.view' }, ['requires'])
@uicanactivate(appGuard)
reports!: DcfPageComponent;

@uipage({ path: 'report/:id' })
@uicandeactivate(unsavedChangesGuard)
report!: ReportPage;

@uipage({ path: 'admin' })
@uicanactivatechild(adminGuard)
admin!: AdminPage;

@uipage({ path: 'experimental' })
@uicanmatch(featureGuard)
experimental!: ExperimentalPage;
```

`@uicanactivate(fn)` writes `canActivate: [fn]`; `@uicanactivatechild(fn)` writes
`canActivateChild: [fn]`; `@uicanmatch(fn)` writes `canMatch: [fn]`; and
`@uicandeactivate(fn)` writes `canDeactivate: [fn]`. Keep authorization policy in the app guard.
For CRUD routes, `canActivateChild` runs once per navigation and sees the child; inherited
`canActivate` runs once per activated level on direct URL entry.

### `blockOperations`

1. An explicit route value wins, including `[]` (which allows every operation).
2. Otherwise, a model route gets the CRUD operations its model blocks (`@BlockOperations`, checked
   with `isOperationBlocked`); the key is written only if at least one operation is blocked.
   An unregistered model name logs a warning and is skipped.
3. Otherwise the key may inherit from the parent according to `inheritKeys`.
4. With no value anywhere, no key is emitted and the app guard allows everything.

The resolved value stays on the route for the app guard and is also copied to
`route.data.blockOperations`. `withComponentInputBinding` passes it to a page's `blockOperations`
input, which removes those operations from the list and CRUD UI. The app guard still owns URL
blocking; hiding an operation in the UI does not block direct navigation by itself.

All CRUD routes are still generated; the guard blocks URLs, and the page hides blocked operations
from the UI.

## App-owned access rules

The app guard reads `route.routeConfig` and `route.paramMap.get('operation')`; reference:
`src/app/pages/access/access.ts` (`appAccessGuard`). Menu filtering is also app-owned.

The `*visibleWhen` directive can read `requires` from the active route when the input is omitted.
Named rules are registered with `provideDecafAccessRules` at app, route, or component level. The
nearest provider wins per rule name.

```html
<section *visibleWhen>...</section>
<button *visibleWhen="'reports.export'; rule: 'exporter'; data: row">Export</button>
```

Full route, guard, and named-rule examples: [references/examples.md](references/examples.md).

## Metadata keys and accumulation

- Class: `ui.uiroutes` stores `{ name, props }`.
- Property: `ui.properties.<property>.uipage` stores its route config.
- Property: `ui.properties.<property>.uiguard` stores `{ props, inheritKeys }` beside `uipage`.
- Guard slots: `ui.properties.<property>.uicanactivate`, `.uicanactivatechild`, `.uicanmatch`, and
  `.uicandeactivate` store their callback separately.
- Type: `properties.<property>` stores TypeScript `design:type` metadata.

Property decorators write separate leaves beneath `ui.properties.<property>`; decorations
accumulate without replacing each other (`uiRouteDecorationOf(cls, property, key)`).

## Files

`constants.ts` owns `RouteKeys`, `RouteActivationHandlerKeys`, `DEFAULT_INHERIT_KEYS`, and `ActionRoles` (temporary local copy of ui-decorators' constant plus `close`); `decorators.ts` writes metadata;
`readers.ts` reads route declarations; `interfaces.ts` defines route configuration and metadata interfaces;
`types.ts` defines type aliases for route-page and guard metadata; `index.ts`
exports the decorator surface. `decorators.spec.ts` verifies metadata and type behavior;
`src/lib/engine/routes.ts` consumes the metadata and `routes.spec.ts` covers generated route objects.
