# Unified Rendering Engine Remediation Plan

**Status:** Approved for delegated implementation
**Parent plan:** `workdocs/ai/specs/features/engine/plan.md`
**Branch:** `refs#1_newEngine`
**Implementer:** Claudez with `--model opus`
**Independent reviewer:** None, by explicit user decision. The orchestrating ZCode session performs the post-implementation acceptance audit.

---

## Problem Statement

The first unified-renderer implementation passes typechecking, lint, builds, Storybook, and 300 Angular tests, but it does not yet satisfy the parent plan's lifecycle, session-isolation, reactive-input, nested-selection, generic-event, parent-form, browser-parity, and documentation gates. Several current tests are shallow and pass despite the corresponding contract being broken.

This remediation must close every grounded audit finding without weakening, deleting, or skipping existing tests. The implementation is accepted only when the new discriminating tests fail against the current defects, pass after the fixes, and the complete parent-plan gate succeeds or an unrelated pre-existing infrastructure failure is isolated with evidence and no feature regression.

---

## User Stories

### US-R1 — Destroy one complete render tree

As a renderer consumer, I need destroying the root render session to destroy every engine-owned component reference, detached host, subscription, and form registration so that navigation and repeated rendering do not leak views or callbacks.

### US-R2 — Keep render sessions isolated

As an application with multiple renderer trees, I need each tree to retain its own injector, operation, model, parent properties, form state, and override policy so that one tree cannot affect another.

### US-R3 — React to every rendering input

As a template consumer, I need changes to operation, `ignoreOperation`, renderers, props, children, globals, and parent form to re-render the current tree so that a mounted renderer does not keep stale selection or execution state.

### US-R4 — Apply root selection policy to descendants

As a consumer using `ignoreOperation`, I need every descendant to use the default renderer during selection while still receiving the original operation, with the complete nested tree owned by one session.

### US-R5 — Bubble and clean up nested outputs generically

As a renderer host, I need outputs from any descendant to reach the root once without requiring fixture-specific forwarding, and destroying the tree must remove only subscriptions created by that session.

### US-R6 — Preserve form composition

As a composed-form consumer, I need a supplied `parentForm` to be used by the rendering tree rather than silently replaced by a new independent form.

### US-R7 — Match the upstream Login and Category behavior

As a maintainer, I need local Login and Category routes/interactions to match the upstream oracle so that fixture tests and browser checks validate real flows rather than a combined static showcase.

---

## Scope

Permitted production/test scope:

- `src/lib/engine/NgxRenderingEngine.ts`
- `src/lib/engine/types.ts`
- `src/lib/engine/NgxRenderingEngine.spec.ts`
- `src/lib/components/renderer/**`
- `src/lib/directives/base.directive.ts` and its spec only when required to remove duplicated generic hydration
- `src/lib/directives/renderable-component.directive.ts` and its spec only when required for compatible lifecycle/event cleanup
- `src/lib/services/NgxFormService.ts` and its spec only when required for `parentForm`/registry compatibility
- `src/app/engine-demo/**`
- `src/app/app.routes.ts`
- renderer-specific Storybook/demo artifacts if needed for browser acceptance
- `workdocs/ai/specs/features/engine/review-plan.md`
- `workdocs/ai/specs/features/engine/REPORT.md`

Forbidden:

- modifications to `/home/demerson/development/pdm/decaf/decaf-ts/for-angular`;
- modifications to `refs/ui-decorators`;
- dependency installation;
- remote git operations;
- unrelated cleanup in the already-dirty worktree;
- weakening, deleting, skipping, or replacing existing assertions merely to make the suite pass;
- exporting private fixtures through the production public API;
- creating compatibility selectors not required by a current local consumer.

---

## Out of Scope

- Porting the complete upstream production List, ListItem, CrudForm, Layout, or CrudField component families; this remediation fixes the unified engine and faithful private fixtures only.
- Rewriting ui-decorators metadata semantics or modifying `refs/ui-decorators`.
- Implementing the separately tracked modal migration.
- Adding per-node `ignoreOperation` overrides; the root session policy remains inherited.
- Pixel-perfect Ionic markup or screenshot parity; behavioral and accessibility-visible parity is the gate.
- Dependency upgrades or installations to repair the documentation toolchain.
- Cleanup of unrelated modified files already present in the working tree.
- Remote Git operations or publishing packages.

