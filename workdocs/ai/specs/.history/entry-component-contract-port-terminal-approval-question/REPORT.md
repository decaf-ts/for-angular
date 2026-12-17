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

Implementer confirmation (2026-12-17): both files exist with exactly those titles and exports; the
approval story additionally carries `NoArguments`, `Disabled` and `LongContent` as planned.

## Complexity

**Complexity: 5/10** — two component contracts in one entry, ~450 lines of SCSS re-expressed as 42
theme slots and four new spec files, but no public API change, no shared-file contention (the entry
index and surface stay untouched) and no stored shape.

## Implementation

Two slices, one commit each, on branch `spec/eccp-wave3` in the session worktree
`.claude/worktrees/eccp-wave3` (base `c4170369`). Only this lane's paths were staged, by path.

- `3352804e` — `DECAF-26 refactor(terminal): move the approval card to the theme contract` (S1,
  `Status: in progress`).
- S2 commit — `DECAF-26 feat(terminal): bring the question form to the component contract`
  (`Status: in review`); the sha is the last commit of this lane.

### What was built

**S1 — `TerminalApprovalComponent`.** New `terminal-approval/theme.ts` with
`ITerminalApprovalTheme` and `terminalApprovalTheme` (21 slots, every legacy hook class kept, each
colour a palette utility with its `dark:` counterpart). The component moved to `styleUrl`, gained
`@Dynamic()`, `IDecafComponent` (`className`, `uid` default `dcf-terminal-approval-<random>`,
`locale`, `refreshing`, `enableDarkMode`, `elementClass`) and the `NgxMediaService` dark effect
inside `untracked`; every input, output, computed and method kept its name and body. The template
binds `elementClass()` on the root and `theme.*` on every element and carries
`data-terminal-approval`, `data-terminal-approval-row`, `data-terminal-approval-command` and
`data-terminal-approval-arguments`; the `.scss` is the `:host` block only. New component spec
(10 tests: theme walk, unknown-tool fallback, gated rows, pretty JSON, allow/reject/cancel/Escape,
disabled guard, `IDecafComponent` surface, dark on/off), README and the `Libraries/Terminal/Approval`
story set with its three-test story spec.

**S2 — `TerminalQuestionComponent`.** New `terminal-question/theme.ts` with
`ITerminalQuestionTheme` and `terminalQuestionTheme` (21 slots, hooks kept, the text-field focus
pattern on the inputs, the outline indicator on the controls and buttons). The component gained the
same contract wiring (`uid` prefix `dcf-terminal-question-`, CommonModule for the control
`[ngClass]`) plus `questionId(index, suffix)` / `questionName(index)` derived from `uid()`; every id,
radio group name and label `for` now comes from those helpers, so two forms never collide. The
template keeps `novalidate`, the fieldset/legend structure, the custom/secret branches, the
`role="alert"` error and the disabled bindings and adds the five `data-terminal-question*`
attributes. New component spec (12 tests: theme walk including the option and error states,
single/multi select, custom text, invalid submit, ordered trimmed emission, reset, disabled guard,
secret password, per-instance ids/names, `IDecafComponent` surface, dark on/off), README and the
`Libraries/Terminal/Question` story set with its three-test story spec.

### Gates at HEAD (real output)

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| Scoped lib run | `npm run test:fast -- --include='**/terminal-approval.component.spec.ts' --include='**/terminal-question.component.spec.ts' --include='**/terminal-approval.stories.spec.ts' --include='**/terminal-question.stories.spec.ts'` | `4 passed` files, `28 passed` tests, 4.28s | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | no output | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | no output | 0 |
| Contract gate, default | `node .../check-terminal-approval-question-contract.mjs` | `check-terminal-approval-question-contract: rows 127,128 reserved for this spec` | 0 |
| Contract gate, `--contract` | same, `--contract` | `check-terminal-approval-question-contract: rows 127,128 reserved for this spec, contract green` | 0 |
| Program roadmap gate | `node .../check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 30 pending, 54 done, 4 in spec, 37 excluded` (counts include the other lanes' concurrent rows; exit 0) | 0 |
| Storybook build | `npm run storybook:build` | `Storybook build completed successfully` | 0 |

`checks.md` proofs C1-C22 are covered by the scoped run, the two contract-gate modes and the
recorded gate table; every theme slot is asserted through the rendered DOM by the two component
specs.

### Visual check (prose, per POLICY 2026-12-16 — no screenshot)

Not performed in a Storybook dev server: port 6006 is occupied by the main checkout's Storybook,
which does not serve this worktree, and the one-server rule forbids starting a second one. The
stories were compiled and indexed by the `storybook:build` gate and their contracts are asserted by
the two story specs; a light/dark visual pass remains open for the owner.

### Deviations from the plan

1. **Composite slots replace, not stack, the member their state overrides.** `rowStacked` repeats
   the row base with `items-start` in place of `items-baseline`; `buttonDeny`, `buttonAllow` and
   `buttonPrimary` repeat their base slot with their own border/text/hover colours; `controlRadio`
   and `controlCheckbox` repeat the control base with their own radius (`rounded-full` /
   `rounded-sm`). Stacking both members would leave two utilities of the same property on one
   element, resolved by compiled CSS order (styling skill, "Utility conflicts on one element").
   Every base token other than the overridden member is still repeated literally.
2. **The deny resting tint moved to the hover tint.** The old
   `color-mix(in srgb, error 12%, transparent)` background is expressed as the pair AC 4
   enumerates, `hover:bg-error-50 dark:hover:bg-error-500/10`, and the resting background stays the
   neutral button surface; `color-mix` is forbidden by the criterion, so the tint cannot live at
   rest as a functional colour literal.
3. **Reduced motion.** The per-component `prefers-reduced-motion` blocks were replaced by
   `motion-reduce:transition-none`, which AC 4 lists; the global `a11y.scss` guard also covers it.

### Flagged decisions for review

- **DECISION FLAGGED FOR REVIEW:** the disabled `:hover:not(:disabled)` guard is not reproduced as
  the `enabled:` Tailwind variant vs keeping it; the plan enumerates the hover pairs without the
  `enabled:` prefix, and disabled buttons already dim to 0.55 and are non-interactive — a hover
  tint on a disabled control was accepted as cosmetic so the class strings match AC 4 literally.
- **DECISION FLAGGED FOR REVIEW:** the approval arguments row keeps `data-terminal-approval-row`
  (the plan says "every details row"), so the payload-present card exposes five rows, not four:
  the tool row, the three gated rows and the stacked arguments row vs counting the arguments row
  separately from the row contract.
- **DECISION FLAGGED FOR REVIEW:** `README.md`/story JSDoc describe the deny hover tint as the
  resting tint of the old card, following deviation 2, rather than claiming a resting tint that
  does not exist.

### Difficulties

- The worktree carries the other three lanes' uncommitted work; every commit was made with explicit
  pathspecs, and `roadmap.md` / `evidence/inventory.tsv` were never edited or staged.
- Prettier reformats the Angular templates (one attribute per line), which leaves collapsible
  whitespace inside the command `<code>`; the spec trims `textContent` before comparing.
- The base commit's gates were not re-measured (planner baseline taken as given).

## Tokens

- planner: input 153305, output 86084, cache read 10007826, cache write 0, cost_usd not available (session-usage.py)
- implementer: input 155285, output 75643, cache read 16394538, cache write 0, cost_usd not available (session-usage.py)
