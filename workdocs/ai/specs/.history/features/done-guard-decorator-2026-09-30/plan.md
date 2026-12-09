# Route guard metadata (`@uiguard`) and `*visibleWhen` directive

## Problem

Apps built on this library need the access contract the ew-frontend uses
(`/home/demerson/development/pdm/pharmaledger/_ptp/workspace/ew-frontend/src/app/utils/types.ts:17`,
`RouteLike = Route & { roles, namespaces, menu, children, blockOperations }`): the app's own guard
(`ew-frontend/src/app/guards/auth.guard.ts:28-60`) reads those keys from `route.routeConfig`, and its
menu (`ew-frontend/src/app/components/menu/menu.component.ts:78-120`) walks the same route objects.
Today the route decorators cannot express that contract:

- `transformRoute` (`src/lib/engine/helpers.ts:319`) copies only `ROUTE_PASSTHROUGH_KEYS`
  (`helpers.ts:154`) plus `menu`, so `roles`, `namespaces`, `blockOperations` or any other app key is
  dropped.
- Generated CRUD children (`crudChildRoutes`, `helpers.ts:415`) carry only `{ path, loadComponent }`,
  so an app guard comparing `routeConfig.blockOperations` with the route's own `:operation` (as ew
  does) cannot work.
- The class decorator is `UiRoutes` (PascalCase), while every `@decaf-ts/ui-decorators` decorator is
  lowercase (`uimodel`, `uilayout`, `uihandlers`, `dashcomponent`). These decorators are meant to move
  into ui-decorators, so they must follow its pattern now.

Element-level visibility has the same gap: ew's `AppAllowedForDirective`
(`ew-frontend/src/app/directives/allowed-for.directive.ts`) renders the element, awaits a check, then
calls `nativeElement.remove()` (flash of forbidden content, component stays alive, no reaction to role
changes, hardwired to the app's `AuthService`, no else template).

Decision (user, 2026-09-30): the library owns **no access logic**. `@uiguard` only writes keys onto the
route object; the guard, the menu filtering and every rule live in the app. The directive calls rules
the app provides through DI.

## Flow

1. App route table `AppRoutes` (exists, will change) is decorated with `@uiroutes()` (door 4) and has fields carrying `@uipage({...})` and, optionally,
   `@uiguard({...})` (new, door 1) on the same field.
2. `@uiguard(config)` records `config` verbatim at `ui.properties.<prop>.uiguard`
   (`Decoration.for(RouteKeys.GUARD)`), next to `uipage`.
3. `toAngularRoutes` -> `uiPageConfigs` (exists, will change) reads each field's `uiguard` via
   `uiRouteDecorationOf(cls, prop, RouteKeys.GUARD)` (exists).
4. `transformRoute` (exists, will change) spreads every `uiguard` key at the top level of the
   generated route object and of each generated CRUD child (`''`, `:operation`,
   `:operation/:modelId`). Keys are not interpreted, filtered or renamed.
5. Angular router runs the app's `canActivate`/`canActivateChild` (functions from the `uiguard`
   config); the app guard reads `route.routeConfig.<key>` exactly as in ew.
6. In templates, the `*visibleWhen` directive (door 2), used as `requires; operation; rule; data; else`, resolves the named rule from the nearest `DECAF_ACCESS_RULES` (new, door 3)
   injector, calls it with `{ requires, operation, route, data }`, and creates the view only when the
   rule yields `true` (boolean, Promise or Observable; re-evaluated on each Observable emission).
7. Without an explicit `requires`, the directive uses the `requires` key of the current route's
   `uiguard` data (top-level `routeConfig.requires`) and the route `:operation` param.

## Impact

| Front | What changes |
| --- | --- |
| domain | new term `@uiguard` - free-shape route keys for the app guard; new term `requires` - the requirement value a rule evaluates; new term access rule - app function `(ctx) => boolean \| Promise \| Observable` |
| public API | `UiRoutes` renamed to `uiroutes` (breaking for `src/app/shell/AppRoutes.ts`, specs, READMEs, skills); `UiRouteKeys` becomes `RouteKeys` with `GUARD` added |
| route objects | every `uiguard` key appears on the route and on each CRUD child; existing routes without `@uiguard` are unchanged |
| docs | `analysis-guard-decorator-2026-09-30.md` rewritten to the decided design; `uidecorators/README.md`; new local skill `decaf-angular-route-access` |
| stored data | nothing to migrate |

## Relations

`None - no stored-data shape change`

