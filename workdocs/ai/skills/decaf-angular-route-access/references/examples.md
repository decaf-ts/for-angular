# Route access — examples

Every case shows the declaration and the generated route object. `data`, `loadComponent` and `menu`
are omitted unless they matter. Rules: `workdocs/ai/specs/.history/features/done-guard-decorator-2026-09-30/analysis-guard-decorator-2026-09-30.md` §6.

Shared fixtures used below:

```ts
export const AppNamespaces = { COMPANY: 'company', UNIT: 'unit' } as const;
export const AppRoles = {
  COMPANY_ADMIN: 'company.admin',
  UNIT_READER: 'unit.reader',
  UNIT_WRITER: 'unit.writer',
} as const;

@model() @BlockOperations([OperationKeys.DELETE]) class AccountModel extends Model {}   // entity rule
@model() class ProductModel extends Model {}                                             // no block
```

Plain route arrays start with `DEFAULT_INHERIT_KEYS`: `blockOperations`, `canActivate`, `canDeactivate`, `runGuardsAndResolvers`, `requires`. An omitted `@uiguard` second argument defaults to `true`.

The third `@uiguard` argument accepts a bare function as `canActivate`, or an object keyed by
Angular guard slot. The `@uicanactivate`, `@uicanactivatechild`, `@uicanmatch`, and
`@uicandeactivate` decorators delegate to `@uiguard` with their callback in the matching slot.

## 1. Simple route with a guard

```ts
@uipage({ path: 'reports' })
@uiguard({ requires: 'reports.view' })
@uicanactivate(appGuard)
reports!: ReportsPage;
```
```ts
{ path: 'reports', requires: 'reports.view', canActivate: [appGuard] }
```
`appGuard` runs once.

## 2. CRUD route without `@uiguard`

```ts
@uipage({ path: 'products', model: 'ProductModel' })
products!: DcfPageComponent;
```
```ts
{ path: 'products', children: [{ path: '' }, { path: ':operation' }, { path: ':operation/:modelId' }] }
```
No keys anywhere: everything allowed.

## 3. CRUD route with `canActivate` (default inheritance)

```ts
@uipage({ path: 'products', model: 'ProductModel' })
@uicanactivate(appGuard)
products!: DcfPageComponent;
```
```ts
{
  path: 'products', canActivate: [appGuard],
  children: [
    { path: '',                    canActivate: [appGuard] },
    { path: ':operation',          canActivate: [appGuard] },
    { path: ':operation/:modelId', canActivate: [appGuard] },
  ],
}
```
Direct URL `/products/update/7`: 2 runs (parent + leaf). Switching list → create: 1 run (leaf).

## 4. Model `@BlockOperations` reaches the route

```ts
@uipage({ path: 'accounts', model: 'AccountModel' })
accounts!: DcfPageComponent;
```
```ts
{
  path: 'accounts', blockOperations: ['delete'],                       // from the model
  children: [
    { path: '',                    blockOperations: ['delete'] },
    { path: ':operation',          blockOperations: ['delete'] },
    { path: ':operation/:modelId', blockOperations: ['delete'] },
  ],
}
```

## 5. Route overrides the model

```ts
@uipage({ path: 'archive', model: 'AccountModel' })
@uiguard({ blockOperations: [OperationKeys.CREATE, OperationKeys.UPDATE] })
archive!: DcfPageComponent;
```
```ts
{ path: 'archive', blockOperations: ['create', 'update'], children: [ /* 3 × blockOperations ['create','update'] */ ] }
```
`delete` is allowed here: the route declaration replaces the model's.

## 6. Empty array allows everything

```ts
@uipage({ path: 'accounts-admin', model: 'AccountModel' })
@uiguard({ blockOperations: [] })
accountsAdmin!: DcfPageComponent;
```
```ts
{ path: 'accounts-admin', blockOperations: [], children: [ /* 3 × blockOperations [] */ ] }
```

## 7. Fixed operation (no CRUD expansion)

```ts
@uipage({ path: 'my-account', model: 'AccountModel', operation: OperationKeys.UPDATE, modelId: 'me' })
myAccount!: DcfPageComponent;
```
```ts
{ path: 'my-account', blockOperations: ['delete'] }      // model rule still written; no children
```

