# Engine Remediation Report (REV-01 … REV-15, T1 … T8)

> Date: 2026-09-20
> Branch: `refs#1_newEngine` (worktree `worktree-engine-remediation` under `.claude/worktrees/engine-remediation`)
> Executed per `workdocs/ai/specs/features/engine/review-plan.md` under the parent plan
> `workdocs/ai/specs/features/engine/plan.md`.

## Execution

| Field         | Value                                                                                                                                                                   |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Harness       | `claudez`                                                                                                                                                               |
| Model         | `opus`                                                                                                                                                                  |
| Tokens / cost | Not available in-session: no `caveman-stats` skill or cost tool is installed in this environment. Left unreported rather than fabricated.                               |
| Duration      | 2026-09-20, single working day. Post-compaction segment (T4 tail → T8): ~19:36–20:10 BRT. T1–T3 ran earlier the same day (exact wall-clock lost to context compaction). |
| Skills        | `spec-driven` (Execute phase), tasks tracked T1–T8 sequentially                                                                                                         |

## Commands and results

| Command                                  | Result                                                                                                                        |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `npx tsc -p tsconfig.spec.json --noEmit` | PASS                                                                                                                          |
| `npx tsc -p tsconfig.lib.json --noEmit`  | PASS                                                                                                                          |
| `npx ng lint lib`                        | PASS (0 errors, 0 warnings)                                                                                                   |
| `npx ng test app --no-watch`             | PASS — 47 files / 319 tests (baseline 47/300 → +19 tests net)                                                                 |
| `npm run build:lib`                      | PASS                                                                                                                          |
| `npm run build:app`                      | PASS                                                                                                                          |
| `npm run build:app:prod`                 | PASS                                                                                                                          |
| `npm run storybook:build`                | PASS (`dist/storybook/lib`)                                                                                                   |
| `npm run format:check`                   | PASS except pre-existing `workdocs/ai/specs/features/engine/claudez-remediation-prompt.md` (orchestrator input, out of scope) |
| `npm run docs`                           | **BLOCKED** (pre-existing, see Blockers)                                                                                      |

## Requirements evidence

