# Analysis — Route guard / access decorator (2026-09-30)

Status: decided and implemented (plan `plan.md`, checks `checks.md` in this folder). This file is
the human-readable explanation of the decided design; options A-E of the first draft were replaced
by the user's decision of 2026-09-30.

Reference: `ew-frontend` (`/home/demerson/development/pdm/pharmaledger/_ptp/workspace/ew-frontend/src/app`),
read-only. Local code: `src/lib/engine/uidecorators/` (`@uiroutes`, `@uipage`, `@uiguard`),
`src/lib/engine/helpers.ts` (`toAngularRoutes`, `transformRoute`, `crudChildRoutes`) and
`src/lib/directives/visible-when.directive.ts` (`*visibleWhen`, `DECAF_ACCESS_RULES`,
`provideDecafAccessRules`).

## 1. How ew-frontend does it

Routes are a flat `RouteLike[]` (`utils/types.ts`): Angular `Route` plus
`roles`, `namespaces`, `menu`, `blockOperations`, `children`.

1. **One source of truth.** The router, the menu (`components/menu/menu.component.ts`) and the
   guard (`guards/auth.guard.ts`) all read the same `routes` array (`app.routes.ts`).
2. **Manual CRUD.** Each entity repeats `x`, `x/:operation`, `x/:operation/:modelId`, copying
   `roles` and `blockOperations` on each entry.
3. **Groups.** `path: ''` + `children` carries shared `namespaces` and `canActivateChild`; in the
   menu a group becomes a section header.
4. **Menu by convention.**
   - A route with `menu` becomes an item; a route without `menu` is not shown.
   - The label is derived as `menu.<parent>.<path>`.
   - `activeWhen` keeps an item active on sibling routes (products active on batches).
   - Items are filtered by `authService.isAllowed({ roles, namespaces })`.
5. **Access.**
   - The guard reads `routeConfig.roles`, `namespaces` and `blockOperations`, then delegates to
     `AuthService.isAllowed` / `isAdmin`.
   - When `blockOperations` is absent it defaults to `[DELETE]`.
   - The same `isAllowed` filters the menu.

## 2. Gap that existed before this change

| ew-frontend feature                              | Local state before                                          | Now                                                     |
| ------------------------------------------------ | ----------------------------------------------------------- | ------------------------------------------------------- |
| `roles` / `namespaces` / any app key on route    | dropped (`transformRoute` copied only passthrough + `menu`) | `@uiguard` keys spread at the route top level           |
| `blockOperations` compared with `:operation`     | CRUD children were `{ path, loadComponent }` only           | every generated CRUD child carries the `@uiguard` keys  |
| Element gating (`AppAllowedForDirective`)        | none                                                        | structural `*visibleWhen` + named app rules through DI  |
| Lowercase decorators as in ui-decorators         | `@UiRoutes` (PascalCase)                                    | `@uiroutes`, `RouteKeys` (like `DashKeys`)              |

## 3. Decided design

**The library owns no access logic.** `@uiguard` only writes keys on the route object; the guard,
the menu filtering and every rule live in the app. `*visibleWhen` calls rules the app provides
through DI.

### 3.1 `@uiguard` — free keys on the route (the RouteLike contract)

ew's contract is `RouteLike = Route & { roles, namespaces, menu, children, blockOperations }`, read
by its guard from `route.routeConfig`. `@uiguard(config)` stores `config` verbatim at
`ui.properties.<prop>.uiguard` (beside `uipage`; built with `Decoration.for(RouteKeys.GUARD)`), and
`transformRoute` spreads every key at the top level of the generated route — never under `data`,
never filtered or renamed.

Plain route:

```ts
@uiroutes()
export class AppRoutes {
  @uipage<AccessDemoPage>({ path: 'reports' })
  @uiguard({ requires: 'reports.view', canActivate: [appAccessGuard] })
  reports!: AccessDemoPage;
}
// -> { path: 'reports', requires: 'reports.view', canActivate: [appAccessGuard], data: { route: '/reports' }, loadComponent }
```

CRUD route (model, no fixed operation) — the keys land on the parent AND on each generated child,
so the app guard can compare `blockOperations` with the child's own `:operation`:

```ts
@uipage({ path: 'Categories', model: 'CategoryModel', menu: { label: 'menu.categories', icon: 'ti-tag' } })
@uiguard({ roles: [Roles.ADMIN, Roles.WRITER], namespaces: ['unit'], blockOperations: [OperationKeys.DELETE], canActivate: [appAccessGuard] })
categories!: DcfPageComponent;
// -> { path: 'Categories', roles, namespaces, blockOperations, canActivate, menu, data, children: [
//      { path: '', loadComponent, roles, namespaces, blockOperations, canActivate },
//      { path: ':operation', ...same keys },
//      { path: ':operation/:modelId', ...same keys } ] }
```

Note: a `canActivate` inside `@uiguard` therefore runs on the parent and on the matched child —
keep app guards side-effect free.

