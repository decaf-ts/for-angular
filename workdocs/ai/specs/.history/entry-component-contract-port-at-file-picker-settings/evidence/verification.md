# Verification — entry component contract port, files slice (at-file picker and settings)

Reviewer run 2026-12-17, worktree
`/home/demerson/development/pdm/decaf/decaf-ts/for-angular/.claude/worktrees/eccp-wave3`,
branch `spec/eccp-wave3`, HEAD `51993561` (base `c41703696eb518517952ff403c38dc3f4d82cbcc`).
Read-only on code: no product file changed, no commit, no push; this file is the only write.

Lane H scope only: `src/files/components/at-file-picker/**`, `src/files/components/at-file-settings/**`,
`src/stories/files/at-file-picker.stories.ts`, `at-file-settings.stories.ts`,
`at-file-settings.stories.spec.ts`, and this spec folder. Uncommitted sibling-lane files in the
worktree (`src/terminal/**`, `src/agent/**`, `src/charts/**`, apex/chat-history specs, and the shared
`roadmap.md` / `evidence/inventory.tsv` edits) were ignored as other lanes' work.

## Live scenario (playbook step 1, POLICY 2026-12-16: no images)

No `review-head-*` image produced, stored or indexed. The live scenario is the scoped lib run below
plus a real-browser visit of the static Storybook build:

- `npm run storybook:build` → `Storybook build completed successfully`; the output was served on
  `http://localhost:8123` and the four lane stories loaded in a browser:
  - `libraries-files-at-file-settings--default`: the panel renders with the stubbed service (global
    rules `desktop.ini`, `Thumbs.db`, `.DS_Store`, no request error), `Workspace` tab disabled
    without a workspace.
  - `libraries-files-at-file-settings--workspace`: the play step activated the Workspace tab and the
    list shows `node_modules` and `*.log` from the stubbed `/work/app` entry.
  - `libraries-files-at-file-settings--dark-mode`: `document.documentElement` has
    `dcf-palette-dark`, `colorScheme = dark`, and the `ngx-decaf-at-file-settings` host class is
    `dcf-palette-dark` (the real `NgxMediaService` effect ran).
  - `libraries-files-at-file-picker--default`: 5 rows, active row carries
    `at-file-picker__row at-file-picker__row--active` plus the palette utilities; the play step
    clicked a row without a console error. `--dark-mode`: root dark and host
    `dcf-palette-dark`.
- Console: only the known ngx-translate deprecation warning and a favicon 404.

## Gates at the reviewed HEAD (real output)

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| Scoped run (checks C2-C20) | `npm run test:fast -- --include='**/at-file-picker.component.spec.ts' --include='**/at-file-settings.component.spec.ts' --include='**/at-file-picker.stories.spec.ts' --include='**/at-file-settings.stories.spec.ts'` | `Test Files 4 passed (4)`, `Tests 35 passed (35)`, `Duration 4.66s` (picker 12, settings 17, story specs 3 + 3) | 0 |
| Whole `files` entry (hook compatibility) | `npm run test:fast -- --include='**/files/**/*.spec.ts'` | `Test Files 10 passed (10)`, `Tests 99 passed (99)`, `Duration 5.08s`; composer 19 tests green on the kept `.at-file-picker*` hooks | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found` | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found` | 0 |
| Contract gate, default | `node workdocs/.../check-at-file-picker-settings-contract.mjs` | `check-at-file-picker-settings-contract: rows 125,126 reserved for this spec` | 0 |
| Contract gate, `--contract` | same, `--contract` | `check-at-file-picker-settings-contract: rows 125,126 reserved for this spec, contract green` | 0 |
| Program roadmap gate | `node workdocs/.../entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 30 pending, 54 done, 4 in spec, 37 excluded` | 0 |
| Storybook build | `npm run storybook:build` | `Storybook build completed successfully` | 0 |
| CSS asset freshness | `npm run check:lib-css` | `FAIL src/assets/core.css (committed 217785 bytes, fresh 220842 bytes)` | 1 |

`check:lib-css` is a **wave-level note the orchestrator owns**, not a lane H finding: the freshly
generated sheet adds 37 selectors across the whole wave, and all 27 distinctive lane H utilities
(`max-h-64`, `min-w-32`, `gap-[0.2rem]`, `gap-[0.45rem]`, `py-[0.25rem]`, `px-[0.65rem]`,
`p-[0.15rem]`, `w-[0.8rem]`, ...) are present in the fresh output. The committed sheet must be
refreshed once with `npm run build:lib-css` when the wave closes.