| REV                                                        | Evidence                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| REV-01 legacy `render()` keeps tree alive                  | `src/lib/engine/NgxRenderingEngine.ts` — legacy `render()` untracks the root ref (ownership transfers to the caller's container) then destroys the session (form registry removed). Tests: `NgxRenderingEngine.spec.ts` 'keeps the legacy render tree alive after render() returns'; 'destroys the tracked component reference and drops the owned form registry'.                                                                                                                                                                                                               |
| REV-02 `ignoreOperation` selection-only, inherited         | `NgxRenderingEngine.ts` (`resolveRenderDefinition`, `materializeDefinition` per-node selection). Tests: 'applies the session override to descendant definition selection (REV-05)'; renderer spec 're-renders when ignoreOperation toggles after mount and still delivers READ'.                                                                                                                                                                                                                                                                                                 |
| REV-03 renderer re-renders on every input change           | `src/lib/components/renderer/renderer.component.ts` — render effect reads all inputs. Tests: describe 'reactive rendering inputs (REV-03)' (operation, ignoreOperation, props, globals, no tree accumulation).                                                                                                                                                                                                                                                                                                                                                                   |
| REV-04 one session per nested tree                         | `rendering.types.ts` `RenderSession`; engine injects `session` input into session-aware components. Test: 'owns the whole nested tree with one session and destroys every level (REV-04)'.                                                                                                                                                                                                                                                                                                                                                                                       |
| REV-05 descendant selection honors session policy          | `materializeDefinition` consults `fieldDef.renderers` + session operation/override per node. Test: 'applies the session override to descendant definition selection (REV-05)'.                                                                                                                                                                                                                                                                                                                                                                                                   |
| REV-06 generic output bubbling, no `emitter.unsubscribe()` | `NgxRenderingEngine.bindEvents` called for every materialized node (`NgxRenderingEngine.ts`), session `sink` consumed by root renderer (`renderer.component.ts` `attachSink`); all fixture forwarding removed (`testing/fixture-components.ts`: no `childEvent`, `itemEvent`, nested `listenEvent` forwarding). Tests: engine 'routes every materialized node output to the session sink (REV-06)'; 'keeps external emitter subscribers valid across session teardown'; renderer 'bubbles a grandchild event exactly once to the output and to an external subscriber (REV-06)'. |
| REV-07 single hydration ownership                          | `NgxRenderingEngine.hydrate` tracks applied keys; the directive `props` input receives only unconsumed keys, so `DcfBaseDirective.parseProps()` never reapplies engine-hydrated values; `spread` merges `handlers`/`events`. Tests: 'hands the directive props input only the keys it did not consume (REV-07)'; 'hydrates ordinary and Decaf components to equivalent final values (REV-07)'.                                                                                                                                                                                   |
| REV-08 non-fatal diagnostics with names                    | `NgxRenderingEngine.hydrate` warn includes property list + component name. Test: 'reports unknown properties in development naming property and target component (REV-08)'. Browser crash fixed in `src/lib/shared/helpers.ts` (`isDevelopmentMode` dereferenced missing `ENV['CONTEXT']`) — see DECISION FLAGS.                                                                                                                                                                                                                                                                 |
| REV-09 `parentForm` honored                                | `renderRequest`: supplied `parentForm` is aliased under the tree registry id (`NgxFormService.addRegistry`), controls land in the caller's form; teardown removes only the alias. Test: 'renders into a supplied parent form and never removes the caller registration (REV-09)'. Engine-owned registries still removed on destroy/exceptions (existing tests).                                                                                                                                                                                                                  |
| REV-10 list observation teardown                           | `ListFixtureComponent implements OnDestroy` unsubscribing the repository observation (`testing/fixture-components.ts`). Test: category-list spec 'unsubscribes the repository observation when the list is destroyed (REV-10)'.                                                                                                                                                                                                                                                                                                                                                  |
| REV-11 Login parity                                        | `CrudFormFixtureComponent.submitText` derives the action from the single-handler contract → `LOGIN` (no handlers → operation label → `CREATE`). Login spec expectation fixed CREATE→LOGIN ('exposes the LOGIN action derived from the handler contract (REV-11)'). Routes `/login` + `/dashboard` (`src/app/app.routes.ts`, `src/app/engine-demo/login.page.ts`, `dashboard.page.ts`). Browser: labels/placeholders/initial values + LOGIN button + navigation verified.                                                                                                         |
| REV-12 Category routes                                     | `/model/CategoryModel` (`category-list.page.ts`, deterministic records; `?empty=true` empty state), CREATE navigates to `/model/CategoryModel/create/` (trailing-slash matcher in `app.routes.ts`), CREATE form has name/period(default Tudo)/description/BACK/CREATE and no id/createdAt. Browser verified.                                                                                                                                                                                                                                                                     |
| REV-13 browser differential gate                           | Executed locally (oracle unavailable — see Blockers). Checks recorded below.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| REV-14 repository gates                                    | All gates above executed and recorded; docs blocked (pre-existing).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| REV-15 report                                              | This file.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |

## Browser checks (local dev server `ng serve app` on 127.0.0.1:4300)

| #   | Check                                                                                                                                                  | Result |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ |
| 1   | `/login` renders Username 'User' (placeholder 'Type your username'), Password 'Passd-123', action button `LOGIN`                                       | PASS   |
| 2   | Valid submit navigates to `/dashboard`                                                                                                                 | PASS   |
| 3   | `/model/CategoryModel` populated deterministic state (2 items)                                                                                         | PASS   |
| 4   | CREATE navigates to `/model/CategoryModel/create/`; form has Category name, Período (Tudo checked), Description, BACK + CREATE; no id/createdAt fields | PASS   |
| 5   | BACK returns to `/model/CategoryModel`                                                                                                                 | PASS   |
| 6   | `?empty=true` shows 'No data found'                                                                                                                    | PASS   |

Upstream oracle `http://localhost:8110/` was DOWN (connection refused) during this run — the differential side could not be executed; local checks recorded above stand alone.

## Files changed (allowlisted paths only)

| Area       | Files                                                                                                                                                                                          |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Engine     | `src/lib/engine/NgxRenderingEngine.ts`, `src/lib/engine/types.ts`, `src/lib/engine/NgxRenderingEngine.spec.ts`                                                                       |
| Renderer   | `src/lib/components/renderer/renderer.component.ts`, `renderer.component.spec.ts`, `testing/fixture-components.ts`, `renderer.login-fixture.spec.ts`, `renderer.category-list-fixture.spec.ts` |
| Shared     | `src/lib/shared/helpers.ts` (REV-08 browser crash fix — DECISION FLAGGED)                                                                                                                      |
| App        | `src/app/app.routes.ts`, `src/app/engine-demo/{login,dashboard,category-list,category-create}.page.ts`                                                                                         |
| Specs docs | `workdocs/ai/specs/features/engine/review-plan.md` (prettier formatting), `workdocs/ai/specs/features/engine/REPORT.md` (this file)                                                            |

## DECISION FLAGS FOR REVIEW

1. `src/lib/shared/helpers.ts` vs literal allowlist — `isDevelopmentMode()` crashed in the browser (`ENV['CONTEXT']` undefined deref) inside the engine's diagnostics path, violating REV-08 "rendering SHALL remain non-fatal". Root-cause one-line fix applied there; flagged because the path is outside the task's literal allowlist.
2. Worktree round-trip — background-session guards required worktree isolation; all edits happened in `.claude/worktrees/engine-remediation` and allowlisted files were copied back to the main checkout, then revalidated there. No git operations (commit/stash/restore) were performed.
3. `?empty=true` query state vs dedicated route for the empty Category list — query parameter chosen as the smallest reversible encoding of the upstream empty state.
4. `NgxRenderingEngine['_injector']` static kept declared — an out-of-scope consumer (`toast.component.ts`) reads it; nothing writes it. Removal deferred to that file's port.
5. `format:check` still fails on `claudez-remediation-prompt.md` — orchestrator input file, out of scope, left untouched.

## Blockers

| Blocker                 | Detail                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run docs` (REV-14) | `decaf build --docs` internally runs `npm install better-docs taffydb`; `better-docs@2.7.3` declares peer `react@^17.0.2` while the project pins `react@18.3.1` → npm ERESOLVE exit 1 aborts the pipeline. Installing, `--force` and `--legacy-peer-deps` were all forbidden by the task. Resolution needs a project decision: bump `better-docs` (≥3 supports React 18) or align React. Secondary observation: even bypassing the install, the pipeline's `buildTs` step expects a `lib/esm` output layout this ng-packagr workspace does not produce. Pre-existing failure, not caused by this remediation. |
| Upstream oracle         | `http://localhost:8110/` unreachable; browser differential limited to local checks.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

## Integrity

- Baseline counts: 47 files / 300 tests → final: 47 files / 319 tests (all passing). Net +19.
- No test was weakened, skipped or deleted; the Login CREATE→LOGIN expectation was updated by fixing the implementation (handler-contract-derived action label), as mandated.
- No unrelated working-tree changes were reset, stashed or committed; no dependency was installed; no commits were created.
- One incident: running `npm run docs` indirectly destroyed the worktree's `node_modules` symlink (its internal npm install step). The symlink was recreated identically (points at the main checkout's `node_modules`); all gates were re-run green afterwards.

