# UI route decorators

This folder is the Angular-typed surface over `@decaf-ts/ui-decorators`, which owns the route
decorators, the metadata keys, the readers and the model metadata statics. The local decorators
are thin wrappers that narrow the Angular guard callbacks and `DcfGuard` slots; the local readers
re-export the package route readers and narrow them. Decorators are lowercase (`uiroutes`,
`uipage`, `uiguard`, `uicanactivate`, `uicanactivatechild`, `uicanmatch`, `uicandeactivate`); keys
live in `RouteKeys` and `RouteActivationHandlerKeys`.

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

## Keys accepted by `@uipage`

- Consumed by the transformation: `path`, `model`, `page`, `views`, `list`, `crud`, `operation`,
  `modelId`, `handlers`, `showMenu`, `showHeader`, `title`, `menu`, `data`, `children`, `isCrud`.
- Angular `Route` keys, copied to the route: `redirectTo`, `pathMatch`, `matcher`, `outlet`,
  `canActivate`, `canActivateChild`, `canDeactivate`, `canMatch`, `canLoad`, `resolve`,
  `providers`, `runGuardsAndResolvers`, `title`, `loadComponent`, `component`, `loadChildren`.
  A `matcher` is copied only when the route declares no `path` (Angular rejects both together).
  A `canLoad` declared in `@uipage` stays on its own route only: children do not receive it,
  unless the route also has `@uiguard`, whose `inheritKeys` mode then applies to it like any
  other key.
- Access keys, copied to the route: `blockOperations`, `requires`, `roles`, `namespaces`. Children
  receive them; on a route that also has `@uiguard`, its `inheritKeys` mode decides.
- Any other key is accepted by the type and dropped. Put application keys in `@uiguard`.

`@uiguard` is the recommended form for access rules: it is the decorator meant for them and keeps
access in one place. `@uipage` accepts the access keys only as a tolerance. When both decorators
give the same key, `@uiguard` wins, `[]` included. `page.blockOperations` is a page input only
(not on the route, not inherited by children) and yields to a route-level `blockOperations`.

## `@uiguard(config?, inheritKeys?, handler?)` — application keys and callbacks

`@uiguard` stores application access keys, such as `roles`, `namespaces`, `requires`,
`blockOperations`, and app-specific keys. These keys stay at the top level of the declaring route
for the app guard. The resolved `blockOperations` value is also copied to `route.data.blockOperations`
for page input binding. Roles remain the app's responsibility; the library does not interpret them.
The optional third argument accepts a bare function or guard class (recorded as `canActivate`) or an
`IUiGuardSlots` object with one or more Angular guard callbacks or guard classes. A guard class
needs the matching slot method (`canActivate`, `canActivateChild`, `canMatch` or `canDeactivate`)
with a compatible signature; extending `DcfGuard` is optional but gives all four defaults. The
guard class must be `@Injectable({ providedIn: 'root' })` or provided in an injector, otherwise
`inject()` throws `NullInjectorError` at navigation. The interfaces are declared in `interfaces.ts`.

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
`canDeactivate`, and `matcher`.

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

Every slot decorator (and `@uiguard`'s third argument) also accepts a guard class instead of a
function:

```ts
@Injectable({ providedIn: 'root' })
class AppGuard extends DcfGuard {
  override canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    return hasAccess(route);
  }
}

@uipage({ path: 'reports' })
@uicanactivate(AppGuard)
reports!: DcfPageComponent;
```

At route construction `toGuardFn(slot, guard)` (in `src/lib/engine/routes.ts`) detects a class by
its prototype slot method (`typeof guard.prototype[slot] === 'function'`) and wraps it as
`(...args) => inject(Guard).slot(...args)`; plain functions pass through unchanged.

### `blockOperations`

1. An explicit route value wins, including `[]` (which allows every operation). `@uiguard` wins
   over `@uipage`.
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

## Decoration-API definitions and extensions

`@uiroutes`, `@uipage`, and `@uiguard` are built on `@decaf-ts/decoration` inside
`@decaf-ts/ui-decorators`, which defines them with
`Decoration.for(RouteKeys.ROUTES).define(...)`, `Decoration.for(RouteKeys.PAGE).define(...)` and
`Decoration.for(RouteKeys.GUARD).define(...)`; the local wrappers delegate to those decorators.
The keys are the lowercase `"uiroutes"`, `"uipage"`, and `"uiguard"`, so other packages can extend
the decorators without editing route classes or changing the metadata layout:

```ts
import { Decoration } from '@decaf-ts/decoration';

Decoration.for('uiroutes')
  .extend({
    decorator: (props?: Record<string, unknown>) => (target: Function) => {
      // runs after the base uiroutes decorator; read Metadata.get(target, 'ui.uiroutes')
    },
  })
  .apply();

Decoration.for('uipage')
  .extend({
    decorator: (config: Record<string, unknown>) => (target: object, propertyKey: string | symbol) => {
      // runs after uipageBase; base key is ui.properties.<prop>.uipage
    },
  })
  .apply();

Decoration.for('uiguard')
  .extend({
    decorator: (
      config?: Record<string, unknown>,
      inheritKeys?: boolean | string[],
      slots?: Record<string, unknown>
    ) => (target: object, propertyKey: string | symbol) => {
      // runs after uiguardBase; base keys are ui.properties.<prop>.uiguard and slot keys
    },
  })
  .apply();
```

- An extension registered without its own `args` receives the cloned arguments of each decorator
  call it extends: `[props]` for `@uiroutes`, `[config]` for `@uipage`, and
  `[config, inheritKeys, normalizedSlots]` for `@uiguard` (`normalizedSlots` is
  `{ canActivate: handler }` for a bare function/class or the supplied slot object).
- Extensions run after the base decorator, in registration order. Preserve the existing metadata
  shape (`ui.uiroutes`, `ui.properties.<prop>.uipage`, `ui.properties.<prop>.uiguard`, and slot
  leaves); write additive metadata under separate keys.
- The slot decorators (`@uicanactivate`, `@uicanactivatechild`, `@uicanmatch`,
  `@uicandeactivate`) delegate to `@uiguard`, so a `"uiguard"` extension covers slot decorations
  too.
- Keep extension installation idempotent when it runs as an import side effect.

The Sentry Angular integration is a consumer of this API:
`import '@decaf-ts/integrations/sentry/angular'` calls `installSentryAngularExtensions()`, which
registers `.extend(...)` decorators on `"uiroutes"`, `"uipage"`, and `"uiguard"` and writes
additive metadata under `ui.sentry.uiroutes` and `ui.sentry.properties.<prop>.uipage` /
`.uiguard`. The readers and generated routes are unaffected by those extra keys.

## Files

`@decaf-ts/ui-decorators` owns `RouteKeys`, `RouteActivationHandlerKeys`, `DEFAULT_INHERIT_KEYS`,
`ActionRoles` (including `close`), `parseValueByType`, `DecafComponent` and the callback helpers;
the local `index.ts` re-exports them. `decorators.ts` holds the Angular-typed wrappers around the
package decorators; `readers.ts` re-exports the package route readers, narrows the guard slot
readers and wraps the `Model.ui*Of` statics; `interfaces.ts` holds the Angular-narrowed route
configuration and guard slot interfaces; `types.ts` keeps the component-typed `UiPageProps` and
re-exports the guard and model-loader aliases. `decorators.spec.ts` verifies metadata and type
behavior; `src/lib/engine/contract/uidecorators-package-adoption-contract.spec.ts` proves the
metadata keys match the installed package; `src/lib/engine/routes.ts` consumes the metadata and
`routes.spec.ts` covers generated route objects.
