# REPORT.md — TICKET-13-12-2026-01 (lint covers all source)

**Base commit:** b896a0f7102193361b67fbf45ba71bdddc811039

## Playbook: refactoring

Structure/config changes; runtime behaviour does not. Source artifact:
`workdocs/ai/artifacts/TICKET-13-12-2026-01.md` (open, used as source, never rewritten).

## Planner evidence (base commit, all probes through `npm run lint`)

- Baseline gate: `npm run lint` (src/lib scope) **passes** on the base commit, exit 0.
  `evidence/baseline-lint.log`.
- Widened-scope probe on `src/files` (a secondary entry point): **10 parsing errors** —
  every file is "was not found by the project service": `src/files` belongs to no
  tsconfig (`tsconfig.lib.json` include lacks it; project service resolves through the
  solution-style references in `tsconfig.json`). `evidence/probe-files.log`.
  Confirms `gotchas/tsconfig-lib-must-include-all-library-source-directories.md` live.
- Widened-scope probe on `src/agent` (entry already inside `tsconfig.lib.json`): **3
  errors**, all `@angular-eslint/no-output-native` (outputs named as standard DOM
  events). `evidence/probe-agent.log`.
- Scope map (checked out, this commit):
  - Published secondary entry points (`src/*/ng-package.json`): 21 — agent, barcode,
    builders, calendar, camera, charts, code-editor, cron, diagrams, files, gantt,
    gen-ui, harness-ui, kanban, math, primitives, scanner, scrum, slots, storyboard,
    terminal.
  - In `tsconfig.lib.json` include: 15. **Missing from every tsconfig: files, gen-ui,
    harness-ui, primitives, slots, terminal.**
  - `src/environments/environment.ts` and `src/environments/types.ts`: not in any
    tsconfig include (tsconfig.app has `src/app/**` + `*.d.ts` only) — same
    project-service failure family once linted.
  - Covered otherwise: `src/main.ts` (tsconfig.app `files`), `src/*.d.ts` (tsconfig.app
    include), `src/test-setup.ts` (tsconfig.spec).
  - eslint.config.mjs ignores (deliberate, upstream contract): `src/app/**`,
    `src/stories/**/*.ts`, `src/tests/**`, `tests/**`, `**/*.spec.*`,
    `src/polyfills.ts`, `src/zone-flags.ts`, `**/cli-module.*`.
  - Current gate: `for-angular` project `lintFilePatterns` = `src/lib/**/*.ts` +
    `src/lib/**/*.html` only (angular.json line ~56).

## Decision

One obvious shape for the gate widening; per-finding rule for the findings:

1. Widen `for-angular` `lintFilePatterns` to `["src/**/*.ts", "src/**/*.html"]` (same
   surface the `for-angular-app` target already declares). eslint ignores stay
   untouched — app/stories/tests exclusions are the deliberate upstream contract; the
   ticket's target is the published entry points.
2. Add the 6 uncovered entry dirs (files, gen-ui, harness-ui, primitives, slots,
   terminal) to `tsconfig.lib.json` include, and `src/environments/**/*.ts` to
   `tsconfig.app.json` include, so the project service resolves every linted file.
3. Fix the real findings the widened scope shows, rule by rule:
   - Preferred: change the code minimally (e.g. rename the offending `@Output` and
     update its emit sites) — behaviour-preserving, no public-contract change to a
     published entry point unless unavoidable.
   - If a rename would change a published entry point's template API: a targeted
     per-line `eslint-disable` with a reason comment is acceptable; NEVER disable a
     rule wholesale, never touch rule severities to get green.
4. `npm run build:lib` once at the end: the tsconfig.lib.json widening changes the
   library build program — this is a packaging-level change, the one build the test
   economy rule allows.
5. Scoped tests only for source files actually edited: `npm run test:fast -- --include='<glob>'`,
   one call, every affected spec glob together.

