---
name: decaf-angular-route-access
description: Project rules for route and element access control - `@uiguard` application keys with default, named, all-key, or reset inheritance; per-slot `@uicanactivate`, `@uicanactivatechild`, `@uicanmatch`, and `@uicandeactivate`; the app-owned guard reading `route.routeConfig`, as a function or as a class (optional `DcfGuard` base class, passed straight to the slot decorator); the `*visibleWhen` structural directive and named access rules via `provideDecafAccessRules`. Use when the user says "proteger rota", "guard", "roles na rota", "blockOperations", "esconder botão por permissão", "visibleWhen", "regra de acesso", "allowed-for", "DcfGuard", "guard em classe", or when adding route access declarations, writing an app guard, or gating template elements by permission. Do NOT use for plain route/page wiring without access concerns (use decaf-angular-pages), for the directive's own internals or other library components (use decaf-angular-component), or for menu generation (app-owned, out of scope).
---

# decaf-angular-route-access

## Required skills

`decaf-angular-pages` (route wiring: keys, groups and recipes in [`route-declaration-variants.md`](../decaf-angular-pages/references/route-declaration-variants.md#writing-a-route-in-approutests); page types in [`page-types.md`](../decaf-angular-pages/references/page-types.md)), `angular`. Testing via `decaf-angular-testing`.

## Core principle

**The library owns no access logic.** It only carries keys and calls rules. The guard's decisions,
the menu filtering and every rule live in the app. Never add a policy token, role enum or auth
service to the library. The one guard artifact it ships is `DcfGuard`: an OPTIONAL base class with
the four Angular guard signatures, all returning `true`, which nothing in the library requires.

## Guard as a class — `DcfGuard` (optional)

Each slot decorator accepts a function OR a class that has the slot's method (`Type<Pick<DcfGuard, '<slot>'>>`).
The route transformer turns a class into `(...args) => inject(Class).<slot>(...args)`, so the app writes no
wrapper functions and never uses Angular's deprecated class-token form.

```ts
@Injectable({ providedIn: 'root' })                 // required: the class is resolved with inject()
export class AppGuard extends DcfGuard {             // extending is optional; any class with the method works
  private readonly auth = inject(AuthService);
  override async canActivateChild(route: ActivatedRouteSnapshot): Promise<GuardResult> {
    const { roles } = (route.routeConfig ?? {}) as Route & { roles?: string[] };
    return (await this.auth.isAllowed({ roles })) || inject(Router).parseUrl('/notice?reason=forbidden');
  }
}

@uiguard({ roles: ['admin'] })
@uicanactivatechild(AppGuard)        // calls AppGuard.canActivateChild
reports!: IDcfUiRouteConfig;
```

- The decorator picks the method by the SLOT: `@uicanactivate(AppGuard)` calls `canActivate`, never
  `canActivateChild`. A method with another name (`plaOnly`) cannot be selected by a class: keep a
  `CanActivateFn` for it, or give it its own class whose `canActivate` does that check.
- A bare class as the third `@uiguard` argument selects `canActivate`, like a bare function.
- Functions keep working unchanged; mixing both forms in one app is fine.
- No per-navigation state on the instance (`providedIn: 'root'` is a singleton shared by concurrent
  navigations): pass values through locals.

## Route side — `@uiguard` and guard-slot decorators

`@uiguard` and every slot decorator are Decoration-API definitions on the `uiguard` key (slot
decorators delegate to `@uiguard`). Packages can register `.extend()` decorators on that key;
extensions run after `ui.properties.<prop>.uiguard` and slot leaves are written, must preserve
those keys, and should write additive metadata under separate keys. A single `uiguard` extension
covers all slot decorators; see `src/lib/engine/uidecorators/README.md`.

| Rule                                                                                                                                                                                                    | Why                                                                                                                                                                                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Put `@uiguard(config?, inheritKeys?, handler?)` on the same field as `@uipage`; config contains application keys such as `roles`, `namespaces`, `requires`, and `blockOperations`. | Keys stay at the route's top level for the guard; resolved `blockOperations` is also copied into `data` for page input binding. |
| Select Angular callbacks with one decorator per slot: `@uicanactivate(fn)`, `@uicanactivatechild(fn)`, `@uicanmatch(fn)`, `@uicandeactivate(fn)`. | Each slot decorator delegates to `@uiguard` and stores its callback under a distinct metadata key; the callback becomes a one-element array in its matching Angular route slot. A slot decorator wins over the same `@uipage` passthrough slot. |
| `@uiguard` props must not contain Angular guard-slot keys or `inheritKeys`. | Route construction throws `InternalError` naming the invalid key; use a slot decorator or the second `inheritKeys` argument. |
| Generated CRUD and declared children receive the parent's effective inheritance keys. A child's declared value wins, including `[]` and `''`. | Omitted `inheritKeys` defaults to `true`, copying all eligible keys. |
| **Build-time inheritance** copies keys absent on the child from the already-resolved parent route. | Plain route arrays start with `DEFAULT_INHERIT_KEYS`: `blockOperations`, `canActivate`, `canDeactivate`, `runGuardsAndResolvers`, `requires`. |
| `inheritKeys` omitted means `true`; an array adds named keys to the effective list; `false` resets before this route receives parent keys and starts an empty list for descendants. | Arrays accumulate down that branch. `true` excludes structural fields (`path`, `children`, `loadComponent`, `component`, `loadChildren`, `outlet`, `resolve`, `menu`, `data`, `redirectTo`, `pathMatch`, `providers`) and all four guard slots. A lower route may choose a new array or `true` after a reset. |
| On a CRUD route, prefer `@uicanactivatechild(fn)` when one check per navigation should see the child; use `@uicanactivate(fn)` when the route itself must run. | A component-less parent's `canActivate` does not re-run when switching children. Keep guard functions side-effect free. |
| Keep guards side-effect free                                                                                                                                                                            | A child guard runs on every child navigation                                                                                                                                                                                                                                |
| Class decorator is lowercase `@uiroutes()`; metadata keys are `RouteKeys` and `RouteActivationHandlerKeys`                                                                                              | Mirrors ui-decorators; `UiRoutes` no longer exists                                                                                                                                                                                                                          |

### `blockOperations` rules

1. Route declares it (`[]` allowed, allows everything) -> own value wins over everything.
2. Route has a model (`model` / `page.model`) and its `@uiguard` has no `blockOperations` -> the
   route gets `blockOperations` = CRUD ops the model blocks (`@BlockOperations`, checked via
   `isOperationBlocked`); written only if at least one. Unregistered model name -> warning, skipped
   (pass the constructor to guarantee registration, L-115). A lazy loader `model` (otherwise always
   preferred) carries no metadata when the route is declared, so nothing is derived: declare
   `blockOperations` on the route, or use the eager form `model: XModel` plus
   `providers: [...XModel.ngxProviders]`.
3. Else it inherits from the parent route according to the effective `inheritKeys` mode.
4. Nothing anywhere -> no key -> everything allowed.

The resolved value remains at the route top level for the app guard and is copied to
`route.data.blockOperations`. `withComponentInputBinding` supplies the page's `blockOperations`
input, and the page removes blocked operations from list and CRUD UI globals. This only hides UI
actions; the app guard remains responsible for blocking direct URLs.

All CRUD routes are still generated. The guard blocks URLs, and the page hides blocked operations
from the UI.

The app guard remains the decision maker and reads `route.routeConfig` and `route.paramMap.get('operation')`; reference:
`src/app/pages/access/access.ts` (`appAccessGuard`).

The third `@uiguard` argument accepts either a bare function (the `canActivate` callback) or an
`IUiGuardSlots` object keyed by `canActivate`, `canActivateChild`, `canMatch`, and `canDeactivate`.
Route decorator interfaces live in `src/lib/engine/uidecorators/interfaces.ts`.

## Template side — `*visibleWhen`

```html
<section *visibleWhen>...</section>
<!-- requires = active route's requires -->
<button *visibleWhen="'reports.export'; else noExport">Export</button>
<button *visibleWhen="'x.manage'; operation: 'delete'; rule: 'owner'; data: row">Delete</button>
```

| Rule                                                                                                                     | Why                                           |
| ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------- |
| Pass data (`requires`), never a function                                                                                 | Logic stays in rules; no new reference per CD |
| Omitted `requires` -> the active route's `requires` (inherited at build time); omitted `operation` -> route `:operation` | Reuse the `@uiguard` declaration              |
| Omitted `rule` -> `default`; unknown name -> hidden + warning; no provider at all -> shown                               | App opts in; a typo fails closed              |
| Rules may return boolean, Promise or Observable; Observables toggle the view live                                        | Role changes propagate                        |

## Menu filtering — app-side auth handler

Menu generation from route metadata is built into the library (`buildMenuFromRoutes`, the menu
component's default builder, honors the route `menu` key). Access filtering is app-owned: declare
`provideDecafMenu({ handlers: { filter, refresh?, build? } })`. `filter(route)` receives each route
(`IDcfRouteOptions`, keys written by `@uiguard`) and hides the items it rejects; `refresh(refresh)`
subscribes to session changes and returns its unsubscribe function; `build(routes)` replaces the item
list. Demo reference: `appMenuFilter` in `src/app/pages/access/access.ts` (reads the route's `requires`).

**One policy.** The guard, the menu `filter` and the `default` access rule call the same app method,
so a hidden menu item, a denied URL and a hidden button never disagree. A denied guard returns a
`UrlTree` (`router.parseUrl(...)`), never navigates and returns `false`. Menu handlers and rules run
outside an injection context: when they need a service, provide `DECAF_MENU_CONFIG` / `ACCESS_RULES`
with `useFactory` + `deps` so they close over it. Full example and the
patterns to avoid: [references/examples.md §20a](references/examples.md#20a-one-policy-for-the-guard-the-menu-and-visiblewhen).
| Import `DcfVisibleWhenDirective` from its file, not a barrel, inside `src/lib/**` | L-058 / L-102 cycles |

## Rules — `provideDecafAccessRules`

Declare at app config, route `providers`, or component `providers`. Levels merge by name; the
nearest level wins per key, so a page only declares what it adds or overrides. Rule signature:
`(ctx: { requires, operation, route, data }) => boolean | Promise<boolean> | Observable<boolean>`.

Full examples (plain/CRUD/group routes, generated route objects, guard, three levels): [references/examples.md](references/examples.md).
Design rationale: `workdocs/ai/specs/.history/features/done-guard-decorator-2026-09-30/analysis-guard-decorator-2026-09-30.md`.

## Verification

- Spec the generated route objects (`toAngularRoutes`) for the keys you added.
- Browser: open the guarded URL with and without the grant; assert visible text, not element counts.
