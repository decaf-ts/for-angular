# Smart route guard decorators and key inheritance checks

Profile: light
Plan: `workdocs/ai/specs/smart-uiguard-slot-decorators/plan.md`

22 checks in 3 slices · 5 one-way doors · 0 blocking questions; 3 ticket decisions and 1 structural extension flagged for owner review.

Proof convention: each check ID prefixes a named `it('C<n>: ...')` case in the cited spec. Select its file with `--include=<spec-file glob>` and its named test with the builder's `--filter='C<n>:'` option. Do not use `-t` or direct `vitest` (`decaf-angular-testing/SKILL.md:13-24`). These are future build proofs; no source tests are run in this spec-only task.

## Checks

### S1 - Distinct native guard slots · 4 existing files · ~15 KB · ~12k tokens

**C1** - A field carrying `@uipage` plus all four `@uican*` decorators has five separate property metadata entries and four output guard slots with the corresponding one-element function arrays (AC 1; door 1).
Proof: `npx ng test app --no-watch --include='src/lib/engine/uidecorators/decorators.spec.ts' --filter='C1:'` — `C1: stacked slot metadata remains distinct` asserts the five keys and each route slot.

**C2** - `@uicanactivate(fn)` emits `canActivate: [fn]` and leaves the other three guard slots absent (AC 2).
Proof: `npx ng test app --no-watch --include='src/lib/engine/uidecorators/decorators.spec.ts' --filter='C2:'` — `C2: canActivate selects only its slot`.

**C3** - `@uicanactivatechild(fn)` emits `canActivateChild: [fn]` and leaves the other three slots absent (AC 3).
Proof: `npx ng test app --no-watch --include='src/lib/engine/uidecorators/decorators.spec.ts' --filter='C3:'` — `C3: canActivateChild selects only its slot`.

**C4** - `@uicanmatch(fn)` emits `canMatch: [fn]` and leaves the other three slots absent (AC 4).
Proof: `npx ng test app --no-watch --include='src/lib/engine/uidecorators/decorators.spec.ts' --filter='C4:'` — `C4: canMatch selects only its slot`.

**C5** - `@uicandeactivate(fn)` emits `canDeactivate: [fn]` and leaves the other three slots absent (AC 5).
Proof: `npx ng test app --no-watch --include='src/lib/engine/uidecorators/decorators.spec.ts' --filter='C5:'` — `C5: canDeactivate selects only its slot`.

**C6** - When `@uipage` and a slot decorator both define `canActivate`, the emitted route's array contains only the slot decorator's function (AC 6; door 1).
Proof: `npx ng test app --no-watch --include='src/lib/engine/uidecorators/decorators.spec.ts' --filter='C6:'` — `C6: slot decorator wins over page passthrough`.

**C7** - All four Angular callback types compile at their matching decorator, while a `CanMatchFn` and a `CanDeactivateFn` used for `@uicanactivate` produce compile errors; no test asserts a nominal difference between `CanActivateFn` and `CanActivateChildFn` (AC 7).
Proof: `npx tsc -p tsconfig.spec.json --noEmit && npx ng test app --no-watch --include='src/lib/engine/uidecorators/decorators.spec.ts' --filter='C7:'` — the type fixture uses `@ts-expect-error` on incompatible calls, so an unexpectedly accepted call fails the compiler; `C7: typed slot decorators are exported` checks the runtime surface.

### S2 - Key inheritance at every route level · 5 existing files · ~82 KB · ~33k tokens

**C8** - `@uiguard({ requires: 'reports.view', roles: ['reader'] })` writes both keys on the route and neither key in `data` (AC 8; door 2).
Proof: `npx ng test app --no-watch --include='src/lib/engine/uidecorators/decorators.spec.ts' --filter='C8:'` — `C8: app keys stay on routeConfig`.

**C9** - With omitted `herda`, each of `blockOperations`, `canActivate`, `canDeactivate`, `runGuardsAndResolvers`, and `requires` copies from parent to a declared child and to each of the three CRUD children, while `roles` does not (AC 9).
Proof: `npx ng test app --no-watch --include='src/lib/engine/uidecorators/decorators.spec.ts' --filter='C9:'` — `C9: default key table covers declared and CRUD children` iterates all five keys and all four child shapes.

**C10** - Under `herda: true`, `roles`, `namespaces`, and unknown `tenant` copy to a declared child and each of the three CRUD children (AC 10; door 3).
Proof: `npx ng test app --no-watch --include='src/lib/engine/uidecorators/decorators.spec.ts' --filter='C10:'` — `C10: true copies app keys through declared and CRUD children`.

