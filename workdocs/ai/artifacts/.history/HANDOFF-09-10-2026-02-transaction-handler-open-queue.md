---
author: claude/sonnet-5.5
session: 38b06d86-902d-44f8-a704-ff3e7bafca6b
date: 2026-10-09
---

# Handoff: continue the open queue after the transaction-handler work

## FIRST THING TO LOOK AT (owner request, before anything else)

On `http://localhost:4200/handlers/route/create` (and the same on `/handlers/classes/create`) the `render` hook of the demo handler (`RenderProbeHandler.render`, mapped by `HandlersDemoModel` through `@uihandlers`) fires **3 times** on load. Measured headless on 2026-10-09, one toast per hook call:

- `/handlers/route/create`: 3 toasts, texts `Render hook fired: name` (the `name` field) plus **two** `Render hook fired: ` with an empty name (nodes without a field name).
- `/handlers/classes/create`: identical, 3 toasts.
- `/handlers/property` (`@uionrender` demo): 3 toasts, but they are three DIFFERENT hooks, so that is expected.
- It is **not a regression of today's commits**: the same 3 toasts appear on the commit before today's work (`f9327d4`, checked in a throwaway worktree on another port; the worktree and its server were removed).
- Facts seen in the DOM of the route page (counts of `ngx-decaf-*` elements inside the page renderer): `crud-form` 1, `layout` 1, `grid` 1, `col` 1, **`renderer` 1 (a nested renderer inside the page's renderer)**, `crud-field` 1, `button` 2. Hypothesis, NOT verified: the crud-form embeds its own renderer/layout, so the root definition is materialized twice (two root-like nodes each run the inherited `render` hook), or `runRenderHooks` runs once per session and per node that inherits the handlers.
- What the docs promise: "a render toast per node on load" ([HandlersDemoModel.ts](file:///home/demerson/development/saaskit/angular/src/app/models/HandlersDemoModel.ts) JSDoc). Decide first whether 3 is the intended node count or a duplicate, then find where the extra call comes from. Start at `NgxRenderingEngine.bindRegistries` / `runRenderHooks` ([DecafComponent.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/uidecorators/DecafComponent.ts)) and at the crud-form template's nested renderer; compare with the upstream for-angular before changing behavior; the contract spec is [render-hook-contract.spec.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/contract/render-hook-contract.spec.ts).
- How to measure it again: headless Playwright against the dev server; in the init script install a `MutationObserver` on `document` that records the text of every new `[role=status]` element once (a `WeakSet`), reset the log after a first page, navigate to the route, wait ~3.5 s, print the log. Scripts used this session lived in the (temporary) scratchpad and are not in the repository.

## Consumer impact to remember (ew-frontend, read-only for this repo)

Handlers written for the old bubbling behavior (they prepared and let the event bubble through `listenEvent`) no longer persist: since commit `42bbb8f` a handler mapped to `submit` (or its `handle` fallback) must call `this.submit(event)` itself. The uncommitted ew-frontend `ProductHandler.handle` carries a comment saying persistence runs on the page pipeline after the event bubbles: that is no longer true. Port rules (including the local `submit(event, repository?, redirect = false)` parameter order, so upstream `this.submit(event, false)` becomes `this.submit(event)`) are in [api-map.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/skills/decaf-angular-consumer-migration/references/api-map.md), section 7. The owner decides when ew-frontend is migrated.

## Goal of next session

After the first thing above, work the open queue below in the owner's order. Every item needs the owner first: the next agent proposes, the owner decides, and only then does implementation start. Do not reopen decisions already recorded in [instructions.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/project/instructions.md) (Decisions table).

## State of play

**Branch:** `refs1_formServiceRefactor`. Working tree is clean except the intentionally untracked, RED spec [page-render-hook-contract.spec.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/contract/page-render-hook-contract.spec.ts). It belongs to the Ionic re-entry ticket. Never commit it until that ticket is implemented.

**Done (this session, all `refs #1 - ...`, no co-author lines):**
- `080ec24` TICKET-03-10-2026-01: a child with `order` last and no row goes to the last row.
- `412a2fc` AppBaseModel `createdAt`/`updatedAt` ordered last; `updatedAt` re-enabled. Old localStorage snapshots without `updatedAt` fail with "Timestamp is Mandatory".
- `2da2d5c`, `3b4b798`, `42bbb8f`, `6efbc4c` TICKET-07-10-2026-03 (closed): submit handlers own persistence; `DcfModelDirective.handleEvent(evt, repository?, instance?)` binds to `instance || this`; demos `/handlers/classes` and `/handlers/route` persist from inside the handler.
- `5e544b1` TICKET-26-09-2026-01 closed. `422fd32` crud-field helperText typo. `15ea4f3` fieldset activatePage timer fix. `4f5844a` RESOLUTION-ORDER status.
- `b8ebf75`, `e7ace0a`, `2f656dc`, `b393e70`: `NgxTransactionHandler` owns the whole submit (`process`, `getTransactionContext`, `finish`) and also reads and hooks (`read(uid, ctx)`, `transactionBegin`, `transactionEnd`, `buildTransactionModel`). `ctx` carries values plus `instance`; event handlers override ctx handlers per key; `parsePkValue` is public; the `TransactionHandlerHost` bridge is gone. Provider: `provideDecafModelTransactionHandler<T extends NgxTransactionHandler<Model>>(Class)`.
- `e8d70f8` docs refresh (JSDoc, READMEs, skill references); `231383e` TICKET-09-10-2026-01 closed (JSDoc parse error on an indexed-access type, fixed with the `UiRouteViewModelSource` alias).

**Pending at handoff time (uncommitted):** [instructions.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/project/instructions.md) gained two Decisions rows (submit contract; transaction pipeline). [lessons.json](file:///home/demerson/development/saaskit/angular/workdocs/ai/lessons.json) and [LESSONS.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/LESSONS.md) gained 9 lessons recorded by the `learn` skill. The orchestrator commits them as one docs commit. Check `git status` first and do not stage the untracked spec.

**In progress / blocking:** nothing is half-applied. The Ionic re-entry ticket (TICKET-07-10-2026-02) is blocked only by the owner's "later" decision, not by code.

**Gates at the end of the work:**
- `npm test`: 130 files, 1721 passed, only the 3 expected failures of the untracked Ionic spec. Some timing flakes (tab, searchbar, card, container specs) pass when run alone.
- `npm run lint`: 0 errors, 13 warnings. `tsc` for app and lib: clean. Prettier clean on TypeScript.
- `build:lib` and `storybook:build` pass. `build:lib` rewrites [core.css](file:///home/demerson/development/saaskit/angular/src/assets/core.css), [build-tools-assets.mjs](file:///home/demerson/development/saaskit/angular/bin/build-tools-assets.mjs), [ng-package.json](file:///home/demerson/development/saaskit/angular/ng-package.json) and [tools tsconfig](file:///home/demerson/development/saaskit/angular/tools/tsconfig.json). Run `git restore` on them afterwards.
- Headless checks against HEAD (handlers create/update, 18-route structural comparison) were equal to the pre-change behavior.

## Open decisions (owner, in this order)

1. **Ionic re-entry of render hooks, TICKET-07-10-2026-02.** Design approved; see the older handoff below. Owner: "vamos deixar para outrora" (later).
2. **Name of `_data`.** Repository directive signal; it collides with `data` of the list directive and the modal-confirm input. The neutral name `current` is used in the transaction ctx meanwhile. Owner: "deixa _data pra outro momento".
3. **TICKET-08-10-2026-01: should lists receive the model's `@uihandlers`?** A guard keeps them out today. Lean: keep it as a permanent rule.
4. **Review of the render `session` machinery.** Owner wants it last.
5. **Fieldset over an array of primitives.** Analysis: [fieldset-over-array-of-primitives-2026-10-09.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/analisys/fieldset-over-array-of-primitives-2026-10-09.md). Owner: the fieldset should also work as `@uielement`. Design discussion first, no code.
6. **Default sink passes no `instance`.** A handler then runs bound to the renderer's model directive; the page passes itself only for events it receives through `listenEvent`. Owner confirmed this is intended. No change unless asked.
7. **Unverified: does `design:type` survive the production build?** The `@uichild` fallback in the handler is kept as a defensive guard. Owner: decaf cannot work without emitted decorator metadata. Verify in a production build before removing the guard.
8. **Owner browser checks still pending** (from the older handoff): DELETE and UPDATE of `/demos/categories/{delete,update}/2`, READ of `/demos/fieldsetCrud/read/1`, create with two fieldset items. The owner runs these; do not run them inline.

## Skills to use (next session)

- `decaf-angular-renderer`: any change to the engine, handlers, transaction handler or render session (items 1, 2, 4, 5).
- `decaf-angular-pages`: route views and page wiring (item 1).
- `decaf-angular-testing`: any spec, and the validation chain before closing a task.
- `decaf-angular-component`: any change under `src/lib/components/**` (item 5).
- `runner`: Codex delegation (Luna, reasoning always high). Session id is recorded in the working-rules section below.
- `handoff`: when pausing again.

## Working rules (owner corrections, do not re-learn)

- The orchestrator does not write source. Codex (gpt-6-luna, reasoning ALWAYS high, session `01a118b2-ec26-7060-913e-262d1ca9ed43`) implements. Resume from the repo root with `--disable hooks` and `-c sandbox_mode=workspace-write`. Prompts say "do NOT commit".
- The orchestrator reviews the diff and compares every removed branch with the old behavior. It runs the gates and the browser checks, then commits one concern per commit with the ticket id in the message and no AI co-author or byline lines.
- Never run `npm run docs` in the working tree (it deletes `./docs`). Reproduce jsdoc with an output dir outside the repo.
- Never Prettier `--write` markdown skill files.
- The dev server belongs to the owner: never kill it. Never `pkill -f`; kill by PID.
- Never add seeds (`src/app/ram/seed.ts` included) unless the owner asks in that task.
- Models in `src/app` never declare `@createdBy` / `@updatedBy`.
- Compare with upstream for-angular (read-only) before changing behavior. "Not done here" is not a gap if upstream does not do it either.
- Restate a settled design once, do not reopen it. Keep undecided points in a separate short list.

## Artifacts (reference only, do not duplicate)

- **Older handoff, approved Ionic design:** [HANDOFF-09-10-2026-01-route-handlers-views-and-ionic-reentry-in-flight.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/HANDOFF-09-10-2026-01-route-handlers-views-and-ionic-reentry-in-flight.md)
- **Older history:** [HANDOFF-08-10-2026-01-form-service-refactor-open-checks.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/HANDOFF-08-10-2026-01-form-service-refactor-open-checks.md)
- **Fieldset analysis (item 5):** [fieldset-over-array-of-primitives-2026-10-09.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/analisys/fieldset-over-array-of-primitives-2026-10-09.md)
- **Tickets:** TICKET-07-10-2026-02 (open, item 1), TICKET-08-10-2026-01 (open, item 3); TICKET-07-10-2026-03, TICKET-26-09-2026-01, TICKET-03-10-2026-01 and TICKET-09-10-2026-01 are closed (in `.history`).
- **Artifact rules:** [artifacts.md](file:///home/demerson/development/saaskit/utils/ai/rules/artifacts.md)
- **Branch:** `refs1_formServiceRefactor`
- **Open PRs:** not provided at handoff time; check with `gh pr list` if needed.

## First steps for the next agent

1. Read this file, then move it to [.history](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/.history/) through `resume_handoff.py` before acting, as the artifacts rule requires.
2. Run `git status` and `git log --oneline -12`. Confirm the pending docs commit is in or ask the owner.
3. Ask the owner which open item to take first. Do not dispatch Codex before an explicit build order.
