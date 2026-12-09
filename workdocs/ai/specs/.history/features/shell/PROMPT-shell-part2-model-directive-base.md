Respond in caveman mode (terse, full technical substance) in your own output and in the final report.

# Task — shell part 2: `DcfShellComponent` extends `DcfModelDirective`

Repo: /home/demerson/development/saaskit/angular (Angular 21 + Ionic library in `src/lib`, demo app in `src/app`).
Read first: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/LESSONS.md` (apply Confirmed entries — L-058
on import cycles is directly relevant), `.specs/features/shell/analysis-shell.md` and the part 1 report
`.specs/features/shell/report-shell-part1-component-models.md` (flagged decision 1 is what this task reverses).

Skills (mandatory, invoke via the Skill tool; if one does not resolve, read `workdocs/ai/skills/<name>/SKILL.md` and say
so): `decaf-angular-component`, `decaf-angular-testing` (validation chain).

## Context

Part 1 made `DcfShellComponent` extend `DcfRepositoryDirective` and hand-wrote the record read
(`resolveShell` → `repository.read(parsePkValue(...))`) because extending `DcfModelDirective` broke the build:
`src/lib/directives/model.directive.ts:26` imports `DcfToastComponent` from the components **barrel**
(`'../components'`), and the shell is exported from that barrel, so `DcfModelDirective` is still undefined when the
shell's `extends` clause evaluates. The user decided the shell extends `DcfModelDirective` and reuses its `load(pk)`.

## What to do

1. **Break the cycle at its source**: in `model.directive.ts`, import `DcfToastComponent` from its own file
   (`'../components/toast/toast.component'`) instead of the barrel. Check the other `src/lib/directives/**` files for
   the same barrel import pattern and fix any that close a cycle with the shell; list them in the report.
2. **`DcfShellComponent extends DcfModelDirective<ShellModel>`**. Remove the hand-written repository read from
   `resolveShell`; a `modelId` read goes through the inherited `load(pk)` / `handleRead`. Keep the rest of the
   contract unchanged: `model` input instance wins, registered name → `modelName`, no source → `ShellModel` defaults,
   graceful fallback to defaults when no `ShellModel` repository is registered (spec C7), no write after teardown.
   Do not add new persistence code; if `load()` side effects (operation state, not-found flags, toasts) leak into the
   shell, record it and pick the smallest containment — flag it.
3. Update the shell `README.md` and JSDoc to name the new base; keep specs green (adjust only what the base change
   requires — the behavioral cases C1–C7 must stay).

## Scope — hard limits

- May write ONLY: `src/lib/components/structure/shell/**`, the barrel-import line(s) in `src/lib/directives/**`,
  and the report file below.
- Forbidden: `src/app/**`, `src/lib/engine/**`, `src/lib/components/renderer/**`, other component folders, `.specs/**`
  other than the report, skills, seeds, git commit/push or any git write, npm install / dependency changes, edits
  outside the repo. Leave changes uncommitted.
- If something outside scope is required, do not do it — record it in the report.
- Decision gate: on ambiguity make the best call, apply it, and write
  `DECISION FLAGGED FOR REVIEW: <decided> vs <alternative> — <reasoning>` in the report.

## Verification (foreground; report results)

- `npx ng test app --watch=false --include='**/structure/shell/**'` and `--include='**/model.directive.spec.ts'` — green.
- `npx ng test app --watch=false` (full) — no new failures; name pre-existing ones.
- `npx ng lint lib`, `npx tsc -p tsconfig.lib.json --noEmit`, `npx tsc -p tsconfig.app.json --noEmit` — no new errors.
- `git status --short` — proves only allowed files changed.

## Final report

Write `.specs/features/shell/report-shell-part2-model-directive-base.md` and answer in chat (under 20 lines): files
changed and how, cycle fix (which imports), what `resolveShell` became, test/lint/tsc results, flagged decisions,
anything needing the user's attention. Run every gate in foreground; never end your turn waiting on a background job.