## 8. `canActivateChild` (Angular applies it to every child)

```ts
@uipage({ path: 'products', model: 'ProductModel' })
@uicanactivatechild(appGuard)
products!: DcfPageComponent;
```
```ts
{ path: 'products', canActivateChild: [appGuard], children: [{ path: '' }, { path: ':operation' }, { path: ':operation/:modelId' }] }
```
1 run per navigation, always on the child (sees `:operation`). The app guard remains the access decision maker.

## 9. `canDeactivate` on the form leaves (unsaved changes)

```ts
@uipage({ path: 'products', model: 'ProductModel' })
@uicandeactivate(unsavedChangesGuard)
products!: DcfPageComponent;
```
```ts
{ path: 'products', canDeactivate: [unsavedChangesGuard], children: [ /* 3 × canDeactivate [unsavedChangesGuard] */ ] }
```
Effective on the leaves (they hold the component); harmless on the componentless parent.

## 10. `runGuardsAndResolvers` follows `canActivate`

```ts
@uipage({ path: 'products', model: 'ProductModel' })
@uiguard({ runGuardsAndResolvers: 'always' })
@uicanactivate(appGuard)
products!: DcfPageComponent;
```
```ts
{
  path: 'products', canActivate: [appGuard], runGuardsAndResolvers: 'always',
  children: [ /* 3 × canActivate [appGuard], runGuardsAndResolvers 'always' */ ],
}
```
Query-param-only navigations (`?page=2`) re-run the guard on the leaf.

## 11. Array inheritance adds app keys (company / unit)

```ts
@uipage({ path: 'units', model: 'ProductModel' })
@uiguard({ namespaces: [AppNamespaces.UNIT], roles: [AppRoles.UNIT_READER, AppRoles.UNIT_WRITER] }, ['roles', 'namespaces'])
@uicanactivate(appGuard)
units!: DcfPageComponent;
```
```ts
{
  path: 'units', namespaces: ['unit'], roles: ['unit.reader', 'unit.writer'], canActivate: [appGuard],
  children: [ /* 3 children inherit roles, namespaces and the default-list keys */ ],
}
```
The array adds keys to the inheritance list, which accumulates down descendants. Guard callbacks use their slot decorators.

## 12. Omitted mode inherits every eligible key

```ts
@uipage({ path: 'units', children: UnitRoutes })
@uiguard({ roles: [AppRoles.UNIT_READER] })
units!: unknown;
```
With omitted `inheritKeys`, `roles` and every other eligible key descend to `UnitRoutes`. Use
`@uiguard({ roles: [AppRoles.UNIT_READER] }, ['roles'])` to restrict inheritance to the effective
default list plus `roles`; use `false` to reset inheritance.

## 13. Group with declared children

```ts
@uipage({ path: 'company', children: CompanyRoutes })
@uiguard({ namespaces: [AppNamespaces.COMPANY] }, ['namespaces'])
@uicanactivate(companyGuard)
company!: unknown;

@uiroutes()
class CompanyRoutes {
  @uipage({ path: 'settings' })
  settings!: SettingsPage;

  @uipage({ path: 'billing' })
  @uiguard({ requires: 'billing.view' })
  billing!: BillingPage;
}
```
```ts
{
  path: 'company', namespaces: ['company'], canActivate: [companyGuard],
  children: [
    { path: 'settings', namespaces: ['company'], canActivate: [companyGuard] },
    { path: 'billing', namespaces: ['company'], canActivate: [companyGuard], requires: 'billing.view' },
  ],
}
```
The child inherits defaults plus `namespaces`; its own `requires` wins.

## 14. Child resets inherited keys

```ts
@uipage({ path: 'company', children: CompanyRoutes })
@uiguard({ roles: ['company.admin'] }, true)
company!: unknown;

@uiroutes()
class CompanyRoutes {
  @uipage({ path: 'public' })
  @uiguard({}, false)
  public!: unknown;
}
```
The `public` route receives none of `company`'s inherited keys. Its descendants also start with an
empty inherit list, until a lower route explicitly chooses an array or `true` mode.

