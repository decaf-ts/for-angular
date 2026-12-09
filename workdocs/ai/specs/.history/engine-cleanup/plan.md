# Engine Cleanup

## Problem

A ponytail audit of `src/lib/engine` (2026-10-06) compared the local engine with the upstream `for-angular` engine. The user ruled on each finding; this plan carries only the approved changes so nothing is added and removed again later:

- `helpers.ts` (620 lines on 2026-10-07; 627 when audited) mixes the upstream-parity repository helpers (`getDbAdapterFlavour`, `getModelAndRepository`, about 150 lines) with the route transformation (about 470 lines). The route code deserves its own file.
- `provideIDcfRouteOptionss` is a bulk-rename casualty of commit `a883259`; the function was `provideDecafRoutes` (every earlier spec, handoff and analysis uses that name) and sits beside `provideDecafDbAdapter`, `provideDecafMenu` and the other `provideDecaf*` factories.
- `NgxRenderingEngine.getDecoratedOperation` reads `Metadata` directly while its siblings `hasListModel`, `resolveModelComponent` and `toItemDefinition` go through a reader. Its JSDoc, and that of `hasListModel` and `resolveModelComponent`, is in Portuguese, against the repo language rule.
- `NgxRenderingEngine.injectProviders` has zero callers and a no-op body (`runInInjectionContext(injector, () => {})`). It does not exist upstream.

**Baseline shift (2026-10-07, work done after this plan was written; the builder starts from the current tree, not from the 2026-10-06 audit):**

- `NgxRenderingEngine.modelSupport(model)` (`{ form, list }`) replaced the tri-state `hasListModel`, which survives as a thin wrapper used only by specs; `resolveOperation`, `resolveModelComponent`, the route `isCrud` in `helpers.ts` and the list read it. `NgxRenderingEngine.FORM_FALLBACK_TAG` serves a model with `@uilistmodel` and no `@uimodel`. The route code to move into `routes.ts` is therefore the CURRENT `helpers.ts` (620 lines, `isCrud` through `modelSupport`).
- `handlers`/`events` resolution, the `render` hook and the `@uionclick` click now live in `NgxRenderingEngine.bindRegistries`, with the helpers `resolveHandler`, `resolveEvent`, `writeRegistry` and `runRenderHooks` exported from the new `uidecorators/DecafComponent.ts` (a port of the ui-decorators `DecafComponent`, which `DcfBaseDirective` now extends). The engine plan must NOT touch them; their revert data is in the comment of `bindRegistries` (base logic at commit `0fbd6e9`).
- `materializeDefinition` keeps a node's own `model` (BUG-07-10-2026-03 model half); the operation half is still open.
- Still pending exactly as written below: `getDecoratedOperation` still reads `Metadata` directly and its JSDoc is still Portuguese (criteria 8-10); `injectProviders` is still dead (criterion 11); the route move and the provider rename have not started.

When this ships the engine reads all model decoration through the readers, the route code lives in `routes.ts`, the route provider carries its original name and dead code is parked behind a TODO, with the full suite, the library build, Storybook and every demo route behaving exactly as before.

## Flow

Pure refactor: no runtime path changes.

1. consumer `app.config.ts` -> `provideDecafRoutes(AppRoutes, options)` (renamed from `provideIDcfRouteOptionss`, `providers.ts`) -> `toAngularRoutes` (moved, `routes.ts`) -> Angular router
2. engine statics -> `NgxRenderingEngine.getDecoratedOperation` (exists) -> reader `uiModelOf` (exists, `uidecorators/readers.ts`) instead of a raw `Metadata.get`
3. `src/lib/engine/index.ts` barrel (exists) -> also re-exports `./routes`, so `public-apis.ts` exports the same symbols

`single module - src/lib/engine (+ src/app/app.config.ts for the renamed provider)`

## Impact

| Front       | What changes                                                                                                                                                                                                                                                                                    |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| domain      | existing term: `provideIDcfRouteOptionss` - renamed back to `provideDecafRoutes`; callers today: `src/app/app.config.ts`, `uidecorators/decorators.spec.ts`; doc mentions in `page.component.ts`, `decorators.ts`, `interfaces.ts`, `types.ts`                                                  |
| domain      | existing module: `engine/helpers` - route transformation symbols (`toAngularRoutes`, `DEFAULT_LIST_COMPONENT`, `absolutePath` and private helpers) move to `engine/routes`; direct importers: `providers.ts`, `helpers.spec.ts`, `uidecorators/decorators.spec.ts`, `src/app/AppRoutes.spec.ts` |
| stored data | nothing to migrate                                                                                                                                                                                                                                                                              |

## Relations

None - no stored-data shape change

## Surface

None - no route or HTTP boundary changes; the route table produced by `toAngularRoutes` must stay byte-identical (proven by the existing route specs)

## Landing

