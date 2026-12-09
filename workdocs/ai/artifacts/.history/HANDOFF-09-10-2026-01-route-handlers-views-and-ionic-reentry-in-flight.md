---
generated_at: 2026-10-09
author: claude/sonnet-5.5
session: 38b06d86-902d-44f8-a704-ff3e7bafca6b
goal: "Continue TICKET-07-10-2026-02 (render hooks rerun on Ionic re-entry), then the open queue"
resolved_by: "claude/sonnet-5.5"
resolved_session: "a25a7031-551e-466d-b967-d9b329ffc6ca"
resolved_at: "2026-10-13"
resolution: "obsolete"
resolution_note: "All open-queue tickets listed here are closed (history) or superseded; Ionic re-entry closed wontfix 2026-10-13; remaining work tracked by TICKET-10-10-2026-01 and BUG-13-10-2026-01."
---

# Handoff — Ionic re-entry render hooks (TICKET-07-10-2026-02) and the open queue

## Goal of next session
Finish TICKET-07-10-2026-02: rerun only the render hooks when an Ionic page is re-entered through the
menu, without re-initializing or re-subscribing anything. Make the untracked red spec green, then run
the live check on `/handlers/property`. Then work the open queue in section 4 in the order given.

Older history (the earlier day, the form-service refactor, owner checks) lives in
[HANDOFF-08-10-2026-01-form-service-refactor-open-checks.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/HANDOFF-08-10-2026-01-form-service-refactor-open-checks.md).
Do not re-derive it.

