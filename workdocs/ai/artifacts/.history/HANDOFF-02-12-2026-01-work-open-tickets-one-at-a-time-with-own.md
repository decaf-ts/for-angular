---
generated_at: 2026-12-02T13:55:51Z
author: claude/sonnet-5.5
session: 51fe94c4-41be-474a-b56f-0876f0af307e
goal: "work open tickets one at a time with owner go-ahead before each change"
resolved_by: "claude/sonnet-5.5"
resolved_session: "20b6a733-e219-4bdd-9e2e-2296f9eaf3e5"
resolved_at: "2026-12-05"
resolution: "fixed"
resolution_note: "All open tickets were worked through and closed."
---

# Handoff — work open tickets one at a time

## Goal of next session
Work the open tickets in `workdocs/ai/artifacts/` ONE AT A TIME, in the order below. For each ticket, before touching any file, explain to the owner IN PORTUGUESE (chat) the motive: what is missing or broken, and what will change. Then wait for the owner's go-ahead. Only after the go-ahead: implement by delegating to codex gpt-6-luna at effort high via the `runner` skill (exact command from its `references/codex.md`, no flag swaps), verify, close the ticket, and commit it alone. Never pick the next ticket until the owner confirms.

## State of play
**Done:** last commit `84242886` on `main`. Ticket `TICKET-23-11-2026-07` (eslint unused-vars) archived as fixed; see item 11 below.

**In progress (uncommitted, owner has not asked to commit; ask before committing):**
- `capacitor.config.ts`, `ionic.config.json`, `package.json` (repository url), docs name mention
- Artifact archive moves: handoffs, `TICKET-23-10-2026-01`, `MIGRATION/`, inventory into `workdocs/ai/artifacts/.history/`
- `eslint.config.mjs`: the third override block (`files: ['**/*.ts', '**/*.spec.ts']` turning unused-vars off) is REMOVED in the working tree. `git diff eslint.config.mjs` shows -12 lines. The owner mentioned undoing this change; the block is not back, so no reopen is needed yet. Confirm with the owner before any change.

**Blocking:** nothing hard. Ticket 8 needs a status update before acting (see below).

## Ordered ticket queue
Each item is one ticket. Read each ticket in full before explaining it to the owner.

1. `TICKET-14-10-2026-02-declarative-related-model-field-for-list.md`: declarative related-model field for list rows (no related-model code exists).
2. `TICKET-14-10-2026-03-link-the-new-ui-decorators-release-and-a.md`: installed ui-decorators 0.23.0 lacks the `uilistprop` function shorthand; the fix is in a sibling checkout (read-only).
3. `TICKET-15-10-2026-01-specs-owed-for-fixes-made-without-tests.md`: open specs: ew AppRoutes contract decision, button anchor-branch ng-content projection, tab handler no-selection behavior, table live source and row action.
4. `TICKET-22-10-2026-01-review-specs-and-docs-for-route-menu-cha.md`: missing specs for duplicate `''` path, `@uipage` without path, separator default.
5. `TICKET-23-11-2026-01-kit-text-primitive-renderable-by-the-eng.md`: kit text primitive renderable by the engine.
6. `TICKET-23-11-2026-02-section-row-spacing-knob.md`: section row spacing knob.
7. `TICKET-23-11-2026-03-engine-fed-live-region-primitive.md`: engine-fed live region (aria-live on badge not present).
8. `TICKET-23-11-2026-04-graph-and-model-pages-have-no-route.md`: PARTLY RESOLVED. Graph and workflows routes exist in `src/app/AppRoutes.ts`. The parameterized ModelPage route is still missing. Update the ticket before acting.
9. `TICKET-23-11-2026-05-form-field-clear-button-switch-and-event.md`: field clear button. Existing `allowClear` in `src/lib/directives/form/form.directive.ts` is the form reset, not the field clear button.
10. `TICKET-23-11-2026-06-lib-build-needs-prebuild-hook.md`: `package.json` `prebuild:lib` is still an npm hook. Check what the ticket asks before acting.
11. Conditional: `TICKET-23-11-2026-07-eslint-unused-vars-disabled-for-all-ts` in `workdocs/ai/artifacts/.history/`. Reopen (move back from `.history`) only if the owner confirms the block must be restored. Apply the same one-at-a-time rule.

## Open decisions
- Ticket 8: decide whether the remaining parameterized ModelPage route is still wanted, or whether the ticket closes as `obsolete`/`fixed` after the graph/workflows routes.
- Ticket 11: owner to confirm whether the eslint block removal stays (close as fixed) or is restored (reopen).
- Commit of the uncommitted tree: owner to decide if and how to split it.

## Skills to use
- `runner`: delegate each implementation to codex gpt-6-luna, effort high, using `references/codex.md` verbatim.
- `decaf-angular-component`: any change under `src/lib/components/**` or `src/lib/directives/**`.
- `decaf-angular-pages`: any change under `src/app/pages/**` or route/menu wiring.
- `decaf-angular-testing`: any `*.spec.ts` and the end-of-task validation chain.
- `learn`: record any new recurring mistake found while working tickets.

## Artifacts (reference only, do not duplicate)
- **Tickets:** paths in the ordered queue above
- **Close script:** `/home/demerson/development/saaskit/utils/ai/skills/utils/handoff/scripts/close_artifact.py` (`--resolution fixed|wontfix|duplicate|obsolete`, `--author claude/<model>`, `--session`)
- **Project rules:** `workdocs/ai/project/instructions.md`, `workdocs/ai/LESSONS.md`, `rules/artifacts.md` (global)
- **Branch:** `main` (never push)

## Rules for each ticket (summary of the owner's contract)
- Explain motive in Portuguese, then wait for go-ahead.
- Delegate code to codex gpt-6-luna effort high; run `npm run build:lib` and `storybook:build` as gates when library or stories change.
- Verify in the running app (`npm start` on port 4200 only) before saying done.
- Close with `close_artifact.py`, one commit per ticket with the ticket ID first in the subject. No AI attribution or Co-Authored-By lines.
- Exclude `graphify-out` from `git add`; run `git reset -q -- graphify-out` after each commit.
- Never push.