---

## Acceptance Requirements

### REV-01 — Session destroys owned component references

WHEN `RenderSession.destroy()` is called, THEN it SHALL unsubscribe every session-owned subscription, destroy every tracked `ComponentRef` in reverse creation order, remove the owned form registry entry, release tracked references, and remain idempotent.

Required proof:

- root and descendant `hostView.destroyed` become `true`;
- a second `destroy()` does not throw or repeat observable side effects;
- external subscribers to a component output remain valid because the renderer never calls `EventEmitter.unsubscribe()`;
- detached hosts/views/environment injectors created by the session are removed or destroyed.

### REV-02 — Injector and transient state are session-local

WHEN two trees render with different injectors, operations, models, parent props, and `ignoreOperation` values, THEN each tree SHALL resolve services and behavior from its own session and destroying one SHALL leave the other functional.

The shared dynamic-component registry may remain static. The current request injector must not be captured with `_injector ??=` and reused across sessions.

### REV-03 — Every selection/execution input is reactive

WHEN any of the following mounted renderer inputs changes, THEN the renderer SHALL destroy the old session and render a new tree with current values:

- model;
- explicit component;
- definition;
- operation;
- `ignoreOperation`;
- operation renderers;
- props;
- children;
- globals;
- parent form;
- projection-related input when applicable.

Required discrimination cases:

1. READ selects the READ-specific component, then toggling `ignoreOperation=true` selects the default component while both old and new selected components receive READ appropriately.
2. READ changing to UPDATE updates component selection and execution operation.
3. Props/globals changing after mount updates visible hydrated values.
4. Re-render destroys the prior session rather than accumulating trees.

### REV-04 — One session owns one nested tree

WHEN a root definition has descendants, THEN the same render session SHALL own root and descendant refs/subscriptions/form state. Descendants SHALL be resolved and materialized through the same engine recursion rather than by creating unrelated renderer sessions.

If a nested Angular renderer component remains necessary as an implementation detail, it must receive and reuse the parent session and must not create an independent session.

Required proof:

- a three-level tree has all refs tracked by one session;
- root destroy destroys all levels;
- no child form registry/session survives root destroy;
- deterministic parent/child DOM hierarchy is preserved.

### REV-05 — `ignoreOperation` is discriminated at descendant selection

GIVEN a descendant with a default renderer and a distinct READ-specific renderer:

- WHEN `ignoreOperation=false`, THEN READ SHALL select the descendant READ renderer;
- WHEN `ignoreOperation=true`, THEN READ SHALL select the descendant default renderer;
- in both cases, the selected descendant SHALL receive `operation=READ`.

A test that checks only delivery of READ without configuring competing descendant renderers does not satisfy this requirement.

### REV-06 — Generic descendant output bubbling

WHEN a grandchild emits a declared Angular output, THEN the root `DcfRendererComponent` SHALL emit one compatible event without requiring the intermediate fixture component to manually re-emit it.

WHEN the root session is destroyed, THEN later grandchild emissions SHALL not reach the root, while an independently attached external subscriber SHALL still receive the emitter's events until that external subscriber unsubscribes.

The engine/directive must never call `unsubscribe()` on the `EventEmitter` itself.

### REV-07 — Engine-owned hydration is single and consistent

WHEN the same dynamic property definition is applied to an ordinary standalone component and to a component extending `DcfBaseDirective`, THEN declared inputs, supported writable signals, supported public fields, handlers, and events SHALL resolve to equivalent final values.

Generic hydration must have one owner. `DcfBaseDirective.initialize()` must not reapply the same generic render props after the engine has hydrated them. Preserve the directive's domain lifecycle behavior, locale, handlers/events execution semantics, and initialization callbacks.

Required proof:

- ordinary vs Decaf fixture equality for input, signal, and field values;
- handler merge preserves existing and incoming keys;
- event merge preserves existing and incoming keys;
- no property is applied twice observably;
- existing directive specs continue passing.

### REV-08 — Unknown-property diagnostics identify the failure

WHEN a property cannot be mapped in development mode, THEN rendering SHALL remain non-fatal and the warning SHALL include both the property name and target component name.

