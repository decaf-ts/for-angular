# Handoff — Artifact Queue Reconciliation & Continuation

**Generated:** 2026-09-22  
**Next focus:** Resume parallel artifact dispatch and verify landed work  
**Branch:** `refs#1_crudField` at `188fbfb refs #1: feat(radio) add size variant, restyle control, delete radio-sm`

## Goal of next session

Reconcile the git state after parallel agents were dispatched, verify that each artifact's work landed correctly, review diffs against the upstream decaf-ts repo, and queue remaining artifacts. The central issue: all agents shared one working tree and one HEAD, so branches diverged in intent but converged in reality (all work landed on `refs#1_crudField`). Take a fresh snapshot, review what actually landed, and hand off cleanly to the next agent.

## State of play

**Just landed (verify & review):**
- `TICKET-22-09-2026-05` (radio size variant, restyle, delete radio-sm) — committed at `188fbfb`. Artifact moved to `.history/`. Verify the diff.
- `TICKET-22-09-2026-06` (checkbox switcher, switch deleted) — uncommitted mixed work and pending commits. Verify whether Phase 4 (delete `src/lib/components/form-elements/switch/`, prove zero references to `DcfSwitchComponent` and `ngx-decaf-switch`) was finished. Artifact status unknown.
- `BUG-22-09-2026-02` (card row-layout, DecafFakerRepository flake) — uncommitted. Check artifact file.
- `BUG-22-09-2026-06` (i18n raw keys in file-upload) — uncommitted. Check artifact file.
- `TICKET-22-09-2026-03` (table component spec from checks.md) — uncommitted. Check artifact file.
- `TICKET-21-09-2026-02` (remaining fieldset work in src/app/models) — uncommitted. Check artifact file.

**In flight (queued after verification):**
- `TICKET-22-09-2026-02` — five missing Storybook stories for DcfTableComponent. Dispatch after `TICKET-22-09-2026-03` lands.
- `TICKET-22-09-2026-04` — teach crud-field to resolve `type: 'file'` and `type: 'select'` with `multiple: true`. **User decision:** runs LAST.

**Deliberately excluded (do not pick up without explicit user approval):**
- `BUG-22-09-2026-05`, `TICKET-22-09-2026-01`, `TICKET-18-09-2026-01`
- `BUG-22-09-2026-01` (72 JSDoc parse errors) — deferred to the very end.

**Empty branches (decide with user):**
- `refs#1_radioSize` — at `0a17fb1`, no commits. Its work landed on `refs#1_crudField` instead.
- `refs#1_checkboxSwitcher` — at `0a17fb1`, no commits. Its work landed on `refs#1_crudField` instead.

## Critical first step for next session

**Before any other action**, take a fresh snapshot to reconcile against this handoff:

```bash
git log --oneline -15
git status --short
git branch --list 'refs#1*' -v
ls -la workdocs/ai/artifacts/ | grep -E '^-'
ls -la workdocs/ai/artifacts/.history/ | grep -E '^-'
```

Compare the output against what this handoff states. If commits exist that this handoff does not mention, or if artifacts were moved to `.history/` already, reconcile before acting.

## What to do next (in order)

1. **Snapshot & reconcile** — run the commands above, compare, note discrepancies.
2. **Review each landed diff** — invoke the `code-reviewer` agent for every diff from the in-flight work. Repository policy: never manual inline diff review.
3. **Judge against upstream** — upstream decaf-ts repo is `/home/demerson/development/pdm/decaf/decaf-ts/for-angular` (read-only). If upstream behaviour is missing locally, it is a regression; restore it. A review must never recommend dropping a working upstream rule.
4. **Verify artifact resolution** — each artifact that is done must be in `.history/`, not `workdocs/ai/artifacts/`. If it is still in `artifacts/`, it is still open.
5. **Commit any fixes** — if a review identified issues, fix them in the working tree, stage by path (never `git add .` or `git add -A`), and commit with prefix `refs #1:`.
6. **Before next dispatch** — raise `git worktree` with the user. The root cause of this state is one working tree shared by parallel sessions. `git worktree` gives each session its own directory and its own HEAD. Future parallel dispatch cannot work safely without it.

## Standing rules (essential for this queue)

- **npm run docs is known-broken** — `BUG-22-09-2026-01` (72 JSDoc parse errors). Every phase report states "not run, known-failing", never as passing or silently omitted. Other checks still run: `npx tsc -p tsconfig.spec.json --noEmit`, `npx tsc -p tsconfig.lib.json --noEmit`, `npx ng lint lib`, `npx ng test app --no-watch`.
- **Never author a NEW spec for src/app/models** — updating an EXISTING model spec whose model changed is required. This rule is in `workdocs/ai/project/instructions.md`.
- **Visual/styling/layout/Storybook work** — delegated to a subagent invoking `frontend-design` + `angular` skills together.
- **Commits** — conventional prefix `refs #1:`, no AI co-author lines, no "Generated with" bylines, no tool attribution.
- **Guard on git commands** — no `git add .`, `git add -A`, `git commit -a`, `git checkout`, `git stash`, `git reset`, `git restore` without explicit path specification. Stage by path.
- **No git push** — without being asked.
- **cleanup-syslog.txt** — untracked local scratch note in repo root, leave it.
- **Aborted design** — the plan for a NEW engine-delegating field component and a `DemoModel2` was called off. `TICKET-22-09-2026-04` was rewritten. Do not resurrect the old design.

## Prompt files (dispatch reference)

Each in-flight artifact has a prompt file in the repo root. Load them when dispatching:

- `PROMPT-ticket-06-checkbox.txt` — checkbox + switch work
- `PROMPT-bug-02-testes.txt` — card + flake
- `PROMPT-bug-06-i18n.txt` — i18n raw key
- `PROMPT-ticket-03-table-spec.txt` — table spec
- `PROMPT-ticket-21-fieldset.txt` — fieldset models
- `PROMPT-ticket-04-crudfield.txt` — crud-field select/file (runs LAST)

Also in root: `PROMPT-resolve-artifacts.md` (long-form queue document with an "Execution state — handoff" block; read it for context on decisions already made).

## Artifacts (reference only)

Do not duplicate artifact bodies here. They live in:

- `workdocs/ai/artifacts/BUG-22-09-2026-02.md` — card + flake
- `workdocs/ai/artifacts/TICKET-22-09-2026-04.md` — crud-field (awaiting user decision to run LAST)
- `workdocs/ai/artifacts/.history/TICKET-22-09-2026-05.md` — radio (landed, verified)

Check whether the following exist in `artifacts/` or `.history/`:

- `BUG-22-09-2026-06.md` (i18n)
- `TICKET-22-09-2026-03.md` (table spec)
- `TICKET-21-09-2026-02.md` (fieldset)
- `TICKET-22-09-2026-06.md` (checkbox)

If they do not exist, ask the user; they may not have been written yet.

## Skills to use (next session)

- `code-reviewer` — review every landed diff. Never skip, never manual review.
- `frontend-design` + `angular` — for any visual/styling/Storybook work (used together).
- `dmc-handoff` — to write the next handoff when this phase closes.

## Open questions for the user

1. Delete the empty branches `refs#1_radioSize` and `refs#1_checkboxSwitcher`, or keep them as markers of the failed dispatch plan?
2. Approve dispatch of the remaining queue with `git worktree` before any parallel run?

---

**Next: Snapshot and reconcile. Load `PROMPT-resolve-artifacts.md` for full context.**