## Surface

`None - nothing consumed outside`: no HTTP route or external API; the library API added here is listed under Landing.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| 1. `@uiguard` writes free keys at the top level of the route and of every CRUD child | `route = { ...route, ...guard }` and the same spread on each `crudChildRoutes` entry; no key whitelist | Putting the keys under `route.data`: rejected, ew's guard and menu read `route.routeConfig.roles` directly, so the minimum contract would break. A library-owned policy/guard (earlier analysis option A): rejected by the user, logic belongs to the app |
| 2. Structural directive `*visibleWhen`, value = data (`requires`), never a function | `TemplateRef` + `ViewContainerRef`; view created only on `true`; `else` template on `false` | Attribute directive removing `nativeElement` (ew): rejected, flashes content and leaves the component alive. Passing the rule function in the template: rejected, scatters logic and changes reference every cycle |
| 3. Named rules resolved through hierarchical DI with merge by name | `provideDecafAccessRules(rules)` = factory reading `inject(DECAF_ACCESS_RULES, { skipSelf: true, optional: true })` and returning `{ ...parent, ...rules }`; usable in app config, route `providers` (already in `ROUTE_PASSTHROUGH_KEYS`) and component `providers` | A single global function token: rejected, the user needs per-page rules. Replacing the whole map per level: rejected, a page would have to redeclare every app rule |
| 4. Lowercase `uiroutes`, `Decoration.for(...).define(...).apply()` for new decorators, `RouteKeys` constants | mirrors `ui-decorators/src/dashboard/decorators.ts:70` and `src/dashboard/constants` | Keeping `UiRoutes` PascalCase: rejected, diverges from every ui-decorators export |

### Library API

```ts
// src/lib/engine/uidecorators (framework agnostic, moves to ui-decorators later)
export function uiroutes(props?: Record<string, unknown>): ClassDecorator;
export function uipage<P = Record<string, unknown>>(config: UiPageConfig<P>): PropertyDecorator;
export function uiguard<G extends object = Record<string, unknown>>(config: G): PropertyDecorator;
export function uiGuardOf(cls: Constructor<unknown>, prop: string): Record<string, unknown> | undefined;

// src/lib/directives/visible-when.directive.ts (Angular)
export interface DecafAccessContext<R = unknown> {
  requires: R | undefined;
  operation?: string;
  route: ActivatedRouteSnapshot;
  data?: unknown;
}
export type DecafAccessRule = (ctx: DecafAccessContext) => boolean | Promise<boolean> | Observable<boolean>;
export type DecafAccessRules = Record<string, DecafAccessRule>;
export const DECAF_ACCESS_RULES: InjectionToken<DecafAccessRules>;
export function provideDecafAccessRules(rules: DecafAccessRules): Provider;
// selector: [visibleWhen]; inputs: visibleWhen (requires), visibleWhenOperation,
// visibleWhenRule (default 'default'), visibleWhenData, visibleWhenElse (TemplateRef)
```

## Criteria

### S1: lowercase `uiroutes` and `@uiguard` metadata (P1)

**Acceptance Criteria**

1. The system SHALL export `uiroutes` (lowercase) from `src/lib/engine/uidecorators` and SHALL NOT export `UiRoutes`; `toAngularRoutes` SHALL accept a class decorated with `@uiroutes()` and throw `InternalError` for an undecorated class
2. WHEN `@uiguard(config)` decorates a field THEN `uiGuardOf(cls, prop)` SHALL return `config` unchanged, stored at `ui.properties.<prop>.uiguard` beside `uipage`
3. The system SHALL implement `uiguard` with `Decoration.for(RouteKeys.GUARD).define({ decorator, args }).apply()` and SHALL keep the `uidecorators` folder free of `@angular/*` imports

**Independent test:** `uidecorators.spec.ts` decorating a fixture class and reading the metadata back.

### S2: guard keys on generated routes (P1)

**Acceptance Criteria**

4. WHEN a field has `@uiguard({ roles, namespaces, blockOperations, canActivate, anyAppKey })` THEN the generated route SHALL carry each key at its top level with the same value
5. WHEN the field also drives CRUD (model, no fixed operation) THEN each of the three generated CRUD children SHALL carry the same `uiguard` keys at its top level
6. WHEN the field has `children` THEN the `uiguard` keys SHALL be written on the group route only, not copied into the children (no implicit inheritance)
7. WHEN a field has no `@uiguard` THEN the generated route SHALL be identical to the output before this change