| One-way door                             | Literal shape                                                                                                                                                       | Alternative rejected                                                                                                                                                                        |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| public export name of the route provider | `export function provideDecafRoutes(routes: UiRouteSource, options: IDcfRoutesOptions = {}): EnvironmentProviders`; `provideIDcfRouteOptionss` is removed, no alias | keep a deprecated alias - the package is still the temporary `@saaskit/angular` with no published consumer of the misspelled name; an alias is dead weight                                  |
| module path of the route code            | `src/lib/engine/routes.ts` (spec `src/lib/engine/routes.spec.ts`), re-exported by `src/lib/engine/index.ts`                                                         | `src/lib/engine/uidecorators/routes.ts` - the transformation consumes `NgxRenderingEngine` and Angular routing, the uidecorators folder holds only decorators, readers, constants and types |

- Nothing else in this change is hard to reverse

## Criteria

### S1: route code in its own file (P1)

**Acceptance Criteria**

1. The route transformation (`toAngularRoutes`, `DEFAULT_LIST_COMPONENT`, `absolutePath`, `ROUTE_PASSTHROUGH_KEYS` and every private route helper) SHALL live in `src/lib/engine/routes.ts` and SHALL NOT remain in `helpers.ts`.
2. The file `helpers.ts` SHALL keep only `bindIfPresent`, `getDbAdapterFlavour` and `getModelAndRepository`, with no route-only import left.
3. The move SHALL copy the code verbatim from the CURRENT `helpers.ts` (which already carries the `modelSupport`-based `isCrud`): no logic, signature or JSDoc wording change beyond `@memberOf`/`@module` paths.
4. The barrel `src/lib/engine/index.ts` SHALL re-export `./routes`, so every symbol exported by `public-apis.ts` before the change is still exported.
5. The route spec file SHALL move with the code (`helpers.spec.ts` -> `routes.spec.ts`) with its tests unchanged.

**Independent test:** route specs green from the new path; export snapshot of the barrel unchanged.

### S2: provider name restored (P1)

**Acceptance Criteria**

6. The route provider SHALL be exported as `provideDecafRoutes` and `provideIDcfRouteOptionss` SHALL NOT appear anywhere under `src/`.
7. WHEN the demo app boots THEN it SHALL register its routes through `provideDecafRoutes` with the same options as before.

**Independent test:** provider spec green under the new name; grep for the old name empty.

### S3: decoration reading and dead code (P2)

**Acceptance Criteria**

8. The static `getDecoratedOperation` SHALL read the pinned operation through `uiModelOf(ctor)?.props?.operation` and SHALL return the same values as before for pinned, form-only, undecorated and unregistered models.
9. The file `NgxRenderingEngine.ts` SHALL contain no direct `Metadata.get` read of `@uimodel`/`@uilistmodel` metadata (`modelSupport`, `resolveModelComponent` and `toItemDefinition` already read through `uiModelOf`/`uiListModelOf`).
10. The JSDoc of `getDecoratedOperation` SHALL be in English, keeping its documented meaning (`hasListModel`, `modelSupport` and `resolveModelComponent` are already in English since 2026-10-07).
11. The static `NgxRenderingEngine.injectProviders` SHALL be commented out with a `TODO` naming why it is parked (no caller, no-op body, absent upstream), and imports used only by it SHALL be removed.
12. The interface `DynamicComponentEntry` SHALL stay: it types the component registry, `components()` and the definition `component` entry (upstream carries the same `{ constructor }` shape inline).

**Independent test:** engine statics spec green; grep proofs for the raw read and the parked method.

### S4: no regression (P1)

**Acceptance Criteria**

21. The full validation chain (`npm run test:all`: lint, unit suite, env patch, library build, Storybook build) SHALL pass with no new failure against the pre-change baseline.
22. WHEN each route declared in `src/app/AppRoutes.ts` at build time is opened in a browser (on 2026-10-07: `/login`, `/login-operation`, `/login-page`, `/login-component`, `/dashboard`, `/dashboard-builder`, `/model-builder`, `/reports`, `/Demos/listOnly`, `/Demos/formOnly`, `/Layouts/grid`, `/Layouts/flex`, `/handlers/classes`, `/handlers/property`, `/Categories` list, create, update, delete, `/list-only-demo`, `/Categories2`; the owner is still reorganizing the route files, so the builder re-reads the file) THEN it SHALL render like the pre-change baseline screenshot of the same route, with no new console error.

**Independent test:** delegated browser run capturing a before and after screenshot per route plus the console error list, reviewed by the orchestrator.

## Out of scope

