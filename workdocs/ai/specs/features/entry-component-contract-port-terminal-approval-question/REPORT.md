# REPORT — entry component contract port, terminal slice (approval and question)

**Base commit:** c4170369 (branch `newForAngularMigrations`, 2026-12-17; the working tree also
carries the orchestrator's rows 127/128 assignment edits in `roadmap.md` and
`evidence/inventory.tsv`, preserved unchanged by this planning run)

## Playbook

`spec-fast` (spec route). The task already carries an assigned spec folder and the program's
`POLICY.md`; the planner wrote `plan.md` and `checks.md` in the spec-lean schema, the mechanical
contract gate, the two dispatch prompts and the frontend complement, and recorded the scoped
baseline gates. Two slices, one per roadmap row, sequential: S1 `TerminalApprovalComponent`
(row 127), S2 `TerminalQuestionComponent` (row 128).

## Lane and scope

Lane I of four parallel lanes in this wave. The lane owns the `terminal` entry only:
`src/terminal/components/terminal-approval/**`, `src/terminal/components/terminal-question/**`,
their two new stories under `src/stories/terminal/` and this spec folder. Lanes F (charts),
G (agent) and H (files) own their entries; this delivery never edits them, and both prompt files
state that rule. Row 129 (`TerminalSurfaceComponent`) and its story/spec stay untouched.
`roadmap.md` and `evidence/inventory.tsv` are not edited: rows 127/128 already read
`in spec entry-component-contract-port-terminal-approval-question`; the orchestrator folds status
at close.

## Decision

- **Route:** spec, `spec-fast`. The task has an assigned spec folder, a program policy and a
  mechanical gate convention; no `BUG-*.md`/`TICKET-*.md` is created (owner rule: stay on the spec
  program).
- **Shape:** the contract shape of the newest delivery (`src/files/components/at-file-dock/`):
  `theme.ts` class slots keeping the legacy hook classes inside the strings, `@Dynamic()`,
  `IDecafComponent`, `styleUrl`, `.scss` with `:host` only, spec with `expectSlotRendered`, README
  with the five sections, story with the closing `Dark mode` via `enterDarkMode()`.
- **Question ids:** the static per-index ids/names become `uid()`-derived. This is the a11y
  contract's unique-id rule and the only behavior-adjacent change; the selection/validation
  pipeline is untouched.
- **Palette mapping:** the current `--dsw-alias-*`/`--ds-*` tokens map to the styling skill's
  palette pairs (warning/success/error semantic bases with a lighter dark step, gray neutrals,
  primary focus/outline); no new colour is introduced.
- **Kept on purpose:** the `agent.terminal.*` keys with their English fallbacks (no catalog entry
  exists and no copy is invented), the `on*` method names (shipped public contract; the style
  guide's `handle*` rule is for new code), the legacy BEM hooks (stable selectors of a shipped
  component; new tests use roles/data attributes instead), and no `ChangeDetectionStrategy`
  (POLICY 2026-12-16).

## Baseline gates (real output at the base commit)

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| Scoped terminal run | `npm run test:fast -- --include='**/terminal-surface.component.spec.ts'` | 1 file, 4 tests passed, 4.14s | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found` | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found` | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Program roadmap gate | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 26 pending, 54 done, 8 in spec, 37 excluded` | 0 |
| Contract gate, default | `node workdocs/ai/specs/features/entry-component-contract-port-terminal-approval-question/check-terminal-approval-question-contract.mjs` | `check-terminal-approval-question-contract: rows 127,128 reserved for this spec` | 0 |
| Contract gate, `--contract` | same, `--contract` | 54 errors — red before implementation by design | 1 |

Plan and checks validators: `validate_plan.py` and `validate_checks.py` exit 0 (recorded in
`evidence/index.md`).

## Artifacts

- `plan.md` — 18 acceptance criteria, shape, surface, no one-way door, assumptions.
- `checks.md` — 22 checks in 2 slices, coverage join, the nine swept dimensions, handoff.
- `check-terminal-approval-question-contract.mjs` — the mechanical gate (default = roadmap state,
  `--contract` = component contract).
- `IMPLEMENTER-PROMPT.md`, `REVIEWER-PROMPT.md`, `prompt-frontend.md`.
- `evidence/index.md` — planner baseline block plus the implementation gate table to fill at HEAD.

## Stories (owner checklist — implementer confirms the final ids)

- `TerminalApprovalComponent` — `src/stories/terminal/terminal-approval.stories.ts`, title
  `Libraries/Terminal/Approval`; exports `Default`, `NoArguments`, `Disabled`, `LongContent`,
  `DarkMode`; story spec `src/stories/terminal/terminal-approval.stories.spec.ts`.
- `TerminalQuestionComponent` — `src/stories/terminal/terminal-question.stories.ts`, title
  `Libraries/Terminal/Question`; exports `Default`, `MultiSelect`, `FreeText`, `Secret`, `Disabled`,
  `DarkMode`; story spec `src/stories/terminal/terminal-question.stories.spec.ts`.

## Complexity

**Complexity: 5/10** — two component contracts in one entry, ~450 lines of SCSS re-expressed as 42
theme slots and four new spec files, but no public API change, no shared-file contention (the entry
index and surface stay untouched) and no stored shape.

## Tokens

- planner: not available (the harness exposes no token counts for this run)
