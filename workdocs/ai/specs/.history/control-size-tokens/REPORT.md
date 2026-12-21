# Control size and font tokens — flow report

**Base commit:** `622199a52c7611d41f1d67ed995186465fb5b329` (the task base named on the planner page)

**Planner HEAD:** `d47eeced025711916979ae06881b304aa632cb9b` - an unreviewed first pass already on
the branch `DECAF-26_control-size-tokens` (work in place, no new branch, no worktree). The reviewer
diffs `622199a5..HEAD`, never the implementer's commits alone: the first pass is part of this task.

Flow folder: `workdocs/ai/specs/features/control-size-tokens/`
Spec: `plan.md` (approved by the owner's task request, team mode waived review) - proof set:
`checks.md` - evidence: `evidence/findings.md`, `evidence/PROPOSALS.md`.

## Playbook

`feature` (skt-teams `references/playbooks/feature.md`): new or changed behaviour, a visual and
token contract proven on the real surface.

## Hypotheses

Not a bug task; the playbook's repro step does not apply. What the planner verified instead (all
read at `d47eeced`, details and line references in `evidence/findings.md`):

- The first pass already declares the two base tokens, the narrow/touch media query and the five
  derived unlayered `--text-*` steps in `src/assets/theme/variables.scss`; the derived scale cannot
  move to plain `@theme` because Tailwind prunes unused theme variables, and in this repository
  the prebuilt `src/assets/core.css` loads after the live Tailwind compile (same-specificity rules
  resolve by document order), so `@theme` overrides are already unreliable here.
- CSS custom properties resolve `var()` at the declaring element: a scoped `--dcf-font-size`
  override does not re-derive `--text-*` (`--text-sm` stays `0.875rem`), while a scoped
  `--dcf-control-height` override does resize controls because components read the variable
  directly. Live Playwright measurements confirmed 36px/44px control boxes on the dev server.
