# Control size and font tokens in the secondary entry points — flow report

**Base commit:** `3f141901692e40445c684108450369b57b4d52eb` (HEAD when the planner started; branch
`DECAF-26_control-size-tokens`, work in place, no worktree).

Flow folder: `workdocs/ai/specs/features/control-size-entry-points/`.
Spec: `plan.md` (team mode: plan review waived; verification is the team reviewer's) — proof set:
`checks.md` — evidence: `evidence/findings.md` (BEFORE measurements and audit table),
`evidence/form-elements-measurements.json`, `evidence/entries-measurements.json`,
`evidence/PROPOSALS.md` (the three shapes judged below).

## Playbook

`feature` (skt-teams `references/playbooks/feature.md`): changed behaviour — the secondary entry
points outside `src/lib` follow the control-size and font tokens, proven in the browser and by
tests. Not a bug fix (nothing is broken; the previous delivery's out-of-scope list left the other
entries on fixed sizes). Touches far more than 10 non-test/doc files → spec route (`spec-fast`).

## Hypotheses

Not a bug task; the playbook's repro step does not apply. What the planner verified instead (all
details and line references in `evidence/findings.md`):

- **Form-elements page (browser, dev server `npm start` 8110, Playwright, 1280 and 390, light and
  dark): everything already follows the tokens.** Root tokens 2.25rem/0.875rem → 2.75rem/1rem;
  scale 12/14/16/17/21/24px → 14/16/18/19/23/24px; text/number/e-mail/password inputs, select and
  multi-select triggers, date-picker visible input, time picker, file inputs and multi-input row
  all measure 36px desktop / 44px narrow; buttons 36/44 (small 28/36); labels 14/16px, helpers
  12/14px; no horizontal overflow in any state. Input-field Sizes story: 28/36/48 → 36/44/56px.
  Nothing on the page needs a size change; the validation is recorded as evidence and re-proven at
  the head.
- **Entry points outside `src/lib` do not follow the tokens.**
  - `.dcf-touch-target` (`src/assets/theme/utils/a11y.scss:22-25`, unlayered 42px) beats Tailwind
    `min-h-*`: calendar nav/today/day cells, kanban retry and all scanner buttons render 42px at
    BOTH widths.
  - Fixed font sizes everywhere: calendar title 16.8→18px / weekday 12→10.4px / markerMore 10px;
    cron raw inputs 38→40.8px; gantt view buttons 32px with 11.2–15.2px literals; storyboard
    bubble buttons 30.8px with literal 0.7–0.95rem text; code-editor text 13px at both widths;
    math inner `--ui-font-size` pinned 0.875rem/1rem; builders dashboard `text-theme-sm/xs` fixed
    14/12px and a 58px-high floating edit button (zero-width wrapped label); charts apex labels
    fixed 11–40px in JS options (measured SVG 12/14/16/24px).
  - Diagrams graph is a self-contained SCSS design system: foundation tokens `--gx-*`
    (`--gx-control-height: 32px`, 40px narrow override, 13/15/11px type) locked by
    `graph-design.tokens.spec.ts`, a local variables copy (`src/diagrams/variables.scss`), 123
    literal `font-size` and 53 literal height declarations in 17 component SCSS files; measured
    controls 20–48px and text 9.6–20px.
  - barcode, camera, primitives and terminal carry no deviation (no controls or already
    token-driven from the previous delivery).

## Decision

- **Route:** spec (`spec-fast`), playbook `feature`. Flow folder
  `workdocs/ai/specs/features/control-size-entry-points/`.
- **Data shape:** reuse the existing runtime tokens (`--dcf-control-height: 2.25rem / 2.75rem`,
  `--dcf-font-size: 0.875rem / 1rem`, derived `--text-xs..xl`) and the existing `theme.ts` class-map
  convention; no new root variables. Entry controls express their box with the token formulas
  (`h-(--dcf-control-height)`, `min-h-(--dcf-control-height)`,
  `min-w-(--dcf-control-height)`, `size-(--dcf-control-height)`;
  small = `calc(var(--dcf-control-height) - 0.5rem)`, large = `+ 0.75rem`); entry text reads the
  derived scale (`text-xs`..`text-xl`, `var(--text-*)` in SCSS). The graph foundation tokens
  (`--gx-*`) alias the library tokens instead of fixed values; the apex chart palette carries
  resolved font sizes read from the host's computed `--text-*`.
