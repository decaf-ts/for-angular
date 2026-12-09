# Smart route guard decorators and key inheritance

## Problem

Route authors currently put Angular guard callbacks and application access keys in one free-shape `@uiguard` object. The route builder copies that object onto the route and carries only a fixed or manually extended key list to children. A custom access key can therefore disappear on a CRUD leaf, while an accidental guard-slot key is accepted without validation. There is no way to reset an ancestor's inheritance choice. The ticket gives no incident count or adoption target (ticket:9-40).

After this change, a route author selects each Angular guard slot with its own decorator, declares application access keys separately, and chooses default, named, all-safe-key, or reset inheritance for a subtree.

## Flow

This reuses the existing property metadata scheme, `uiRouteDecorationOf`, `toAngularRoutes`, and the app-owned guard instead of adding an access policy to the library (`uidecorators/decorators.ts:20-45`, `uidecorators/readers.ts:76-106`, `routes.ts:76-97`, `app/pages/access/access.ts:35-45`).

1. Decorated fields enter `uidecorators/decorators.ts` (exists), which records `@uipage`, `@uiguard`, and each `@uican*` under distinct property keys.
2. `uidecorators/readers.ts` (exists) reads the field's metadata into `routes.ts` (exists), which applies each guard callback to its matching Angular route slot as a one-element array.
3. `routes.ts` (exists) validates `@uiguard` props, builds the route's own access keys and model-derived `blockOperations`, then copies allowed parent keys according to the effective inheritance mode to declared and generated CRUD children.
4. Out: `AppRoutes.ts` (exists) supplies migrated declarations; the app guard (exists) continues reading the active `route.routeConfig`.

## Impact

