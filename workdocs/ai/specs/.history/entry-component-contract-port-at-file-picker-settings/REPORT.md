# Report — entry component contract port, files slice: at-file picker and settings

**Base commit:** c41703696eb518517952ff403c38dc3f4d82cbcc
(branch `newForAngularMigrations`, 2026-12-17; the checkout carries sibling lanes' uncommitted
`roadmap.md`/`evidence/inventory.tsv` edits, which this delivery never touches)

## Playbook: feature

Route: **spec** via `spec-lean`. The task already has a spec (the `entry-component-contract-port`
program) and the orchestrator assigned roadmap rows 125 (`AtFilePickerComponent`,
`ngx-decaf-at-file-picker`) and 126 (`AtFileSettingsComponent`, `ngx-decaf-at-file-settings`) to this
lane as two slices of one spec. Both `files` components reach the repository component contract: a
`theme.ts` with palette-only slot classes (their legacy hook classes preserved), `@Dynamic()`,
`IDecafComponent`, the `NgxMediaService` dark-palette reaction, a component README, the picker's
dark story moved to the shared `enterDarkMode()` decorator, and the settings panel's missing story
with its story spec.

The playbook is `feature`, not `refactoring`: the change adds contract behaviour (the
`IDecafComponent` inputs, `@Dynamic()` registration, the dark-palette reaction) and new spec/story
families, not only a structural move. The classification is the spec route by the program's own
rules; the spec folder is
`workdocs/ai/specs/features/entry-component-contract-port-at-file-picker-settings/`.

## Trace

Read in full before planning: the picker class (113 lines), template (50), stylesheet (78) and spec
(9 tests), its story (102 lines) and story spec (3 tests); the settings class (244 lines), template
(163), stylesheet (164) and spec (14 tests); the entry barrels `src/files/index.ts` and
`public-api.ts`; `src/files/types.ts`, `locales.ts`, `utils.ts` and `services/AtFileService.ts` (to
confirm both components' data flow is untouched); the composer class/template/spec (read-only
consumer: its spec selects `.at-file-picker*` hooks); the delivered contract analogs in the same
entry (`at-file-dock/` component, theme, spec and README; `at-file-composer/theme.ts`); the story
helpers `src/stories/utils/dark-mode.ts` and `story-meta.ts`; `IDecafComponent` in
`src/lib/shared/interfaces.ts`; the program's `POLICY.md` and `check-roadmap.mjs`; the previously
delivered spec `workdocs/ai/specs/.history/entry-component-contract-port-at-file-composer-dock/`
(gate script, checks, prompts, evidence); the service-stub story precedent
`src/stories/diagrams/graph-nodes.stories.ts` and `workflow-execution-list.stories.ts`. The
read-only `@decaf-ts/for-angular` checkout has no counterpart (grep), and no `src/app`/`src/lib` file
imports the `files` entry, so the app run is not a gate for this delivery.

## Decision

One obvious shape; the fix-proposals subagent is skipped. The component contract fixes every
decision here (theme file name and slot shape, `IDecafComponent` members, the media-service effect,
the story dark entry), and the delivered slices in the same entry provide the exact pattern
(`at-file-dock`, `at-file-composer`). The residual choices (keep the legacy hook classes inside the
slots, dedicated `rowActive`/`tabActive` slots instead of a boolean class binding, translate the
picker's `rgba` shadow into `shadow-lg`, stub `AtFileService` in the settings story, scope that
story to `Default`/`Workspace`/`Dark mode`) are recorded as Assumptions in `plan.md` with their
precedents; none admits a competing defensible shape worth an option set.

## Throughput

- **Blocking first steps:** S1 (`AtFilePickerComponent`) must land before S2: the composer spec
  selects the picker's `.at-file-picker*` hooks in every run, so the picker's rendered DOM contract
  is a standing dependency; the settings folder has no consumer, so it goes second.
- **Independent workstreams:** n/a - one implementer; the two slices are sequential commits, and
  the four affected spec files run together in ONE `test:fast` call (one builder boot).
- **Shared mutable state:** none on disk between the two folders; neither component imports the
  other; the only coupling is the read-only hook selection from the composer spec.
- **Smallest safe decomposition:** one implementer, two commits (S1 picker, S2 settings), because
  the pattern is the same in both folders and splitting it across agents would duplicate the analog
  reading and the gate runs.