## checks.md proofs

| Check | Result | Proof at this head |
| --- | --- | --- |
| C1 picker artifacts + barrel export | pass | contract gate green; `src/files/index.ts` unchanged, exports `./components/at-file-picker/at-file-picker.component.js` |
| C2 picker class metadata | pass | contract gate green; `templateUrl` + `styleUrl`, no inline `template`/`styles`/`host`, no `ChangeDetectionStrategy`; scoped run |
| C3 picker theme slots (10) | pass | `at-file-picker.component.spec.ts` "renders every theme slot in the states that render it": every slot asserted through the DOM via `expectSlotRendered` reading `atFilePickerTheme`, `rowActive` on the active row, `detail` on the directory description; contract gate green |
| C4 picker palette literals + `:host` scss | pass | contract gate green (hex/functional/`color-mix`/`--gx-*` scan); independent grep over the folder returns no match; the `.scss` holds only the `:host` rule |
| C5 picker `IDecafComponent` + `@Dynamic` + `elementClass()` | pass | spec "exposes the IDecafComponent surface": `isSignal` on all six members, `dcf-at-file-picker-` uid prefix, `enableDarkMode` default `true`, caller class on the rendered root; contract gate green |
| C6 picker dark reaction | pass | spec "follows the media service dark palette": media signal on adds, `enableDarkMode: false` removes; confirmed in a browser (`hostClass: dcf-palette-dark`) |
| C7 picker nine behaviour tests + a11y hooks | pass | the nine pre-existing tests are byte-identical (diff adds only imports, providers and three new tests); scoped run green |
| C8 picker README | pass | sections What it is / Consumer API / DOM and selector contract / Behavior contracts / Gotchas / Testing with `--include='**/at-file-picker.component.spec.ts'`; contract gate green |
| C9 picker story | pass | seven exports intact, `pick` spy + play step intact, `DarkMode` now `decorators: [enterDarkMode()]` with `darkModeTemplate`; story spec unchanged and green |
| C10 settings artifacts + barrel export | pass | contract gate green; `src/files/index.ts` unchanged |
| C11 settings class metadata | pass | contract gate green; `templateUrl`/`styleUrl`, no inline metadata, no `ChangeDetectionStrategy`, `workspace` default `''`, pipe import, optional `TranslateService`, `implements ... OnInit` |
| C12 settings theme slots (23) | pass | spec "renders every theme slot in the states that render it": every slot DOM-asserted via `expectSlotRendered` reading `atFileSettingsTheme`, with `tab`/`tabActive` on the inactive/active scope tab, `empty` after switching to an empty workspace scope, `error` on the path-separator rejection, `hint`/`role=status` in the saving state; contract gate green |
| C13 settings palette literals + focus rule | pass | contract gate green; independent grep clean; `.scss` only `:host`; focus-visible utilities ride the interactive slots (`tab`, `tabActive`, `remove`, `select`, `input`, `addButton`, `link`) |
| C14 settings `IDecafComponent` + `@Dynamic` + `elementClass()` | pass | spec surface test (`isSignal` x6, uid prefix, default, caller class); contract gate green |
| C15 settings dark reaction | pass | spec dark test; browser confirmation (`hostClass: dcf-palette-dark`) |
| C16 settings fourteen behaviour tests + a11y | pass | the fourteen pre-existing tests are byte-identical (diff only replaces the provider array and appends three tests); scoped run green |
| C17 settings README | pass | all sections present, Testing names `--include='**/at-file-settings.component.spec.ts'`; contract gate green |
| C18 settings story + story spec + build | pass (note N1) | story spec green; both story modes green; `npm run storybook:build` exit 0; browser render shows the stubbed rules. Note N1: the story spec does not assert the provider registration it claims |
| C19 roadmap state + gates | pass (note B1 on the evidence index) | roadmap gate and both contract gate modes exit 0; row 127 untouched (`TerminalApprovalComponent` stays outside); rows 125/126 reserved in the shared files (uncommitted sibling edits, as the spec allows) |
| C20 scoped run + lint + typechecks + evidence record | pass on the run; **B1 blocks on the record** | all commands green above; `evidence/index.md` still records the pre-fix red `--contract` row |

## Contract items on the code (procedure step 4)

- Both folders carry `theme.ts` + `README.md`; themes declare exactly 10 and 23 slots with
  `as const satisfies`, every legacy `at-file-*` hook class kept inside its slot, palette utilities
  with `dark:` counterparts; every slot is bound in its template (root through `elementClass()`,
  `rowActive`/`tabActive` through a ternary between two theme slots).