Rejected alternative (recorded, do not re-litigate): un-ignoring `src/app` and
`src/stories` for full-demo lint — outside this ticket ("every published entry
point"), large findings wave in demo code. Separate ticket if the owner wants it.

## Complexity

Score: **6** — config trio (angular.json, tsconfig.lib.json, tsconfig.app.json) plus
an unknown findings set across 21 entry points (probes found 3 real findings in
`src/agent` and a 10-file tsconfig gap in `src/files` alone). One-way door:
`tsconfig.lib.json` include widening changes the library build program, gated by one
`npm run build:lib`. Output renames touch published template APIs — mitigated by the
per-finding rule above. Regression risk: low-to-medium, covered by the lint gate
itself plus scoped tests.

## Findings of the widened scope (planner probes — full count recorded by the implementer below)

- `src/files`: 10 × project-service parsing errors (tsconfig gap, fixed by Decision 2,
  not lint-rule findings).
- `src/agent`: 3 × `@angular-eslint/no-output-native` (error).
- Full widened-scope count and rule list: IMPLEMENTER fills the section below.

## Implementer completion report (filled by the implementer)

### What changed and why

The Decision was executed as written, in two commits (order adjusted, see Deviations):

- `f898f55f` `fix(lint)` — resolves every finding of the widened scope (13 source files).
- `fe1531b8` `chore(lint)` — widens `for-angular` `lintFilePatterns` to `["src/**/*.ts", "src/**/*.html"]`,
  adds `src/files`, `src/gen-ui`, `src/harness-ui`, `src/primitives`, `src/slots`,
  `src/terminal` to `tsconfig.lib.json` include and `src/environments/**/*.ts` to
  `tsconfig.app.json` include. `eslint.config.mjs` untouched (no targeted addition was
  required); the `for-angular-app` lint target untouched.

### Widened-scope findings: full count and rules (implementer record)

The planner probes saw 10 parsing errors (`src/files`) + 3 errors (`src/agent`). The
full picture only appears after Decision 2 removes the tsconfig gap: **137 project-service
parsing errors** across the 6 uncovered entry dirs + `src/environments` (config, not
lint-rule findings), plus **21 real findings in 12 files (8 errors, 13 warnings)**:

| Rule | Severity | Count | Fix |
| --- | --- | --- | --- |
| `@angular-eslint/no-output-native` | error | 3 | targeted per-line disable + reason (published outputs `close`, `select`, `toggle`) |
| `@angular-eslint/no-input-rename` | error | 1 | existing disable moved below the JSDoc it was separated from (mispositioned) |
| `@angular-eslint/template/interactive-supports-focus` | error | 1 | `tabindex="-1"` on the menu panel (focus goes to items; container is keyboard delegation only) |
| `@angular-eslint/template/elements-content` | error | 1 | targeted disable + reason (contentless overlay hit-area named via `aria-labelledby`) |
| `@typescript-eslint/class-literal-property-style` | error | 1 | base getter now returns new `APEX_DEFAULT_TYPE` constant (keeps the 7 subclass getter overrides valid) |
| `no-control-regex` | error | 1 | targeted disable + reason (rejecting `\x00`–`\x20` is the purpose of the R2-4 same-origin hardening) |
| `@typescript-eslint/no-explicit-any` | warning | 8 | code fix: `Record<string, any>` → `Record<string, unknown>` (7, `workspace-session-model.ts`) and `DcfKanbanCardDirective<T = unknown>` (1) |
| Unused eslint-disable directive | warning | 5 | 4 stale comments deleted, 1 (the mispositioned gantt one) repositioned |

### Deviations from the Decision / playbook

- **Commit slice order**: fixes first (`f898f55f`), config widening second (`fe1531b8`),
  so the gate is green at every commit — config-first would land the widened gate red.
  The planner allowed "adjust as the diff demands". Old `src/lib` gate stayed green
  through commit 1 (no `src/lib` file touched).
- **Output renames not used for `no-output-native`**: the preferred minimal fix was not
  behaviour-preserving here. All three outputs have in-repo consumers
  (`agent-chat.component.html` binds `(select)`/`(close)`/`(toggle)`;
  `chat-artifact.stories.ts` binds `(close)`) and the rule fires on aliases too, so no
  consumer-safe equivalent exists; renaming would also change the published template API
  of the `agent` entry and require edits under `src/stories` (forbidden scope). The
  Decision's explicit fallback (targeted per-line disable + reason) was applied, following
  the repository's own established pattern (`src/terminal/*`, `src/agent/chat-message-*`,
  `src/agent/utils/agentMediaUrl.ts` already carry identical disables).
- **Playbook adaptation (planner-recorded)**: steps 2 (subtraction) and the step-4
  equivalence script have no object here. The widened lint gate plus the scoped specs are
  the equivalence proof.

### Flagged decisions