- **Chosen proposal (judged from `evidence/PROPOSALS.md` — right boundary, blast radius,
  testability, smallest diff): P2 (at the boundary) for the in-scope boundaries, P1's mechanism for
  `.dcf-touch-target`.**
  - P2 where the boundary is inside the scope: entry theme/internal CSS variables read the library
    tokens; chart label sizes are resolved from the host computed `--text-*` into the palette
    (CSS-only overrides cannot distinguish radial semi/full/donut variants); the graph foundation
    tokens alias the library tokens and the component SCSS literals read the graph tokens.
  - P1 for `.dcf-touch-target`: drop the class from the token-sized entry controls (calendar
    nav/today/day, kanban retry, scanner buttons) and size them with the token; the shared utility
    and `--dcf-size-touch: 42px` stay untouched because re-pointing it (P2) would change
    out-of-scope consumers (agent entry, lib icon affordances, camera stories) from 42px to 36px
    in one blast. The token box (36/44px) stays above the WCAG 2.5.8 AA 24px floor; the 42px
    utility remains the compact-affordance / hit-expansion floor.
  - Rejected **P1 overall**: leaves the graph on its own 32px/13px scale (two sizing scales in one
    package, consumer overrides of `--dcf-control-height`/`--dcf-font-size` ignored by the graph),
    partial chart typography and no guard against recurrence.
  - Rejected **P3 structural**: retires the public `--gx-*` sizing tokens and
    `GRAPH_DESIGN_TOKEN_VALUES`/`GRAPH_DESIGN_TOKENS`, rewrites the normative graph design doc and
    a11y gate and converts raw entry controls to library primitives — a breaking public API change
    needing explicit owner approval and a much larger delivery than this task.
- **Font mapping (adopted from `evidence/PROPOSALS.md`):** micros <13px (10–11.2px) → `text-xs`;
  12px → `text-xs` (drop fixed narrow overrides); 12.8–13px → `text-sm` for gantt view and
  code-editor, `text-xs` for the compact storyboard bubble button; 14px → `text-sm`; 15.2px →
  `text-base`; 16px → `text-base`; 16.8px → `text-lg`; 24px donut value → `text-2xl` (Tailwind
  default, unchanged); 40px radial semi value → documented display exception. Builders
  `text-theme-sm/xs` → `text-sm/xs` locally; the global compact levels stay fixed (C5, side menu
  out of scope). Graph foundation: 13/15/11px → `--text-sm`/`--text-base`/`--text-xs`.
- **Small fixings:** calendar day cells are buttons and follow the token (36/44); gantt view
  buttons become token-sized (min-height/min-width) with `text-sm` and the stale
  `min-h-8 min-w-8` leaves `toolbarEdit`/`retry`; builders edit button label gets
  `whitespace-nowrap` and its box the token height (measured 58px → 36/44px); cron raw inputs and
  the scanner manual input take token height (`text-sm` on the scanner input); storyboard bubble
  buttons take the small preset formula (28/36px) with `var(--text-xs)`; scrum wrapper slots drop
  the inert `min-h-11`; code-editor formula min-height takes the small control formula with
  `var(--text-sm)`; math inner `--ui-font-size` reads `var(--text-sm)`/`var(--text-base)`.
- **Compact exceptions stay:** inline icon affordances (field clear/chevron, password toggle,
  multi-select chip remove, cron stepper chevrons, builders tile delete `size-6`, storyboard
  bubble close), the select panel filter input, decorative badges/icon wraps, and all
  canvas/media/layout geometry (gantt timeline `--gantt-*` heights and canvas, chart canvas/plot
  heights, kanban card/column/board min-heights, code-editor 160px code-mode defaults, calendar
  marker dots, storyboard badge circles, graph node/edge/port/ghost box sizes and header/toolbar
  layout heights). Icon-glyph `font-size` declarations (graph node action glyphs / status symbol,
  storyboard close `×`, filter `ion-icon` 1.25rem) are icon geometry, the same exception as the
  previous delivery.
