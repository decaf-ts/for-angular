# Review verdict — control sizes and font tokens in the secondary entry points

- **Head under review:** `569025b41e99425345870ab4f35c1eadac5eaae9` (5 commits on `DECAF-26_control-size-tokens`,
  base `3f141901692e40445c684108450369b57b4d52eb`; no uncommitted code or untracked task files besides the
  planner report).
- **Reviewer:** independent, read-only on code. No documentation fix was needed (`DOC FIXED`: none).
- **Evidence written:** `evidence/review-head-live.json`, `evidence/review-head-live-run.log`,
  `evidence/review-head-probe2.log`, `review-head-probe3.log`, `review-head-probe4.log`,
  `review-head-probe5.log`, `evidence/review-head-run-unit.log`, `review-head-run-graph.log`,
  `review-head-run-full.log`, `review-head-storybook-build.log`, `review-head-pr-analysis.json`,
  `review-head-quality-merged.json`, `review-head-review-report.md`; screenshots
  `workdocs/ai/reports/control-plugins-shots/review-head-*.png` (git-ignored, not committed).

## Gates rerun at the head

| Gate | Command | Output |
| --- | --- | --- |
| tsc spec | `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` | exit 0 |
| tsc lib | `./node_modules/.bin/tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0 |
| lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| css | `npm run check:lib-css` | `All committed generated CSS matches its sources.`, exit 0 |
| run unit | `npm run test:fast -- --include='theme/entry-tokens.spec.ts' ...` (checks.md line) | `Test Files 59 passed (59)`, `Tests 1096 passed (1096)`, exit 0 |
| run graph | `npm run test:fast -- --include='diagrams/components/graph/**/*.spec.ts'` | `Test Files 90 passed (90)`, `Tests 1337 passed (1337)`, exit 0 |
| run full | `npm run test:fast` | `Test Files 608 passed (608)`, `Tests 8700 passed | 1 skipped | 1 todo (8702)`, exit 0 |
| run storybook | `npm run storybook:build` | `Storybook build completed successfully`, exit 0 |
| run screenshots | `git ls-files 'workdocs/ai/specs/features/control-size-entry-points/**/*.png' 'workdocs/ai/reports/control-plugins-shots/*.png'` | `no tracked screenshots` |

Note: `npx tsc` resolves TypeScript 5.8.3 from the npx cache on this machine and fails TS5103 (implementer note
confirmed); the repo binary `./node_modules/.bin/tsc` is TypeScript 6.0.3 and passes both projects.

## Live scenario (rerun independently at the head)

Playwright chromium against the dev server (`npm start`, port 8110) and the fresh Storybook build served on
127.0.0.1:6100, 1280×1000 and 390×844 (`evidence/review-head-live.json`, `review-head-probe2..4.log`).

- `/features/form-elements` 1280/390 light and dark: root tokens 2.25rem/0.875rem → 2.75rem/1rem; scale
  12/14/16/17/21/24px → 14/16/18/19/23/24px; fields/buttons 36px / 44px (small 28/36); labels/helpers 14/16 and
  12/14; no horizontal overflow; axe 0 critical/serious in all four states.
- 52 entry story/width runs: zero horizontal overflow in every run; zero control carries `.dcf-touch-target`;
  no new axe critical/serious (every finding matches the pre-existing list in `evidence/measurements-after.md`).
  Verified claims: calendar 7 columns, day 36/44, title 17/19px, weekday 12/14px; builders edit button 36/44 at
  rest and hover with `white-space: nowrap` and visible label; storyboard bubble buttons 28/36px at 12/14px,
  close compact 26/29px at 16/18px, badges 24/22px; code-editor `.cm-editor` 14/16px, formula min-height 28/36px,
  code-mode host 160px; gantt view 36/44px, retry 36/44px, title 16/18px, range 12/14px; kanban retry 36/44px;
  scanner buttons 36/44px; cron raw inputs 36/44px at 14/16px; math inner 14/16px and 16/18px with boxes
  28/36/48 and 36/44/56; apex donut label 14/16px, value 24px, radial 16/18px; graph sidebar, templates gallery,
  graph home tabs, logs widget and workflow-picker controls 36/44px.
- Consumer overrides: root `--dcf-control-height: 3.5rem` + `--dcf-font-size: 1.25rem` → calendar nav 36→56px,
  title 17→23px, graph home tab 36→56px at 20px; scoped `--dcf-control-height: 3rem` → calendar nav 36→48px
  inside the scope while an outside probe stays 36px. Scoped override does **not** reach the graph (F3).

## Refusing findings

### F1 (Major) — Apex bar/line x-axis category labels stay fixed at 12px and ignore the palette type scale

- **Where:** `src/charts/components/apex/apex-options.ts:206-213` (bar) and `:284-288` (line) place
  `apexXAxisLabels(containerWidth)` on `xaxis.labels`; `apexXAxisLabels` (`:42-47`) returns only `rotate` /
  `hideOverlappingLabels` and no `style.fontSize`. The horizontal-bar branch (`:209-211`) likewise passes only a
  formatter. Only `yaxis.labels` (`:219`, `:292`) reads `apexFont(palette, 'xs')`.
- **Command run at head:** `HEAD_SHA=$(git rev-parse HEAD) node …/review-head-live.cjs` (chart probe reads
  `getComputedStyle(t).fontSize` of every `svg text` in the Storybook story at 390×844) and
  `node …/review-head-probe4.cjs` (apex line story at 390).
- **Output printed (bar @390):** y-axis values `{"fs":"14px","txt":"200"}`; x-axis categories
  `{"fs":"12px","txt":"Jan"} … {"fs":"12px","txt":"Jun"}`; scale probe `text-xs: 14px`. Line @390:
  `{"fs":"12px","txt":"Jan"} … {"fs":"12px","txt":"Jun"}`.
- **Output required:** AC12/AC13 "axis labels `xs`" and C12 proof "axis labels 12px / 14px": at 390 the x-axis
  labels must compute 14px (`--text-xs`) and follow a `--dcf-font-size` override; they currently stay at
  ApexCharts' fixed 12px at every width and on any override. The guard spec
  (`src/theme/entry-tokens.spec.ts:197-235`) checks bar/line `yaxis` and radar `xaxis`/`yaxis`, never bar/line
  `xaxis`, so nothing catches the gap.
- **Fix direction:** give `xaxis.labels` in bar (including horizontal) and line charts
  `style: { fontSize: apexFont(palette, 'xs') }` and assert it in the apex/token specs.

### F2 (Major) — Graph Ionic field controls stay 44px on desktop instead of `--gx-control-height` (36px)

- **Where:** `src/diagrams/components/graph/components/graph-condition-editor/graph-condition-editor.component.scss:69-90`
  (`.condition-editor__select`, `.condition-editor__input` set font-size but no height / `--min-height`); the same
  pattern in the other graph component SCSS with `ion-input`/`ion-select` (e.g.
  `graph-port-field/graph-port-field.component.scss:166` `.graph-port-field__input`,
  `graph-breadcrumbs` rename input, `graph-switch-edit-modal`, `graph-node-edit-modal`,
  `graph-engine-workflow-picker`, `graph-node-inspection`). Ionic `ion-input`/`ion-select` default to
  `min-height: 44px` when no `--min-height` is set.
- **Command run at head:** `node …/review-head-probe2.cjs` (condition editor story 1280×1000) and
  `node …/review-head-probe5.cjs` (diagram stories 1280×1000), against the fresh Storybook build.
- **Output printed (condition editor @1280):** `{"ionInputs":[{"h":44,"fs":"12px","minH":"44px",…
  "cls":"native-input sc-ion-input-md"}],"ionSelects":[{"h":44,"fs":"12px"},{"h":44,"fs":"12px"}],
  "modeBtns":[{"h":36,"fs":"12px"},{"h":36,"fs":"12px"}]}`. Probe5 @1280:
  `libraries-diagrams-graph-breadcrumbs--rename-editing` `ion-input` h 44 minH 44px;
  `libraries-diagrams-node-configurations--*` `ion-input.graph-port-field__input` h 44 minH 44px (every
  configuration story).
- **Output required:** AC15 "control heights SHALL read `--gx-control-height` or `--gx-touch-target`" and C15
  live proof "controls measure 36px / 44px": at 1280 `--gx-control-height` is 2.25rem (36px), so these fields
  must measure 36px at 1280 and 44px at 390, and follow the token override. Today they measure 44px at both
  widths and ignore `--dcf-control-height`; only the neighboring buttons read the token, so the condition
  editor row is visibly mismatched (36px buttons vs 44px fields). The source scan in `entry-tokens.spec.ts`
  only rejects literal height declarations and cannot catch an unspecified Ionic default.
- **Fix direction:** set `--min-height: var(--gx-control-height)` (or `min-height`) on the graph `ion-input` /
  `ion-select` rules and add a guard assertion for those rules.

### F3 (Major, planner decision level) — a scoped `--dcf-control-height` override does not reach graph controls

- **Where:** `src/diagrams/components/graph/tokens/graph-design.tokens.scss:106-107` declares
  `--gx-control-height: var(--dcf-control-height)` and `--gx-control-height-lg: calc(var(--dcf-control-height) + 0.75rem)`
  on `:root`. A custom property containing `var()` is resolved on the element that declares it (`:root`) and the
  computed value is inherited, so a descendant override of `--dcf-control-height` never flows into
  `--gx-control-height`.
- **Command run at head:** `node …/review-head-probe3.cjs` on `libraries-diagrams-graph-home--workflows-tab`
  at 1280×1000, setting `--dcf-control-height: 3rem` on the story root element (ancestor of the graph), then
  reading the tab height and the computed custom properties of the tab.
- **Output printed:** `GRAPH SCOPED {"rootTag":"LIBRARIES-DIAGRAMS-GRAPH-HOME--WORKFLOWS-TAB","tabH":36,
  "tabDcf":"3rem","tabGx":"2.25rem","probeGxH":36,"probeDcfH":48,"htmlGx":"2.25rem","htmlDcf":"2.25rem"}`.
  Root override (on `:root`) does work: `GRAPH root override {"tabH":56,"tabFs":"20px","gx":"3.5rem"}`.
- **Output required:** the reviewer live pass predicate ("a consumer override of `--dcf-control-height`
  (root and scoped) … reaches the entries and the graph") and the overrides skill ("set
  `--dcf-control-height` on `:root` or any container; the subtree resizes"): the tab inside the scope must be
  48px. Scoped overrides work for the entries (calendar nav 36→48px); they do not reach the graph.
- **Routing:** the plan's one-way door mandates the `:root` alias shape (`plan.md` Landing), so this proof goes
  back to the **planner** for a new decision rather than to the implementer. Options to decide: re-declare the
  `--gx-*` aliases on the graph scope/hosts (e.g. `.gx-editor` / graph component host) so ancestor overrides
  resolve there, or have graph rules read `--dcf-control-height` directly.

## Notes (non-refusing)

- **`--dcf-size-touch` runtime value is intact.** `src/diagrams/variables.scss:209` changes the diagrams-local
  SCSS copy `$dcf-size-touch` from 42px to `var(--gx-touch-target, 44px)` (and writes it into that file's
  `:root` as `--dcf-size-touch`). The library token stays 42px (`src/assets/theme/variables.scss:135`,
  `src/assets/theme/utils/a11y.scss` unchanged) and the computed root value in the running Storybook build is
  `42px` (`review-head-probe4.log`: `{"--dcf-size-touch":"42px","touchProbeH":42}`); Angular's component style
  encapsulation keeps the copy's `:root` rule from reaching the document root. This is the AC15 reconciliation
  of the local copy, not a re-pointing of the shared token.
- **Documented literal exceptions.** `entry-tokens.spec.ts` records 20 font-size literals (graph icon
  glyphs/port labels plus gantt vendor `font-size: 0 !important`) and 43 fixed height declarations (node/edge/
  port/badge/icon geometry, header/toolbar layout heights, storyboard badge boxes, gantt vendor geometry).
  Port-field chip geometry (`min-height: 24px`, 14–20px heights) and header heights are a deliberate exception
  recorded in the implementer's flagged decisions; no unrecorded literal font-size or control-height found in
  the in-scope stylesheets outside the list.
- **`code-reviewer` scripts.** `pr_analyzer.py` reports 2 critical `sql_concatenation` hits; both were checked
  manually and are false positives of the regex `(SELECT|INSERT|UPDATE|DELETE).*\+.*['"]`: `select` matched
  inside `selector.replace(...)` at `src/theme/entry-tokens.spec.ts:154` and inside minified CSS in
  `src/assets/core.css` (1-line Tailwind regenerate for the new `min-h-(--dcf-control-height)` utility). No SQL
  exists in the diff. The report generator scores 60/100 BLOCK on those two false positives alone;
  `code_quality_checker.py` across the changed directories reports no critical/high issue in any changed file.
- **Sensitive data:** scanned every added line (`git diff 3f141901..HEAD`, including evidence JSON): no
  credential, token, key, connection string, infrastructure detail, PII or client data. Only test-fixture
  labels (`Password*`, `Required secret.`) and element ids (`password-…`) in the measurement JSON.
- **Scope hygiene:** no file outside `src/**`, `angular.json` and the flow folder. No PNG tracked. 5 commits,
  the last says `Status: in review`; none says `Status: done`. Parent-repo edit
  `decaf-ts/workdocs/ai/project/technical-docs/design-specification/08-graph-design.md` (+16/−1) is present,
  uncommitted there, and reported in `REPORT.md` (C16 satisfied).
- **Storybook host style:** `angular.json` now loads `src/diagrams/assets/theme/graph-theme.scss` in the
  Storybook start/build styles, as flagged by the implementer; the graph stories render their tokens (verified
  live) and `npm run storybook:build` exits 0.
- **Report drift (cosmetic):** `REPORT.md` cites 60 files/1100 tests for the scoped unit run and 91/1341 for the
  graph run; the exact `checks.md` commands at the head gave 59/1096 and 90/1337 (all green, every named proof
  spec present). The difference looks like a glob-expansion difference, no missing spec.
- **Axe findings:** builders/cron `button-name`, calendar/gantt/graph-home `color-contrast`, donut
  `nested-interactive`, code-editor/gantt 390 `scrollable-region-focusable`, scanner/storyboard
  `aria-dialog-name`, cron/storyboard `aria-input-field-name`, gantt 1280 `label-content-name-mismatch` — all
  listed as pre-existing in `evidence/measurements-after.md`; none introduced by this change.

## Review method — quality gate

- `pr_analyzer.py --base 3f141901 --head HEAD --json`: files 71, complexity 8 "Very Complex"; 2 critical
  `sql_concatenation` (both false positives verified above), 0 high/medium/low.
- `code_quality_checker.py --recursive` on the changed directories: average 86.7, no critical/high issue in any
  changed file.
- `review_report_generator.py`: score 60/100, verdict BLOCK — caused solely by the two false-positive
  `sql_concatenation` hits; no real Blocker in the diff itself.

## Test/overfit pass

The new `src/theme/entry-tokens.spec.ts` (22 tests) asserts class strings, the token aliases, the apex palette
sizes and a source scan with explicit exception lists; assertions are non-tautological (each pins a concrete
token/formula). The updated component specs replace old fixed-size expectations with the new token
expectations; no assertion was deleted without a replacement of the same claim, no skipped test was added.
Coverage gaps that let F1 and F2 through are reported in those findings.

## Token report

- reviewer: not available (the harness exposes no input/output token counts for this run)

## Documented symbols

Reviewer changed no code or docs. Delivery symbols whose docs were reviewed and found current: `IApexFontSizes`,
`APEX_FONT_SIZE_FALLBACKS`, `IApexPalette.fontSizes`, `apexFont`, `DcfApexChartComponent.palette()`,
`DcfApexChartComponent.cssFontSize()`, `IBuilderDashboardTheme.editButton`, `editButtonLabel`,
`IKanbanBoardTheme.retry`, `ICodeEditorTheme.hostFormula`, `GraphTypographyTokens`, `GraphDensityTokens`,
`GRAPH_DESIGN_TOKEN_VALUES`, and the 12 updated component/entry READMEs.

STATUS: CHANGES REQUESTED

## Round 2 — incremental review of fix round 1

- **Head under review:** `d42d87cae98fe989234e22265d956712ecd65db4` (single commit `d42d87ca` over
  `569025b4`; incremental diff reviewed with `git diff 569025b4..HEAD`).
- **Evidence written:** `evidence/review-head-r2-live.json`, `evidence/review-head-r2-live.log`,
  `evidence/review-head-r2-run-unit.log`, `evidence/review-head-r2-run-graph.log`,
  `evidence/review-head-r2-run-full.log`, `evidence/review-head-r2-storybook-build.log`,
  `evidence/review-head-r2-pr-analysis.json`.

### Gates rerun at `d42d87ca`

| Gate | Command | Output |
| --- | --- | --- |
| tsc spec | `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` | exit 0 |
| tsc lib | `./node_modules/.bin/tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0 |
| lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| css | `npm run check:lib-css` | `All committed generated CSS matches its sources.`, exit 0 |
| run unit | `npm run test:fast -- --include='theme/entry-tokens.spec.ts' ...` | `Test Files 59 passed (59)`, `Tests 1098 passed (1098)`, exit 0 |
| run graph | `npm run test:fast -- --include='diagrams/components/graph/**/*.spec.ts'` | `Test Files 90 passed (90)`, `Tests 1337 passed (1337)`, exit 0 |
| run full | `npm run test:fast` | `Test Files 608 passed (608)`, `Tests 8702 passed | 1 skipped | 1 todo (8704)`, exit 0 |
| run storybook | `npm run storybook:build` | `Storybook build completed successfully`, exit 0 |
| run screenshots | `git ls-files ... '*.png'` | `no tracked screenshots` |

### Fix verification (live, Playwright chromium against the fresh Storybook build on 127.0.0.1:6100)

- **F1 (Apex bar/line x-axis labels) — FIXED.** `src/charts/components/apex/apex-options.ts:209-213`
  and `:287` now merge `style: { fontSize: apexFont(palette, 'xs') }` into bar (vertical and
  horizontal formatter branch) and line `xaxis.labels`. Live: `review-head-r2-live.json` F1 — bar
  @1280 x categories `12px` (`--text-xs` desktop), bar @390 `{"fs":"14px","txt":"Jan"} …` (was
  `12px`); line @390 `14px`; y-axis unchanged (`12px` @1280 / `14px` @390). Guards added in
  `apex-options.spec.ts:373-386`, `apex-chart.component.spec.ts:168` and
  `entry-tokens.spec.ts:212-233`. Note: the root `--dcf-font-size` override applied after the chart
  rendered left the already-drawn SVG at its palette-time size in my post-render probe; the palette
  resolves the host tokens at render time (`DcfApexChartComponent.palette()`), which the unit specs
  cover. Not a defect.
- **F2 (graph Ionic field heights) — FIXED.** `min-height: var(--gx-control-height)` added to
  `.condition-editor__select`/`__input` (`graph-condition-editor.component.scss:72-95`),
  `.graph-port-field__input, .graph-port-field__textarea` (`:172`), node edit modal field/param
  inputs (`:79-120`), switch modal `__case-label` (`:113`), workflow picker `&__engine ion-select`,
  node inline editor param input, and `min-height: var(--dcf-control-height)` on the demo-app
  `.graph-breadcrumbs__rename-input` (`src/app/pages/graph/graph-breadcrumbs.component.scss:29`).
  Live @1280 (`review-head-r2-live.json` F2): condition editor ion-input `36px` minH `36px`, two
  ion-selects `36px`; port field input `36px`; switch modal 5 ion-inputs `36px` + 4 ion-selects
  `36px`; workflow picker multi-engine ion-select `36px`; inline editor ion-input `36px`;
  breadcrumbs rename input `36px`. @390 all `44px`. Scoped `--dcf-control-height: 3rem` on the
  condition-editor ancestor → ion-input and ion-selects `48px`. Textareas report min-height 36/44
  and grow with content (port-field 60px, node-inline 186px); the node-edit-modal 72px
  `graph-code-editor-fallback` textarea is the code-editor surface, not a single-line control.
  Guards added in `entry-tokens.spec.ts:307-341`.
- **F3 (scoped override reaches the graph, planner `DECISION-F3.md`) — FIXED as decided.**
  `graph-design.tokens.scss` keeps the `:root` aliases and `--gx-touch-target: 44px`, adds
  `--gx-density-control-height: calc(var(--dcf-control-height) + 0.75rem)` in the comfortable rule
  (`:133`) and the header note; every graph component scope (`:host` in 18 component stylesheets,
  `.graph-renderer` root scope for the `ViewEncapsulation.None` renderer — template root
  `<section class="graph-renderer">`) re-declares `--gx-control-height: var(--gx-density-control-height,
  var(--dcf-control-height))`, `--gx-control-height-lg: calc(var(--dcf-control-height) + 0.75rem)`
  and `--gx-font-size-body-sm/body/label: var(--text-sm/base/xs)`. Live:
  - graph-home @1280 with `--dcf-control-height: 3rem` on the story ancestor: tab `36 → 48px`,
    computed `--dcf-control-height: 3rem`, `--gx-control-height: 3rem`; outside probe
    (`min-height: var(--dcf-control-height)`) stays `36px`; root override `3.5rem` → tab `56px`.
  - condition editor @1280 with scoped `--text-xs: 2rem`: mode button text `12 → 32px`; scoped
    `--dcf-control-height: 3rem` + `data-gx-density="comfortable"`: button height `60px`
    (`48 + 0.75rem`); density outside a graph host: probe `48px`,
    `--gx-density-control-height: calc(2.25rem + .75rem)`.
  - Trade-off recorded and documented (`src/diagrams/README.md`, `graph-design.tokens.ts`,
    `graph-design.tokens.scss` header, parent `08-graph-design.md`): a direct ancestor override of
    `--gx-control-height`/`--gx-font-size-*` is superseded inside a graph host; the consumer override
    surface is `--dcf-control-height`/`--text-*`. Guard in `entry-tokens.spec.ts:292-304`.
- **Regression spot check (12 stories × 1280/390, `review-head-r2-live.json` stories):** zero
  horizontal overflow, zero `.dcf-touch-target`, graph controls 36/44 (sidebar 9, gallery 5+backdrop,
  home 3, logs 7, condition editor 3, picker 1, toolbar 10), calendar 45 controls 36/44, builders
  edit 36/44. Node-template action glyph buttons (`20px`, `8.8–13.6px` text) and breadcrumb rename
  trigger (`16px` text button in the demo app) are pre-existing non-token geometry/text hooks not
  touched by this round.

### Review method (incremental)

- `pr_analyzer.py --base 569025b4 --head d42d87ca --json`: 39 files, complexity 7; 1 critical
  `sql_concatenation` hit inside `evidence/REVIEW-VERDICT.md` (the round 1 verdict quotes the
  analyzer's own regex `(SELECT|INSERT|UPDATE|DELETE).*\+.*['"]`) — false positive, no SQL in code.
- `code_quality_checker.py --recursive` on the changed dirs (`src/charts/components/apex`,
  `src/diagrams/components/graph`, `src/theme`, `src/app/pages/graph`): no critical/high issue.
- Sensitive data: none in the incremental source diff (only the same test-fixture labels in evidence
  JSON).
- Test/overfit pass: the new guard assertions pin concrete declarations and builder output (scaled
  and fallback paths); existing x-axis rotation spec gained the new `style.fontSize` field without
  dropping its claim; no weakened/skipped test.
- Docs: updated in the same change (`graph-design.tokens.ts` module doc + `GraphDensityTokens`
  properties, token sheet header/density comments, `src/diagrams/README.md`, parent graph design
  doc). No `DOC FIXED` needed.

### Refusing findings

None. F1, F2 and F3 are resolved and proven at `d42d87ca`.

### Notes

- `src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.scss` inserts
  a double blank line after the new `:host` block — cosmetic only.
- Direct ancestor overrides of `--gx-*` sizing/typography tokens no longer take effect inside graph
  hosts (the documented trade-off of the planner's F3 decision).

### Token report (round 2)

- reviewer: not available (the harness exposes no input/output token counts for this run)

ROUND2 STATUS: APPROVED
