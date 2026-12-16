---
generated_at: 2026-12-15T02:08:38Z
author: claude-code/claude-opus-5-5
session: c31ee946-62f6-4a4a-a627-92502cfa220a
goal: "continue for-angular team-mode queue (pdm)"
resolved_by: "claude-code/claude-sonnet-5-5"
resolved_session: "fbf614b6-f81c-4495-bc0e-47c651b7d80b"
resolved_at: "2026-12-15"
resolution: "resumed"
---

# Handoff — 2026-12-15

> A fresh agent reads this to continue the work.
> Do not duplicate artifacts (PRDs, plans, ADRs, commits, diffs).
> Reference them by path or URL.

## Goal of next session

Continue the for-angular work in team mode (skt-teams, team pdm). Next queue is the owner's choice among the unordered tickets below. First settle BUG-06 placement.

## State of play

_Git context (auto-included from config)._

- Branch: `DECAF-26_newForAngular`
- Last commit: `78bf8fdb DECAF-26 chore(tasks): close TICKET-14-12-2026-15`
- Dirty files: 5

- Done:
  - Branch pushed to origin at `78bf8fdb`. Worktree `.agents/worktrees/c31ee946` removed; branch `task/c31ee946` merged and deleted. Not merged to master (205 commits ahead; PR is the owner's call).
  - Closed (history in `workdocs/ai/artifacts/.history/` and `workdocs/ai/tasks/.history/`): TICKET-14-12-2026-06, -11, -13 (ngx-decaf-pin, presentModalPin awaitDismiss, resetOnMismatch), -15 (crud-field options parity with master, option-source stories), -16 (docs-only: field's own render hook pattern), BUG-13-12-2026-01 (.gitignore prompts/evidence), BUG-14-12-2026-05 (month).
  - BUG-14-12-2026-05 workaround: temporary local copy of ui-decorators `parseValueByType` in `src/lib/engine/uidecorators/utils.ts`, plus translate override in `NgxRenderingEngine.ts`. Each has a comment to move back to ui-decorators once merged to main.
- In flight: nothing running.
- Open in `workdocs/ai/artifacts/` (unordered, owner picks):
  - BUG-14-12-2026-04: blocked; fix belongs to decorator-validation, filed there.
  - BUG-14-12-2026-06 (week/time): same root cause as month, in `@decaf-ts/ui-decorators` `parseValueByType` and `RenderingEngine.translate`.
  - TICKET-14-12-2026-17: package specs need built dist/lib.
  - TICKET-15-12-2026-01: legacy crud-field stories render derived keys.
  - TICKET-11-12-2026-03, TICKET-11-12-2026-04, TICKET-13-12-2026-03, TICKET-14-12-2026-01, TICKET-14-12-2026-02, TICKET-14-12-2026-14.
- Blocked: BUG-14-12-2026-04 (see above).
- Filed outside this repo, UNCOMMITTED:
  - `/home/demerson/development/pdm/decaf/decaf-ts/ui-decorators/workdocs/ai/artifacts/TICKET-14-12-2026-02-uion-single-key-overload-rejects-output-events.md`
  - `/home/demerson/development/pdm/decaf/decaf-ts/decorator-validation/workdocs/ai/artifacts/BUG-14-12-2026-01-is-valid-date-accepts-invalid-date.md`
- Main checkout has foreign uncommitted edits, not from this session: `AGENTS.md`, `workdocs/ai/skills/index.md`, new `workdocs/ai/skills/decaf-angular-consumer/`, `src/assets/core.css` (build output). Do not commit them without the owner.

## Open decisions

- BUG-14-12-2026-06 (week/time). Owner first asked to move it to ui-decorators, then recalled that month was done locally to swap later. Options:
  - (a) File one ui-decorators bug covering month, week and time; close for-angular BUG-06 as moved.
  - (b) Extend the local copy to week/time like month.
- Which unordered tickets go next, and in what order.
- Whether to commit the two external artifacts in ui-decorators and decorator-validation.
- PR `DECAF-26_newForAngular` to master: owner's call.

Session rules the owner set (apply them):
- Team pdm. This session ended with overrides claudez/opus/high for all roles (session-only; re-apply only if the owner asks).
- Parallel dispatches alternate primary and fallback. agy runs with effort medium (model gemini-4-hydrogen-medium).
- Worktrees go under `.agents/worktrees/` (needs a one-time `claude` trust accept per worktree path).
- Never finish a blocked claudez/claudex/claudep session with finish-claude-provider.sh (print mode billed the owner's Claude login 2026-12-14). Owner present: `claude attach <id>`. Else: `launch-claude-provider.sh resume`. ai-memory: profile/workflow/never-finish-blocked-provider-sessions-in-print-mode.md.
- Wait loops: `while pgrep -f '[f]or-angular.*([v]itest|ng test|[v]ite-runner)' >/dev/null; do sleep 20; done` (bracket trick). ai-memory: profile/workflow/pgrep-wait-loops-must-not-match-their-own-shell.md.
- Session subagents cannot write report files (harness refuses). A subagent planner returns REPORT text; the owner authorized the orchestrator to write it once.
- Before writing a delegation prompt, query ai-memory gotchas (the pgrep gotcha existed and was missed).

## Skills to use

- `skt-teams` — activate team pdm; session contract and playbooks.
- `runner` — delegation to other harnesses; read `references/claude-provider.md` and `agy.md`.
- `spec-fast` — read `references/orchestrated.md` for the planner/flow.
- `handoff` — BUG/TICKET artifacts.
- `learn` — record owner corrections in ai-memory.

## Artifacts

- Task history: `workdocs/ai/tasks/.history/TICKET-14-12-2026-{06,11,13,15,16}-*`, `BUG-14-12-2026-05-*`, `BUG-13-12-2026-01`.
- BUG-04 analysis: `workdocs/ai/tasks/BUG-14-12-2026-04-is-valid-date-accepts-invalid-date/REPORT.md`.
- Commits: `78bf8fdb` (head), `f8f6e8b5` (previous push).

---

_Inspired by Matt Pocock's handoff (MIT). See README for full credit._