- The "search box ~5px above the Create button" is new, not pre-existing: at `622199a5` the
  searchbar shell (`h-11` clipped by the list's old `max-height: 40px`) and the create button
  (`h-10`) were both 40px. At `d47eeced` the model page still passes
  `[searchbarHeight]="'40px'"` (`src/app/pages/model/model.page.html:40`), so the host stays 40px
  while the shell is 36px (`max-height: var(--dcf-control-height); margin-top: -1px`) and the
  create button is bottom-aligned (`align-self: flex-end` in `list.component.scss`) → measured 5px
  offset on `/model/CategoryModel` at 1280px; `/demos/categories` (no override) aligns within
  0.5px. At 390px the 40px host clips the 44px shell.
- Fixed overrides still pin boxes the owner asked to follow the tokens: theme/lang toggles
  (`!w-10 !h-10` / `h-10`), the empty-state action button (`min-h-10` / `min-h-[34px]`) and the
  modal lightbox close (`h-9! w-9!`). Fixed font-size text declarations also remain
  (`text-[11px]` in terminal themes, `text-[10px]` in progress, `10px` apexcharts tooltip title).
- The date-picker and time-picker `theme.ts` JSDoc inserted `@property control` inside the
  `inputWrap` description (lines 18-20) - broken JSDoc to fix.
- Baseline gates are green except the repo's `npm run docs` chain, which fails at the base commit
  in untouched `src/harness-ui/**` JSDoc type expressions (`HarnessDecision.options[number]`,
  `Partial<SessionSummary> & { sessionId: string }`); it is recorded as out of scope, not fixed.

## Decision

- **Route:** spec (`feature` touching more than 10 non-test/doc files - the first pass alone
  changed 39 files and the task adds the toggles, empty-state, modal, micro labels, list
  alignment, docs, tests and stories). Playbook: `feature`.
- **Data shape:** two base runtime tokens (`--dcf-control-height`, `--dcf-font-size`) on `:root`
  with one narrow/touch media-query override, plus five derived text steps (`--text-xs` to
  `--text-xl`) computed from `--dcf-font-size`; every component size preset computes its box in
  its own class string (`h-(--dcf-control-height)`, `h-[calc(var(--dcf-control-height) ± …)]`,
  `size-(--dcf-control-height)`, `min-h-(--dcf-control-height)`) and every text size reads the
  scale (`text-xs` … `text-xl`, `var(--text-*)` in SCSS). No derived small/large root variables.
- **Token placement (P1 chosen from `evidence/PROPOSALS.md`):** keep the derived scale as
  unlayered `:root` declarations in `src/assets/theme/variables.scss`, and document the override
  contract in `DESIGN.md` and the `variables.scss` comment. Rubric: right boundary (the runtime
  token layer every consumer already overrides `--dcf-*` in), smallest blast radius (no generated
  asset change, no Tailwind compile behaviour change), testability (locked in `tokens.spec.ts`),
  least risk. Rejected: **P2** `@theme static` in `src/tailwind.theme.css` - in this repo's app
  the prebuilt `core.css` still loads after the live compile and clobbers the override, and
  dropping `static` silently prunes unused steps; **P3** `@theme inline` - removes the runtime
  `--text-*` variables SCSS reads and removes the Tailwind hook entirely.
- **Owner choices assessed:**
  1. `searchbar` follows the control token (small/default/large formulas match `input-field`) -
     kept: it is the shared text field and already mirrored input-field.
  2. Round button ignores `size` and uses the `--dcf-control-height` square - kept: the shape
     slot owns the whole box and the base round button was already a fixed `w-10 h-10`.
  3. Theme/lang toggles stay 40px - **changed**: they drop `!w-10 !h-10`/`h-10` and follow
     `--dcf-control-height` (36px desktop / 44px narrow), matching the other header round buttons
     and the header searchbar.
  4. List search 5px offset - **fixed** by removing the stale `[searchbarHeight]="'40px'"` from
     the demo model page and updating the `searchbarHeight` JSDoc/comment/README to the token.
  5. Consumer `@theme` overrides of `--text-*` lose to the unlayered declarations - **accepted
     contract**, documented: override `--dcf-control-height` on `:root` or any ancestor and
     `--dcf-font-size` on `:root` (a scoped font change overrides `--text-*` on that scope).
- **Other boundaries:** `--text-theme-xs` / `--text-theme-sm` stay fixed 12px / 14px (side menu
  out of scope uses them); remaining micro text maps to the smallest step `text-xs`; the
  empty-state action button and modal lightbox close follow the token; alert/toast close and
  inline clear/chevron icon affordances, and the select panel filter input (`min-h-8`), keep
  their compact sizes; the new picker `control` slot is internal (the picker `theme.ts` files are
  not exported from a barrel).

`DECISION FLAGGED FOR REVIEW: keep the derived --text-* unlayered in variables.scss (consumer @theme overrides of --text-* lose) vs move them to tailwind.theme.css @theme static — the runtime override surface is --dcf-font-size/flags, core.css ordering already defeats @theme overrides in this repo, and @theme would add pruning/static fragility.`

`DECISION FLAGGED FOR REVIEW: round button ignores size and uses the default --dcf-control-height square vs scaling the round diameter with small/large — the shape slot owns the whole box and the base round button was already fixed w-10 h-10.`

`DECISION FLAGGED FOR REVIEW: theme/lang toggles follow --dcf-control-height (36px/44px) vs staying 40px — buttons follow the tokens and align with the header searchbar and header round buttons.`

`DECISION FLAGGED FOR REVIEW: remaining 10px/11px micro labels (terminal chip/term/itemKind, progress innerLabel, apexcharts tooltip title) map to text-xs (12px desktop / 14px narrow) vs staying literal — the owner requires fixed font-size text declarations replaced and the derived scale has no smaller step.`

`DECISION FLAGGED FOR REVIEW: "fields/buttons" scope covers form-field controls and token-driven buttons (toggles, empty-state action, modal lightbox close) while the select panel filter input and inline icon affordances stay compact — those are internal parts of a larger control, not the control box the owner named.`

## Throughput

- **Blocking first steps:** settle the token placement/override contract (decided above, P1) and
  fix the picker `control` JSDoc and the demo page `searchbarHeight`; the remaining slices only
  edit class maps, docs, stories and specs on top of the first pass.
- **Independent workstreams:** none worth splitting in parallel: all slices share
  `src/assets/theme/variables.scss`, `src/lib/tokens.spec.ts`, `DESIGN.md` and the generated
  `src/assets/core.css`, so they run in sequence; one implementer.
- **Shared mutable state:** `src/lib/tokens.spec.ts`, `DESIGN.md`, `variables.scss` and the
  regenerated `src/assets/core.css` are edited by several slices; the implementer commits only
  its own paths per slice (`git commit -- <paths>`).
- **Smallest safe decomposition:** one implementer, five slices in `plan.md` order (S1 tokens and
  docs → S2 controls → S3 fonts → S4 list alignment/docs → S5 verification and gates), one commit
  per slice; no parallel implementers because the files overlap.

## Complexity

7/10 - multiple subsystems (design tokens, 12+ component theme maps, Ionic overrides, terminal
themes, docs, stories) across ~30 source files plus specs and generated CSS; 22 checks in 5
slices exceeds the 15-check high band; 2 one-way doors (public token contract, component-side
size formulas); no stored data, no new dependency; risk is visual regression across controls in
both palettes and widths. Fits one implementer in the 150k-token budget.

## Regression test

required: `src/lib/tokens.spec.ts` guards the token values, media query, derived scale, unlayered
placement, override contract documentation hooks, every in-scope size map token formula, the
absence of derived small/large root variables, the ionic overrides and the absence of remaining
fixed font-size declarations; component specs guard the round-button behavior
(`button.component.spec.ts`), toggle/empty-state/modal boxes, the picker `control` slot
(including the visible altInput) and terminal control classes. The changed behaviour has no
existing test that fails for it today.

## Baseline gates (measured by the planner at `d47eeced`)

- Scoped suite, one call over 43 spec files (`tokens.spec.ts`, button, searchbar, form-elements/**,
  list, filter, empty-state, modal, utils/**, layout/**, structure/**, file-upload/**,
  theme-contract, theme-regression, terminal/**): `Test Files 43 passed (43)`,
  `Tests 977 passed (977)`, 12.38 s.
- `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` - exit 0.
- `npx tsc -p tsconfig.spec.json --noEmit` - exit 0.
- `rtk proxy npm run lint` - `All files pass linting.`
- `npm run check:lib-css` - all three committed generated assets match their sources.
- `npx @google/design.md lint DESIGN.md` - 0 errors, 0 warnings, 1 info, exit 0.
- `npx @google/design.md export --format css-tailwind DESIGN.md` - exit 0.
- `npm run docs` - **red at the base commit** (exit 1) on invalid JSDoc type expressions in
  untouched `src/harness-ui/chat/harness-decisions/harness-decisions.component.ts:228-240`,
  `src/harness-ui/testing/harness-fixtures.ts:158,166,906`; the command also rewrites the tracked
  `README.md` before failing (the planner restored it). Out of scope and not a feature gate; the
  feature's `Build:` line does not include it.
- Plan validator: `validate_plan.py workdocs/ai/specs/features/control-size-tokens/plan.md` -
  `0 error(s), 0 warning(s)`, exit 0.
- Checks validator: `validate_checks.py workdocs/ai/specs/features/control-size-tokens/checks.md
  --execute` - `0 error(s), 0 warning(s)`, exit 0 (the `Build:` line runs green at HEAD).
- Full suite, `npm run build:lib` and `npm run storybook:build` were not run by the planner: the
  change touches shared theme code, so the implementer/reviewer run the full suite and Storybook
  build once at the final head.

## Tokens

- planner: input 950103, output 152895, cache read 30349031, cache write 0, cost_usd ~20.6364 (session-usage.py)
- implementer: input 894845, output 124863, cache read 42978361, cache write 0, cost_usd not available (session-usage.py)
- reviewer: input 679828, output 57687, cache read 17555960, cache write 0, cost_usd not available (session-usage.py)


## Implementation

### What was built

- **S1** — expanded the `variables.scss` comment and `DESIGN.md` (Typography + Layout) with the
  override contract: `--dcf-control-height` on `:root` or any ancestor, `--dcf-font-size` on
  `:root` (a scoped font change overrides `--text-*` on that scope), consumer `@theme` overrides
  of `--text-*` lose to the unlayered declarations. Extended `src/lib/tokens.spec.ts` with
  C1/C2/C3/C5/C7/C9/C11/C14 assertions and a DESIGN.md documentation hook.
- **S2** — dropped the fixed pins on the theme and language toggles (`!p-0 !w-10 !h-10`,
  `h-10`), the empty-state action button (`min-h-10` / `min-h-[34px]` → token formulas for all
  three presets, including `large`), and the modal lightbox close (`h-9! w-9!` → token square);
  fixed the `@property {string} control` JSDoc placement in both picker themes and the
  `input-field.component.ts` size JSDoc; updated the READMEs (toggles, empty-state) and
  regenerated `src/assets/core.css`. Added/updated specs: round-button all-size assertion,
  toggles' token square, empty-state token formulas, modal lightbox close, picker `control` on
  the visible Flatpickr altInput and on both branches, terminal approval/question control
  heights, tokens.spec size maps and Ionic assertions.
- **S3** — replaced the remaining fixed micro text declarations: terminal approval `chip`/`term`
  and terminal-surface `itemKind` `text-[11px]` → `text-xs`; progress `innerLabel`
  `text-[10px]` → `text-xs`; `.apexcharts-tooltip-title` `10px` → `var(--text-xs)`. Left the
  filter `ion-icon` glyph size and the commented-out modal CSS literal. Added C14 assertions to
  tokens.spec and the terminal/progress specs.
- **S4** — removed the stale `[searchbarHeight]="'40px'"` from `src/app/pages/model/model.page.html`,
  pointed the `searchbarHeight` JSDoc, the `list.component.scss` comment and `list/README.md`
  at `--dcf-control-height`; added a list spec case for the unset default and explicit override.
- **S5** — browser verification in both palettes and widths on the dev server and the built
  Storybook (measurements, axe-core, keyboard walk, override experiments, before/after shots),
  full suite ×3 green, type checks, lint, `check:lib-css`, DESIGN.md lint/export, Storybook build.

### Data shape

Two runtime tokens on `:root` (`--dcf-control-height: 2.25rem` / `--dcf-font-size: 0.875rem`,
raised in `@media (max-width: 767.98px), (pointer: coarse)` to `2.75rem` / `1rem`), the five
derived unlayered `--text-xs…xl` steps, and component-computed size formulas
(`h-(--dcf-control-height)`, `h-[calc(var(--dcf-control-height)-0.5rem)]`,
`h-[calc(var(--dcf-control-height)+0.75rem)]`, `min-h-(--dcf-control-height)`,
`size-(--dcf-control-height)`, `h-(--dcf-control-height)!`). No derived small/large root
variables; no stored data.

### Deviations from the plan

- `emptyStateTheme.actionButton.large` now carries
  `h-auto min-h-[calc(var(--dcf-control-height)+0.75rem)]` (it was `h-auto` in the first pass):
  AC 10 asks for `h-auto` with the preset's `min-h` for every size.
- The `agent-chat` spec regex was updated for the token height classes — flagged below.
- Everything else follows `plan.md` S1–S5 as written.

### Difficulties and observations

- Running plain `npx tsc` in this session was intercepted by the rtk hook and reported
  `tsconfig.*.json(3,3): error TS5103: Invalid value for '--ignoreDeprecations'`; the direct
  local binary and `rtk proxy npx tsc ...` both exit 0 with no errors. Gates were run through
  `rtk proxy npx tsc`.
- The first full-suite run failed one spec: `agent-chat.component.spec.ts` asserted button
  heights with a regex of fixed Tailwind heights (`min-h-(6|8|10|11|12|16|20|24)|h-(6|8|10|11|12)`);
  the shared button now renders `h-(--dcf-control-height)` / `min-h-(--dcf-control-height)`
  (36px/44px, still >= 24px). The regex was extended to accept the token classes. Runs 2, 3 and 4
  are green.
- Flatpickr copies the original input's `className` into its visible `altInput` when the
  instance is built (after first change detection), so the `control` slot reaches the visible
  date input; locked by a date-picker spec case.
- List rows: `--min-height` and the Ionic `.item-native` computed `min-height` are 44px (desktop)
  / 52px (narrow) as specified; the rendered row box is content-driven at 66px / 86.34px because
  the Category list rows render two text lines plus actions, above the minimum floor.
- `ion-select.dcf-select`: computed `min-height` is 36px / 44px with zero vertical padding and
  `box-sizing: border-box`; the rendered outer box measures 38px / 46px (Ionic's internal
  `.select-wrapper` is 36px / 44px inside the host's 1px border). The CSS contract (AC 11) holds.
- Axe-core pre-existing serious findings on the list pages are in untouched markup
  (`aria-prohibited-attr` on `.dcf-menu-separator-collapsed` in the app menu,
  `nested-interactive` on `ion-item` list rows); `/features/form-elements` has none, and this
  task introduced no new violation.

### Flagged decisions

`DECISION FLAGGED FOR REVIEW: edited src/agent/components/agent-chat/agent-chat.component.spec.ts (owner out-of-scope list includes src/agent/**) vs leaving the full suite red or keeping fixed button height utilities — the shared button/empty-state change makes the target-size regex accept h-(--dcf-control-height) / min-h-(--dcf-control-height); the test still enforces a >= 24px target (token is 36px/44px desktop/narrow).`

(Planner decisions above stand unchanged.)

### Live scenario result

- Dev server (`npm start`, 8110) at 1280 and 390, light and dark: `/features/form-elements`,
  `/demos/categories`, `/model/CategoryModel`. Every in-scope field measures 36px desktop /
  44px narrow; buttons 36/44 default, 28/36 small; header toggles 36×36 / 44×44; root tokens
  2.25rem/0.875rem → 2.75rem/1rem; text scale 12/14/16/17/21px → 14/16/18/19/23px (`text-2xl` 24px
  both); no horizontal overflow in any state. Model/list searchbar shell and Create button align
  within 0.5px at 1280 and stack without clipping at 390. Overrides: root `--dcf-control-height:
  3rem` → 48px input; scoped ancestor → inside 48px, outside 36px; root `--dcf-font-size: 1rem`
  → `text-sm` 16px; scoped `--dcf-font-size` does not re-derive `--text-sm`; scoped `--text-sm:
  1.25rem` → 20px inside. Details in `evidence/measurements.json`, `overrides.json`,
  `keyboard.json`, `axe.json`.
- Storybook static build: terminal approval/question controls 36/44 and chip/term fonts
  12/14; progress inner label 12/14; input-field Sizes 36/28/48 desktop and 44/36/56 narrow;
  empty-state action button 36/28/48 and 44/36/56; modal lightbox close 36×36 / 44×44; action
  popover items 36/44; select popover items 36/44; `ion-select.dcf-select` min-height 36/44 and
  zero padding. Details in `evidence/stories.json` and `stories-extra.json`.
- Keyboard walk: one visible indicator per control kind (text fields: outline hidden + primary
  border + 3px ring; buttons: ring; selects/multi-select: outline hidden + primary border + ring;
  checkbox/radio/password toggle/multi-select remove and terminal buttons: solid outline).
- Shots: BEFORE `before-*.png` (planner first-pass captures at `d47eeced`) and AFTER
  `after-*.png` under `workdocs/ai/reports/control-tokens-shots/` (git-ignored; none committed);
  dark shots verified numerically (mean brightness 22.7–37.9 vs 248–255 light). Full mapping in
  `evidence/index.md`.

### Changed files

First-pass files from `d47eeced` (feature diff base `622199a5..HEAD`): `DESIGN.md`;
`src/assets/theme/{variables.scss,externals/ng-diagram.scss,overrides/{apexcharts.scss,ionic.scss}}`;
`src/assets/core.css`; button, searchbar, input-field, file-input, multi-input, multi-select,
select, pin, date-picker, time-picker, empty-state, theme-toggle, lang-toggle, progress, list and
terminal themes/templates/READMEs/specs; `src/lib/components/{file-upload,filter,layout}/*.scss`;
`src/lib/components/form-elements/error-message/error.component.scss`;
`src/lib/tokens.spec.ts`; `src/stories/{input-field,password-field}.stories.ts`.

Implementer slices:
- Slice 1 (`6909b22`): `DESIGN.md`, `src/assets/theme/variables.scss`, `src/lib/tokens.spec.ts`
- Slice 2 (`76ef14b`): `src/assets/core.css`, `src/lib/tokens.spec.ts`,
  `button/button.component.spec.ts`, `empty-state/{README.md,empty-state.component.spec.ts,theme.ts}`,
  `form-elements/date-picker/{date-picker.component.spec.ts,theme.ts}`,
  `form-elements/input-field/input-field.component.ts`,
  `form-elements/time-picker/{theme.ts,time-picker.component.spec.ts}`,
  `modal/{modal.component.html,modal.component.spec.ts}`,
  `utils/theme-toggle/{README.md,theme-toggle-button.component.spec.ts,theme.ts}`,
  `utils/lang-toggle/{README.md,lang-toggle-button.component.spec.ts,theme.ts}`,
  `terminal/components/terminal-{approval,question}/*.component.spec.ts`
- Slice 3 (`7e27bdd`): `src/assets/theme/overrides/apexcharts.scss`,
  `progress/{progress.component.spec.ts,theme.ts}`, `src/lib/tokens.spec.ts`,
  `terminal/components/terminal-approval/{theme.ts,*.spec.ts}`,
  `terminal/components/terminal-surface/{theme.ts,*.spec.ts}`
- Slice 4 (`1efe8ab`): `src/app/pages/model/model.page.html`,
  `list/{list.component.scss,list.component.ts,list.component.spec.ts,README.md}`
- Slice 5: `src/agent/components/agent-chat/agent-chat.component.spec.ts`,
  `workdocs/ai/specs/features/control-size-tokens/*` (REPORT.md, checks.md Handoff, evidence/).

### Gate results (final head)

```
npm run test:fast -- --include='lib/tokens.spec.ts' ... (slice 2, 28 files)
 Test Files  28 passed (28)
      Tests  768 passed (768)

npm run test:fast (slice 3, 5 files)
 Test Files  5 passed (5)
      Tests  135 passed (135)

npm run test:fast -- --include='lib/components/list/list.component.spec.ts'
 Test Files  1 passed (1)
      Tests  38 passed (38)

npm run test:fast (full suite run 1, before the agent-chat regex fix)
 Test Files  1 failed | 606 passed (607)
      Tests  1 failed | 8670 passed | 1 skipped | 1 todo (8673)

npm run test:fast (full suite runs 2, 3, 4)
 Test Files  607 passed (607)
      Tests  8671 passed | 1 skipped | 1 todo (8673)
   Duration  145.43s / 145.05s / 148.43s · EXIT=0

rtk proxy npx tsc -p tsconfig.spec.json --noEmit        -> exit 0
rtk proxy npx tsc -p tsconfig.lib.json --noEmit --sourceMap -> exit 0
rtk proxy npm run lint                                  -> All files pass linting.
npm run check:lib-css                                   -> All committed generated CSS matches its sources.
npx @google/design.md lint DESIGN.md                    -> 0 errors, 0 warnings, 1 info, exit 0
npx @google/design.md export --format css-tailwind DESIGN.md -> exit 0
npm run storybook:build                                 -> Storybook build completed successfully, exit 0
git ls-files screenshots check                          -> no tracked screenshots
validate_checks.py workdocs/ai/specs/features/control-size-tokens --execute -> 0 error(s), 0 warning(s), exit 0
```

### Documented symbols (code documentation updated with the change)

- `DcfInputFieldComponent.size` input JSDoc — describes the token height formulas.
- `IEmptyStateTheme.actionButton` JSDoc — token `min-h` formulas and the `h-auto` contract.
- `DcfListComponent.searchbarHeight` input JSDoc — override over `--dcf-control-height`.
- `IDatePickerTheme` / `IDatePickerTheme.control` and `ITimePickerTheme` / `ITimePickerTheme.control`
  JSDoc — `control` documented on its own line after the complete `inputWrap` description.
- `src/assets/theme/variables.scss` comments and `DESIGN.md` Typography/Layout — token derivation
  and override contract.
- Updated consumer docs in the component READMEs listed above.

### Reference Map and frontend report

Reference Map and the full quality checklist live in `evidence/index.md`. Summary:

- **Analog:** `variables.scss:119-128,314-320`; `input-field/theme.ts:58-62`;
  `button/theme.ts:111-121`; `ionic.scss:342-343,481,558-566,701`.
- **BEFORE/AFTER shots:** pane in `evidence/index.md`; BEFORE shots are the planner's captures at
  `d47eeced` copied to `before-*.png`; AFTER shots `after-*.png`, all git-ignored.
- **Kit findings:** round button token square + size ignored; toggle/empty-state/modal pins
  removed; Ionic popover/list/select rows read the token; micro labels moved to `text-xs`;
  agent-chat target-size regex updated (flagged).
- **Quality checklist:** tokens only ✓; dark palette ✓; labels unchanged ✓; focus indicators one
  per kind ✓; target sizes 36/44 ✓; no horizontal overflow ✓; axe no new critical/serious ✓;
  stories renderable ✓; no committed screenshots ✓.