## Baseline gates (real output, planning tree at the base commit)

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| Scoped files run | `npm run test:fast -- --include='**/files/**/*.spec.ts'` | `Test Files 9 passed (9)`, `Tests 90 passed (90)`, `Duration 4.73s` | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | no output | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | no output | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Program roadmap gate | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 26 pending, 54 done, 8 in spec, 37 excluded` | 0 |
| Contract gate, default | `node .../check-at-file-picker-settings-contract.mjs` | `rows 125,126 reserved for this spec` | 0 |
| Contract gate, `--contract` | same, `--contract` | 45 errors - red before implementation by design | 1 |
| Plan validator | `validate_plan.py <feature> --root .` | `0 error(s), 2 warning(s)` (the literal `fast` in the named `test:fast` command) | 0 |
| Checks validator | `validate_checks.py <feature> --root . --execute` | `0 error(s), 0 warning(s)`, Build line green | 0 |

The baseline scoped run covers the whole `files` area (the two rows' specs plus the dock/composer
siblings and the four existing story specs); this delivery's own gates narrow to the four spec files
it changes. Full evidence: `evidence/index.md`.

## Stories for the owner

Both stories stay in `src/stories/files/` (the `<package>` folder for the `files` entry), with the
closing `Dark mode` entry required by the storybook contract:

| Component | Story file | Storybook title | Story ids |
| --- | --- | --- | --- |
| `AtFilePickerComponent` (`ngx-decaf-at-file-picker`) | `src/stories/files/at-file-picker.stories.ts` | `Libraries/Files/At File Picker` | `libraries-files-at-file-picker--default`, `--query`, `--loading`, `--truncated`, `--disabled`, `--empty`, `--dark-mode` |
| `AtFileSettingsComponent` (`ngx-decaf-at-file-settings`) | `src/stories/files/at-file-settings.stories.ts` (new) | `Libraries/Files/At File Settings` | `libraries-files-at-file-settings--default`, `--workspace`, `--dark-mode` |

The picker's dark story exists and only switches its decorator to `enterDarkMode()`; the settings
story is the row-126 gap. No screenshot is produced (POLICY 2026-12-16); a Storybook dev-server visit
may be noted as prose by the implementer/reviewer.

## Files to change

15 product/story files (10 non-test, non-doc), plus this spec's `REPORT.md` and `evidence/index.md`:

- `src/files/components/at-file-picker/theme.ts` (new)
- `src/files/components/at-file-picker/at-file-picker.component.ts`
- `src/files/components/at-file-picker/at-file-picker.component.html`
- `src/files/components/at-file-picker/at-file-picker.component.scss`
- `src/files/components/at-file-picker/at-file-picker.component.spec.ts`
- `src/files/components/at-file-picker/README.md` (new)
- `src/stories/files/at-file-picker.stories.ts`
- `src/files/components/at-file-settings/theme.ts` (new)
- `src/files/components/at-file-settings/at-file-settings.component.ts`
- `src/files/components/at-file-settings/at-file-settings.component.html`
- `src/files/components/at-file-settings/at-file-settings.component.scss`
- `src/files/components/at-file-settings/at-file-settings.component.spec.ts`
- `src/files/components/at-file-settings/README.md` (new)
- `src/stories/files/at-file-settings.stories.ts` (new)
- `src/stories/files/at-file-settings.stories.spec.ts` (new)

Untouched by design: the dock/composer folders (rows 123/124, already delivered), the entry's shared
modules (`types.ts`, `utils.ts`, `locales.ts`, `services/`), the barrel files (paths unchanged), and
the shared `roadmap.md`/`evidence/inventory.tsv`.

## Roadmap deltas for the orchestrator

This run never edits `roadmap.md` or `evidence/inventory.tsv`. The state the orchestrator must fold:

- Rows 125 and 126: already recorded as `in spec
  entry-component-contract-port-at-file-picker-settings` in the checkout's working tree. At close,
  after the delivery lands, set both to `done <commit sha>` (S2's commit) in `roadmap.md` (status
  column) and `evidence/inventory.tsv` (status column), and replace their gap notes with the
  resolved summary: `theme.ts, README, @Dynamic(), IDecafComponent/base and dark palette green`
  (row 125) and `theme.ts, README, @Dynamic(), IDecafComponent/base, dark palette and dark story
  green` (row 126).
- Row 127 (`TerminalApprovalComponent`, terminal entry) belongs to another lane and stays as that
  lane records it.
- The program gate `check-at-file-picker-settings-contract.mjs` accepts rows 125/126 as `pending` or
  as the assignment, so it stays green in a clean worktree born from the base commit; the fold above
  is the orchestrator's, not the gate's.
- Findings outside the task's scope found during planning: none.

## Complexity

**4 / 10** — two presentational components (113 and 244 lines), 15 files but 10 non-test/docs, no
data-shape change, and the whole pattern is already delivered twice in the same entry by rows
123/124; the only cross-file dependency is the composer spec's read-only selection of the picker
hooks, handled by ordering the slices.

## Implementation report

Both slices landed, committed separately on branch `spec/eccp-wave3` in the session worktree
`.claude/worktrees/eccp-wave3`:

| Slice | Commit | Scope |
| --- | --- | --- |
| S1 - `AtFilePickerComponent` | `11dfea5` | `theme.ts` (10 slots), component/template/stylesheet conversion, `@Dynamic()`, `IDecafComponent`, media effect, spec (+3 tests), README, story dark decorator |
| S2 - `AtFileSettingsComponent` | `DECAF-26 feat(files): bring the at-file settings panel to the component contract` (head of `spec/eccp-wave3` at close) | `theme.ts` (23 slots), component/template/stylesheet conversion, `@Dynamic()`, `IDecafComponent`, media effect, spec (+3 tests), README, new story + story spec |

What was built: the look of both components moved out of their stylesheets into `theme.ts` class
maps made of Tailwind palette utilities with `dark:` counterparts, each slot keeping its legacy
`at-file-*` hook class inside the same string (existing specs and the composer spec keep
selecting them); the stylesheets keep only `:host { display: block }`. Both classes gained
`@Dynamic()`, the six `IDecafComponent` members and the `NgxMediaService` dark-palette effect
inside `untracked`. The picker's `rgba` panel shadow became `shadow-lg`; the settings focus rule
moved into the interactive slots' outline utilities. No behaviour, input, output, selector, copy
or i18n key changed.

Data shape: none - no persisted or fetched shape changed. The settings panel keeps its
`AtFileService` `GET`/`PUT /files/settings` flow untouched; the picker stays presentational.

Deviations from the plan: none in scope. One template detail: the settings `header` element lost
its unstyled `at-file-settings__header` class (no theme slot, no selector anywhere) while keeping
the element and its children; the styling rule requires dropping a dead hook when that class string
is already being changed.

Difficulties: the `--contract` gate keeps one error caused by its own story discovery (below);
nothing in the implementation blocks it.

### Reference Map (frontend prompt)

- **Target:** `src/files/components/at-file-picker/theme.ts` (new), `at-file-picker.component.ts`,
  `.html`, `.scss`, `.spec.ts`, `README.md` (new); `src/files/components/at-file-settings/theme.ts`
  (new) and its sibling set.
- **Analog:** `src/files/components/at-file-dock/at-file-dock.component.ts:36-88` (`@Dynamic()`,
  `styleUrl`, `implements IDecafComponent`, `theme` property, the six contract members,
  `elementClass`, the media effect inside `untracked`), `at-file-dock/theme.ts:38-43` (hook class
  riding palette utilities), `at-file-dock.component.spec.ts:8-159` (`NgxMediaService` stub,
  `expectSlotRendered`, slot walk, surface, dark tests), `at-file-dock/README.md` (README shape),
  `at-file-composer/theme.ts:38-42` (slot shape).
- **Kit primitives used:** `darkModeTemplate` (`src/stories/utils/dark-mode.ts:26`) and
  `enterDarkMode` (`:67`), `getStoryMeta` (`src/stories/utils/story-meta.ts:34`),
  `DcfThemeToggleButtonComponent` in the story imports.
- **Styles/tokens inherited:** surface `bg-white dark:bg-white/[0.03]`, border
  `border-gray-200 dark:border-gray-700`, strong text `text-gray-900 dark:text-white`, muted
  `text-gray-500 dark:text-gray-400`, active brand `bg-primary-50 dark:bg-primary-500/[0.12]`,
  error `text-error-600 dark:text-error-400`, focus outline `focus-visible:outline-primary-500
  dark:focus-visible:outline-primary-400` (`decaf-angular-styling` palette table).
- **Repository rules applied:** `decaf-angular-component` (`theme.ts`, `@Dynamic`,
  `IDecafComponent`, `styleUrl`, README), `decaf-angular-styling` (palette/dark pairs, hook
  rule), `decaf-angular-storybook` (`getStoryMeta`, `enterDarkMode`, story location),
  `decaf-angular-testing` (slot proof through the DOM, scoped `test:fast` run), POLICY.md
  (no screenshots, no OnPush).
- **Gaps:** none - the analog covers every artifact.

### Flagged decisions

- **DECISION FLAGGED FOR REVIEW:** contract gate `--contract` left red on one error instead of
  editing a protected file. `check-at-file-picker-settings-contract.mjs`'s `findStory` returns the
  FIRST dark story mentioning the class/tag; `src/stories/files/at-file-composer.stories.ts`
  imports `AtFileSettingsComponent` (its `Settings` story renders the panel) and has a `Dark mode`
  entry, so it is chosen before the new `at-file-settings.stories.ts` and the row-126
  `storyNeeds` (`AtFileService`) is checked against it. The alternatives were editing the gate's
  `findStory` (the delivery's do-not-change list names the gate script) or editing the composer
  story (also do-not-change), so the failure is reported with its exact output instead of
  resolved. Every other gate, including the gate's default mode, the roadmap gate, the four specs,
  lint, both typechecks and the Storybook build, is green. Suggested fix for the gate owner: make
  `findStory` prefer the story file named after the component (`${base}.stories.ts`) before
  falling back to the mentions scan. **Resolved in `## Fix round 1`**: the coordinator ruled the
  gate script writable, the preference was implemented there, both gate modes exit 0, and no
  product file changed.