## State of play
**Done (last two resolved tickets):**
- **TICKET-01-10-2026-02** (commit `7645a78`): route `handlers` act like `@uihandlers`. The page forwards
  `handlers()` to `ngx-decaf-renderer [handlers]`; the renderer passes them in the render request
  ([renderer.component.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/renderer/renderer.component.ts));
  `NgxRenderingEngine.renderRequest` merges them into root `props.handlers` AFTER `toFieldDefinition`
  (route wins per key, decorator-only keys stay); `bindRegistries` resolves them as for decorators.
  Spec: [route-handlers-contract.spec.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/contract/route-handlers-contract.spec.ts).
  Demo: `/handlers/route` ([RouteHandlersDemoHandler.ts](file:///home/demerson/development/saaskit/angular/src/app/handlers/RouteHandlersDemoHandler.ts)).
  Ticket: [TICKET-01-10-2026-02](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/.history/TICKET-01-10-2026-02-page-component-props-and-handlers-forwarding.md).
- **TICKET-07-10-2026-01** (commits `ee0f4f3`, `6d85a3f`): route config accepts `views: { list, crud }` and
  top-level `list` / `crud` shorthands (shorthand wins per key), each `{ tag?, model?, props? }`.
  [routes.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/routes.ts) merges them into one `views`;
  the page ([page.directive.ts](file:///home/demerson/development/saaskit/angular/src/lib/directives/page/page.directive.ts))
  exposes `list()`/`crud()` and one active view. `crud.model` resets the memoized context in
  [repository.directive.ts](file:///home/demerson/development/saaskit/angular/src/lib/directives/repository/repository.directive.ts) on identity change.
  REMOVED: renderers end to end, `OperationRendererMap`, `ignoreOperation`, route data `component`, `DEFAULT_LIST_COMPONENT`,
  `listProps`/`formProps`/`formGlobals`. `ngx-decaf-list` is the default list container (`NgxRenderingEngine.LIST_CONTAINER_TAG`);
  never pass it as an override. Lists do not receive the model's `@uihandlers` (follow-up TICKET-08-10-2026-01).
  Demos in [AppRoutes.ts](file:///home/demerson/development/saaskit/angular/src/app/AppRoutes.ts): `/demos/overrides`,
  `/demos/fieldsetCrud`, `/demos/noOperation`. Specs: `views-route-contract.spec.ts`, `route-data-precedence-contract.spec.ts`,
  `list-model-handlers-contract.spec.ts`. Ticket: [TICKET-07-10-2026-01](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/.history/TICKET-07-10-2026-01-page-does-not-forward-the-route-declared.md).

**Also done since the earlier handoff (one line each):**
- `7974888` fieldset/getFormData: untouched rows of a multiple FormArray are dropped at any nesting level; partial rows still enter and are validated. Live-verified on `/demos/fieldset/create`.
- `5e5023a`, `b80f3a2`, `8be1a56`, `468476f`: docs only (lessons L-206..L-218, instructions, skills, core-adapters analysis, primitive-array fieldset ticket and analysis).

**In progress (not committed):**
- **TICKET-07-10-2026-02** ([ticket](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/TICKET-07-10-2026-02-render-hooks-do-not-rerun-when-an-ionic.md)).
  Only an untracked partial spec exists: [page-render-hook-contract.spec.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/contract/page-render-hook-contract.spec.ts)
  (3 failing tests, expected: this is the RED part). A Codex run was stopped by the owner; no source is changed yet.
- Blocking: nothing. The owner approved the design (below). Only the implementation is missing.

**Blocking:** nothing external. Dispatch only on an explicit owner go.

## Open decisions
- **Ticket 07-10-2026-02 design (owner-approved; restate before dispatch):**
  - `RenderSession` gets a method that reruns ONLY `runRenderHooks(instance, name, value)` for every tracked
    component (`RenderSession.track` in [NgxRenderingEngine.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts), around L206 and L877).
  - The renderable-component directive exposes a public method on its `ownedSession`.
  - `DcfPageDirective.ionViewWillEnter` (commented out, around L242 of [page.directive.ts](file:///home/demerson/development/saaskit/angular/src/lib/directives/page/page.directive.ts))
    calls it through a `viewChild` on the renderer, only when `hasLeftActiveView` (around L228) is true.
  - HARD CONSTRAINT: never call `initialize`, `refresh`, `bindEvents`/`subscribeEvents`, `beforeInitialize` or rewrap outputs.
  - Reference for rerunning one hook: the popstate effect in [base.directive.ts](file:///home/demerson/development/saaskit/angular/src/lib/directives/base/base.directive.ts) (around L464-480).
  - Spec must prove: two re-entries do not multiply subscriptions or hook calls.
- **Primitive-array fieldset** ([analysis](file:///home/demerson/development/saaskit/angular/workdocs/ai/analisys/fieldset-over-array-of-primitives-2026-10-09.md)):
  owner says `ui-decorators` is ours and the fieldset should also work as a `@uielement`, not only `@uichild`.
  Design discussion first; no ticket yet. `crud-field` supports `multiple` only for SELECT and FILE today.

## Skills to use (next session)
- `decaf-angular-renderer` — the engine session, render hooks and renderer inputs are in scope.
- `decaf-angular-pages` — `page.directive.ts` and `ionViewWillEnter` wiring.
- `decaf-angular-testing` — the red spec, the re-entry spec and the validation chain before closing.
- `runner` — Codex delegation (session `01a118b2-ec26-7060-913e-262d1ca9ed43`, `gpt-6-luna`, reasoning high). Prompts say do NOT commit.
- `handoff` — `close_artifact.py` to close the ticket when done.

## Artifacts (reference only — do NOT duplicate)
- **Ticket in flight:** [TICKET-07-10-2026-02](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/TICKET-07-10-2026-02-render-hooks-do-not-rerun-when-an-ionic.md)
- **Queue tickets:** [TICKET-03-10-2026-01](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/TICKET-03-10-2026-01-read-delete-crud-views-follow-create-lay.md),
  [TICKET-07-10-2026-03](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/TICKET-07-10-2026-03-dead-local-handler-api-and-engine-leftov.md),
  [TICKET-08-10-2026-01](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/TICKET-08-10-2026-01-list-containers-receive-model-uihandlers.md)
- **Earlier handoff (older history):** [HANDOFF-08-10-2026-01-form-service-refactor-open-checks.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/HANDOFF-08-10-2026-01-form-service-refactor-open-checks.md)
- **Analysis:** [fieldset-over-array-of-primitives-2026-10-09.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/analisys/fieldset-over-array-of-primitives-2026-10-09.md)
- **Branch:** `refs1_formServiceRefactor`
- **Open PRs:** none recorded

## Open queue (after the in-flight ticket, in order)
1. TICKET-03-10-2026-01 (READ/DELETE views).
2. TICKET-07-10-2026-03 items e and f (a and b were skipped on purpose).
3. TICKET-26-09-2026-01 (menu collapse on history navigation).
4. TICKET-08-10-2026-01 (should lists get the model's `@uihandlers`).
5. Small items: `herlperText` typo in `form-field.directive.ts`; 3 code-review observations on the fieldset;
   fieldset README MIGRATION NOTES; `build:lib` rewrites `src/assets/core.css` (run `git restore` on it after the build).
6. Primitive-array fieldset analysis (design discussion first).
7. Owner's review of the render `session` machinery.

Owner checks pending for 2026-10-09 are in the earlier handoff. Lessons L-188, L-189 and L-190 are stale
candidates that the script cannot retire; check them before relying on them.

## Owner checks pending (added 2026-10-09, overnight run)
- TICKET-03-10-2026-01 closed as fixed (`080ec24`): the READ/DELETE shell and the `ngx-decaf-list-item` wrapping already existed;
  the layout now places a child with `@uiorder(UIKeys.LAST)` and no row on the last row (scoped divergence from upstream, noted in the
  layout README). Owner still verifies DELETE and UPDATE of `/demos/categories/{delete,update}/2` in the browser. READ was
  checked headless: Created at / Updated at render on the last row.
- `AppBaseModel` now declares `updatedAt` (`412a2fc`, `@updatedAt`, readonly, hidden on CREATE/UPDATE, `updated.label` in en/pt).
  Records written without `updatedAt` fail validation as `Timestamp is Mandatory`; the CategoryModel spec fixture was adjusted.
  Watch for older localStorage snapshots without `updatedAt`.

## How to work (owner corrections, do not re-learn)
- Read the code first. Put verified facts with `file:line` in every delegate prompt. Never put an unverified risk in a prompt.
- Wait for an explicit "go" before dispatching when the design is still being discussed. Restate the design before dispatch.
- The orchestrator does not write source. Codex implements; the orchestrator reviews, validates in the browser and commits per ticket, with the ticket ID in the message. Never add AI co-author lines.
- Gates every round: `npm test` (baseline 128 files, 1,672 passed, 1 todo; the 3 red render-hook failures are expected until this ticket is done),
  `npm run lint`, `tsc -p tsconfig.app.json` and `tsconfig.lib.json`, `prettier --check`, `npm run build:lib` (then `git restore src/assets/core.css` if changed),
  and the storybook build (a delegate may build to a scratch output dir outside the repo).
- Regression net: headless Playwright over the 18 demo routes, `node --input-type=module` from the repo root, comparing `ngx-decaf-*` tag counts and console errors before and after. Compare tags, not text (Faker varies per load). Recreate the scripts if the scratchpad is gone.
- The dev server on `:4200` belongs to the owner. Never kill it.
- Never add seed data. Models in this app never declare `@createdBy`/`@updatedBy`.
- Ticket files are closed by moving them to `.history` with the handoff skill's `close_artifact.py`.