## Post-review fixes

Follow-up remediation of the 8 post-remediation review findings, executed 2026-09-20 as a
background session in worktree `.claude/worktrees/engine-review-fixes` (the main checkout carries
uncommitted remediation state, so the session isolated there and allowlisted files were written
back to the main checkout afterwards; no git operations were performed).

### Files changed

| Area     | Files                                                                                                                                                                                                                    |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Engine   | `src/lib/engine/NgxRenderingEngine.ts`, `src/lib/engine/types.ts`, `src/lib/engine/NgxRenderingEngine.spec.ts`                                                                                                 |
| Renderer | `src/lib/components/renderer/renderer.component.ts`, `renderer.component.html`, `renderer.component.spec.ts`, `renderer.category-list-fixture.spec.ts`, `testing/fixture-components.ts`, `testing/fixture-repository.ts` |
| App      | `src/app/app.routes.ts`, `src/app/engine-demo/category-demo.repository.ts` (new), `category-read.page.ts` (new), `category-update.page.ts` (new), `category-list.page.ts`, `browser-gate.mjs` (new)                      |
| Docs     | `workdocs/ai/specs/features/engine/REPORT.md`, `claudez-remediation-prompt.md` (prettier only), `claudez-review-fixes-prompt.md` (prettier only)                                                                         |