### Quality checklist (frontend)

- Anti-AI-slop/decoration: verified - no new visual rule, only the palette re-expression of the
  shipped look.
- UX states and feedback: verified - loading/empty/truncated and disabled guard on the picker;
  scope tabs, empty scope, saving status, error alert and save failure on the settings panel, all
  covered by the specs.
- Accessibility (WCAG 2.2 AA, unchanged and kept): verified - listbox/option roles,
  `aria-activedescendant`, `aria-selected`, `tabindex="-1"`; tablist/tab roles, `role="alert"`,
  `role="status"`, translated `aria-label`s; outline focus indicators kept in the interactive
  slots. Layout is not claimed (jsdom has no layout).
- Visual verification: prose only - Storybook dev server / static build renders
  `Libraries/Files/At File Picker` (Default, Query, Loading, Truncated, Disabled, Empty, Dark mode)
  and `Libraries/Files/At File Settings` (Default, Workspace, Dark mode) in light and dark; no
  screenshot produced, stored or indexed (POLICY 2026-12-16).
- Kit findings worth a ticket: none.

## Tokens

- planner: input 159816, output 78288, cache read 10261703, cache write 0, cost_usd not available (session-usage.py)
- implementer: input 138964, output 50465, cache read 16822148, cache write 0, cost_usd not available (session-usage.py)

## Fix round 1

Reviewer/coordinator direction: fix the false story match in this spec's own gate instead of the
composer story. `check-at-file-picker-settings-contract.mjs`'s `findStory` now prefers the story
file named after the component (`<base>.stories.ts`) and falls back to the mentions scan only when
that file is absent; the rest of the gate and its error messages are untouched. No product file
changed in this round.

Real output at the fix HEAD:

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| Contract gate, default | `node .../check-at-file-picker-settings-contract.mjs` | `check-at-file-picker-settings-contract: rows 125,126 reserved for this spec` | 0 |
| Contract gate, `--contract` | same, `--contract` | `check-at-file-picker-settings-contract: rows 125,126 reserved for this spec, contract green` | 0 |
| Scoped run (control) | the four `--include` call | `Test Files 4 passed (4)`, `Tests 35 passed (35)`, `Duration 4.60s` | 0 |
| Lint (control) | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Spec typecheck (control) | `npx tsc -p tsconfig.spec.json --noEmit` | no output | 0 |
| Lib typecheck (control) | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | no output | 0 |