Targeted `eslint-disable-next-line` added (5, each with a reason comment; no rule
severity touched, no wholesale ignore):

1. `src/agent/components/chat-artifact/chat-artifact.component.ts` — `@angular-eslint/no-output-native`, output `close`.
2. `src/agent/components/chat-suggested-actions/chat-suggested-actions.component.ts` — `@angular-eslint/no-output-native`, output `select`.
3. `src/agent/components/chat-tool/chat-tool.component.ts` — `@angular-eslint/no-output-native`, output `toggle`.
4. `src/diagrams/components/graph/runs/GraphRunClient.ts:99` — `no-control-regex` (`\x00` rejection is the hardening check itself).
5. `src/harness-ui/projects/harness-projects-page.component.ts` (inline template) — `@angular-eslint/template/elements-content` (contentless overlay button, accessible name via `aria-labelledby`).

No `warn` finding was left red or suppressed: all 13 warnings were fixed in code
(`Record<string, unknown>` is safe for templates — `strictTemplates: false` in
`tsconfig.json`, and no template type-check runs in storybook/spec builds; verified
`kanban.stories.ts` `let-task` usage compiles in the scoped run, which includes the
kanban stories contract specs).

### Difficulties

- The tsconfig-gap files yield only "not found by the project service" errors until they
  join a tsconfig, so the true findings set (21) surfaced only after Decision 2 — two lint
  passes were needed before the fix wave could be complete.
- `npm run build:lib` regenerates `src/assets/core.css` (build:tools side-effect, a
  minified Tailwind artifact one-liner). Restored via `git checkout`; not task work.
- Note for the reviewer: `DcfKanbanCardDirective` default changed `any` → `unknown`;
  internal consumers pass their own `T` (`kanban-board.component.ts:159`), so no consumer
  relied on the default.

### Changed files

Config (commit 2, `fe1531b8`): `angular.json`, `tsconfig.lib.json`, `tsconfig.app.json`.

Source (commit 1, `f898f55f`): `src/agent/components/chat-artifact/chat-artifact.component.ts`,
`src/agent/components/chat-model-selector/chat-model-selector.component.html`,
`src/agent/components/chat-suggested-actions/chat-suggested-actions.component.ts`,
`src/agent/components/chat-tool/chat-tool.component.ts`,
`src/charts/components/apex/apex-chart.component.ts`, `src/charts/components/apex/apex-config.ts`,
`src/diagrams/components/graph/runs/GraphRunClient.ts`,
`src/gantt/components/gantt/gantt.component.ts`,
`src/gantt/directives/gantt-template.directives.ts`,
`src/harness-ui/projects/harness-projects-page.component.ts`,
`src/harness-ui/workspaces/workspace-session-model.ts`,
`src/kanban/components/kanban-board/kanban-board.component.ts`,
`src/kanban/directives/kanban-template.directives.ts`.

Documentation updates (common rule 1): new exported symbol `APEX_DEFAULT_TYPE` carries a
full JSDoc block (`apex-config.ts`); `resolveCallArgs` JSDoc `@param` types updated to
match the new `Record<string, unknown>` signature; `APEX_LABEL_ROTATION_WIDTH`-style
constant convention followed. No other touched symbol's doc changed (behaviour did not).

### Proofs (verbatim)

1. Baseline pin (base commit `b896a0f7`): `evidence/baseline-lint.log`, exit 0, "All files pass linting."
2. `npm run lint` after all fixes, on the committed tree (`evidence/final-lint.log`):

   ```
   > ng lint for-angular

   Linting "for-angular"...

   All files pass linting.
   ```
   Exit 0 — zero errors, zero warnings on the widened scope.

3. Scoped specs, ONE `npm run test:fast` call with every affected glob
   (`evidence/scoped-tests.log`):

   ```
    Test Files  76 passed (76)
         Tests  1490 passed (1490)
   ```
   Exit 0. Globs: `**/agent/**`, `**/charts/components/apex/*`, `**/graph/runs/*`,
   `**/gantt/**`, `**/kanban/**`, harness projects page, workspace session model + page.

4. `npm run build:lib`, once, after the gates (`evidence/build-lib.log`): exit 0,
   ends through `postbuild:lib` (`node ./bin/lib-package-root.js clean`).

## Tokens

(planner: not available)
(implementer: not available)
STATUS: DONE