### Finding evidence

1. **Session router isolation (Blocker)** — the static live-session collection was deleted.
   `router(injector?)` now resolves from an explicit injector, or from the session currently
   dispatching (`NgxRenderingEngine.ts:338`, ambient context at `:172`/`:188`). Event dispatch
   wraps handler execution in that ambient context (`:1079`), so a handler belonging to tree A
   always resolves tree A's router regardless of later trees. Discriminating tests: two active
   sessions/injectors, router-consuming action from the older tree after the newer tree exists
   (`NgxRenderingEngine.spec.ts:597`); bare `router()` outside a session context refuses with
   `InternalError` (`NgxRenderingEngine.spec.ts:576`).
2. **Detached EnvironmentInjector teardown (Blocker)** — the detached branch registers
   `hostInjector.destroy()` as session teardown (`NgxRenderingEngine.ts:686`); host/view removal
   preserved. Test proves the destroy callback runs exactly once (spy count 1, `destroyed` flag,
   host view destroyed) and an idempotent second session destroy does not repeat it
   (`NgxRenderingEngine.spec.ts:639`).
3. **Actual Angular content projection (Blocker)** — the renderer now exposes its consumer
   content through a wrapped `<ng-template #projectedTemplate>` (`renderer.component.html:4`,
   `renderer.component.ts:75`) and passes it as `RenderRequest.template` (`renderer.component.ts:295`).
   The engine converts a `TemplateRef` to real `projectableNodes` (`NgxRenderingEngine.ts:1101`,
   consumed at `:663`/`:672`); structural `children` remain separate. Tests: projected node lands
   INSIDE the dynamic target (`NgxRenderingEngine.spec.ts:259` via `Node[]`,
   `renderer.component.spec.ts:116` via the renderer's projected template with `leaf.contains(...)`).
4. **Globals inherited by descendants (Blocker)** — request globals are carried on the session
   (`NgxRenderingEngine.ts:393`, `:513`, `rendering.types.ts` `RenderSession.globals`); the
   allowed context subset (`locale`, `theme`, `context`; `NgxRenderingEngine.ts:145`) is merged
   under every descendant definition with child-local values winning (`:557`, `:560`). Root keeps
   receiving the full globals (`:404`, `:408`). Test: root/child/grandchild propagation of
   locale/theme/context plus precedence (definition props > globals) and no leakage of
   non-allowlisted keys (`NgxRenderingEngine.spec.ts:402`).
5. **Category READ/UPDATE/DELETE flow (Major)** — list items expose operation-aware actions
   emitting `item-read`/`item-update`/`item-delete` with uid and role
   (`fixture-components.ts:568-570`, `:613`, `:632`); the list page routes them to new local
   routes `/model/CategoryModel/read/:id` and `/model/CategoryModel/update/:id`
   (`category-list.page.ts:85-89`, `app.routes.ts:49`, `:53`) or applies the DELETE to the shared
   deterministic repository (`category-demo.repository.ts`). The READ page renders the record
   readonly; the UPDATE page renders prefilled and persists a valid submit to the repository.
   Deterministic test: `renderer.category-list-fixture.spec.ts:196`. Browser-checkable behavior:
   gate checks 6-9 below. Fixtures remain private to `src/lib/components/renderer/testing/`.
6. **External subscriber teardown test (Major)** — the `untrack()`-based test was replaced: a real
   host→node→item tree is rendered, session sink plus an independent external subscriber both
   attach, the REAL tree is destroyed normally, a later emit reaches only the external subscriber,
   and after the external unsubscribe it stops receiving
   (`NgxRenderingEngine.spec.ts:513`). The fixture item emitters are classic `EventEmitter`s so
   engine teardown never completes them (`fixture-components.ts:608`, `:613`); the engine still
   never calls unsubscribe on emitters. The renderer spec test now also emits after the real
   destroy (`renderer.component.spec.ts:202`).
7. **Formatting gate (Major)** — Prettier applied only to remediation files
   (`browser-gate.mjs`, `fixture-components.ts`, `REPORT.md`, `claudez-remediation-prompt.md`,
   `claudez-review-fixes-prompt.md`, plus `checkbox.component.html` — see DECISION FLAGS).
   `npm run format:check` → exit 0 ("All matched files use Prettier code style!").
8. **Executable browser regression gate (Major)** — `src/app/engine-demo/browser-gate.mjs`, a
   deterministic Playwright script using the already-installed `playwright` dependency (no new
   dependencies, no `package.json` change, no Playwright config/test-runner needed). Command:

   ```
   node src/app/engine-demo/browser-gate.mjs
   ```

   Result: **all 9 checks passed** (login fields/values/LOGIN action, valid submit → `/dashboard`,
   populated list, CREATE route fields with hidden id/createdAt, BACK navigation, READ route with
   readonly field, UPDATE route prefilled + submit persisted, DELETE removes the record, empty
   state text) with zero browser console errors. It starts `ng serve app` on `127.0.0.1:4300`
   automatically when nothing is listening (`--baseURL` to override). Executed twice: once in the
   isolated worktree and again in the main checkout (files copied back) with its own spawned
   server — both runs 9/9 PASS, exit 0.

### Gate results (final)

| Command                                     | Result                                                                                                                                             |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npx tsc -p tsconfig.spec.json --noEmit`    | PASS                                                                                                                                               |
| `npx tsc -p tsconfig.lib.json --noEmit`     | PASS                                                                                                                                               |
| `npx ng lint lib`                           | PASS (0 errors, 0 warnings)                                                                                                                        |
| `npx ng test app --no-watch`                | PASS — 47 files / 324 tests (previous 319 → +5 net, 0 failed/skipped/focused)                                                                      |
| `npm run build:lib`                         | PASS                                                                                                                                               |
| `npm run build:app`                         | PASS (pre-existing reflect-metadata warning only)                                                                                                  |
| `npm run build:app:prod`                    | PASS                                                                                                                                               |
| `npm run format:check`                      | PASS (exit 0)                                                                                                                                      |
| `npm run storybook:build`                   | PASS                                                                                                                                               |
| `npm run docs`                              | Intentionally SKIPPED — deferred by the user for this follow-up (still blocked by the pre-existing better-docs/React peer conflict recorded above) |
| `node src/app/engine-demo/browser-gate.mjs` | PASS — 9/9 checks, no console errors                                                                                                               |

### DECISION FLAGS FOR REVIEW

1. `engine.router()` contract change vs keeping a global fallback — a bare `router()` call outside
   a session dispatch now throws `InternalError` instead of resolving from the latest live session.
   The fallback WAS the blocker; handlers must run through engine dispatch (automatic) or pass the
   tree injector. Existing test asserting latest-live-session resolution was rewritten to the new
   contract (`NgxRenderingEngine.spec.ts:576`), not weakened.
2. Detached-injector reachability in the test — the exactly-once proof resolves the session-created
   injector through `componentRef.injector.get(EnvironmentInjector)` and spies on its `destroy()`,
   vs adding a test-only accessor to the session. Chosen because it adds no public API.
3. `src/lib/components/form-elements/checkbox/checkbox.component.html` was Prettier-formatted
   although not authored by this follow-up — it was already dirty in the working tree and was the
   remaining `format:check` failure, and the task requires `format:check` exit 0 without skipping
   files. Formatting-only change, no semantic diff.
4. Projected content into components WITHOUT an `<ng-content>` (for example the legacy
   `engine.render()` model path into `FixtureNodeComponent`) is change-detected but not displayed —
   standard Angular projection semantics; targets that accept content declare `<ng-content>`.
5. Category UPDATE persistence relies on the fixture form's `submit` event payload (no public
   `formGroup` output exists on the renderer); DELETE applies immediately without the upstream
   confirm modal (`ModalComponent` not ported, TICKET-17-09-2026-01).
6. Gates were executed inside the isolated worktree (which mirrors the main checkout's working
   state, `node_modules` symlinked); allowlisted files were copied back byte-identical and the
   tree was not committed — same round-trip as the previous remediation run.

### Cost / duration

- Tokens / cost: not available in this environment (no `caveman-stats` or cost tool attached);
  left unreported rather than fabricated.
- Duration: 2026-09-20, single background session.
