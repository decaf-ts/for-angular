# BUG-13-12-2026-01 — planner report

**Base commit:** 650faf82d66ac49a64f71d2a4f43898608de119e

Artifact: `workdocs/ai/artifacts/BUG-13-12-2026-01.md`
Evidence: `evidence/REPRO.md`, `evidence/before-repro.log`, `evidence/PROPOSALS.md`,
`evidence/baseline-status.log`.

Artifact check (already-resolved test): NOT resolved at HEAD `650faf82`. Commit `7481adc7`
added only `workdocs/ai/tasks/**/*-PROMPT.md` and `workdocs/ai/tasks/**/evidence/`; commit
`34cf395f` added only `workdocs/ai/reports/**/*.jpg` and `*.jpeg`. The artifact names paths
under `workdocs/ai/specs/`, and `git check-ignore --no-index -q` exits 1 for all three specs
paths (proof in `evidence/before-repro.log`). HEAD advanced from `650faf82` to `ada861e5`
during planning because a parallel task committed `ada861e5` in this checkout; it does not
touch `.gitignore` or this task folder.

## Playbook: bug-fix

Route: bug/ticket route (existing open `BUG-13-12-2026-01.md` is the source; no new artifact).
The task is a fix (classification rule 3), one file `.gitignore`.

## Hypotheses

