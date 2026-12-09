# Route guard metadata and visibleWhen checks

Profile: light
Plan: `workdocs/ai/specs/features/guard-decorator/plan.md`

## Intent

20 checks in 4 slices · 4 one-way doors · 0 open, of which 0 block

## Checks

### S1 - lowercase uiroutes and uiguard metadata · 6 files · ~25 KB · ~7k

**C1** - `uiroutes` is exported lowercase, `UiRoutes` is not, and `toAngularRoutes` accepts a `@uiroutes()` class (plan AC 1)
Proof: `ng test app --include='**/uidecorators.spec.ts' --filter 'uiroutes lowercase'`

**C2** - `toAngularRoutes` throws `InternalError` for a class without `@uiroutes()` (plan AC 1)
Proof: `ng test app --include='**/uidecorators.spec.ts' --filter 'rejects a class without uiroutes'`

**C3** - `uiGuardOf(cls, prop)` returns the `@uiguard` config unchanged, stored at `ui.properties.<prop>.uiguard` beside `uipage` (plan AC 2)
Proof: `ng test app --include='**/uidecorators.spec.ts' --filter 'uiguard records config beside uipage'`

**C4** - `uiguard` is built with `Decoration.for(RouteKeys.GUARD)` and the `uidecorators` folder has no `@angular/*` import in non-spec files (plan AC 3)
Proof: `grep -rn "Decoration.for(RouteKeys.GUARD)" src/lib/engine/uidecorators/decorators.ts && ! grep -rln "@angular/" src/lib/engine/uidecorators --include=*.ts --exclude=*.spec.ts`

### S2 - guard keys on generated routes · 3 files · ~20 KB · ~6k

**C5** - Every `@uiguard` key (roles, namespaces, blockOperations, canActivate and an arbitrary app key) appears at the top level of the generated route with the same value (plan AC 4)
Proof: `ng test app --include='**/routes.spec.ts' --filter 'uiguard keys on the route'`

**C6** - Each of the three generated CRUD children carries the same `@uiguard` keys at its top level (plan AC 5)
Proof: `ng test app --include='**/routes.spec.ts' --filter 'uiguard keys on crud children'`

**C7** - A group field with `children` gets the `@uiguard` keys on the group route only; its children do not inherit them (plan AC 6)
Proof: `ng test app --include='**/routes.spec.ts' --filter 'uiguard keys not inherited by children'`

**C8** - A field without `@uiguard` produces the same route as before (existing route specs unchanged and green) (plan AC 7)
Proof: `ng test app --include='**/routes.spec.ts' --filter 'route without uiguard unchanged'`

### S3 - visibleWhen directive and access rules · 4 files · ~30 KB · ~9k

**C9** - A rule returning `true` (sync, Promise, Observable) creates the view (plan AC 8)
Proof: `ng test app --include='**/visible-when.directive.spec.ts' --filter 'renders when rule allows'`

**C10** - A rule returning `false` creates no view and renders the `else` template when given (plan AC 8)
Proof: `ng test app --include='**/visible-when.directive.spec.ts' --filter 'hides and renders else when rule denies'`

**C11** - An Observable rule toggles the view on each new value and does not recreate it for repeated equal values (plan AC 9)
Proof: `ng test app --include='**/visible-when.directive.spec.ts' --filter 'reacts to observable rule'`

**C12** - Omitted `rule` uses `default`; an unknown rule name hides the view and logs a warning (plan AC 10)
Proof: `ng test app --include='**/visible-when.directive.spec.ts' --filter 'default and unknown rule'`

**C13** - Without any `DECAF_ACCESS_RULES` provider the view renders (plan AC 11)
Proof: `ng test app --include='**/visible-when.directive.spec.ts' --filter 'renders without rules provider'`

**C14** - The rule receives `{ requires, operation, route, data }`; omitted `requires` comes from the route's top-level `requires` key and omitted `operation` from the `:operation` param (plan AC 12)
Proof: `ng test app --include='**/visible-when.directive.spec.ts' --filter 'rule context from inputs and route'`

**C15** - App, route and component `provideDecafAccessRules` merge by name, nearest level wins per key (plan AC 13)
Proof: `ng test app --include='**/visible-when.directive.spec.ts' --filter 'hierarchical rules merge by name'`

**C16** - Destroying the directive unsubscribes a pending Observable rule (plan AC 14)
Proof: `ng test app --include='**/visible-when.directive.spec.ts' --filter 'unsubscribes on destroy'`

### S4 - migration, docs and skill · 8 files · ~25 KB · ~6k

**C17** - `AppRoutes` uses `@uiroutes()` and one route carries `@uiguard` with an app guard function and a `requires` key (plan AC 15)
Proof: `ng test app --include='**/app.routes.spec.ts' --filter 'guarded route carries uiguard keys'`

**C18** - No `UiRoutes(` / `@UiRoutes` reference remains in `src/**` or `workdocs/ai/skills/**` (plan AC 16)
Proof: `! grep -rnE "@UiRoutes|UiRoutes\(" src workdocs/ai/skills`

**C19** - README and analysis document uiroutes, uiguard, the RouteLike contract, the directive, named rules and the three declaration levels (plan AC 17)
Proof: `grep -c "uiguard" src/lib/engine/uidecorators/README.md workdocs/ai/specs/features/guard-decorator/analysis-guard-decorator-2026-09-30.md && grep -l "visibleWhen" src/lib/engine/uidecorators/README.md workdocs/ai/specs/features/guard-decorator/analysis-guard-decorator-2026-09-30.md && grep -l "provideDecafAccessRules" workdocs/ai/specs/features/guard-decorator/analysis-guard-decorator-2026-09-30.md`

**C20** - Local skill `decaf-angular-route-access` exists and is listed in `AGENTS.md` Relevant Skills (plan AC 18)
Proof: `test -f workdocs/ai/skills/decaf-angular-route-access/SKILL.md && grep -n "decaf-angular-route-access" AGENTS.md`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| rule return kinds (3) | sync C9 · Promise C9 · Observable C9, C11 | - |
| rule outcome (2) | allow C9 · deny C10 | - |
| rule resolution (3) | default C12 · named unknown C12 · no provider C13 | - |
| context sources (4) | requires input C14 · requires from route C14 · operation input C14 · operation from route C14 | - |
| declaration levels (3) | app C15 · route C15 · component C15 | - |
| route kinds (4) | plain C5 · CRUD children C6 · group C7 · no uiguard C8 | - |

- Claims naming an input or route key: C5, C6, C14 - each proof crosses the transform or directive boundary

## Swept

- validation: C12 (unknown rule name)
- failure modes: C10 (deny), C13 (no provider)
- idempotency: C11 (equal values do not recreate the view)
- authorization: n/a - the library holds no authorization logic by design; rules are app code
- concurrency: C11 (Observable emissions over time)
- data lifecycle: n/a - no persisted data
- dependency failure: C12 (missing rule)
- state transitions: C11 (visible <-> hidden)
- observability: C12 (warning on unknown rule)

## Handoff

Implementer: claudez (`claude --settings ~/.claude/__providers__/zai.json`), model `opus`, effort `medium`, `--permission-mode auto` - user named it.

Session: aecd8997 (copy of 8ddcef09 after round-1 resume; resume with the full sessionId from `claude agents --json`).

Budget: S1 ~7k + S2 ~6k + S3 ~9k + S4 ~6k = ~28k, one builder.