## 15. Child overrides a value

```ts
@uipage({ path: 'company', children: CompanyRoutes })
@uiguard({ namespaces: ['company'] }, ['namespaces'])
company!: unknown;

@uiroutes()
class CompanyRoutes {
  @uipage({ path: 'public' })
  @uiguard({ namespaces: [] })
  public!: unknown;
}
```
```ts
{ path: 'public', namespaces: [] }
```
The child's own value wins, including an empty array.

## 16. Array inheritance accumulates down three levels

```ts
@uipage({ path: 'company', children: UnitRoutes })
@uiguard({ namespaces: ['company'] }, ['namespaces'])
company!: unknown;

@uiroutes()
class UnitRoutes {
  @uipage({ path: 'units', children: AccountRoutes })
  @uiguard({ roles: ['unit.reader'] }, ['roles'])
  units!: unknown;
}
```
The account leaf inherits `namespaces` from company and `roles` from units, plus defaults. A
sibling subtree keeps its own effective list.

## 17. Model wins over the parent's `blockOperations`

```ts
@uipage({ path: 'company', children: CompanyRoutes })
@uiguard({ blockOperations: [OperationKeys.CREATE] })
company!: unknown;

class CompanyRoutes {
  @uipage({ path: 'accounts', model: 'AccountModel' })              // model blocks delete
  accounts!: DcfPageComponent;

  @uipage({ path: 'products', model: 'ProductModel' })              // model blocks nothing
  products!: DcfPageComponent;
}
```
```ts
{
  path: 'company', blockOperations: ['create'],
  children: [
    { path: 'accounts', blockOperations: ['delete'], children: [ /* 3 × ['delete'] */ ] },   // own → model
    { path: 'products', blockOperations: ['create'], children: [ /* 3 × ['create'] */ ] },   // → parent
  ],
}
```

## 18. Group gate with `canActivateChild` and leaf data keys

```ts
@uipage({ path: 'unit', children: UnitRoutes })
@uiguard({ namespaces: [AppNamespaces.UNIT] }, ['namespaces'])
@uicanactivatechild(unitGuard)
unit!: unknown;
```
`canActivateChild` stays on `unit` (Angular runs it for every descendant); `namespaces` descends so
the app guard can read it from the activated child's `routeConfig`.

## 19. Redirect with a guard

```ts
@uipage({ path: '', redirectTo: 'company', pathMatch: 'full' })
@uicanactivate(appGuard)
root!: unknown;
```
```ts
{ path: '', redirectTo: 'company', pathMatch: 'full', canActivate: [appGuard] }
```
Written as declared; Angular ignores `canActivate` on a redirect route (it never activates).

## 20. The app guard (company / unit)

```ts
type AppRouteLike = Route & { roles?: string[]; namespaces?: string[]; blockOperations?: string[]; requires?: string };

export const appGuard: CanActivateFn & CanActivateChildFn = (route) => {
  const { roles, namespaces, blockOperations, requires } = (route.routeConfig ?? {}) as AppRouteLike;
  const operation = route.paramMap.get('operation');
  if (operation && blockOperations?.includes(operation)) return inject(Router).parseUrl('/');
  return inject(AuthService).isAllowed({ roles, namespaces, requires }, operation);
};
```
Side-effect free: it may run once per level.

### 20a. One policy for the guard, the menu and `*visibleWhen`

The guard, the menu filter and the access rules call the same service method, so a hidden menu item, a denied URL and
a hidden button never disagree. A denied navigation returns a `UrlTree`; the target page shows the message.