### REV-09 — `parentForm` is honored

WHEN a render request supplies `parentForm`, THEN the tree SHALL use that form context instead of unconditionally creating an unrelated form. Controls produced by child definitions SHALL be reachable through the supplied parent context according to current `NgxFormService` conventions.

WHEN no parent form is supplied, THEN the engine MAY create and own a new form registry/session as before.

Required proof:

- supplied parent form identity or intended nested child identity is preserved;
- controls land in the expected parent path;
- destroying the child render does not remove a parent form it does not own;
- engine-owned form registries are still removed on destroy and exceptions.

### REV-10 — List fixture subscription teardown

WHEN `ListFixtureComponent` is destroyed, THEN its repository observation SHALL unsubscribe. Repository CREATE/UPDATE/DELETE events emitted afterward SHALL not mutate the destroyed list instance.

Prefer registering the observation in the owning render session when the architecture exposes that ownership; otherwise implement explicit Angular teardown in the fixture and test it.

### REV-11 — Login fixture matches the upstream oracle

The Login flow SHALL expose:

- route `/login`;
- username label, text input, initial value `User`, placeholder `Type your username`;
- password label, password input, initial value `Passd-123`, placeholder `Type your password`;
- visible action text `LOGIN`, not `CREATE`;
- invalid submit blocks success effects;
- valid mock submit requests success feedback and navigates to `/dashboard`.

The fixture/form must derive the action label from the configured action/handler contract instead of blindly using the CRUD operation label.

### REV-12 — Category routes match the upstream oracle

The local demo SHALL expose equivalent routes/interactions:

- `/model/CategoryModel` with empty and deterministic populated fixture states;
- CREATE action navigating to `/model/CategoryModel/create/`;
- CREATE form with Category name, period options/default `all`, description, BACK, and CREATE;
- `id` and `createdAt` absent during CREATE;
- item operation context capable of READ/UPDATE/DELETE navigation or event behavior required by the fixture contract.

A single `/engine-demo` page showing all fixtures simultaneously does not satisfy this requirement. It may remain as a showcase only if the contract routes also exist.

### REV-13 — Browser differential gate is executable

The local routes SHALL support browser assertions equivalent to the upstream oracle using roles, labels, placeholders, visible text, routes, and console errors. Do not gate on Ionic internal HTML or pixel equality.

Required smoke checks:

1. Login valid submit reaches `/dashboard`.
2. Category empty state shows `No data found` and CREATE.
3. Category populated state renders mapped items.
4. Category CREATE route shows the expected fields/actions and hidden fields remain absent.
5. No new browser console error appears in these flows.

### REV-14 — Documentation gate is resolved or correctly isolated

The mandatory `npm run docs` gate SHALL pass. Because the observed failure is an `npm` peer-resolution conflict triggered by `decaf build --docs` attempting to install `better-docs@2.7.3` against React 18, investigate the existing project-supported docs path without installing dependencies or weakening npm safety.

If the failure is demonstrably unrelated to this feature and cannot be corrected inside the permitted scope without dependency changes, record exact evidence in `REPORT.md` and leave the feature verdict blocked rather than claiming full completion. Do not use `--force` or `--legacy-peer-deps` as the fix.

### REV-15 — Full compatibility gate

All parent-plan requirements remain applicable. Existing tests must not decrease from the audited baseline of 47 files and 300 tests. All production exports remain stable, and private fixtures remain excluded from the package.

---

## Implementation Tasks

### T1 — Correct session resource ownership and injector isolation

**Files:** `src/lib/engine/NgxRenderingEngine.ts`, `src/lib/engine/types.ts`, `src/lib/engine/NgxRenderingEngine.spec.ts`

**Requirements:** REV-01, REV-02

**Work:**

- track/destroy component refs and detached resources;
- remove transient injector reuse;
- make router/service resolution session-safe without breaking existing public engine behavior;
- add distinct-injector and host-view destruction tests.

**Gate:** targeted engine specs plus spec/lib typecheck.

### T2 — Make renderer inputs reactive

**Files:** `src/lib/components/renderer/renderer.component.ts`, `src/lib/components/renderer/renderer.component.spec.ts`

**Requirements:** REV-03

**Work:**