- Both classes: `@Dynamic()`, `implements IDecafComponent`, `styleUrl`, no inline
  template/styles/host, no `ChangeDetectionStrategy`; the media effect reads `enableDarkMode()` and
  `isDarkModeSignal()` and toggles `AngularEngineKeys.DARK_PALETTE_CLASS` inside `untracked`.
- `.scss` files hold only `:host { display: block }`; no off-palette hex, functional literal,
  `color-mix` or `--gx-*` (the picker `rgba` shadow became `shadow-lg`; the settings focus rule moved
  into the interactive slots). The dead `at-file-settings__header` hook was dropped with the header
  element kept; no file selects it (grep).
- Composer spec hooks still render: `.at-file-picker`, `.at-file-picker__name`,
  `.at-file-picker__status` (whole-entry run green). `at-file-picker__path` stays inside `detail`
  even though nothing selects it today.
- `evidence/index.md` records every gate command, but the implementer's `--contract` row and its
  residual-error section are stale (finding B1). Lane H's three commits never touched the shared
  `roadmap.md` / `evidence/inventory.tsv` (`git log base..HEAD --` those paths is empty; the working
  tree modifications are sibling lanes').

## Flagged decisions judged (with runs)

- **(a) Gate `findStory` preference — sound, not weakened.** The gate now prefers
  `<base>.stories.ts` and keeps every check. Probes on a throw-away copy of the tree (same gate,
  same stories):
  - own settings story truly absent → `ERROR contract: AtFileSettingsComponent story lacks
    'AtFileService'` + `1 error(s)`, exit 1 (the composer story fallback cannot satisfy the row);
  - own picker story truly absent → `ERROR contract: AtFilePickerComponent has no story`,
    exit 1 (no other story mentions the picker);
  - own settings story present but without the `enterDarkMode` import/decorator →
    `ERROR contract: AtFileSettingsComponent story lacks 'enterDarkMode'`, exit 1.
  At HEAD both modes exit 0. Notes N2/N3 record the two remaining looseness points.
- **(b) `rowActive`/`tabActive` slots and the stubbed `AtFileService`.** Sound: one `[class]`
  binding per element with a ternary keeps the hook classes (`at-file-picker__row--active`,
  `at-file-settings__tab--active`) inside the slots, the base hooks stay on both branches, both
  slots are DOM-proven in their active state by the component specs, and the browser run showed the
  active row / selected tab. The settings story's `getStoryMeta` provider stub works at runtime:
  the Default story renders the three global rules and the Workspace play step reads
  `node_modules`, with no backend and no error line. No competing shape is better here.

## code-reviewer skill (invoked as `Skill: code-reviewer`; the task's resolved path `/home/demerson/development/saaskit/utils/ai/skills/code-reviewer/` is byte-identical to the skill the tool loaded from `/home/demerson/.claude/skills/code-reviewer/`, verified with `diff -rq`)

Loaded `SKILL.md`, `rules/universal.md`, `languages/typescript.md`. Ran the bundled tools
(`code_quality_checker.py` per folder, `pr_analyzer.py --base c4170369 --head HEAD`):

- Quality checker: picker folder 95.3/100, settings folder 88.7/100; every hit is a Tailwind class
  string parsed as a "magic number" (`500`, `600`, `900`) or a long mapping table — false positives
  per the skill's universal list. No SOLID violations.
- PR analyzer: its three critical hits belong to other lanes (`agent` README, apex specs); its
  commit-format complaint on `5199356` does not apply (this repository's rule is
  `DECAF-26 <type>(<scope>): ...`, which the analyzer does not know).
- Manual pass over the lane diff (correctness, security, async, resources, a11y, JSDoc): no finding.
  Security: no new input path, no injection, no secret; the components keep their existing flows.
  JSDoc of both classes and both themes matches the new behaviour (`@Dynamic`, `IDecafComponent`,
  the media effect, the slot contract; the settings README documents the PUT-per-action flow).
  Tests: the existing 9 + 14 assertions are unchanged, the new slot/surface/dark tests would fail if
  their claim were false (DOM assertions, `isSignal`, host class toggling).

## Findings

### B1 — blocking (doc): `evidence/index.md` contradicts the gate at this HEAD

- Command at head: `node workdocs/ai/specs/features/entry-component-contract-port-at-file-picker-settings/check-at-file-picker-settings-contract.mjs --contract`
- Output at head: `check-at-file-picker-settings-contract: rows 125,126 reserved for this spec, contract green` (exit 0)
- The task requires (AC 22, procedure step 6): "`evidence/index.md` SHALL record every gate command
  with its real output at the reviewed HEAD". At head, `evidence/index.md:74` still records
  `ERROR contract: AtFileSettingsComponent story lacks 'AtFileService'` / `1 error(s)` / exit 1, and
  `evidence/index.md:78-89` still opens a "Contract gate `--contract` residual error (flagged)"
  section describing a gate defect the fix round `5199356` removed. Both were made wrong by that
  fix round (which updated `REPORT.md` and the gate script only).
- Fix: update the two gate rows with the reviewed-head output and replace/delete the residual-error
  section. No product file changes.

### Notes (reported, never blocking — no failing run at this head)

- **N1 (test).** `src/stories/files/at-file-settings.stories.spec.ts` asserts the stub object's shape
  (`getSettings` is a function) and that `stories.decorators.length >= 2`; `getStoryMeta` always
  emits `applicationConfig` + `moduleMetadata` (+ the wrapper), so removing
  `[{ provide: AtFileService, useValue: atFileServiceStub }]` would keep the test green. AC 20 says
  the story spec asserts the stub provider. The wiring does work at runtime (browser run above), so
  this is test strength, not behaviour.
- **N2 (gate).** `dark(text)` matches any occurrence of `DarkMode`, so importing `enterDarkMode`
  counts as a dark entry before the `storyNeeds` text check (`enterDarkMode` required for both
  rows) does the real work; and the per-slot template check matches `theme.row` / `theme.tab` as
  substrings of `theme.rowActive` / `theme.tabActive`. Both are covered by the component specs' DOM
  slot proof; tightening the gate is optional.
- **N3 (gate).** `findStory`'s own-story preference only applies when the own file mentions the
  class or tag; a story file named after the component but not referencing it falls back to the
  mentions scan. For these two rows the fallback cannot produce a false pass (probes above), but a
  future row could.
- **N4 (wave).** `check:lib-css` red on `src/assets/core.css`; wave-level, all lane H utilities are
  in the fresh output; the orchestrator refreshes the sheet with `npm run build:lib-css` at close.

## Process notes

- The dispatch restricted reviewer writes to `evidence/`; the REVIEWER-PROMPT also asks for a
  `## Tokens` line in `REPORT.md`. `REPORT.md` was not edited (out of the dispatch's write scope);
  the token line is in the verdict message and below.
- A background `python3 -m http.server 8123` launched for the Storybook visit could not be stopped:
  the cleanup command (`kill` + `rm -rf` of temp probe files) was denied by the permission system.
  PID in `/tmp/laneh-storybook-http.pid`; probe leftovers in `/tmp/laneh-gate-probe.lKq90b` /
  `/tmp/laneh-core-fresh.css`.

## Fix round 2 (incremental verification of B1 only)

Commit `5a04457` (`DECAF-26 docs(specs): record the fixed gate output for picker-settings`) touches
only `evidence/index.md` (19 insertions, 13 deletions); the full commit diff was read. Changes:

- Line 74: the `--contract` row now reads
  `check-at-file-picker-settings-contract: rows 125,126 reserved for this spec, contract green`,
  exit 0 (labelled "fix round output").
- The "Contract gate `--contract` residual error (flagged)" section is replaced by a "Gate story
  discovery fix" block naming commit `5199356` and quoting the two verbatim gate lines.
- No other row or section changed; the default gate row, roadmap gate row, Storybook build row,
  the S1/S2 scoped runs, lint and both typechecks remain exactly as before, so AC 22 stays
  satisfied with the reviewed-head output.

Re-run at this head (`5a04457`), fresh output:

```
$ node .../check-at-file-picker-settings-contract.mjs
check-at-file-picker-settings-contract: rows 125,126 reserved for this spec            (exit 0)

$ node .../check-at-file-picker-settings-contract.mjs --contract
check-at-file-picker-settings-contract: rows 125,126 reserved for this spec, contract green  (exit 0)

$ node .../entry-component-contract-port-program/check-roadmap.mjs
check-roadmap: 173 rows, 48 ported, 30 pending, 54 done, 4 in spec, 37 excluded       (exit 0)
```

B1 is closed. No product file changed in this round; no new finding. Notes N1-N3 stay as accepted
non-blocking notes for a later gate pass (orchestrator-owned).

## Tokens

- reviewer: not available (this harness exposes no token accounting)

## Verdict

APPROVED (B1 closed in fix round 2, commit `5a04457`).