Group — the keys go on the group route only; children never inherit them (ew does not inherit
either; its guard reads each route). Use `canActivateChild` in the group's `@uiguard` when the
group must gate its children:

```ts
@uipage({ path: 'admin', children: AdminRoutes })
@uiguard({ namespaces: ['unit'], canActivateChild: [appAccessGuard] })
admin!: unknown;
// -> { path: 'admin', namespaces, canActivateChild, children: [/* AdminRoutes, without namespaces */] }
```

A field without `@uiguard` produces exactly the route it produced before.

### 3.2 The app guard reads `routeConfig`

```ts
export const appAccessGuard: CanActivateFn = (route) => {
  const config = (route.routeConfig ?? {}) as Route & { requires?: string; roles?: string[]; blockOperations?: string[] };
  const operation = route.paramMap.get('operation');
  if (operation && (config.blockOperations ?? []).includes(operation)) return inject(Router).parseUrl('/dashboard');
  return inject(AuthService).isAllowed({ roles: config.roles, requires: config.requires }) || inject(Router).parseUrl('/dashboard');
};
```

The demo app ships a working version in `src/app/shell/access/access.ts` (grants read from
`localStorage['demo.roles']`).

### 3.3 `*visibleWhen` — structural, value is data

The template passes data (`requires`), never a function. The view is created only when the rule
yields `true` (boolean, Promise or Observable; each Observable value re-evaluates, equal values do
not recreate the view); denied renders nothing or the `else` template — no flash of forbidden
content and no live hidden component (the defects of ew's `nativeElement.remove()`).

```html
<!-- requires from the current route's `requires` key (written by @uiguard), operation from :operation -->
<section *visibleWhen>...</section>

<!-- explicit requirement + else -->
<button *visibleWhen="'reports.export'; else noExport">Export</button>
<ng-template #noExport><span>Export not allowed</span></ng-template>

<!-- named rule, explicit operation and extra data -->
<button *visibleWhen="'categories.manage'; operation: 'delete'; rule: 'owner'; data: row">Delete</button>
```

The rule receives `{ requires, operation, route, data }` (`DecafAccessContext`). Resolution:
`rule` omitted -> rule `default`; unknown rule name -> hidden + `log.warn`; no
`DECAF_ACCESS_RULES` provider at all -> shown (the app opts in to access control).

### 3.4 Named rules at three levels — `provideDecafAccessRules`

`provideDecafAccessRules(rules)` is a factory that reads the parent injector's
`DECAF_ACCESS_RULES` (`skipSelf`) and returns `{ ...parent, ...rules }`: levels merge by name and
the nearest level wins per key.

```ts
// app level (src/app/shell/app.config.ts)
providers: [provideDecafAccessRules({ default: ({ requires }) => auth.has(requires) })]

// route level (`providers` is a passthrough route key)
@uipage({ path: 'reports', providers: [provideDecafAccessRules({ exporter: (ctx) => auth.canExport(ctx.data) })] })

// component level
@Component({ providers: [provideDecafAccessRules({ owner: ({ data }) => isOwner(data) })], ... })
```

A component under the route above sees `default` (app), `exporter` (route) and `owner` (component).

### 3.5 Rejected alternatives

- Keys under `route.data`: ew's guard and menu read `route.routeConfig.roles` directly.
- A library-owned policy/guard (`DECAF_ACCESS_POLICY`, old option A): logic belongs to the app.
- Attribute directive removing the element: flashes content, leaves the component alive.
- Rule function bound in the template: scatters logic, new reference every cycle.
- A single global rule function token / replacing the whole map per level: no per-page rules, or
  every page redeclares every app rule.
- Keeping `UiRoutes` PascalCase: diverges from every ui-decorators export.

## 4. Decisions (formerly open questions)

1. Access through an injectable policy or explicit guard? -> the app's own `canActivate`, placed
   in `@uiguard`; the library holds no policy.
2. Allow-list of operations or `blockOperations`? -> free keys; the app guard reads
   `blockOperations` as in ew. No generation-time filtering.
3. Groups? -> `children` as array or class; group keys are not inherited.
4. Menu from metadata? -> out of scope; the app's menu walks the route objects (they carry the keys).
5. One decorator or several? -> separate `@uiguard` beside `@uipage` on the same field.

## 5. Side finding (closed)

The first draft reported `uidecorators.spec.ts` importing a non-existent `getUiRouteAttributeKey`.
The spec no longer does; it compiles and passes (rewritten for `@uiroutes`/`@uiguard`).

## 6. Revision 2026-09-30 — build-time key inheritance and model `@BlockOperations`

Supersedes decision 4.3 ("group keys are not inherited") and the copy of every `@uiguard` key
onto generated CRUD children shipped in 637fced.

### 6.1 Rules

1. `@uiguard` writes its keys on the route where it is declared. The library never converts,
   filters or merges declared values.
2. **Inheritance at build time, by key list.** When building a child route (generated CRUD child
   or declared child, any depth), every key in the effective inherit list that the child does not
   declare (`=== undefined`) is copied from its parent route object (already resolved). The child's
   own declaration always wins, including `[]`. Keys outside the list never descend.
3. **Default list** `DEFAULT_INHERIT_KEYS = ['blockOperations', 'canActivate', 'canDeactivate',
   'runGuardsAndResolvers', 'requires']`, always inherited by omission:
   - `canActivate`: a componentless parent's guard does not re-run when switching children;
   - `canDeactivate`: only useful on the leaf that holds the component;
   - `runGuardsAndResolvers`: follows `canActivate`;
   - `blockOperations`, `requires`: the library's own keys (`*visibleWhen` reads `requires`).
   Not in the list because Angular already makes them effective for children: `canMatch`,
   `canActivateChild`, `resolve`, `providers`, `title`, `data`.
4. **`inheritKeys`** is declared in the parent's `@uiguard` (never in `@uiroutes`, which carries no
   config and does not exist in ui-decorators). It extends the list for that route's children and is
   not written on the route object. There is no way to remove a default; a child opts out by
   declaring its own value (`canActivate: []`).