- make every render-affecting input an effect dependency;
- ensure old session teardown precedes replacement;
- add post-mount operation, override, props, and globals transition tests.

**Gate:** renderer component specs plus typecheck.

### T3 — Unify recursive ownership and descendant selection

**Files:** engine renderer sources, renderer fixture sources/specs

**Requirements:** REV-04, REV-05

**Work:**

- ensure child materialization reuses the root session;
- apply the same selection rule recursively;
- add descendant default-vs-READ renderer discrimination;
- prove one-session ownership and root teardown.

**Gate:** engine and renderer nested specs.

### T4 — Implement generic nested outputs and teardown

**Files:** engine/renderer sources and specs; `renderable-component.directive.ts` only if needed for compatible cleanup

**Requirements:** REV-06

**Work:**

- subscribe to outputs for every materialized node;
- route descendant events to the root sink;
- eliminate fixture-specific forwarding as a requirement;
- remove any `EventEmitter.unsubscribe()` behavior from the new renderer path and correct legacy directive behavior if it violates external subscribers;
- add real-emitter external-subscriber discrimination tests.

**Gate:** nested event specs and existing directive specs.

### T5 — Finish hydration ownership and parent-form support

**Files:** engine, base directive, form service, and corresponding specs only as required

**Requirements:** REV-07, REV-08, REV-09

**Work:**

- prevent duplicate generic hydration;
- prove ordinary/Decaf equivalence and handlers/events merges;
- strengthen diagnostics assertion;
- consume `parentForm` with explicit ownership semantics;
- preserve existing `NgxFormService` behavior and intentional local divergences.

**Gate:** engine, base directive, form directive, and form service specs plus typecheck.

### T6 — Fix fixture lifecycle and Login parity

**Files:** renderer testing fixtures/specs and local route/demo files

**Requirements:** REV-10, REV-11

**Work:**

- clean repository observation;
- render LOGIN action from action contract;
- add `/login` flow and dashboard navigation outcome;
- keep fixtures private.

**Gate:** fixture specs and browser Login smoke.

### T7 — Add Category contract routes and browser flow

**Files:** app routes/demo/fixture hosts and relevant renderer fixture specs

**Requirements:** REV-12, REV-13

**Work:**

- add Category list and CREATE routes;
- wire empty/populated fixture states and create navigation;
- preserve deterministic tests;
- verify upstream-equivalent fields and hidden values.

**Gate:** Category specs and browser Category smoke.

### T8 — Close repository gates and report

**Files:** only files necessary to resolve in-scope gate failures plus `workdocs/ai/specs/features/engine/REPORT.md`

**Requirements:** REV-14, REV-15

**Work:**

- execute complete gate;
- investigate docs without dependency installation or unsafe npm flags;
- record commands, counts, browser evidence, deviations, token/cost/duration data;
- do not claim completion while any required gate remains red.

**Gate:** full validation chain below.

---

## Execution Order

```text
T1 -> T2 -> T3 -> T4 -> T5 -> T6 -> T7 -> T8
```

The tasks are sequential because they modify shared renderer/engine state and tests use mutable global component/form registries. Do not run implementation tasks in parallel.

---

## Validation Gates

### Quick gate

```bash
npx tsc -p tsconfig.spec.json --noEmit && \
npx tsc -p tsconfig.lib.json --noEmit && \
npx ng test app --no-watch
```

### Mandatory full gate

```bash
npx tsc -p tsconfig.spec.json --noEmit && \
npx tsc -p tsconfig.lib.json --noEmit && \
npx ng lint lib && \
npx ng test app --no-watch && \
npm run docs
```

Additional package/UI gates:

```bash
npm run build:lib && \
npm run build:app && \
npm run build:app:prod && \
npm run format:check && \
npm run storybook:build
```

### Test-count gate

- Baseline: 47 passing test files, 300 passing tests.
- Final count must be greater than the baseline because new discriminating tests are mandatory.
- Zero failed, skipped, focused, pending, or silently removed tests.

### Browser gate

Compare local routes to the running upstream oracle at `http://localhost:8110/`:

- `/login`;
- `/model/CategoryModel`;
- `/model/CategoryModel/create/`.

Use browser roles, labels, placeholders, input values/types, visible actions, route transitions, and console errors.

