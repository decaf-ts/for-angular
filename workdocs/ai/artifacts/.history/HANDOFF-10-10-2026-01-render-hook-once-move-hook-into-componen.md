---
generated_at: 2026-10-10
author: claude/sonnet-5.5
session: 95e0cd87-6db8-4f99-b03b-bd3c03627664
date: 2026-10-10
goal: "Decide and, if approved, implement the remaining open items of the render-hook-once work"
resolved_by: "claude/sonnet-5.5"
resolved_at: "2026-10-12"
resolution: "resumed"
---

# Handoff - render hook once: open design items

## Goal of next session
Decide and, if approved, implement the remaining open items of the "render hook fires too many times" work. The duplicate-hook bug itself is FIXED and committed; what remains are design decisions the owner has not made.

## State of play
Branch `refs1_renderOnce` (from `refs1_formServiceRefactor` at 5b02db0). All commits are `refs #1 - ...`, no co-author lines (owner rule), nothing pushed.

**Done (oldest first):**
- f082a2a fix(crud-form) ([crud-form.component.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/crud-form/crud-form.component.ts)): `publishDecoratedChildren` cloned children definitions on every call (ran 3 times: ngOnChanges, ngOnInit before and after initialize), so every nested renderer rebuilt its field. Now idempotent. [DemoModel.spec.ts](file:///home/demerson/development/saaskit/angular/src/app/models/DemoModel.spec.ts) literal updated (13 -> 19 field paths; nested `category.*` and `user.*` now appear; proven on pristine HEAD with a longer settle that the old list was a symptom of the churn).
- 5c5ed3b refactor(model.directive) ([model.directive.ts](file:///home/demerson/development/saaskit/angular/src/lib/directives/model/model.directive.ts)): `refresh` split into `load` (returns the model) + write. Behavior identical for refresh callers.
- 394ea8b fix(renderer): render once. A read model source (READ/UPDATE/DELETE with modelId) awaits `load`; the loaded record is kept in `ctx = { key, data }` (and `_data`); the renderer never writes the `model` signal it observes; CREATE does not load (upstream parity: [NgxModelPageDirective.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/engine/NgxModelPageDirective.ts) `refresh` has no CREATE case); `PendingTasks` wraps the load so `whenStable` waits; `load` clears `_data` before a read. Hook contract specs for CREATE (instance and string), READ, UPDATE.
- 35fa637, acce88d, c8b8585, 53705ed, 7a8a6d7: owner's own pending edits committed separately (login showMenu/showHeader moved to the login route; error-message layout; checkbox docs `[switcher]="true"`; page.directive import cleanup) plus the HANDOFF-09-10-2026-02 pickup move.
- 3d8d224 fix(engine): handlers are NOT propagated from a parent definition to its children (`prepareChildren` no longer copies them). Owner direction: each property/child uses its own `@uihandlers`/`@uion*`. Contract specs flipped (operation-visibility, render-hook); a child with its own render handler still fires.
- d29eef0 docs(decisions): new Decisions row in [instructions.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/project/instructions.md) and READMEs of renderer and crud-form.

**In progress:** nothing. Working tree clean except the intentionally untracked RED spec [page-render-hook-contract.spec.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/contract/page-render-hook-contract.spec.ts). It belongs to [TICKET-07-10-2026-02](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/TICKET-07-10-2026-02-render-hooks-do-not-rerun-when-an-ionic.md); never commit it before that ticket is implemented.

**Blocking:** owner decisions on the open items below.

## Verified
- Full suite (machine idle): 131 files, 1738 passed, 1 todo, 0 failed, measured on the final code in an isolated worktree before landing. The untracked red spec was not in that tree; with it, 3 expected failures.
- Browser, 23 routes (headless Playwright, structural comparison of `ngx-decaf-*` tags, console errors and `[role=status]` toasts): zero console errors. Only hook toast counts changed: `/handlers/classes/create` and `/handlers/route/create` went from 3 toasts to 1 (root only). `/login` shows no menu, `/login-form` shows the menu (matches the owner's AppRoutes edit). Other 19 routes identical. `/handlers/property` keeps its 3 distinct `@uionrender` toasts.
- NOT verified: READ/UPDATE of the handlers demo model in the browser (no app route uses it; specs only); lint and storybook:build on the final branch tip (they passed in the worktree before the last spec edits).

## Open decisions (propose, owner decides, then implement)
1. **Hook location.** The `render` hook still runs in the ENGINE (`bindRegistries`, [NgxRenderingEngine.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts)) once per node creation. Upstream runs it in the COMPONENT: `beforeInitialize` after the props mapper, awaited, behind `!initialized` in `initialize` (upstream [NgxComponentDirective.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/engine/NgxComponentDirective.ts#L575-L596) lines 575-596 and [619-626](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/engine/NgxComponentDirective.ts#L619-L626)). Owner clarified "engine-owned" means the engine ASSIGNS the resolved handlers/events and the component RUNS the hook once. An earlier attempt to move it was judged to swap /login and /login-form menus, but that was a FALSE ALARM: the baseline was measured on the owner's uncommitted AppRoutes edit while the worktree was at HEAD. Re-evaluate with a fair baseline (same code state both sides).
   - Change: `beforeInitialize` calls `runRenderHooks` after the props mapper (with `isDestroyed` guard); popstate effect calls only `beforeInitialize`; `bindRegistries` stops calling it; rewrite the comment block with "REVERT DATA (a)-(d)" and the Decisions row about "ENGINE-owned ... runs the render hooks".
   - Impacts: initialize awaits the hook before `initialized` flips; components not extending DcfBaseDirective ([base.directive.ts](file:///home/demerson/development/saaskit/angular/src/lib/directives/base/base.directive.ts)) stop receiving the hook; [TICKET-07-10-2026-02](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/TICKET-07-10-2026-02-render-hooks-do-not-rerun-when-an-ionic.md) (Ionic re-entry) assumes the engine runs the hook and must be revisited.
2. **Contract change to confirm:** `renderer.model()` ([renderer.component.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/renderer/renderer.component.ts)) no longer holds the loaded record after a read; it is in `_data()`. One spec read it ([NoOperationDemoModel.spec.ts](file:///home/demerson/development/saaskit/angular/src/app/models/NoOperationDemoModel.spec.ts), already updated). External consumers of `renderer.model()` were not checked.
3. **`PendingTasks` in the renderer** is kept on purpose (without it `whenStable` stops waiting for the async load and [layout-replica.page.spec.ts](file:///home/demerson/development/saaskit/angular/src/app/pages/layout-replica/layout-replica.page.spec.ts) C18 fails). Owner was asked and has not objected; confirm.
4. **ew-frontend impact** (read-only at [/home/demerson/development/saaskit/ew-frontend](file:///home/demerson/development/saaskit/ew-frontend)) of "no handler propagation": checked only at declaration sites. ew already declares handlers per child model (`uihandlers({ Render })(ManufacturerAddress)`, `uihandlers({ Submit })(ProductStrength)` and `(ProductMarket)`), so no change expected, but ew was not run. Anything relying on a parent `validate`/`submit` reaching a child must declare it on the child.
5. **Rename of `_data`** (collides with list directive `data` and the modal-confirm input) still deferred by the owner; `ctx.data` used meanwhile. No ticket file exists for it.
6. [TICKET-07-10-2026-02](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/TICKET-07-10-2026-02-render-hooks-do-not-rerun-when-an-ionic.md) (Ionic re-entry reruns hooks) and [TICKET-08-10-2026-01](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/TICKET-08-10-2026-01-list-containers-receive-model-uihandlers.md) (lists and model uihandlers) stay open and untouched.

## Gotchas learned (candidates for the `learn` skill; do not hand-edit LESSONS.md)
- Compare like with like: baseline in the owner's dirty checkout vs "after" in a clean worktree produced a fake regression. Apply the same uncommitted state to both, or compare commit against commit.
- Killing the `npx` wrapper PID does not stop `ng serve`; the node child keeps rebuilding. Start dev servers with `setsid`, record the process group, stop with `kill -TERM -<pgid>`. Three leaked servers pushed load to ~100 and made the full suite fail with ~19 unrelated 5-second timeouts. Check `uptime` and `pgrep -af "ng serve"` before trusting a suite run.
- Angular signal inputs (`input()`/`model()`) never call `ngOnChanges`; a counter there is dead code for them.
- A renderer effect that tracks the same signal it writes (`model`) loops; separate the input from the loaded state (`ctx`) instead of marking in-flight writes.
- Diagnose with targeted probes before delegating: per-hook instance ids plus a spy on `renderSources` found the second replica in minutes.
- `.git` is read-only for Codex: tell it not to commit or stash; the orchestrator lands the diff and commits by explicit paths.

## Skills to use (next session)
- `decaf-angular-renderer` - engine, hooks, session.
- `decaf-angular-testing` - any spec, validation chain.
- `decaf-angular-component` - crud-form.
- `runner` - Codex delegation (gpt-6-luna, reasoning high, worktree isolation, detached with a Monitor on the PID).

## First steps
1. Read this file, then move it to `.history` through the handoff skill's resume script before acting.
2. `git status` and `git log --oneline -14` on `refs1_renderOnce`; confirm the branch is as described.
3. Ask the owner which open item to take; do not dispatch Codex before an explicit build order. If item 1 is chosen, measure with a fair baseline (same tree state) and a 23-route structural comparison before and after.

## Artifacts (reference only)
- **Decisions / lessons:** [instructions.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/project/instructions.md), [LESSONS.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/LESSONS.md)
- **Tickets:** [TICKET-07-10-2026-02](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/TICKET-07-10-2026-02-render-hooks-do-not-rerun-when-an-ionic.md), [TICKET-08-10-2026-01](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/TICKET-08-10-2026-01-list-containers-receive-model-uihandlers.md)
- **Branch:** `refs1_renderOnce`

The agent that picks this up MUST move this file to `workdocs/ai/artifacts/.history/` before acting on it.