- **H1 (artifact's own): lowercase specs prompt pattern.** `.gitignore:242` is
  `/workdocs/ai/specs/**/*-prompt*`; gitignore matching is case-sensitive, so
  `IMPLEMENTER-PROMPT.md` and `REVIEWER-PROMPT.md` do not match. **Confirmed** for the two
  uppercase prompt names: `git check-ignore -v` reports line 196 as the last matching pattern
  (negation), while the lowercase control `some-prompt.md` matches line 242 and is ignored.
- **H1b (same cause, evidence): no later pattern covers specs evidence.** `.gitignore:299-300`
  (`workdocs/ai/tasks/**/evidence/`) is scoped to `tasks/**` only; reports screenshots are
  covered at `workdocs/ai/reports/**` but specs evidence has no rule. **Confirmed**:
  `workdocs/ai/specs/features/x/evidence/a.png` exits 1; tasks evidence exits 0 (line 300).
- **H2: negation ordering at line 196.** Could `!/workdocs/ai/**/**` override later rules.
  **Dropped:** last-match-wins; the lowercase specs prompt (line 242) and tasks paths
  (lines 299-300) are placed after line 196 and are ignored (exit 0 controls).
- **H3: tasks rules were meant to cover specs.** **Dropped:** `.gitignore:299-300` has the
  explicit `workdocs/ai/tasks/**` prefix; controls show tasks ignored, specs not.

Surviving mechanism (confirmed at runtime with `git check-ignore --no-index`): after the
line-196 `!workdocs/ai/**/**` re-inclusion, no later pattern matches uppercase prompt names or
`evidence/` under `workdocs/ai/specs/`, so those paths remain not ignored. The global
`workdocs/ai/**` boundary in the canonical template
(`ignore-patterns.md` lines 25-28) is not in this repo's `.gitignore`; only `tasks/**` rules
were ported.

## Decision

**P2 — at the boundary** (from `evidence/PROPOSALS.md`). Adopt the canonical
`ignore-patterns.md` boundary-level rules under `workdocs/ai/**`, plus one evidence rule for
flow folders, replacing the tasks-only block at `.gitignore:298-300`:

```gitignore
# Delegation prompts and screenshot evidence of flow folders stay local
# (canonical: repository-init ignore-patterns.md; placed after !workdocs/ai/**/**)
workdocs/ai/**/IMPLEMENTER-PROMPT.md
workdocs/ai/**/REVIEWER-PROMPT.md
workdocs/ai/**/evidence/
```

Placed after `.gitignore:196` (at the existing tasks block position, lines 298-300), last rule
wins. Rejected **P1** (specs-only rules): would duplicate the tasks rules and leave other
`workdocs/ai` subtrees exposed; rejected **P3** (consolidating logs/pids/sessions/reports
rules into one block): largest diff and touches owner-added rule blocks unrelated to the
symptom, with risk of dropping a control rule. Owner decision 2026-12-14: evidence ignored only under workdocs/ai/tasks/ (spec evidence stays versionable).

P2 is not a close call: it matches the
canonical template (`workdocs/ai/**/IMPLEMENTER-PROMPT.md`,
`workdocs/ai/**/REVIEWER-PROMPT.md`) and `orchestrated.md:131` ("Both file names are
git-ignored under `workdocs/ai/`"), and removes the tasks-only drift.

Compatibility/notes:

- Existing `.gitignore:240-242` specs log/pid/lowercase-prompt rules and lines 290-296
  (report screenshots, instructions.md) stay untouched.
- `workdocs/ai/**/evidence/` matches only flow evidence directories; checked the tree:
  evidence dirs exist only under `workdocs/ai/specs/**` and `workdocs/ai/tasks/**`.
- 11 legacy prompt files are already tracked under `workdocs/ai/specs/.archived/` and
  `.history/`; gitignore does not untrack them. Do NOT `git rm --cached`; they stay tracked.
- No source code changes, so no Vitest/typecheck/lint/storybook/build gate applies; the
  verification surface is git `check-ignore`.

## Complexity

- Score: 2
- Justification: 1 config file (`.gitignore`), 0 one-way doors, no runtime code or tests;
  regression risk low (canonical patterns, controls keep tasks/reports/lowercase rules
  working, tracked legacy prompts unaffected); proof is the `git check-ignore` matrix in
  `evidence/REPRO.md` plus `before/after-repro.log`.

## Tokens

- planner: not available

STATUS: DONE

---

## Implementer

**Base commit (started from):** `ada861e5` (HEAD moved from `650faf82`, planner base).

**Changed:** `.gitignore` only. Tasks-only block (old lines 298-300) replaced by flow-folder rules after `!/workdocs/ai/**/**` (line 196), per planner `## Decision` P2:

```gitignore
# Delegation prompts and screenshot evidence of flow folders stay local
# (canonical: repository-init ignore-patterns.md; placed after !workdocs/ai/**/**)
workdocs/ai/**/IMPLEMENTER-PROMPT.md
workdocs/ai/**/REVIEWER-PROMPT.md
workdocs/ai/**/evidence/
```

Untouched: line 196, lines 240-242, lines 290-296, rest of file. No legacy tracked file untracked.

**Commits:**
- No separate test commit: no cheap test path for `.gitignore` (no test framework). Failing check = `git check-ignore --no-index` in `evidence/REPRO.md`, recorded as failing in `evidence/before-repro.log` (exit 1 for specs prompt/evidence). Passes after fix (below).
- Fix: `df0770d` `DECAF-26 fix(gitignore): ignore task prompts and evidence under workdocs/ai`, body `BUG-13-12-2026-01 - ...`, `Status: in review`, no attribution line.

**REPRO before** (`evidence/before-repro.log`, planner run 1): specs `IMPLEMENTER-PROMPT.md`, `REVIEWER-PROMPT.md`, `evidence/a.png` → exit 1 (not ignored), last match `.gitignore:196:!/workdocs/ai/**/**`.

**REPRO after:** `evidence/after-repro.log`. Proof matrix (`git check-ignore --no-index -q`):

| Path | Expect | Result |
|---|---|---|
| specs/features/x/IMPLEMENTER-PROMPT.md | ignored | exit 0 |
| specs/features/x/REVIEWER-PROMPT.md | ignored | exit 0 |
| specs/features/x/evidence/a.png | ignored | exit 0 |
| specs/features/x/evidence/a.jpg | ignored | exit 0 |
| tasks/x/IMPLEMENTER-PROMPT.md | ignored | exit 0 |
| tasks/x/REVIEWER-PROMPT.md | ignored | exit 0 |
| tasks/x/evidence/a.png | ignored | exit 0 |
| specs/features/x/some-prompt.md | ignored | exit 0 |
| reports/foo-shots/a.png | ignored | exit 0 |
| reports/foo-shots/a.jpg | ignored | exit 0 |
| reports/foo-shots/a.jpeg | ignored | exit 0 |
| artifacts/BUG-13-12-2026-01.md | not ignored | exit 1 |
| specs/features/x/plan.md | not ignored | exit 1 |
| tasks/BUG-13-12-2026-01/REPORT.md | not ignored | exit 1 |
| skills/code-reviewer/SKILL.md | not ignored | exit 1 |

**Tracked legacy check:** `git ls-files 'workdocs/ai/specs/**/IMPLEMENTER-PROMPT.md'` = 3 (after). Planner said 11 tracked legacy prompts; my broader count `git ls-files | grep -i prompt` under `workdocs/ai` = 15 lines, incl. non-flow files (skills, runner). Count differs from planner's 11 by method, not by this commit (index untouched). Flagged, not acted on.

**Gates:** no source change; no Vitest/lint/build run. `git diff -- .gitignore` inspected (8 lines changed, 3 +/-). Only `.gitignore` path committed.

**Flagged decisions:**
- DECISION FLAGGED FOR REVIEW: commit includes `graphify-out/GRAPH_REPORT.md` and `graphify-out/graph.json` (+853/-946) vs commit only `.gitignore` — pre-commit lefthook hook stages graphify-out on every commit (per prompt: expected, reported verbatim, not fixed; no reset/amend allowed). Owner may want to split via a follow-up commit.
- DECISION FLAGGED FOR REVIEW: comment text kept as "flow folders" per planner decision (not "task folders") — reason: rule covers specs and tasks.
- Undo of commit not performed (`git reset` forbidden).

**Documented symbols:** `.gitignore` comment block (3 lines) updated; no code symbols.

**Tokens**
- implementer: not available

**Fix round 2 (owner decision 2026-12-14):** `workdocs/ai/**/evidence/` narrowed to `workdocs/ai/tasks/**/evidence/`. Spec evidence (`workdocs/ai/specs/**/evidence/`) now stays versionable, so the earlier matrix row `specs/features/x/evidence/a.png` (expected ignored) is now exit 1 by design. Added rows: `specs/x/evidence/a.md` exit 1, `tasks/x/evidence/a.md` exit 0. Full matrix in `evidence/after-repro.log`. Commit `74802f92` (new commit on top of `df0770d`, `.gitignore` only; the lefthook hook again staged `graphify-out/` files, flagged, not reverted).

**Tokens**
- implementer: not available

STATUS: DONE