```ts
// src/app/guards/app.guard.ts
type AppRouteLike = Route & { roles?: string[]; blockOperations?: string[] };

export const appGuard: CanActivateFn & CanActivateChildFn = async (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const { roles, blockOperations } = (route.routeConfig ?? {}) as AppRouteLike;
  const operation = route.paramMap.get('operation');
  if (!(await auth.isLoggedIn())) return router.parseUrl('/login');
  if (operation && blockOperations?.includes(operation)) return router.parseUrl('/notice?reason=unavailable');
  return (await auth.isAllowed({ roles }, operation)) ? true : router.parseUrl('/notice?reason=forbidden');
};

// src/app/app.config.ts (providers)
{
  provide: DECAF_MENU_CONFIG,
  useFactory: (auth: AuthService): IDecafMenuConfig => ({
    handlers: {
      filter: (route) => auth.isAllowed({ roles: (route as AppRouteLike).roles }),
      refresh: (refresh: () => void) => {
        const sub = auth.sessionChange$.subscribe(() => refresh());
        return () => sub.unsubscribe();
      },
    },
  }),
  deps: [AuthService],
},
{
  provide: ACCESS_RULES,
  useFactory: (auth: AuthService): AccessRules => ({
    default: ({ route, operation }) => auth.isAllowed({ roles: (route as AppRouteLike | undefined)?.roles }, operation),
  }),
  deps: [AuthService],
},
```

Menu handlers and access rules run later, outside an injection context, so `inject()` inside them throws. When
they need a service, provide `DECAF_MENU_CONFIG` / `ACCESS_RULES` with `useFactory` + `deps` as above; the handlers
close over the service. Never reach for a global injector (`getDbAdapterEnvInjector()`, `NgxRenderingEngine.environment`).
Handlers that need no service use the shortcuts `provideDecafMenu({ handlers })` and `provideDecafAccessRules(rules)`;
a route or component level still uses `provideDecafAccessRules`, which merges over the app-level rules.

Do not:

- Keep per-navigation state on a root guard class (`this.operation = ...`): concurrent navigations overwrite it.
- Default a missing `blockOperations` to `[DELETE]` in the guard. No key means everything is allowed; declare the
  block on the route or the model (`@BlockOperations`).
- Navigate, log out or show a toast inside the guard and then return `false`: return a `UrlTree` instead.
- Call `canActivate` from `canActivateChild` on the same route: the check runs twice per navigation.
- Put a guard named `canActivateChild` in the `@uicanactivate` slot: name each function after the slot it fills.

## 21. `*visibleWhen`

```ts
// app.config.ts — app level
provideDecafAccessRules({
  default: ({ requires, operation }) => inject(AuthService).isAllowed({ requires }, operation),
  owner: ({ data }) => inject(AuthService).userId() === (data as { createdBy?: string })?.createdBy,
  company: ({ requires }) => inject(AuthService).hasNamespace(AppNamespaces.COMPANY) && !!requires,
})

// route level — adds/overrides for one route subtree
@uipage({ path: 'company', children: CompanyRoutes, providers: [provideDecafAccessRules({ default: companyRule })] })

// component level — adds one rule for this page only
@Component({ providers: [provideDecafAccessRules({ beta: () => inject(Flags).isOn('beta') })] })
```
```html
<section *visibleWhen>...</section>                                         <!-- requires = active route's requires -->
<button *visibleWhen="'reports.export'">Export</button>                     <!-- explicit requirement -->
<button *visibleWhen="'unit.write'; operation: 'update'">Edit</button>      <!-- explicit operation -->
<button *visibleWhen="null; rule: 'owner'; data: account">Delete</button>   <!-- record-level rule -->
<a *visibleWhen="'company.admin'; rule: 'company'; else noAdmin">Admin</a>  <!-- named rule + else -->
<ng-template #noAdmin><span>Restricted</span></ng-template>
<div *visibleWhen="null; rule: 'beta'">New export</div>                     <!-- component-level rule -->
```
- Rule returning an Observable: the element follows each emission (login, role change).
- Unknown rule name: hidden + warning. No `provideDecafAccessRules` anywhere: shown.

## 22. Guard run count summary

| Declaration | Direct URL to a CRUD leaf | Child switch |
| --- | --- | --- |
| `@uicanactivate(appGuard)` on a CRUD route (default inheritance) | 2 | 1 |
| `@uicanactivate(appGuard)` on a group + CRUD child (3 levels) | 3 | 1 |
| `@uicanactivatechild(appGuard)` on the CRUD route | 1 | 1 |
| `@uiguard({}, false)` on an intermediate level | receives no inherited keys; resets descendants | — |
