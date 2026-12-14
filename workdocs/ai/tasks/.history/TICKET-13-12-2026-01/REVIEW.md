# REVIEW.md — TICKET-13-12-2026-01 (lint covers all source)

Reviewer: DELEGATE review, executed directly (no sub-delegation). Review scope:
diff `b896a0f7102193361b67fbf45ba71bdddc811039..fe1531b8` plus working tree
(working tree has no source changes — only untracked `workdocs/ai/**`,
`.ai-memory.toml`, `workdocs/ai/tasks/.lint-planner-status`). Read-only on code;
this REVIEW.md is the only file written. Skill process: local `code-reviewer`
SKILL.md + `rules/universal.md` + `languages/typescript.md`; task skills
`typescript`, `decaf-angular-testing` loaded with reviewer focus.

## Gates rerun at the head (all exit 0, observed by this reviewer)

1. `npm run lint` (via `rtk proxy` to bypass the rtk wrapper, see out-of-scope
   finding): `Linting "for-angular"... All files pass linting.` — exit 0.
2. Scope probe: created `src/files/lint-scope-probe-scratch.ts` with
   `const probe = ;` (unconditional parse error), reran lint:

   ```
   /…/src/files/lint-scope-probe-scratch.ts
     1:14  error  Parsing error: Expression expected
   ```

   exit 1. File removed, `git status -- src/files/` clean. The widened gate
   lints `src/files` for real. The other 5 planner-named dirs (gen-ui,
   harness-ui, primitives, slots, terminal) are proven statically: all 21
   `src/*/ng-package.json` entry points are listed in `tsconfig.lib.json`
   `include` (verified by listing both sides; the diff adds exactly the 6
   missing dirs, nothing else).
3. `npm run build:lib` — exit 0 (ends through `postbuild:lib`). Reproduced the
   implementer's documented side effect: `src/assets/core.css` regenerated;
   restored via `git checkout` (not task work).
4. Scoped specs, ONE `npm run test:fast` call with the implementer's exact 8
   include globs (copied from `evidence/scoped-tests.log` header) — exit 0;
   JUNIT report: 77 suites, 0 failures, 0 errors.

Baseline side (planner-recorded): `evidence/baseline-lint.log` ends
`[exited with code 0]`, base sha recorded in REPORT.md and confirmed as the
parent of `f898f55f`. Per the planner adaptation, the base was not checked out.

## Checklist (ticket-specific)

- Lint gate effective scope: PROVEN (probe + tsconfig.lib include listing). ✓
- `tsconfig.lib.json` gained exactly the 6 planner-named entry dirs;
  `tsconfig.app.json` gained only `src/environments/**/*.ts`; no other
  tsconfig semantics changed (diff verified line by line). ✓
- `eslint.config.mjs`: zero diff between base and head — no severity changed,
  no new ignore. ✓
- `eslint-disable` additions in the diff: exactly 5 new targeted disables, each
  with a reason comment, all 5 listed in the completion report
  (`no-output-native` ×3, `no-control-regex`, `template/elements-content`).
  Plus 1 disable repositioned below the JSDoc it was separated from (gantt
  `no-input-rename`) and 4 stale disable comments deleted — matches the report.
  No wholesale rule silencing anywhere. ✓
- Renames: no output/input was renamed (the Decision's preferred fix was
  rejected with recorded reasons — in-repo consumers bind the native event
  names and the rule fires on aliases; the Decision's explicit fallback
  applies). New export `APEX_DEFAULT_TYPE` carries a full JSDoc block;
  `resolveCallArgs` JSDoc `@param` types updated with its signature; no other
  touched symbol changed behaviour, so no stale docs found (checked the kanban
  directive doc — no `any` left). ✓
- `for-angular-app` lint target untouched (line 270, already `src/**`);
  `lint` script untouched; `package.json` and `eslint.config.mjs` have empty
  diffs; nothing under `workdocs/ai/`, `src/app` or `src/stories` committed; no
  push performed. ✓

## Behaviour-equivalence assessment

No runtime behaviour change: type annotations only (`any`→`unknown`,
compile-time; `kanban-board.component.ts:158` supplies its own `T`, scrum
consumers compile through the green `build:lib`), comment moves, one
`tabindex="-1"` on a `role="menu"` panel that is keyboard-delegation only
(correct per the rule's intent), one new constant replacing the identical
literal. Playbook steps without an object (subtraction/equivalence script) were
waived by the planner adaptation; the equivalence proof is the widened lint
gate plus scoped specs, both green at this head.

## Blocking findings

None.

## Notes (non-blocking)

1. REPORT.md cites `evidence/baseline-lint.log` as showing
   "All files pass linting." — the log does not contain that line (see
   out-of-scope finding below for why). The log does end `[exited with code 0]`
   and the recorded base sha is correct, so the baseline claim stands on
   `exit 0` + sha, just not on the quoted sentence. Documentation imprecision
   only.
2. REPORT.md says `kanban-board.component.ts:159`; the `contentChild` use is at
   line 158. Off-by-one in prose, no consequence.
3. Scope probe run on 1 of the 6 planner-named dirs dynamically (`src/files`);
   the remaining 5 are proven via the tsconfig include listing. The prompt's
   own example ("in one of them") reads as satisfied; recording the method here
   for the next reviewer.
4. This reviewer's JUNIT aggregation counted 77 suites vs the Vitest reporter's
   76 test files in `evidence/scoped-tests.log` (aggregation difference; both
   runs 0 failures).

## Out-of-scope finding (needs a ticket, owner decides)

**The `rtk` proxy corrupts `npm run lint` runs.** Observed twice at this head
and once in the planner's own `evidence/baseline-lint.log`: the wrapper
rewrites `npm run lint` into its own ESLint invocation with a repo-wide glob
and JSON format — it lints files the real gate never lints (`.github/scripts/*.mjs`,
`.probe*.mjs`, `.storybook/main.ts`), prints a fatal "not found by the project
service" parsing error for `.storybook/main.ts`, prints
`ESLint output (JSON parse failed…)` and can exit non-zero
(reviewer's first run exited 1) while the real gate is green. This is an
environment/tooling defect, present at the base commit, not reached or copied
by this change — per the blocking rule it does not block this delivery. It
matters because gate evidence captured through the wrapper (like
`baseline-lint.log`) does not show what the REPORT claims it shows. Recommend a
TICKET to make `rtk` bypass (or proxy) any `ng lint` invocation. Not filed by
this review: this session is authorized to write only this REVIEW.md.

## Token report

not available (harness exposes no token counters for this run; nothing
estimated).

VERDICT: APPROVED