| Front | What changes |
| --- | --- |
| public API | Four lowercase decorators join the `uidecorators` barrel, which is re-exported by `engine/index.ts:20`. `@uiguard(props, herda?)` replaces embedded `inheritKeys` and guard-slot props (`uidecorators/decorators.ts:36-45`). |
| route contract | `DEFAULT_INHERIT_KEYS` contains `blockOperations`, `canActivate`, `canDeactivate`, `runGuardsAndResolvers`, and `requires` (`uidecorators/constants.ts:34-40`). Default behavior remains; `true` and `false` add explicit modes. |
| app declarations | `AppRoutes.ts:44` declares `requires`; `AppRoutes.ts:169-174` also actively declares `canActivate`, `roles`, `namespaces`, and `inheritKeys`. Commented access examples are at `AppRoutes.ts:224-229`. Thus the ticket's “one live call site” at ticket:32 is outdated. |
| tests and docs | Existing metadata and inheritance tests are in `uidecorators/decorators.spec.ts:82-129,749-1010`; route contract specs live under `engine/contract/` (`decaf-angular-testing/SKILL.md:90-94`). Update `decaf-angular-route-access/SKILL.md:17-28`, its `references/examples.md:22-361` (22 numbered cases today, not the ticket's 13), and `uidecorators/README.md:29-92`. |
| stored data | Nothing to migrate; the metadata and route objects are built in memory. |

## Relations

None - no stored-data shape change.

## Surface

None - no network route is added or changed. The consumed TypeScript decorator and Angular `Route` contracts are recorded in Landing.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| 1. Public slot metadata | `@uicanactivate(fn: CanActivateFn)`, `@uicanactivatechild(fn: CanActivateChildFn)`, `@uicanmatch(fn: CanMatchFn)`, `@uicandeactivate<T>(fn: CanDeactivateFn<T>)` record one function under distinct property metadata keys `RouteKeys.CAN_ACTIVATE = 'uicanactivate'`, `CAN_ACTIVATE_CHILD = 'uicanactivatechild'`, `CAN_MATCH = 'uicanmatch'`, and `CAN_DEACTIVATE = 'uicandeactivate'`. `toAngularRoutes` writes only the corresponding `Route.canActivate`, `canActivateChild`, `canMatch`, or `canDeactivate` as `[fn]`; a slot decorator wins over the same slot in `@uipage` passthrough. | A tuple or one mixed `@uiguard` object: the metadata key and route slot would again be chosen by a string in a shared object, and stacking could overwrite. |
| 2. Legacy form (ticket decision 1; recommended break and migrate) | Keep one-argument `@uiguard({ requires: 'x' })` for app keys; remove `inheritKeys` and Angular guard slots from its accepted props. Migrate every active in-repo legacy declaration and test to the second argument or per-slot decorator; no deprecated overload for mixed legacy objects. | A deprecated overload retaining mixed objects: it leaves two accepted ways to attach Angular callbacks and delays removal of the collision hazard. |
| 3. Inheritance reset (ticket decision 2; recommended reset) | `@uiguard(props, herda?: true \| false \| readonly string[])`: omitted keeps the effective inherited mode (initially `DEFAULT_INHERIT_KEYS`); an array adds its names to the accumulated list; `true` selects all eligible parent route keys for descendants; `false` blocks the incoming parent copy at that route and resets its descendants to an empty inherit list until a lower route explicitly selects another mode. The mode never appears on `Route`. | Treating `false` as “do not pass my keys further” only: the reset route would still receive the ancestor keys that the author meant to stop. |
| 4. Reserved props (ticket decision 3; recommended throw) | `@uiguard` props may contain app access keys, including `requires`, `roles`, `namespaces`, and `blockOperations`. If props contain `canActivate`, `canActivateChild`, `canMatch`, or `canDeactivate`, route construction throws `InternalError` naming the key. The old `inheritKeys` prop also fails rather than leaking onto the route. | Warn and ignore: an access typo could be silently accepted while the intended guard never runs. |
| 5. All-key boundary | For `herda: true`, copy every defined parent route key except `path`, `children`, `loadComponent`, `component`, `loadChildren`, `outlet`, `resolve`, `menu`, `data`, `redirectTo`, `pathMatch`, `providers`, and all four Angular guard slots. `loadChildren` and `outlet` extend the ticket's structural exclusion list because `routes.ts:37-52` forwards them as route structure. A child's own defined value wins; arrays and objects are copied by reference, matching `routes.ts:91-96`. | Applying the ticket list literally without `loadChildren` and `outlet`: an inherited loader or outlet would change child matching or activation. |

DECISION FLAGGED FOR REVIEW: break and migrate mixed legacy `@uiguard` objects vs retain a deprecated overload — one canonical guard-slot path prevents the old collision and all current in-repo uses can be migrated.

DECISION FLAGGED FOR REVIEW: `false` resets inheritance before the child receives parent keys vs only stopping propagation below the child — the ticket's opt-out must work on the child itself.

DECISION FLAGGED FOR REVIEW: throw `InternalError` for guard-slot keys in `props` vs warn and ignore — failing at route construction makes an access mistake observable.

DECISION FLAGGED FOR REVIEW: also exclude `loadChildren` and `outlet` in `true` mode vs copy them under the ticket's literal list — both are forwarded structural route fields (`routes.ts:37-52`).

The four Angular function types provide slot-specific signatures where the signatures differ. `CanActivateFn` and `CanActivateChildFn` have the same structural call shape, so typing alone cannot reject one when passed to the other's decorator; the explicit decorator name is the slot selector. The compile-time proof must reject incompatible signatures, not claim nominal separation that TypeScript cannot supply (ticket:13-19).

## Criteria

### S1: Route authors select distinct guard slots (P1)

Each decorator records a separate field entry and the router receives one callback in the selected slot.

**Acceptance Criteria**

1. WHEN all four `@uican*` decorators and `@uipage` decorate one field THEN the system SHALL retain five distinct metadata keys and emit one route with the four corresponding guard slots, each equal to its declared `[fn]`.
2. WHEN `@uicanactivate(fn)` decorates a route THEN the system SHALL set `canActivate` to `[fn]` and no other guard slot.
3. WHEN `@uicanactivatechild(fn)` decorates a route THEN the system SHALL set `canActivateChild` to `[fn]` and no other guard slot.
4. WHEN `@uicanmatch(fn)` decorates a route THEN the system SHALL set `canMatch` to `[fn]` and no other guard slot.
5. WHEN `@uicandeactivate(fn)` decorates a route THEN the system SHALL set `canDeactivate` to `[fn]` and no other guard slot.
6. WHEN a slot is declared both through `@uipage` passthrough and a `@uican*` decorator THEN the system SHALL use the decorator's `[fn]` in that slot.
7. WHEN an incompatible `CanMatchFn` or `CanDeactivateFn` is passed to `@uicanactivate` in a type fixture THEN the TypeScript spec project SHALL reject the assignment; valid functions for each slot SHALL compile.

**Independent test:** metadata assertions and a `toAngularRoutes` output assertion for a stacked field; a compile fixture covers signatures.

### S2: Application keys descend by a declared mode (P1)

The route builder preserves existing defaults and adds broad inheritance and a reset boundary.

**Acceptance Criteria**

8. WHEN `@uiguard({ requires: 'reports.view', roles: ['reader'] })` decorates a field THEN the system SHALL place both keys on the declaring route's top level, not in `data`.
9. WHEN no `herda` is declared THEN the system SHALL copy only the five `DEFAULT_INHERIT_KEYS` from a parent to declared and generated CRUD children when those values are defined.
10. WHEN `herda` is `true` THEN the system SHALL copy every defined eligible app key, including `roles`, `namespaces`, and an unknown `tenant`, to declared and generated CRUD children.
11. WHEN `herda` is `true` THEN the system SHALL omit the 16 structural and guard-slot keys named in Landing 5 from inherited children, even when the parent declares them.
12. WHEN `herda` is `['roles', 'namespaces']` THEN the system SHALL add those keys to the inherited list at every descendant level while leaving sibling subtrees on their own list.
13. WHEN a child below `herda: true` declares `@uiguard({}, false)` THEN the system SHALL receive none of the ancestor's eligible keys and SHALL pass no inherited key to its own descendants until a lower route chooses a mode.
14. WHEN a child declares its own value for an inherited key, including `[]` or `''`, THEN the system SHALL keep that value instead of the parent's value.
15. WHEN a model and parent both provide `blockOperations` THEN the system SHALL choose own `@uiguard` value (including `[]`), otherwise model blocks, otherwise parent, otherwise no key.
16. WHEN a plain route array contains parent and child routes THEN the system SHALL preserve its existing default-list inheritance without requiring decorators.

**Independent test:** structural route assertions over class children, plain children, and all three generated CRUD paths; check modes and precedence at each level.

### S3: Invalid declarations fail and consumers learn the new contract (P1)

Bad configuration is rejected, current examples compile conceptually, and the ticket closes only after the build succeeds.

**Acceptance Criteria**

17. IF `@uiguard` props contain any of the four native guard-slot names THEN the system SHALL throw `InternalError` at route construction with the offending key in the message.
18. IF `@uiguard` props contain legacy `inheritKeys` THEN the system SHALL throw `InternalError` at route construction with `inheritKeys` in the message.
19. WHEN the demo route table is migrated THEN the system SHALL produce the same `requires`, `roles`, `namespaces`, and `canActivate` route values that its active declarations currently produce (`AppRoutes.ts:44,169-174`).
20. The project SHALL document the new decorators, all four inheritance modes, reset behavior, guard-slot rejection, and the app-owned guard boundary in both the route-access skill and its examples; affected examples SHALL no longer use guard slots or `inheritKeys` inside `@uiguard` props.
21. The project SHALL update the library route-decorator README to match the new public API and inheritance behavior.
22. WHEN all feature proofs and required validation gates pass THEN the builder SHALL move the source ticket to `workdocs/ai/artifacts/.history/` as the final build step.

**Independent test:** invalid-config route specs, the demo route spec, a documentation consistency check, and a final local path check after the build gate.

## Out of scope

| Excluded | Why |
| --- | --- |
| A library-owned authentication guard, role policy, or menu filter | The app owns access decisions (`decaf-angular-route-access/SKILL.md:12-15,60-66`). |
| Changing `*visibleWhen` or named access rules | They consume the resulting route keys but do not select Angular guard slots (`decaf-angular-route-access/SKILL.md:44-73`). |
| Nominal distinction between `CanActivateFn` and `CanActivateChildFn` | Their structural call shapes do not supply one; a branded wrapper would change Angular's callback API. |
| Duplicate decorators targeting the same slot | The ticket specifies one decorator per slot, not composition of multiple callbacks in one slot. |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| The owner has not answered the ticket's three open questions | Use Landing 2-4 defaults pending review | The user requested a complete proposed spec with decision flags; no implementation is authorized here. | n |
| A lower route after `false` can re-enable inheritance | Its explicit array starts from the empty list; `true` selects eligible keys again | This makes reset useful without permanently disabling descendants. | n |
| Existing `@uipage` and plain-route native guard passthrough remains | Keep their current behavior; `@uican*` wins only on its decorated field | `routes.ts:37-52` currently forwards those fields, and removing this path exceeds the ticket. | n |

**Open questions:** none - the three ticket choices and the structural exclusion extension have proposed defaults flagged in Landing for owner review.

## Observable

| Surface | Decision | Landing |
| --- | --- | --- |
| TypeScript decorator API | Names, callback parameters, metadata separation, compile-time limits | AC 1-7 |
| Angular `Route` output | Guard slots, own-key precedence, inheritance modes and model blocks | AC 8-16 |
| Invalid route declaration | Error shape and timing | AC 17-18 |
| Route-access documentation | Structure, examples, and next step for consumers | AC 20-21 |
| Network API, screen states, rate limits, or destructive UI | n/a - this change has no request handler or new screen | n/a - no such surface exists |

## Sources

- `workdocs/ai/artifacts/TICKET-09-10-2026-02-smart-uiguard-slot-decorators-and-key-in.md:9-57` - requested behavior, three open choices, and final ticket move.
- `src/lib/engine/routes.ts:37-52,76-97,321-340` and `src/lib/engine/uidecorators/constants.ts:10-40` - present route output and inheritance contract.
- `workdocs/ai/LESSONS.md:170-176` - metadata collision precedent L-181.