- **Review round 1 (F3 decision, 2026-12-21) — scoped override resolution.** A custom property
  holding `var()` resolves on the element that declares it, so the `:root` `--gx-*` aliases froze
  `--dcf-control-height` / `--text-*` at the root and a scoped override on an ancestor never
  reached the graph. New shape: keep the `:root` declarations and desktop reference values
  (AC13/AC14 unchanged) and have **every graph component scope re-declare the aliases from the
  library tokens** — `:host { --gx-control-height: var(--gx-density-control-height,
  var(--dcf-control-height)); --gx-control-height-lg: calc(var(--dcf-control-height) + 0.75rem);
  --gx-font-size-body-sm: var(--text-sm); --gx-font-size-body: var(--text-base);
  --gx-font-size-label: var(--text-xs); }`, with the root `.graph-renderer` scope for the
  `ViewEncapsulation.None` renderer — and add
  `--gx-density-control-height: calc(var(--dcf-control-height) + 0.75rem)` to the comfortable
  density rule so `[data-gx-density="comfortable"]` / `.gx-density--comfortable` keeps working
  inside and outside a host. `--gx-touch-target: 44px` is untouched (44×44 touch contract kept).
  Rejected: having graph rules read `--dcf-control-height` / `--text-*` directly — leaves the
  `--gx-*` sizing/typography tokens unconsumed, breaks the density contract and custom node
  templates reading `--gx-*`. Trade-off: a direct ancestor override of `--gx-control-height` /
  `--gx-font-size-*` is superseded inside a graph component host; the consumer override surface is
  `--dcf-control-height` / `--text-*` (the overrides skill contract). Guard: the graph component
  stylesheet guard asserts the re-declaration per file; the reviewer's scoped probe is re-run live.
  F1 (apex bar/line `xaxis` labels missing the palette `xs` size) and F2 (graph `ion-input` /
  `ion-select` defaulting to Ionic's 44px) are implementer fixes in the same round; C12/C15/C17/C20
  and the guard spec were updated to cover all three.
- **Regression guard:** new `src/theme/entry-tokens.spec.ts` (entry control/text slots, graph
  foundation token aliases, source scan with the documented exception list, apex palette sizes)
  plus updates to the changed component specs (`calendar`, `kanban-board`, `scanner`, `gantt`,
  `apex-options`, `graph-design.tokens.spec`).

`DECISION FLAGGED FOR REVIEW: drop .dcf-touch-target from token-sized entry controls and size them with --dcf-control-height vs re-pointing the global .dcf-touch-target utility to var(--dcf-control-height, var(--dcf-size-touch)) — the utility also pins out-of-scope consumers (agent, lib icon affordances, camera stories) at 42px; the token 36/44px clears the WCAG 2.5.8 AA 24px floor and the 42px utility stays for compact affordances and hit expansion.`

`DECISION FLAGGED FOR REVIEW: alias the graph --gx-* sizing/typography foundation tokens to the library tokens with desktop reference numbers in GRAPH_DESIGN_TOKEN_VALUES (14/16/12px, 36/48px control) and keep --gx-touch-target: 44px vs keeping the graph's own 32/40px and 13/15/11px scale — one sizing scale applies consumer overrides everywhere; the graph 44x44 touch contract stays.`

`DECISION FLAGGED FOR REVIEW: replace the 123 literal font sizes / 53 literal heights in graph component SCSS with the three graph type steps (--gx-font-size-label/body-sm/body) and --gx-control-height across all 17 files vs only the primary chrome — all graph text renders the foundation's three-level type contract; node faces, modals, logs, I/O viewer and condition editor grow to at least 12px desktop, a noticeable density change checked in Storybook/browser.`

`DECISION FLAGGED FOR REVIEW: chart label sizes resolved from host computed --text-* into an optional IApexPalette.fontSizes (desktop fallbacks, additive public type field) vs CSS-only overrides in src/assets/theme/overrides/apexcharts.scss — CSS cannot distinguish radial semi 40px / full 16px / donut 24px; 40px radial semi stays a documented display exception.`

`DECISION FLAGGED FOR REVIEW: storyboard bubble action buttons take the small preset formula calc(var(--dcf-control-height) - 0.5rem) (28/36px) with var(--text-xs) vs the default control height 36/44px with var(--text-sm) — matches buttonTheme.size.small and keeps the 340px bubble compact.`

`DECISION FLAGGED FOR REVIEW: builders dashboard swaps text-theme-sm/xs to text-sm/xs locally while the global --text-theme-xs/sm levels stay fixed 12/14px vs aliasing the compact theme levels to the derived scale — the side menu, badge and card are out of scope and tokens.spec C5 locks the compact levels.`

`DECISION FLAGGED FOR REVIEW: the graph design doc 08-graph-design.md lives in the parent repository decaf-ts/workdocs/ai/project/technical-docs/design-specification/ (outside this repo); the graph invariant requires updating it in the same change, so the implementer edits it and reports the external path, leaving the parent-repo commit to the orchestrator/owner.`

`DECISION FLAGGED FOR REVIEW: keep the :root --gx-* aliases and re-declare them in every graph component host scope (:host, root .graph-renderer scope for the ViewEncapsulation.None renderer) with a --gx-density-control-height density signal vs having graph rules read --dcf-control-height/--text-* directly — re-declaring lets a scoped ancestor override resolve at each graph host while keeping the --gx-* token names, the density contract and the 44x44 touch target; a direct --gx-* ancestor override is superseded inside graph hosts (the consumer override surface is --dcf-control-height/--text-*).`

## Throughput

- **Blocking first steps:** the shape above (graph foundation aliasing, touch-class removal, font
  mapping) must be settled before any class map changes; the two independent boundaries (graph
  token sheet, chart palette resolution) can start first because everything else only reads them.
- **Independent workstreams:** four disjoint file sets — (L1) Tailwind entries: builders, calendar,
  cron, gantt, kanban, scanner, scrum, storyboard; (L2) stylesheet/JS entries: code-editor, math,
  charts; (L3) diagrams: graph tokens, 17 component SCSS, token spec, foundation story,
  `src/diagrams/variables.scss`, parent graph doc; (L4) the regression spec
  `src/theme/entry-tokens.spec.ts` + README/JSDoc updates. L1, L2 and L3 touch no common file and
  could run as parallel lanes; the flow dispatches one implementer, so they run in sequence.
- **Shared mutable state:** `src/theme/entry-tokens.spec.ts` (L4) asserts strings produced by L1-L3,
  so it lands after them; `src/assets/core.css` is regenerated once (`npm run build:lib-css`) only
  if a new Tailwind utility class is introduced; the parent graph doc is L3 only.
- **Smallest safe decomposition:** one implementer, five slices in `plan.md` order (S1 controls →
  S2 typography → S3 diagrams → S4 regression guard + docs → S5 live verification and gates), one
  commit per slice; no parallel implementers because the scoped test command and the guard spec
  cover all lanes.

## Complexity

8/10 — 16 entry points across ~30 source files plus the graph's 17 component SCSS files, its token
sheet/TS/spec/story and the parent design doc (about 60 task files with tests/docs); 21 checks in 5
slices; 2 one-way doors (graph foundation token contract, font mapping convention); no stored data,
no new dependency; heavy visual-regression surface in the graph, charts, calendar grid and
storyboard bubble at both widths and palettes. Fits one implementer across five slices.

## Regression test

required: new `src/theme/entry-tokens.spec.ts` guards the entry control slots and text slots (class
maps read `--dcf-control-height` formulas and derived scale steps; no `.dcf-touch-target` on
token-sized entry controls), the graph foundation tokens aliasing `--text-*`/`--dcf-control-height`
and the desktop `GRAPH_DESIGN_TOKEN_VALUES`, the apex palette `fontSizes`, and a source scan
rejecting fixed text font-size / control-height declarations in the in-scope entry roots outside
the documented exception list; updated specs guard the changed claims
(`calendar.component.spec.ts`, `kanban-board.component.spec.ts`, `scanner.component.spec.ts`,
`gantt.component.spec.ts`, `apex-options.spec.ts`, `graph-design.tokens.spec.ts`). The changed
behaviour has no existing test that fails for it today.

## Baseline gates (measured by the planner at `3f141901`)

- Full suite `npm run test:fast`: `Test Files 607 passed (607)`,
  `Tests 8671 passed | 1 skipped | 1 todo (8673)`, 144.26 s, exit 0.
- Scoped entry suite (65 spec files: barcode, builders, calendar, camera, charts, code-editor,
  cron, gantt, kanban, math, primitives, scanner, scrum, storyboard, terminal,
  theme/tokens.spec.ts): `Test Files 65 passed (65)`, `Tests 1281 passed (1281)`, 17.66 s, exit 0.
- Scoped graph suite (`diagrams/components/graph/**/*.spec.ts`): `Test Files 90 passed (90)`,
  `Tests 1333 passed (1333)`, 34.88 s, exit 0.
- `rtk proxy npx tsc -p tsconfig.spec.json --noEmit` — exit 0.
- `rtk proxy npx tsc -p tsconfig.lib.json --noEmit --sourceMap` — exit 0.
- `rtk proxy npm run lint` — `All files pass linting.`, exit 0.
- `npm run check:lib-css` — `All committed generated CSS matches its sources.`, exit 0.
- `npm run docs` is red at the base in untouched `src/harness-ui/**` JSDoc (recorded in the previous
  spec's baseline; out of scope, not a feature gate).

## Tokens

- planner: input 1124156 + 356531, output 221448 + 48333 (two runs, session-usage.py)
- implementer: input 2209063, output 186864, cache read 116392717 (resumed session, session-usage.py)
- reviewer: input 1838549, output 95234, cache read 22716325 (resumed session, session-usage.py)

## Implementer report

### What was built

- **S1 (commit `42840b3`)** — Entry controls follow `--dcf-control-height`: calendar nav/today/day
  dropped `.dcf-touch-target` (nav `size-(--dcf-control-height)`, today/day `min-h-(--dcf-control-height)`);
  cron raw inputs and scanner manual input `h-(--dcf-control-height)` with no vertical padding
  (scanner input `text-sm`); scanner icon button `size-(--dcf-control-height)` and text/modal buttons
  `min-h-(--dcf-control-height)`; kanban retry `min-h/min-w-(--dcf-control-height)`; gantt view
  `min-h/min-w-(--dcf-control-height)` and `toolbarEdit`/`retry` lost `min-h-8 min-w-8`; scrum
  wrapper slots lost `min-h-11`; builders edit button `min-h-(--dcf-control-height)` with
  `whitespace-nowrap` on its label; storyboard bubble buttons `min-height:
  calc(var(--dcf-control-height) - 0.5rem)` + `var(--text-xs)`. Shared `.dcf-touch-target` and
  `--dcf-size-touch: 42px` untouched. Added the control guard block in
  `src/theme/entry-tokens.spec.ts` (written red first) and updated the calendar/kanban/scanner/gantt
  component specs.
- **S2 (commit `46a0c88`)** — Entry typography on the derived scale: builders `text-theme-sm/xs` →
  `text-sm/xs`; calendar title `text-lg`, weekday/markerMore `text-xs` (narrow overrides removed);
  gantt title `text-base`, view/issues/help `text-sm`, micros `text-xs` (no `text-[0.xxrem]`);
  storyboard SCSS `var(--text-base/sm/xs)`; code-editor `.cm-editor` `var(--text-sm)` and formula
  min-height `calc(var(--dcf-control-height) - 0.5rem)` in stylesheet + `codeEditorTheme.hostFormula`;
  math `--ui-font-size` `var(--text-sm)` / `var(--text-base)` + stale comment removed; Apex
  `IApexFontSizes` / `IApexPalette.fontSizes` resolved from the host computed `--text-*` in
  `DcfApexChartComponent.palette()` (desktop fallbacks, `var()` guard for jsdom), option builders read
  the scale (legend `sm`, axes `xs`, donut label `sm`/value fixed `24px`, radial `base`, radial-semi
  `40px` display constant). Extended `entry-tokens.spec.ts` and apex/code-editor/gantt/scanner specs.
- **S3 (commit `7295b3a`)** — Graph foundation tokens alias the library:
  `--gx-font-size-body-sm/body/label` → `var(--text-sm/base/xs)`,
  `--gx-control-height` → `var(--dcf-control-height)`,
  `--gx-control-height-lg: calc(var(--dcf-control-height) + 0.75rem)`, `--gx-touch-target: 44px`,
  removed the 640px override; `GRAPH_DESIGN_TOKEN_VALUES` desktop reference 14/16/12px, 36/48px, 44;
  `graph-design.tokens.spec.ts` rewritten to resolve `var()`/`calc()` chains against
  `src/assets/theme/variables.scss` (desktop 14/16/12px 36/48/44px, narrow 16/18/14px 44/56/44px).
  Replaced literal text sizes and control heights across the graph component SCSS with the graph
  tokens (icon glyphs, port/badge/canvas geometry kept literal); reconciled
  `src/diagrams/variables.scss` sizing/typography copies to the library tokens and dropped the
  stale display/h1–h3 copies; foundation story text reads the token values; parent graph design doc
  `08-graph-design.md` theming and a11y notes updated (external path, not committed here).
- **S4 (commit `208c9ae`)** — New `src/theme/entry-tokens.spec.ts` guard (22 tests: control slots,
  text slots, graph foundation aliases/TS values, diagrams variables reconciliation, apex
  `fontSizes`, source scan of the in-scope entry roots with the exact documented exception lists —
  20 font-size literals: graph icon glyphs/port labels + gantt vendor `font-size: 0 !important`;
  43 fixed height declarations: canvas/media/node/edge/port/badge/icon geometry, header/toolbar
  layout heights, storyboard badge boxes and gantt vendor geometry; no `text-theme-*`/`text-[Npx]`
  utilities, no `dcf-touch-target`). Updated READMEs (builders, calendar, cron, gantt, kanban, math,
  scanner, scrum, storyboard, code-editor, charts, diagrams) and theme JSDoc.
- **S5 (this commit)** — Storybook global styles load `src/diagrams/assets/theme/graph-theme.scss`
  (see flagged decision) so graph stories render with the aliased tokens; storyboard close keeps the
  compact inline-affordance box with `var(--text-base)` via its combined selector; templates gallery
  actions and graph home tabs use horizontal-only padding so their box equals the token height;
  live verification (84/84 browser claim checks + entry-story measurements) and all gates green.
  BEFORE/AFTER evidence: `evidence/measurements-after.json`, `evidence/measurements-after.md`,
  `evidence/after-entry-stories.json`, `evidence/after-entry-claims.json`.

### Deviations from the plan and flagged decisions

- `DECISION FLAGGED FOR REVIEW: add src/diagrams/assets/theme/graph-theme.scss to the storybook and
  build-storybook styles in angular.json vs leaving Storybook without the graph theme — the graph
  components now read the --gx-* tokens (as the README/theming note requires of hosts) and Storybook
  did not load them, leaving graph labels/sizes undefined; loading the theme is the host contract
  and fixed picker contrast findings. The file is outside the guide list and is recorded here.`
- `DECISION FLAGGED FOR REVIEW: storyboard close button uses a combined selector
  .dcf-storyboard-tutorial__bubble-button.dcf-storyboard-tutorial__bubble-close { min-height: 0;
  padding: 0 0.3rem; font-size: var(--text-base); } vs leaving it with the bubble-button class only
  — the close element is created through createButton and carries both hooks, so the bubble-button
  min-height formula made it token-sized and its text-xs font overrode the close's base font;
  the override keeps it compact with the base step while the other bubble buttons take the small
  control formula.`
- `DECISION FLAGGED FOR REVIEW: graph templates gallery action/import buttons and graph home tabs
  use horizontal-only padding (0 14px / 0 1rem) with min-height: var(--gx-control-height) vs keeping
  vertical padding — vertical padding pushed the boxes to 39px / 47-50px instead of the token
  36/44px heights.`
- `DECISION FLAGGED FOR REVIEW: the graph port-field inline chips (ball toggle 14px, mode/convert
  buttons 18px with 24px min-height, split button 20px), the io-viewer search-clear/page chevrons
  and the node/badge glyph buttons keep their literal geometry — documented as node/port/badge
  geometry and icon-glyph exceptions in the scan list (AC15 exceptions).`
- `DECISION FLAGGED FOR REVIEW: parent-repo file
  decaf-ts/workdocs/ai/project/technical-docs/design-specification/08-graph-design.md was edited in
  place (theming + a11y notes) and is NOT committed in this repository; the parent-repo commit is
  left to the orchestrator/owner.`
- `DECISION FLAGGED FOR REVIEW: gate command npx tsc in checks.md resolved TypeScript 5.8.3 from the
  npx cache on this machine and failed TS5103 (--ignoreDeprecations); ran
  ./node_modules/.bin/tsc (repo TypeScript 6.0.3) instead. Both projects passed.` (implementation
  note; no check changed.)

### Difficulties

- Storybook did not load the graph theme; graph components with token references rendered with
  inherited sizes until `graph-theme.scss` was added to the Storybook global styles.
- jsdom's `getComputedStyle` returns the literal `var(--text-sm, 14px)` expression for the font-size
  probe; `DcfApexChartComponent.cssFontSize` treats any `var(` result as unresolved and returns the
  desktop fallback.
- The storyboard close button carries both the bubble-button and bubble-close hooks (created via
  `createButton`), so rule order made the bubble-button classes win; fixed with the combined
  selector above.
- Gantt hides the bar-duration node on the 390px vendor layout; its 12/14px text is proven by the
  token spec and gantt spec, and measured at 1280px. Scanner's manual input lives in its modal and is
  proven by the scanner spec and token spec.

### Documented symbols (documentation prompts read)

Prompts read: `/home/demerson/development/saaskit/utils/ai/prompts/documentation/typescript/doc.md`,
`interface.md`, `constant.md`, `update-readme.md` (via `skt-code-documenter` skill).

- `src/builders/dashboard/theme.ts`: `IBuilderDashboardTheme.editButton`, `editButtonLabel`
- `src/kanban/components/kanban-board/theme.ts`: `IKanbanBoardTheme.retry`
- `src/code-editor/components/code-editor/theme.ts`: `ICodeEditorTheme.hostFormula`
- `src/charts/components/apex/apex-options.ts`: `IApexFontSizes`, `APEX_FONT_SIZE_FALLBACKS`,
  `IApexPalette.fontSizes`, `apexFont`
- `src/charts/components/apex/apex-chart/apex-chart.component.ts`: `palette()`, `cssFontSize()`
- `src/diagrams/components/graph/tokens/graph-design.tokens.scss` (header comment + token comments),
  `graph-design.tokens.ts` (module doc, `GraphTypographyTokens`, `GraphDensityTokens`)
- READMEs: `src/builders/dashboard/README.md`, `src/calendar/components/calendar/README.md`,
  `src/cron/components/cron-builder/README.md`, `src/gantt/components/gantt/README.md`,
  `src/kanban/components/kanban-board/README.md`, `src/math/components/math-input/README.md`,
  `src/scanner/README.md`, `src/scrum/components/sprint-selector/README.md`,
  `src/storyboard/components/storyboard-tutorial/README.md`,
  `src/code-editor/components/code-editor/README.md`, `src/charts/README.md`,
  `src/diagrams/README.md`

### Live scenario result

- `/features/form-elements` at 1280/390 light and dark: every field and button measures 36/44px
  (small 28/36), labels/helpers 14/16px and 12/14px, scale 12/14/16/17/21px → 14/16/18/19/23px,
  `text-2xl` 24px, no horizontal overflow; matches BEFORE exactly. AFTER shots:
  `workdocs/ai/reports/control-plugins-shots/after-form-elements-{1280,390}-{light,dark}.png`
  (BEFORE shots `before-form-elements-*.png` in the same git-ignored folder).
- Entry stories at 1280/390: 84/84 targeted browser checks pass (`evidence/after-entry-claims.json`)
  and 52 story/width measurements saved (`evidence/after-entry-stories.json`); no horizontal
  overflow; no new axe critical/serious violation (existing findings listed in
  `evidence/measurements-after.md`). Screenshots `after-story-*.png` (git-ignored).
- Reference map and frontend checklist: analog `variables.scss`, `button/theme.ts`,
  `input-field/theme.ts`, `terminal-approval/theme.ts`, `calendar/theme.ts`; kit tokens reused
  (`--dcf-control-height`, `--text-*`, `--gx-*`); no new colors/labels; focus indicators, aria
  attributes and 24px+ targets kept (token controls 36/44); reduced motion untouched; light/dark
  identical in measurement; no kit gap found.

### Gate results (at HEAD)

- Scoped unit command (`checks.md` Run unit): `Test Files 60 passed (60)`, `Tests 1100 passed (1100)`.
- Graph suite: `Test Files 91 passed (91)`, `Tests 1341 passed (1341)`.
- Full suite `npm run test:fast`: `Test Files 608 passed (608)`, `Tests 8700 passed | 1 skipped | 1 todo (8702)`, 144.92 s.
- `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` — exit 0.
- `./node_modules/.bin/tsc -p tsconfig.lib.json --noEmit --sourceMap` — exit 0.
- `rtk proxy npm run lint` — `All files pass linting.`, exit 0.
- `npm run check:lib-css` — `All committed generated CSS matches its sources.`, exit 0.
- `npm run storybook:build` — `Storybook build completed successfully`, exit 0.
- Screenshot check — `no tracked screenshots`.
- `validate_checks.py workdocs/ai/specs/features/control-size-entry-points --execute` —
  `0 error(s), 0 warning(s)`.

## Fix round 1 (review findings F1, F2, F3)

### What was fixed

- **F1 — Apex bar/line `xaxis` labels read the palette scale.** `apex-options.ts` now gives the bar
  chart `xaxis.labels` (vertical and horizontal-bar formatter branch) and the line chart
  `xaxis.labels` `style: { fontSize: apexFont(palette, 'xs') }` beside the rotation/formatter
  settings. `apex-options.spec.ts` asserts bar, horizontal bar and line `xaxis` styles (scaled and
  desktop fallback), `apex-chart.component.spec.ts` asserts the live `xaxis.labels.style.fontSize`,
  and `entry-tokens.spec.ts` guards the same. Live at 390: bar and line x-axis labels compute 14px
  (`--text-xs`), 12px at 1280, and 18px under a `--dcf-font-size: 1.25rem` override.
- **F2 — Graph Ionic fields follow `--gx-control-height`.** Set `min-height: var(--gx-control-height)`
  on every graph `ion-input` / `ion-select` rule (`graph-condition-editor` `__select`/`__input`,
  `graph-port-field` `__input`/`__textarea`, `graph-node-edit-modal` field/param `ion-input`,
  `graph-switch-edit-modal` `__case-label`, `graph-engine-workflow-picker` `&__engine ion-select`,
  `graph-node-inline-editor__param-row ion-input`) and `min-height: var(--dcf-control-height)` on
  the demo-app `graph-breadcrumbs__rename-input` (outside the graph token scope).
  `entry-tokens.spec.ts` guards each rule. Live: 36px at 1280 / 44px at 390 across condition editor,
  port field, switch edit modal, workflow picker, inline editor, breadcrumbs and node edit modal;
  the scoped `--dcf-control-height: 3rem` override yields 48px.
- **F3 — Scoped override resolves at graph hosts (planner decision).** Kept the `:root` aliases and
  `--gx-touch-target: 44px`; every graph component scope (19 component stylesheets, `:host`, and the
  `.graph-renderer` root scope for the `ViewEncapsulation.None` renderer) re-declares
  `--gx-control-height: var(--gx-density-control-height, var(--dcf-control-height))`,
  `--gx-control-height-lg: calc(var(--dcf-control-height) + 0.75rem)` and
  `--gx-font-size-body-sm/body/label: var(--text-sm/base/xs)`. The comfortable density rule in
  `graph-design.tokens.scss` adds `--gx-density-control-height: calc(var(--dcf-control-height) +
  0.75rem)` beside `--gx-control-height: var(--gx-control-height-lg)`. Header comment,
  `graph-design.tokens.ts` docs, `src/diagrams/README.md` and the parent graph design doc update the
  binding. Guard: the stylesheet guard asserts the five declarations per file and the density signal.
  Live: `--dcf-control-height: 3rem` on a graph home story ancestor → tabs 48px, outside probe 36px;
  `--text-sm: 2rem` → `--gx-font-size-body-sm` text 32px; comfortable density still 48px.
- Evidence: `evidence/fix-round-1-live.json` (33/33 probe checks), `evidence/fix-round-1-stories.json`
  (64 story/width runs; zero overflow, zero `.dcf-touch-target`, axe findings limited to the
  pre-existing list plus `aria-toggle-field-name` on the newly probed node-edit-modal /
  inline-editor checkbox stories in unchanged markup).

### Flagged decision

- `DECISION FLAGGED FOR REVIEW: set the real min-height: var(--gx-control-height) on graph ion-input /
  ion-select host rules vs the prompt's --min-height: var(--gx-control-height) — installed Ionic 9
  hardcodes min-height: 44px on its shadow :host and declares no --min-height variable; measured,
  --min-height alone left every field at 44px at both widths, while min-height on the host class
  overrides the shadow rule and yields 36px/44px and follows the scoped override. The guard spec,
  README and parent doc state min-height.`

### Gate results at the fix-round head

- Scoped unit (`checks.md` Run unit): `Test Files 59 passed (59)`, `Tests 1098 passed (1098)`.
- Graph suite: `Test Files 90 passed (90)`, `Tests 1337 passed (1337)`.
- Full suite `npm run test:fast`: `Test Files 608 passed (608)`, `Tests 8702 passed | 1 skipped | 1 todo (8704)`, 143.68 s.
- `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` — exit 0.
- `./node_modules/.bin/tsc -p tsconfig.lib.json --noEmit --sourceMap` — exit 0.
- `rtk proxy npm run lint` — `All files pass linting.`, exit 0.
- `npm run check:lib-css` — `All committed generated CSS matches its sources.`, exit 0.
- `npm run storybook:build` — `Storybook build completed successfully`, exit 0.
- Screenshot check — `no tracked screenshots`.

### Changed files (fix round 1)

- `src/charts/components/apex/apex-options.ts`, `apex-options.spec.ts`,
  `apex-chart/apex-chart.component.spec.ts`
- `src/diagrams/components/graph/tokens/graph-design.tokens.scss`, `graph-design.tokens.ts`
- graph component SCSS: `boundary-node-template`, `graph-condition-editor`,
  `graph-engine-workflow-picker`, `graph-ghost-node-template`, `graph-headerbar`, `graph-io-viewer`,
  `graph-logs-widget`, `graph-node-edit-modal`, `graph-node-inspection/graph-node-inline-editor`,
  `graph-node-inspection/graph-workflow-input-editor`, `graph-node-inspection/graph-node-inspection`,
  `graph-node-template`, `graph-port-field`, `graph-renderer`, `graph-switch-edit-modal`,
  `graph-templates-gallery`, `graph-toolbar`, `home`, `sidebar-menu`
- `src/app/pages/graph/graph-breadcrumbs.component.scss`
- `src/diagrams/README.md`, `src/theme/entry-tokens.spec.ts`
- parent-repo `/home/demerson/development/pdm/decaf/decaf-ts/workdocs/ai/project/technical-docs/design-specification/08-graph-design.md` (external, not committed here)
- `workdocs/ai/specs/features/control-size-entry-points/`: `REPORT.md`, `evidence/index.md`,
  `evidence/fix-round-1-live.json`, `evidence/fix-round-1-stories.json`

### Documented symbols (fix round)

Prompts read earlier in the task: `doc.md`, `interface.md`, `constant.md`, `update-readme.md`.
Updated: token sheet header and density comments (`graph-design.tokens.scss`),
`graph-design.tokens.ts` module doc + `GraphDensityTokens` property docs (`compactControlHeight`,
`comfortableControlHeight`), `src/diagrams/README.md` Styles section, parent graph design doc theming
note.

### Tokens (fix round)

- implementer: not available