**C11** - Under `herda: true`, none of the 12 structural keys or four Angular guard slots in Landing 5 copies its parent value to a child (AC 11; door 5).
Proof: `npx ng test app --no-watch --include='src/lib/engine/uidecorators/decorators.spec.ts' --filter='C11:'` — `C11: true excludes all 16 route-control keys` enumerates all keys; it checks absent keys, the child's own `path` and `data`, and independently generated or declared component/loading fields rather than expecting every structural property to be absent.

**C12** - `['roles', 'namespaces']` extends the effective list through a declared child and a grandchild; a sibling branch without that declaration does not gain either key (AC 12; door 3).
Proof: `npx ng test app --no-watch --include='src/lib/engine/uidecorators/decorators.spec.ts' --filter='C12:'` — `C12: array additions accumulate only in their subtree`.

**C13** - A child with `@uiguard({}, false)` under `herda: true` receives no parent-only `roles`, `namespaces`, or `tenant`; its grandchild receives none; an explicitly re-enabled lower route can pass its own selected key onward (AC 13; door 3).
Proof: `npx ng test app --no-watch --include='src/lib/engine/uidecorators/decorators.spec.ts' --filter='C13:'` — `C13: false resets before incoming copy and permits later opt in`.

**C14** - For inherited `requires`, `roles`, and `blockOperations`, a child's own `''`, `[]`, or other defined value respectively wins over the parent (AC 14).
Proof: `npx ng test app --no-watch --include='src/lib/engine/uidecorators/decorators.spec.ts' --filter='C14:'` — `C14: own values including empty values win`.

**C15** - The four `blockOperations` precedence cases emit respectively an own list, own `[]`, model list, and parent list, and a fifth case emits no key (AC 15).
Proof: `npx ng test app --no-watch --include='src/lib/engine/uidecorators/decorators.spec.ts' --filter='C15:'` — `C15: blockOperations precedence table` asserts all five outcomes and their CRUD leaves.

**C16** - A plain array route with `canActivate` on its parent still copies the same array reference to its child under the default list (AC 16).
Proof: `npx ng test app --no-watch --include='src/lib/engine/uidecorators/decorators.spec.ts' --filter='C16:'` — `C16: plain route arrays retain default inheritance`.

### S3 - Invalid config, migration, and durable guidance · 6 existing files · ~27 KB · ~25k tokens

**C17** - Each of `canActivate`, `canActivateChild`, `canMatch`, and `canDeactivate` inside `@uiguard` props causes route construction to throw `InternalError` naming that key (AC 17; door 4).
Proof: `npx ng test app --no-watch --include='src/lib/engine/uidecorators/decorators.spec.ts' --filter='C17:'` — `C17: native guard keys in props fail closed` is table-driven over all four names.

**C18** - `inheritKeys` inside `@uiguard` props causes route construction to throw `InternalError` naming `inheritKeys`, without emitting that key on a route (AC 18; doors 2 and 4).
Proof: `npx ng test app --no-watch --include='src/lib/engine/uidecorators/decorators.spec.ts' --filter='C18:'` — `C18: legacy inheritKeys fails closed`.

**C19** - The migrated demo route table still emits `reports.requires = 'reports.view'` and the `demos` route's `roles = ['unit.reader']`, `namespaces = ['unit']`, and one `canActivate` callback; its children receive `roles` and `namespaces` (AC 19).
Proof: `npx ng test app --no-watch --include='src/app/AppRoutes.spec.ts' --filter='C19:'` — `C19: migrated access declarations preserve demo route values`.

**C20** - The route-access skill explains all four `@uican*` names and `herda` modes; affected numbered examples use slot decorators and second-argument inheritance, with no embedded `inheritKeys` or guard-slot keys in `@uiguard` props (AC 20).
Proof: `npx ng test app --no-watch --include='src/lib/engine/contract/route-access-doc-contract.spec.ts' --filter='C20:'` — `C20: route access guidance contains the new contract` parses the skill and all 22 numbered example sections; it asserts the 14 affected sections (1, 3, 8-16, 18, 19, 22) contain no legacy declaration and the guide names each mode. This documentation contract spec is created during the build.

**C21** - The route-decorator README shows all four slot decorators, `@uiguard(props, herda?)`, the `true` exclusions, array accumulation, and `false` reset, without recommending embedded `inheritKeys` or guard slots in props (AC 21).
Proof: `npx ng test app --no-watch --include='src/lib/engine/contract/route-access-doc-contract.spec.ts' --filter='C21:'` — `C21: route decorator README matches emitted contract`.

