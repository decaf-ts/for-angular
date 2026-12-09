---
generated_at: 2026-10-14T04:26:43Z
author: claude/sonnet-5.5
session: 019gU7beaPL21K2vpAUm7LzS
goal: "next session: related-model list data, ui-decorators release wiring and open artifacts"
resolved_by: "claude/sonnet-5.5"
resolved_session: "01RD8YPreMfyY964Z6X3XH6J"
resolved_at: "2026-12-02"
resolution: "obsolete"
resolution_note: "superseded or completed; open items live in their own tickets"
---

# Handoff — 2026-10-14

> A fresh agent reads this to continue the work.
> Do not duplicate artifacts (PRDs, plans, ADRs, commits, diffs).
> Reference them by path or URL.

## Goal of next session

Pick up the list/table row work now that the mapper contract has landed: related-model data inside a list row, wiring the new ui-decorators release, and housekeeping. The owner will start other work after this, so keep the scope to these items.

## State of play

_Git context (auto-included from config)._

- Branch: `refs1_renderOnce`
- HEAD at the end of the session: `c1f6b1e` (docs commit: skills, instructions, lessons, tickets, this handoff). Earlier work commits, newest last: `7fa749a` and `cfc1766` (row mapper), `149fe2b` (close of TICKET-14-10-2026-01, independent Verifier PASS in round 2), `417f8a5` (owner fieldset demo edits and realigned AppRoutes spec). The commit that updates this handoff may sit on top; check `git log --oneline -12`.
- Working tree: clean. Branch is local only, many commits ahead of origin, never pushed (push is the owner's).
- Baselines measured on this branch at the end of the session: full suite `npx ng test app --watch=false` = 135 files, 1814 passed, 1 todo; `npx ng lint lib` = 0 errors, 13 warnings; storybook build and `npm run build:lib` green; structural route probe: 62 routes, only the `/handlers/*` routes differ run to run (toast timing noise, same tree differs from itself).

**Done:** (all committed with `refs #1`, nothing pushed)

- BUG-13-10-2026-02 and TICKET-13-10-2026-02: READ and DELETE have no form group. Moved to [`.history/`](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/.history/).
- TICKET-14-10-2026-01: list and table rows share one mapper entry, 22 checks. Archived with its report under [`workdocs/ai/specs/.history/done-list-row-mapper-2026-10-14/`](file:///home/demerson/development/saaskit/angular/workdocs/ai/specs/.history/done-list-row-mapper-2026-10-14/).
- Sibling ui-decorators repository: commit `f5dd215` on branch `DECAF-47_newForAngular` (function shorthand for `uilistprop`, its ticket closed). Local commit only, not published.
- Owner demo edits: [`FieldSetModel.ts`](file:///home/demerson/development/saaskit/angular/src/app/models/FieldSetModel.ts) and [`AppRoutes.ts`](file:///home/demerson/development/saaskit/angular/src/app/AppRoutes.ts), plus the realigned AppRoutes spec.
- Skills updated: [`decaf-angular-renderer/SKILL.md`](file:///home/demerson/development/saaskit/angular/workdocs/ai/skills/decaf-angular-renderer/SKILL.md) and the consumer-migration recipe `references/recipe-base-page.md`.
- [`instructions.md`](file:///home/demerson/development/saaskit/angular/workdocs/ai/project/instructions.md): Decisions and a Gotcha added.
- Lessons L-235 to L-240 recorded as candidates in [`LESSONS.md`](file:///home/demerson/development/saaskit/angular/workdocs/ai/LESSONS.md) (not yet confirmed).

**In progress:** none. The open work is in the tickets below.

**Blocked:** nothing hard-blocked. Two tests flake under machine load (the model-builder reorder-focus test and `renderer.component.spec.ts` REV-06). Both pass when run alone; treat a failure under load as noise until re-run alone.

## Findings to keep

- Upstream for-angular list `getMapper` calls `valueParserFn(list, key)` as a slot resolver, and the table formats values. The owner decided the local list formats values like the table. Upstream is a reference, not a rule.
- A repository query does not populate relations (core `afterQueryHandlers` is false). Only `read(pk)` populates. So a list row of `FieldSetModel` shows stored keys today. Resolution happens inside an async `valueParserFn`.
- The decoration-derived mapper must reach the first fetch. This depends on effect timing and is proven by check LRM-C22 of the archived spec.

## Open decisions

- Related-model list field: should the relation be declared on the model (declarative field with a primary-key cache, see TICKET-14-10-2026-02) or stay inside the async `valueParserFn`? The ticket lists the trade-offs; decide before implementing.
- Adoption of the new ui-decorators release: adopt the function shorthand for `uilistprop` now, or after the release is linked (see TICKET-14-10-2026-03).

## Skills to use

- `decaf-angular-renderer` — list and table rows, mapper and engine decorations.
- `decaf-angular-component` — any change under `src/lib/components/**` (README and `theme.ts` rules).
- `decaf-angular-testing` — specs and the end-of-task validation chain.
- `spec-lean` — mandatory for any plan or spec; independent Verifier before closing.
- `runner` — only if the owner orders a delegated build (Codex gpt-6-luna, reasoning high, isolated detached worktree).
- `handoff` — to close the next session the same way.

## Artifacts

- **Open tickets:**
  - [TICKET-14-10-2026-02](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/TICKET-14-10-2026-02-declarative-related-model-field-for-list.md): declarative related-model field for list rows, with a primary-key cache.
  - [TICKET-14-10-2026-03](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/TICKET-14-10-2026-03-link-the-new-ui-decorators-release-and-a.md): link the new ui-decorators release and adopt the shorthand.
- **Other open handoff (not read this session):** [HANDOFF-05-10-2026-02](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/HANDOFF-05-10-2026-02-ew-consumer-migration-next-phase-shell-s.md) (ew-frontend consumer migration, left for another agent).
- **Closed this session:** [TICKET-14-10-2026-01](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/.history/TICKET-14-10-2026-01-list-and-table-row-mapper-contract-value.md), [TICKET-13-10-2026-02](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/.history/TICKET-13-10-2026-02-do-not-create-session-form-group-for-rea.md), [BUG-13-10-2026-02](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/.history/BUG-13-10-2026-02-read-render-hook-fires-twice-crud-form-r.md).
- **Branch:** `refs1_renderOnce` (local, not pushed).

## How to resume (what the next agent needs)

Where things live now:

- Row mapper contract and its proofs: archived spec [`plan.md`](file:///home/demerson/development/saaskit/angular/workdocs/ai/specs/.history/done-list-row-mapper-2026-10-14/plan.md), [`checks.md`](file:///home/demerson/development/saaskit/angular/workdocs/ai/specs/.history/done-list-row-mapper-2026-10-14/checks.md) and the Verifier report [`verification.md`](file:///home/demerson/development/saaskit/angular/workdocs/ai/specs/.history/done-list-row-mapper-2026-10-14/verification.md). Tests are named `LRM-C<n>:` (filter with `npx ng test app --watch=false --include='<spec glob>' --filter 'LRM-C<n>:'`).
- Code: engine reader [`NgxRenderingEngine.toItemDefinition`](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts) (single decoration reader, returns the unified mapper), `mapperProperty` and `itemMapper` in [`helpers.ts`](file:///home/demerson/development/saaskit/angular/src/lib/shared/helpers.ts), effective mapper and parser execution in [`list.directive.ts`](file:///home/demerson/development/saaskit/angular/src/lib/directives/list/list.directive.ts) `mapResults`, table derivation in [`table.component.ts`](file:///home/demerson/development/saaskit/angular/src/lib/components/table/table.component.ts) `deriveColumnsFromModel`.
- Current demo: the `fieldset` route lists FieldSet rows; [`FieldSetModel.ts`](file:///home/demerson/development/saaskit/angular/src/app/models/FieldSetModel.ts) uses only plain `@uilistprop('title')` and `@uilistprop('description')`, so the row still shows the stored category keys. To format it today, use the object form with typed parameters: `@uilistprop('description', { valueParserFn: async (instance: unknown, propName: string, value: unknown) => ... })`.
- Sibling repository [ui-decorators](file:///home/demerson/development/pdm/decaf/decaf-ts/ui-decorators): commit `f5dd215` on `DECAF-47_newForAngular` has the function shorthand; its closed ticket is under `workdocs/ai/artifacts/.history/` there. This project does not use it yet (TICKET-14-10-2026-03).

Procedure that worked, reuse it:

- Spec flow: spec-lean (plan stop for owner review, then checks, Luna build in a detached worktree, independent Verifier, scoped round 2 after a fix). Specs live in `workdocs/ai/specs/features/<feature>`; the repo-root `.specs` symlink points there and is untracked, so a temporary worktree needs its own `.specs` symlink before running the validators (`python3 /home/demerson/.claude/skills/spec-lean/scripts/validate_{plan,checks,verification}.py <feature>`).
- Luna launch: `cd <worktree> && setsid nohup codex exec --disable hooks -m gpt-6-luna -c model_reasoning_effort=high -s workspace-write -C <worktree> - < prompt.md`; monitor the PID; resume a stopped session with `codex exec resume --disable hooks -m gpt-6-luna -c model_reasoning_effort=high <session-id> - < message.md` from the worktree directory. The Codex sandbox cannot write the git directory: it cannot commit, and it restores `src/assets/core.css` with `git show HEAD:src/assets/core.css > src/assets/core.css`.
- Apply a delegate's work with `git diff --binary > x.patch` in its worktree, then `git apply --check` and `git apply` in the main tree, compare the two patches with `cmp`, then `git commit -m ... -- <paths>`.
- Route probe (regression net): create a worktree at the baseline commit, run `npm run patch-env:local` in each tree, serve each with `setsid nohup npx ng serve app --port <free port>` (pick a free port; many low ports are busy with other local services), run `BASE=http://localhost:<port> OUT=<file> node bin/route-probe.mjs`, then `node bin/route-probe-compare.mjs <before> <after>`; stop each server with `kill -TERM -<pgid>`.
- Closing: artifacts closed with `python3 /home/demerson/development/saaskit/utils/ai/skills/utils/handoff/scripts/close_artifact.py <file> --resolution fixed --author <harness>/<model> --session <id>`; the spec folder moves to `workdocs/ai/specs/.history/done-<feature>-<date>`.

## Housekeeping

- Done this session: the four temporary scratch worktrees were removed; `git worktree list` shows only the main checkout.
- The owner's dev server on the default port was not running at the end of the session; never touch the owner's dev server, start your own on another port with `setsid` and stop it by process group.
- The ai-memory MCP connection failed in this session (connection refused when the session started, tools never loaded); the server itself may be up, so reconnect it with `/mcp` in the next session. Lessons L-235 to L-240 are candidates, so nothing confirmed was waiting for promotion.
- A leftover `dist/` build output folder exists (gitignored).

## Working agreements (from the owner)

- Answer in Portuguese, caveman style, with absolute `file://` links.
- Questions get answers, not actions.
- The orchestrator never writes project source. Delegate to Codex gpt-6-luna (reasoning high) in an isolated detached worktree, and only on an explicit order.
- Codex must not commit. Commits use `refs #1 - <ID> - ...`, with no co-author or AI signature. Never push, never `git stash` or `reset`.
- Use spec-lean (not spec-fast) for specs and plans. An independent Verifier is mandatory before closing a spec.

---

_Inspired by Matt Pocock's handoff (MIT). See README for full credit._