---

## Test Adequacy Requirements

The implementation must add tests that would fail under each audited defect:

| Fault injected or restored                   | Test must fail because                                     |
| -------------------------------------------- | ---------------------------------------------------------- |
| Remove `ComponentRef.destroy()`              | root/descendant host views remain alive                    |
| Reintroduce first-injector static capture    | second session resolves the wrong scoped service           |
| Wrap render inputs in `untracked()`          | mounted operation/override/props transition stays stale    |
| Create child sessions independently          | root session ref count/teardown misses descendants         |
| Ignore descendant `ignoreOperation`          | READ-specific child appears instead of default child       |
| Subscribe only to root outputs               | grandchild event never reaches root                        |
| Call `EventEmitter.unsubscribe()`            | external subscriber stops receiving events                 |
| Re-enable duplicate `parseProps()` hydration | Decaf fixture receives duplicate/different final state     |
| Ignore `parentForm`                          | child control is absent from supplied parent context       |
| Omit list teardown                           | repository event mutates destroyed fixture                 |
| Derive Login action from CREATE              | button shows CREATE instead of LOGIN                       |
| Remove local contract routes                 | browser smoke cannot reach equivalent Login/Category flows |

No criterion is complete without exact `file:line` assertion evidence in `REPORT.md`.

---

## Assumptions & Open Questions

| Item                     | Decision                                                                                                                                                                                         |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Independent reviewer     | None, explicitly requested by the user. ZCode performs acceptance after Claudez exits.                                                                                                           |
| Harness/model            | Claudez with `--model opus`.                                                                                                                                                                     |
| Existing dirty files     | Preserve all unrelated changes; never reset, restore, stash, or commit them.                                                                                                                     |
| Commits                  | Do not create commits during this delegated repair because the working tree contains unrelated pre-existing changes unless the orchestrator later explicitly authorizes a clean commit boundary. |
| Docs dependency conflict | Investigate and report honestly; no dependency install and no force/legacy-peer workaround.                                                                                                      |
| Browser access           | Use existing local/upstream servers when available; do not create/edit persistent app data or settings.                                                                                          |

**Open questions:** none. If implementation discovers an ambiguity, apply the safest compatible choice and flag it in the required completion summary.

---

## Requirement Traceability

| Requirement | Task   | Required evidence                                                     |
| ----------- | ------ | --------------------------------------------------------------------- |
| REV-01      | T1     | root/descendant refs destroyed and idempotent cleanup assertions      |
| REV-02      | T1     | distinct injector/session isolation assertions                        |
| REV-03      | T2     | post-mount operation/override/props/globals transition assertions     |
| REV-04      | T3     | one-session nested ref ownership and teardown assertions              |
| REV-05      | T3     | competing descendant renderer selection assertions                    |
| REV-06      | T4     | real grandchild emitter, external subscriber, post-destroy assertions |
| REV-07      | T5     | ordinary-vs-Decaf hydration and merge assertions                      |
| REV-08      | T5     | warning text contains property and target assertions                  |
| REV-09      | T5     | supplied parent form ownership/path assertions                        |
| REV-10      | T6     | post-destroy repository event assertion                               |
| REV-11      | T6     | Login fixture and browser route assertions                            |
| REV-12      | T7     | Category list/create route and field assertions                       |
| REV-13      | T6, T7 | browser role/route/console evidence                                   |
| REV-14      | T8     | docs command result and root-cause evidence                           |
| REV-15      | T8     | complete command log, increased test count, exports/fixture exclusion |

---

## Completion Boundary

The remediation is complete only when:

1. every REV requirement has exact test/browser evidence;
2. all newly added tests are discriminating rather than call-count or not-throwing placeholders;
3. the complete nested tree belongs to and is destroyed by one session;
4. operation selection and execution remain separate at root and descendant levels;
5. Login and Category flows are reachable through equivalent local routes;
6. the full gate passes, or the implementation explicitly reports a still-blocking unrelated docs infrastructure failure without claiming success;
7. `REPORT.md` contains files changed, command results, test counts, browser evidence, decisions, remaining blockers, and caveman-stats token/cost/duration data;
8. the orchestrating ZCode audit accepts the implementation before any second Claudez delegation begins.