**C22** - Only after the feature proofs and end-of-task validation gates pass, the ticket exists in artifact history and is absent from the active artifact directory (AC 22).
Proof: `test -f workdocs/ai/artifacts/.history/TICKET-09-10-2026-02-smart-uiguard-slot-decorators-and-key-in.md && test ! -e workdocs/ai/artifacts/TICKET-09-10-2026-02-smart-uiguard-slot-decorators-and-key-in.md` — run after the final move, and record preceding gate results in the builder report.

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| property metadata (5) | `uipage` C1 · `uicanactivate` C1 · `uicanactivatechild` C1 · `uicanmatch` C1 · `uicandeactivate` C1 | - |
| native guard slots (4) | `canActivate` C2 · `canActivateChild` C3 · `canMatch` C4 · `canDeactivate` C5 | - |
| inheritance modes (4) | omitted C9 · `true` C10/C11 · array C12 · `false` C13 | - |
| default inherited keys (5) | `blockOperations` C9 · `canActivate` C9 · `canDeactivate` C9 · `runGuardsAndResolvers` C9 · `requires` C9 | - |
| true-mode excluded route controls (16) | `path` C11 · `children` C11 · `loadComponent` C11 · `component` C11 · `loadChildren` C11 · `outlet` C11 · `resolve` C11 · `menu` C11 · `data` C11 · `redirectTo` C11 · `pathMatch` C11 · `providers` C11 · `canActivate` C11 · `canActivateChild` C11 · `canMatch` C11 · `canDeactivate` C11 | - |
| child shapes (4) | declared C9/C10 · CRUD `''` C9/C10 · CRUD `:operation` C9/C10 · CRUD `:operation/:modelId` C9/C10 | - |
| `blockOperations` outcomes (5) | own list C15 · own `[]` C15 · model C15 · parent C15 · absent C15 | - |
| rejected legacy/reserved props (5) | `canActivate` C17 · `canActivateChild` C17 · `canMatch` C17 · `canDeactivate` C17 · `inheritKeys` C18 | - |
| affected numbered guide examples (14) | 1 C20 · 3 C20 · 8 C20 · 9 C20 · 10 C20 · 11 C20 · 12 C20 · 13 C20 · 14 C20 · 15 C20 · 16 C20 · 18 C20 · 19 C20 · 22 C20 | - |
| Landing doors (5) | slot metadata C1/C6/C7 · legacy break C18/C19 · reset C13 · reserved props C17/C18 · true-mode boundary C11 | - |

- Boundary claims: C1-C6 and C8-C19 assert emitted `Route` objects through `toAngularRoutes`, not metadata alone; C7 asserts the compiler boundary.
- Documentation claims: C20-C21 assert the published guide text; passing behavior tests alone does not settle them.
- No other check claims more than the cases named in its proof.

## Swept

- validation: C7 (callback types), C17-C18 (reserved input errors).
- failure modes: C17-C18 (bad declarations throw at route construction).
- idempotency: n/a - route metadata is read into a fresh in-memory route tree; no retryable write exists.
- authorization: C8-C16 and C19 (keys on active route configs, with callback slots asserted by C1-C6); the app guard remains the decision maker.
- concurrency: n/a - route construction is synchronous and has no shared mutable request state.
- data lifecycle: n/a - no persisted data or migration.
- dependency failure: n/a - no new external dependency or remote call.
- state transitions: C9-C13 (effective inheritance mode across route levels, including reset).
- observability: C17-C18 (invalid config throws a named key); n/a for runtime metrics because no metric or log requirement is added.

## Handoff

The feature fits one builder under the skill's default 150k-token budget. Existing touched files total about 124 KB by `wc -c` (`decorators`, `constants`, `types`, `readers`, `routes`, decorator specs, app routes, skill, examples, README, and one route contract spec), or about 31k source tokens at 4 bytes/token. Allow about 25k for additional tests and doc-contract spec, 20k for implementation and docs, and 14k for validation and corrections: forecast ~90k tokens. S1 ~12k; S2 ~33k; S3 ~25k; shared reading/validation ~20k. Mechanism: one builder.

Before the ticket move, run the required end-of-task chain from `decaf-angular-testing/SKILL.md:26-43`: `npx tsc -p tsconfig.spec.json --noEmit && npx tsc -p tsconfig.lib.json --noEmit && npx ng lint lib && npx ng test app --no-watch && npm run docs`; also run its route contract subset, `npm run build:lib`, and `npm run storybook:build` as the skill requires (`decaf-angular-testing/SKILL.md:90-101`). Record each exit code. Run file-scoped proofs through the Angular builder using `--include=<spec-file glob>`; no `-t` flag. Then move the ticket to `.history/` as the final build step and run C22's path proof. This spec-only task does not perform those build actions.