5. **The list accumulates down the tree:** a child's effective list = defaults ∪ its parent's
   effective list ∪ its own `inheritKeys` (for its own children).
6. **`blockOperations` resolution, per route:** own declaration (including `[]`) → the route's model
   `@BlockOperations` (CRUD ops for which `isOperationBlocked(ModelCtor, op)`) → inherited from the
   parent → no key. No key means everything allowed (same as `[]`); nothing is written.
   The model comes before the parent: the entity rule wins over a value the parent only passed down.
7. `routeKey` (read-time ancestor lookup) is removed: with build-time inheritance the keys that
   matter are already on the leaf's `routeConfig`; `*visibleWhen` reads `routeConfig.requires` of the
   active route.

### 6.2 Example

```ts
@model() @BlockOperations([OperationKeys.DELETE]) class AccountModel extends Model {}
@model() class EnrollmentModel extends Model {}

@uiroutes()
export class AppRoutes {
  @uipage({ path: 'admin', children: AdminRoutes })
  @uiguard({ namespaces: ['company'], canActivate: [companyGuard], inheritKeys: ['namespaces'] })
  admin!: unknown;
}

@uiroutes()
class AdminRoutes {
  @uipage({ path: 'accounts', model: 'AccountModel' })
  @uiguard({ roles: ['company.admin'], inheritKeys: ['roles'] })
  accounts!: DcfPageComponent;

  @uipage({ path: 'enrollments', model: 'EnrollmentModel' })
  @uiguard({ blockOperations: [OperationKeys.CREATE], canActivate: [enrollGuard] })
  enrollments!: DcfPageComponent;

  @uipage({ path: 'token' })
  token!: TokenPage;
}
```

Generated (data/loadComponent omitted):

```ts
{
  path: 'admin', namespaces: ['company'], canActivate: [companyGuard],          // no blockOperations key
  children: [
    {
      path: 'accounts', roles: ['company.admin'],                            // own
      blockOperations: ['delete'],                                       // model (before parent)
      namespaces: ['company'], canActivate: [companyGuard],                      // inherited
      children: [ /* '', ':operation', ':operation/:modelId', each with roles, blockOperations,
                     namespaces, canActivate copied (list: defaults + namespaces + roles) */ ],
    },
    {
      path: 'enrollments', blockOperations: ['create'], canActivate: [enrollGuard],   // own
      namespaces: ['company'],                                                            // inherited
      children: [ /* 3 CRUD children with blockOperations ['create'], canActivate [enrollGuard],
                     namespaces ['company'] */ ],
    },
    { path: 'token', namespaces: ['company'], canActivate: [companyGuard] },     // inherited, no block
  ],
}
```

### 6.3 Demo app exercises (2026-10-01)

The demo app exercises the whole chain end to end: an `access` group (class-based children) with
`namespaces`/`canActivate`/`inheritKeys: ['namespaces']`, a child carrying its own `requires`
(`reports`), the wildcard `**` route loading `DcfNotFoundComponent`, a CRUD route with an explicit
`views.list.tag`, and the menu filtered by the app's `appMenuAuth` handler
(`provideDecafMenu({ handlers: { auth } })`) reading the inherited-filterable `requires`. A
page-model route also exercises the decorator-owned operation: `ModelBuilderPageModel` carries the
builder's tag, inputs and operation in its `@uimodel` and `transformRoute` treats it as fixed
(no CRUD expansion).

### 6.4 Consequences

- A `canActivate` inherited through several levels runs once per level on direct URL entry
  (`/admin/accounts/update/7`: admin, accounts, leaf = 3 runs) and once on child switches. Guards
  must be side-effect free; a level opts out with `canActivate: []`.
- The ew guard works unchanged: every key it reads (`roles`, `namespaces`, `blockOperations`) is on
  the leaf's `routeConfig` when listed in `inheritKeys`.