**Independent test:** `routes.spec.ts` / `app.routes.spec.ts` asserting the generated route objects.

### S3: `*visibleWhen` directive and access rules (P1)

**Acceptance Criteria**

8. WHEN the resolved rule returns `true` (sync, Promise or Observable) THEN the directive SHALL create the view; WHEN it returns `false` THEN it SHALL NOT create the view and SHALL render the `else` template if given
9. WHEN an Observable rule emits a new value THEN the directive SHALL create or destroy the view to match, without recreating it for repeated equal values
10. WHEN `rule` is omitted THEN the directive SHALL use the rule named `default`; IF the named rule does not exist THEN it SHALL NOT render and SHALL log a warning
11. IF no `DECAF_ACCESS_RULES` provider exists THEN the directive SHALL render the view (open by default)
12. The rule SHALL receive `{ requires, operation, route, data }`; WHEN `requires` is omitted THEN it SHALL be the current route's top-level `requires` key, and WHEN `operation` is omitted THEN it SHALL be the route `:operation` param
13. WHEN `provideDecafAccessRules` is declared at app, route and component levels THEN the component level SHALL see the merge by name, nearest level winning per key
14. WHEN the directive is destroyed THEN it SHALL unsubscribe from a pending Observable rule

**Independent test:** `visible-when.directive.spec.ts` with a host component, stub rules and a stub `ActivatedRoute`.

### S4: migration, docs and skill (P2)

**Acceptance Criteria**

15. The app route table `src/app/shell/AppRoutes.ts` SHALL use `@uiroutes()` and at least one route SHALL carry `@uiguard` with an app guard function and a `requires` key, demonstrating the contract
16. The system SHALL have zero references to `UiRoutes(` / `@UiRoutes` in `src/**` and `workdocs/ai/skills/**`
17. The docs `uidecorators/README.md` and `analysis-guard-decorator-2026-09-30.md` SHALL document `uiroutes`, `uiguard`, the RouteLike contract, the directive, named rules and the three declaration levels
18. A local skill `workdocs/ai/skills/decaf-angular-route-access/SKILL.md` SHALL exist describing when and how to use `@uiguard`, an app guard, `*visibleWhen` and `provideDecafAccessRules`, and SHALL be listed in `AGENTS.md` "Relevant Skills"

**Independent test:** grep + full suite + browser check of the guarded route and a `*visibleWhen` element.

## Out of scope

| Excluded | Why |
| --- | --- |
| A library guard or policy that decides access | User decision 2026-09-30: logic belongs to the app |
| Menu generation/filtering from route metadata | App-owned, like ew's menu component; a later feature if wanted |
| Merging the model's `@BlockOperations` into route `blockOperations` | Kept explicit; not requested |
| Moving the decorators into `@decaf-ts/ui-decorators` | Upstream repo is read-only here; shape is prepared for the move |
| Implicit inheritance of group `uiguard` keys into children | ew does not inherit either; the app guard reads each route |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Rule key name in context and route data | `requires` | user agreed 2026-09-30 | y |
| Directive selector | `[visibleWhen]` (no `decaf` prefix) | user agreed 2026-09-30 | y |
| Default rule name | `default` | simplest stable name | n |
| Unknown rule name | hide + `log.warn` | fail closed for a named rule that does not exist | n |
| No provider at all | show | the app opts in to access control | n |
| Directive file | `src/lib/directives/visible-when.directive.ts`, exported from the directives barrel and `public-apis.ts` | repo directive convention | n |
| Keys constant name | `RouteKeys` (replaces `UiRouteKeys`) | mirrors `DashKeys` | n |
| Readers file name | keep `readers.ts` | renaming adds churn with no behavior | n |
| Implementer | claudez (opus, effort medium) | user named it | y |

**Open questions:** none - all resolved or logged above.

## Observable

| Surface | Decision | Landing |
| --- | --- | --- |
| `*visibleWhen` element | hidden state renders nothing or the `else` template | door 2 |

`None - no new screen; the directive only gates existing elements`

## Sources

- `/home/demerson/development/pdm/pharmaledger/_ptp/workspace/ew-frontend/src/app/app.routes.ts` and `utils/types.ts` - the RouteLike contract to satisfy
- `workdocs/ai/specs/features/guard-decorator/analysis-guard-decorator-2026-09-30.md` - analysis, rewritten to this decision
- `/home/demerson/development/pdm/decaf/decaf-ts/ui-decorators/src/dashboard/decorators.ts` - decorator pattern to mirror