| Excluded                                                                                                                                                                               | Why                                                                                                                                                                                                                                                                                                      |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| route engine and `uidecorators/` contents (audit items 1, 2)                                                                                                                           | user decision 2026-10-06: keep                                                                                                                                                                                                                                                                           |
| `RenderSession` simplification (item 4)                                                                                                                                                | the only removable part (`subscriptions`/`addSubscription`) is in the public `IDcfRenderSession` type and asserted by `login.page.spec.ts:255`; folding it into `addTeardown` also moves unsubscription after component destroy. About 15 lines saved for a public contract change - not "no regression" |
| `toLegacyOutput` / legacy `render()` (item 5)                                                                                                                                          | user is removing legacy pieces by hand                                                                                                                                                                                                                                                                   |
| `renderers` map and `resolveRenderDefinition` (item 6)                                                                                                                                 | feeds the route `views` per operation; cutting removes the per-operation component swap                                                                                                                                                                                                                  |
| replacing `readers.ts` model readers with ui-decorators' `Model.ui*` statics and collapsing the route readers                                                                          | blocked on a `@decaf-ts/utils` declaration-build bug (side-effect `import "./model"` not rewritten to `.d.mts`, so the `Model` augmentation never loads); open analysis `workdocs/ai/analisys/decaf-utils-dmts-side-effect-imports-2026-10-06.md`                                                        |
| decorators in `uidecorators/decorators.ts` and the route transformation logic                                                                                                          | user decision: keep (items 1, 2)                                                                                                                                                                                                                                                                         |
| `provideDecafPageTransition` / `DarkMode` / `Menu` placement (item 9)                                                                                                                  | user decision: later                                                                                                                                                                                                                                                                                     |
| `bindRegistries`, the `DecafComponent` port, `modelSupport` and the dead local handler API (`resolveEventHandlers`, the `hasListModel` wrapper, the `hydrate` unmapped-events warning) | the first three are done and covered by contract specs; the leftovers are tracked by TICKET-07-10-2026-03, not by this plan                                                                                                                                                                              |
| rerunning render hooks when an Ionic page is re-entered through the menu                                                                                                               | TICKET-07-10-2026-02                                                                                                                                                                                                                                                                                     |
| raw `Metadata` reads in `model.directive.ts` (`Metadata.properties`, `Metadata.type`, `@uichild` key) and the no-op `DcfPageComponent.injectProviders`                                 | outside the engine; tracked by this row (spec-linked finding) - the builder opens a TICKET for it when this spec closes                                                                                                                                                                                  |

## Assumptions

| Assumption                    | Chosen default                                                                                                                                                                                                                                                                                                                                                                                                             | Rationale                                                                 | Confirmed? |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ---------- |
| restored provider name        | `provideDecafRoutes`                                                                                                                                                                                                                                                                                                                                                                                                       | name before the `a883259` bulk rename, matches the `provideDecaf*` family | n          |
| alias for the old name        | none                                                                                                                                                                                                                                                                                                                                                                                                                       | unpublished temporary package                                             | n          |
| browser verification          | delegated agent with before/after screenshots, reviewed by the orchestrator                                                                                                                                                                                                                                                                                                                                                | user request 2026-10-06                                                   | y          |
| unit-suite baseline for AC 21 | 10 known failures on 2026-10-07: `layout-replica.spec` C16, `dashboard.page.spec` C26, `list.component.spec` (empty-state create action), `parent-component.directive.spec` (signal inputs), `product-grid-probe.spec` (temporary probe), `layout-replica.page.spec` C18-C20 and `AppRoutes.spec` login variants (the last two groups fail because the owner moved routes); "no new failure" is measured against this list | measured by the full suite on 2026-10-07                                  | n          |
| implementer                   | Codex `gpt-6-luna`, effort medium, run later                                                                                                                                                                                                                                                                                                                                                                               | user direction 2026-10-06: spec now, build another time                   | y          |

**Open questions:** none.

## Observable

| Surface     | Decision                         | Landing                                                                          |
| ----------- | -------------------------------- | -------------------------------------------------------------------------------- |
| demo routes | error state (new console errors) | AC 22                                                                            |
| demo routes | empty state / destructive action | n/a - a refactor adds no surface; existing ones are compared to baseline (AC 22) |
| public API  | removed export name              | AC 6 (Landing row 1)                                                             |

## Sources

- Ponytail audit of `src/lib/engine` and the user's per-item rulings, chat 2026-10-06.
- Upstream `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/engine` (reference-only): `helpers.ts` has only repository/logger helpers, no `injectProviders`, registry typed inline as `{ constructor }`.
- Engine work of 2026-10-07 (chat): contract specs in `src/lib/engine/contract/`, `workdocs/ai/skills/decaf-angular-renderer/references/decorators-engine-contract.md`, `workdocs/ai/project/instructions.md` Decisions, BUG-07-10-2026-02 (closed), BUG-07-10-2026-03 (model half fixed), TICKET-07-10-2026-01, -02, -03, `workdocs/ai/analisys/ui-decorators-list-item-props-leak-analysis.md`.
