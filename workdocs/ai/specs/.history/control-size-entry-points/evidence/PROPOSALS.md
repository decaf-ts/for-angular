# Fix proposals — control sizes and font tokens in secondary entry points

Basis: confirmed findings in `evidence/findings.md` (branch `DECAF-26_control-size-tokens`, base `3f141901`).
Token contract: `src/assets/theme/variables.scss:119-135` (`--dcf-control-height` 36px / 44px,
`--dcf-font-size` 14px / 16px and the derived `--text-xs..xl` steps) and the narrow/touch media
query at `src/assets/theme/variables.scss:319-323`; `DESIGN.md:131-141` documents the typography,
control-height and override contract; `src/lib/tokens.spec.ts:457-602` locks it for
`src/lib`, `src/terminal` and `src/assets/theme` (`tokens.spec.ts:560-601`).

No code is proposed in this file. Paths are repository-relative and line numbers are the
observed HEAD `3f141901`.

## Shared font-size mapping reference (open question 2)

The derived scale is 12/14/16/17/21px (`text-xs/sm/base/lg/xl`) on desktop and 14/16/18/19/23px
on narrow/touch; `text-2xl` stays 24px in both widths. Fixed sizes in entries map to the nearest
semantic step rather than to a new off-scale value:

| Source fixed size (entry locations) | Target step (desktop / narrow) | Notes |
| --- | --- | --- |
| 10–11.2px micros: calendar `markerMore` 10px (`calendar/theme.ts:242`), gantt range/count/duration/milestone 11.2px (`gantt/theme.ts:477,483,488,493`), storyboard callout hint 11.2px (`storyboard-tutorial.component.scss:253`) | `text-xs` (12 / 14) | Smallest derived step; same choice the previous delivery made for 10/11px micro labels (`control-size-tokens/REPORT.md:96`). |
| 12px: calendar weekday 12px and its 10.4px narrow override (`calendar/theme.ts:223`), storyboard progress/hint/badges 12px (`storyboard-tutorial.component.scss:100,221,248`) | `text-xs` (12 / 14) | Drop fixed narrow overrides so the step can grow. |
| 12.8–13px: gantt view 12.8px (`gantt/theme.ts:458`), storyboard button/badge 12.8px (`:116,192`), code-editor 13px (`code-editor.component.scss:6`) | `text-sm` (14 / 16) for gantt view and code-editor; `text-xs` (12 / 14) for the compact storyboard bubble action | Default control/editor text maps to `text-sm` (16px narrow also avoids iOS focus zoom); the small bubble button is a small-control affordance and maps to `text-xs`. 13px has no 0.8125rem step; `text-sm` is preferred over `text-xs` for editor legibility. |
| 14px: gantt issues/help 12.8px (`gantt/theme.ts:495,501`), storyboard content 14px (`:87`), apex legend/donut labels 14px (`apex-options.ts:105,312,325`), builders `text-theme-sm` (`builders/dashboard/theme.ts:340,347,351,361,370,383`), math small/default inner 14px (`math-input.component.scss:49-54`) | `text-sm` (14 / 16) | Also the replacement for `text-theme-sm` on the builders dashboard. |
| 15.2px: gantt title (`gantt/theme.ts:455`), storyboard bubble title (`storyboard-tutorial.component.scss:81`) | `text-base` (16 / 18) | Headings sit on the base step; `text-lg` is the next step and closer for 16.8px below. |
| 16px: storyboard close (`:73`), apex radial name/value (`apex-options.ts:447,450` full ring), math large inner (`math-input.component.scss:56-60`) | `text-base` (16 / 18) | Math large matches input-field `large` which is `text-base` (`input-field/theme.ts:61`). |
| 16.8px: calendar title 1.05rem (`calendar/theme.ts:214`) | `text-lg` (17 / 19) | Remove the fixed `max-[640px]:text-base` override; `text-lg` itself scales. |
| 24px: apex donut value (`apex-options.ts:316`) | `text-2xl` (24 / 24) | Tailwind default step kept by DESIGN.md; does not scale, acceptable for a display value. |
| 40px: apex radial semi value (`apex-options.ts:450`, locked by `apex-options.spec.ts:309`) | display exception | No derived step is close; keep as a documented display metric (or add a dedicated chart display token only in P3). |
| 13/15/11px graph foundation (`graph-design.tokens.scss:53-55`) | P2: `--text-sm` / `--text-base` / `--text-xs`; P3: same utilities directly | Graph-specific comparison in open question 3. |

Builders dashboard question: `text-theme-sm` (14px fixed) and `text-theme-xs` (12px fixed)
(`src/tailwind.theme.css:68-71`) should become `text-sm` and `text-xs` in
`src/builders/dashboard/theme.ts` (P1/P2 local replacement). Re-pointing the global
`--text-theme-*` variables to the derived scale is a wider boundary option: it changes the side
menu, badge and card uses and contradicts `tokens.spec.ts:497-500` and `DESIGN.md:131-133`, so
it should only be done if those surfaces are in scope.

Charts mechanism comparison: Apex label sizes come from JS options
(`src/charts/components/apex/apex-options.ts:105,178,251,312,316,325,394,396,447,450`), which
are written into generated SVG; `src/assets/theme/overrides/apexcharts.scss:56-69` already uses
`var(--text-xs)` for the tooltip title/text. CSS overrides can cover common selectors
(`.apexcharts-legend-text`, `.apexcharts-xaxis-label`, `.apexcharts-yaxis-label`,
`.apexcharts-datalabel-label`, `.apexcharts-datalabel-value`, `.apexcharts-radialbar-label`),
but cannot cleanly distinguish every family variant (for example radial semi 40px vs full 16px
vs donut 24px), so the structurally correct boundary is resolving computed token sizes from the
host (the mechanism already used for `fontFamily` at
`src/charts/components/apex/apex-chart/apex-chart.component.ts:420` and color probes at
`:434-448`) and passing them into the options builders. ECharts draws on canvas with library
defaults and has no repo literal (`evidence/findings.md`); P2/P3 can pass the same resolved
typography to it.

Code-editor 13px and math inner font: bind `.cm-editor` to `var(--text-sm)` and
`--ui-font-size` to `var(--text-sm)` / `var(--text-base)` (small/default vs large) as in the
table; the formula minimum height (`code-editor.component.scss:15`, `theme.ts:48`) maps to the
small control height formula `calc(var(--dcf-control-height) - 0.5rem)` (28/36px) because the
formula editor is a single-line control.

## P1 — Minimal and local

Lens: the smallest change at the point of each measured symptom. Each entry theme/stylesheet
fixes its own controls and literal fonts; shared utilities, token values, theme levels and
token specs stay untouched. The diagram graph is limited to its primary control chrome.

### Where it changes

Open question 1 — touch target and control sizes (local class changes, utility untouched):

- `src/calendar/components/calendar/theme.ts:214-224,242`: drop `dcf-touch-target` from nav,
  today and day cells; size nav/today/day with `--dcf-control-height` classes; remove the
  inert `max-[640px]:min-h-10`; day cells are `<button role="gridcell">`
  (`calendar.component.html:100-129`) and follow the token like buttons. Update the specs that
  pin the narrow overrides at `calendar.component.spec.ts:781-783`. Calendar title, weekday
  and markerMore map to `text-lg`, `text-xs`, `text-xs`.
- `src/kanban/components/kanban-board/theme.ts:52`: drop `dcf-touch-target` from the retry
  button and replace `min-h-11 min-w-11` with token min-height/min-width; update
  `kanban-board.component.spec.ts:617-618`. Board/column/card geometry (`min-h-16/min-h-48`)
  stays.
- `src/scanner/scanner/theme.ts:144-147,161-167`: drop `dcf-touch-target` from the icon,
  toolbar text and modal buttons and size them with the control token; change the manual input
  (`:166`) to token height with `text-sm`; update the class assertions at
  `scanner.component.spec.ts:518,520`. Dialog title/text already use derived utilities.
- `src/cron/components/cron-builder/theme.ts:247-256`: give `presetInput` and `fieldInput` token
  height classes; keep the `h-4 w-6` stepper chevrons and `everyToggle` as compact exceptions.
  `cron-selector-field/theme.ts:68` (`labelFixed py-4`) is reviewed during browser QA but not
  pinned unless it misaligns.
- `src/gantt/components/gantt/theme.ts:454-469`: `view` (rendered with `[unstyled]="true"`,
  `gantt.component.html:30-47`) gets token min-height/min-width and `text-sm`; remove the stale
  `min-h-8 min-w-8` from `toolbarEdit` and `retry` (their default button theme already reads the
  token); update `gantt.component.spec.ts:760`. Map remaining font literals: title `text-base`,
  table range/group count/bar duration/milestone date `text-xs`, issues/help `text-sm`.
- `src/scrum/components/sprint-selector/theme.ts:14` and
  `src/scrum/components/scrum-backlog/theme.ts:18`: remove the inert `min-h-11` wrapper classes;
  keep `min-w-48`/`w-full`; the inner selects already follow the token.
- `src/assets/theme/utils/a11y.scss:22-25` and `--dcf-size-touch`
  (`src/assets/theme/variables.scss:135`): untouched. A 42px floor remains for compact icon
  controls outside token sizing.

Open question 2 — fonts:

- `src/builders/dashboard/theme.ts:340,347,351,355,361,370,383`: replace `text-theme-sm` with
  `text-sm` and `text-theme-xs` with `text-xs`.
- `src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.scss:73,81,87,100,109-120,183-192,214-223,239-253`:
  replace the literal font sizes with `var(--text-base)`, `var(--text-sm)`, `var(--text-xs)`
  per the mapping table; badge geometries stay. Bubble buttons get the small control height
  (`calc(var(--dcf-control-height) - 0.5rem)`, 28/36px) and `var(--text-xs)`; close keeps its
  compact glyph.
- `src/code-editor/components/code-editor/code-editor.component.scss:3-16`: `font-size: var(--text-sm)`;
  formula `min-height` derived from the small control height; align
  `code-editor/theme.ts:48` `hostFormula` to the same formula. Fallback already uses `text-sm`.
- `src/math/components/math-input/math-input.component.scss:46-60`: small/default
  `--ui-font-size: var(--text-sm)`, large `var(--text-base)`; derive line-height from the step
  instead of fixed 1.25/1.5rem; update the stale comment that still mentions old heights.
- `src/assets/theme/overrides/apexcharts.scss` and
  `src/charts/components/apex/apex-options.ts`: use CSS overrides with `var(--text-*)` for the
  common label classes (legend, axes, donut/radial labels) and keep only variant-specific JS
  values (radial semi 40px as a display exception). This is a local, partial fix because CSS
  selectors cannot cleanly distinguish every Apex family variant.
- `src/calendar/components/calendar/theme.ts:242`, `src/gantt/components/gantt/theme.ts:455-501`,
  `src/storyboard` literals and `src/scanner/scanner/theme.ts:167` map as in the shared table.

Open question 3 — diagrams (primary control chrome only):

- Local edits in the primary chrome SCSS: `graph-toolbar.component.scss:57` (float button
  2.4rem), `graph-headerbar.component.scss:19,144,178,202,255,365,454-470` (header actions and
  buttons), `sidebar-menu.component.scss:104,125,174` (28/32px controls), plus the picker
  close (`graph-engine-workflow-picker.component.scss`), templates gallery actions
  (`graph-templates-gallery.component.scss`), logs toggles (`graph-logs-widget.component.scss`),
  condition-editor mode buttons (`graph-condition-editor.component.scss`), and home tabs
  (`home.component.scss`). Their control boxes read `--dcf-control-height` directly; touch
  hit areas keep the existing 44px `--gx-touch-target` wrappers/media rules where present.
  Primary-chrome text on those controls uses the derived `--text-*` variables where practical;
  node templates, inspector, I/O viewer, logs content and modal internals remain unchanged.
- No edit to `graph-design.tokens.scss:53-55,103-106,119-123`, `graph-design.tokens.ts:137-139,164-166`,
  `graph-design.tokens.spec.ts` or `src/diagrams/variables.scss:215-228,558-562`.
  `GRAPH_DESIGN_TOKEN_VALUES` stays as-is; the graph foundation token spec stays green.
- Because a graph code change must update the graph design doc (`08-graph-design.md:3070-3077`),
  add a short note that primary chrome reads library control/type tokens while the `--gx-*`
  foundation remains the graph's own scale and 44px touch targets remain on touch surfaces
  (`:3613-3634`).

Open question 4 — small fixings:

- Calendar day cells: tokenized with the header buttons (see Q1); no grid exception.
- Gantt view buttons: token min-height/min-width and `text-sm`, stale `min-h-8` removed from
  edit/retry (see Q1).
- Builders edit button: `editButtonLabel` (`builders/dashboard/theme.ts:371-372`) gets
  `whitespace-nowrap` so the zero-width label no longer wraps to 58px at rest, and the button
  gets the control height; tile delete `size-6` and tile icon `size-7` stay compact/decorative
  exceptions.
- Cron raw inputs: token height in `presetInput`/`fieldInput`; stepper/everyToggle remain
  compact.
- Scanner manual input: token height and `text-sm`.
- Storyboard bubble buttons: small control height and `var(--text-xs)`; badge circles keep
  22/24px geometry with `var(--text-xs)` text.
- Scrum inert `min-h-11` wrappers: removed (see Q1).
- Utility vs token: P1 leaves `.dcf-touch-target` and `--dcf-size-touch` at 42px and stops
  applying the class to token-sized controls, so no cross-entry behaviour changes.

### Blast radius

Entry theme/stylesheet files and their specs only: builders dashboard, calendar, cron, gantt,
kanban, scanner, scrum, storyboard, code-editor, math, charts override, and the listed graph
chrome SCSS. No change to shared token values, `a11y.scss`, Tailwind theme levels,
`tokens.spec.ts`, `DESIGN.md` or `GRAPH_DESIGN_TOKEN_VALUES`; the parent graph design doc gets
one note because the graph invariant requires it. Touching the parent repository doc is a
coordination point.

### Pros

- Smallest diff per symptom; each change is easy to reason about and revert.
- Low blast radius: no global utility or token semantics change, no agent/camera/lib impact.
- Preserves every entry's existing component structure and test style; only the affected
  assertions change.
- Delivers the visible alignment quickly, including the worst measured outliers (builders edit
  button 58px, cron inputs 38/40.8px, storyboard buttons 30.8px, gantt 32px, scanner/kanban/
  calendar 42px).

### Cons

- Repeats class-level fixes across entries and leaves `--gx-*` graph tokens inconsistent with
  primary chrome.
- No guard against new fixed literals or `.dcf-touch-target` misuse; the next component can
  reintroduce the drift.
- Charts stay partially fixed (CSS overrides plus JS exceptions); two sources of typography
  remain.
- `.dcf-touch-target` still forces 42px on any other component that keeps the class; the
  contradiction between the utility and the token persists.
- Several spec assertions change (calendar, kanban, scanner, gantt), and graph doc must record
  the exception.

### Risk

Low-to-medium. Local visual risk: calendar day cells shrink from 42px to 36px on desktop
(7-column grid height), storyboard bubbles with 36px actions at 390px, and Apex CSS override
specificity against generated SVG. No shared regressions; the main process risk is permanent
drift and graph token/documentation inconsistency.

## P2 — At the boundary

Lens: fix where the token/data enters the system — for entries, the shared utility and the
entry theme/CSS-variable boundary. One token source decides sizes and typography; entries and
third-party renderers receive resolved values from it.

### Where it changes

Open question 1 — touch target and control sizes (shared utility boundary):

- `src/assets/theme/utils/a11y.scss:22-25`: re-point `.dcf-touch-target` min-width/min-height
  from `--dcf-size-touch` to `var(--dcf-control-height, var(--dcf-size-touch))`. This one change
  makes every `.dcf-touch-target` control follow 36px desktop / 44px narrow, including calendar,
  kanban and scanner, and keeps the existing class assertions in
  `scanner.component.spec.ts:518,520`, `calendar.component.spec.ts:781-783` and
  `kanban-board.component.spec.ts:617-618` valid (update them only where they assert stale
  `min-h-11`/`max-[640px]:min-h-10` classes).
- Keep `--dcf-size-touch: 42px` and `.dcf-touch-target-hit` (`a11y.scss:27-38`) as the 42px
  hit-expansion floor; update the a11y comment and DESIGN component text to state that controls
  use the control token and only compact icon targets keep the 42px hit floor. This globally
  affects every `.dcf-touch-target` consumer (agent entry, camera stories, lib add-properties/
  password/multi-select/file-upload/editable-table and scanner/calendar/kanban), which is the
  deliberate boundary trade-off.
- Remove stale inert classes in entry themes as cleanup (`calendar` `min-h-11`/narrow
  overrides, `kanban` `min-h-11 min-w-11`, `gantt` `min-h-8 min-w-8`) and size remaining raw
  controls at their theme boundary: cron raw inputs, scanner manual input, gantt view button
  (keep `[unstyled]` only if its colour overrides require it, but take height/type from the
  token/wrapper), builders edit button, storyboard bubble buttons, scrum wrappers.
- Calendar day cells inherit the token through the utility; they remain buttons (no grid
  exception), checked visually in the 7-column grid.

Open question 2 — fonts (entry theme and internal-variable boundary):

- `src/builders/dashboard/theme.ts:340-383`: replace `text-theme-sm/xs` with `text-sm/xs` at
  the builders theme boundary. Do not re-point `tailwind.theme.css:68-71` globally in P2: the
  side menu/badge/card are out of scope and `tokens.spec.ts:497-500`/`DESIGN.md:131-133` lock
  them fixed; note that if the owner chooses to unify compact levels, that alias is the other
  boundary move and carries that blast radius.
- `src/calendar/components/calendar/theme.ts:214,223,242`,
  `src/gantt/components/gantt/theme.ts:455-501` and storyboard SCSS: theme slots read the
  derived scale (calendar title `text-lg`, weekday/markerMore `text-xs`; gantt title
  `text-base`, view/issues/help `text-sm`, micros `text-xs`; storyboard variables map to
  `var(--text-*)` and small control height).
- `src/math/components/math-input/math-input.component.scss:46-60`: internal Shadow-DOM
  variables bind to `var(--text-sm)`/`var(--text-base)` and a derived line-height, so the host
  `text-sm`/`text-base` class and inner MathLive content agree at both widths.
- `src/code-editor/components/code-editor/code-editor.component.scss:3-16`: editor font binds
  to `var(--text-sm)` and formula height to the small control formula; `code-editor/theme.ts:47-48`
  stays the single class contract.
- Charts boundary: extend `IApexPalette` (`apex-options.ts:50-62`) with resolved font sizes
  and populate them in `apex-chart.component.ts:407-421` using a probe like `resolveColor`
  (`:434-448`) reading computed `--text-*` values from the host; replace the literal
  `fontSize` entries in `apex-options.ts:105,178,251,312,316,325,394,396,447,450` with those
  values (40px semi stays a documented display exception unless a display token is added).
  Update `apex-options.spec.ts:309` and add a contract test for token overrides at narrow
  width. Keep `src/assets/theme/overrides/apexcharts.scss:56-69` for tooltip/third-party
  remainder only. ECharts can consume the same resolved values for canvas labels (today no
  repo literal).
- Update the shared mapping decisions in the docs affected by the boundary: `DESIGN.md:131-141`
  if the touch-target/typography contract wording changes.

Open question 3 — diagrams (boundary: bind `--gx-*` foundation to library tokens, replace
literals with graph tokens):

- `src/diagrams/components/graph/tokens/graph-design.tokens.scss:53-55`: bind
  `--gx-font-size-body-sm` to `var(--text-sm)` (13→14/16), body to `var(--text-base)`
  (15→16/18), label to `var(--text-xs)` (11→12/14); line-heights follow the steps or keep
  unitless multipliers.
- `:103-106,119-123`: `--gx-control-height: var(--dcf-control-height)` and remove the graph
  `max-width: 640px` control-height override (the library media query covers
  `max-width: 767.98px` and coarse pointer); keep a comfortable opt-in derived from the control
  token (for example `calc(var(--dcf-control-height) + 0.5rem)`) or alias it to the token.
  Keep `--gx-touch-target: 44px` (or `max(44px, var(--dcf-control-height))`) so the graph
  a11y 44×44 contract is not reduced to the library 42px floor; `.gx-touch-target` and
  `.gx-icon-button` stay the graph primitives.
- Replace the literal font-size and height declarations across the graph component SCSS files
  (findings: 113 font-size and 52 height literals in 17 files; examples
  `graph-toolbar.component.scss:57` float button 2.4rem, `graph-headerbar.component.scss:19`
  65px header, `sidebar-menu.component.scss:104,125` 28/32px controls) with `--gx-font-size-*`,
  `--gx-control-height`, `--gx-touch-target` and spacing tokens, using the three graph
  typography levels (body-sm/body/label) so the foundation contract's "two body sizes plus one
  label size" is actually what components render. Keep the graph's surface/palette `--gx-*`
  tokens and dark triggers in `graph-theme.scss`.
- `src/diagrams/variables.scss:215-228,373-386,487-529,558-562`: reconcile the local copy's
  42px button/field heights and fixed typography variables with the library tokens, or remove
  the unused size/typography copies for the graph (headerbar/sidebar currently `@use` it).
- Effect on `GRAPH_DESIGN_TOKEN_VALUES` (`graph-design.tokens.ts:129-210`): numeric
  typography/density fields cannot represent responsive/derived CSS values as plain numbers.
  Change them to token references/desktop snapshots or document them as reference values, and
  update `graph-design.tokens.spec.ts:95-120,150-184,215-220` (and the shell consumption checks
  `:242-297`) to resolve `var()` chains through `src/assets/theme/variables.scss` and assert
  desktop/narrow values instead of exact 13/15/11px and 32/40/44px literals. This is an API
  change for consumers of `GRAPH_DESIGN_TOKENS` (only the story uses it today:
  `src/stories/diagrams/graph-design-foundation.stories.ts:4,277,343`).
- Update the graph design doc in the same change: theming note
  `08-graph-design.md:3613-3624` (sizing now derives from `--dcf-*`, palette stays `--gx-*`,
  global color tokens remain untouched) and a11y note `:3625-3634` (44×44 touch target stays;
  visual compact control height 36px desktop is distinct from the hit target if needed).
  `GRAPH_DESIGN_TOKEN_VALUES`/token spec checks keep the doc's normative rule satisfied.

Open question 4 — small fixings:

- Calendar day cells vs buttons: through the utility re-point all cells follow the control
  token; remove stale min-height classes and verify grid height.
- Gantt view buttons: token min-height/min-width and `text-sm`; remove stale `min-h-8` from
  edit/retry; update `gantt.component.spec.ts:760`.
- Builders edit button: `whitespace-nowrap` on the label plus token height at the theme
  boundary; tile delete stays compact.
- Cron raw inputs / scanner manual input: token height at their theme slots; scanner input
  text `text-sm`; keep stepper/everyToggle compact.
- Storyboard bubble buttons: CSS variables bound to small control height and derived text;
  badge geometry unchanged.
- Scrum wrappers: remove `min-h-11` at the theme boundary.
- Utility vs `--dcf-size-touch`: `.dcf-touch-target` re-pointed to the control token; the
  42px `--dcf-size-touch` remains the compact icon/hit-expansion floor, and this split is
  documented in `a11y.scss` and `DESIGN.md`.

### Blast radius

Shared `src/assets/theme/utils/a11y.scss` affects every `.dcf-touch-target` consumer across
the library, agent entry, camera stories and all secondary entries. Entry theme/SCSS updates
cover the same entries as P1 plus internal CSS variables and the charts palette component.
Graph schema/spec/story/doc changes: `graph-design.tokens.scss`, `graph-design.tokens.ts`,
`graph-design.tokens.spec.ts`, `graph-theme.scss`/components, `diagrams/variables.scss`,
`src/stories/diagrams/graph-design-foundation.stories.ts`, and the parent
`08-graph-design.md`. `apex-options.ts`, `apex-chart.component.ts` and its spec change. No
change to the token values in `variables.scss`; `tokens.spec.ts` C5 remains unless the owner
chooses to alias the compact theme levels.

### Pros

- One decision per token surface: the utility, theme maps and graph foundation all read the
  library tokens, so responsive/narrow and consumer overrides apply automatically.
- Keeps the existing `.dcf-touch-target` class contract and most existing spec assertions; only
  behavior changes from 42px fixed to 36/44 token-driven.
- Solves chart typography completely (no CSS-selector gaps) through host-resolved computed
  values, reusing the existing probe pattern.
- Aligns the graph design system with library tokens without deleting `--gx-*`, preserving its
  palette/dark-mode design and doc structure.
- Internal CSS variables (math, code-editor, storyboard) stay declarative and centrally bound.

### Cons

- Re-pointing `.dcf-touch-target` changes behavior for out-of-scope consumers (agent, camera,
  lib) in one blast; desktop controls there drop from 42px to 36px.
- Weakens the 42px floor unless explicitly split into visual control token vs hit-expansion
  utility; docs/tests must explain the distinction and graph keeps a separate 44px floor.
- `GRAPH_DESIGN_TOKEN_VALUES` numeric API breaks (responsive values cannot be static numbers);
  token spec needs a resolver that compiles both token sheets.
- Literal sweep in graph SCSS is sizeable, and collapsing micro sizes to 12/14/16px changes
  graph density visually; the 40px radial exception remains.
- Chart palette becomes slightly more coupled to DOM measurement; needs browser/unit tests for
  token overrides and narrow widths.

### Risk

Medium. Highest risks: the shared touch utility's behavior change across entries and the graph
token TS/spec/doc migration. Visual QA is required for calendar grid, agent/chat controls,
graph density (17+ SCSS files) and chart labels at 1280 and 390; a11y floor wording and the
graph Playwright gate must be rechecked. The chart resolution path has a small runtime
complexity cost but no new dependency.

## P3 — Structural

Lens: remove the whole class of failure. Make the token contract machine-enforced for every
secondary entry, remove raw control chrome in favour of library primitives/shared recipes, and
retire the parallel graph design-token system so there is one sizing/typography language.

### Where it changes

Open question 1 — touch target and control sizes (single contract):

- Unify the touch/control contract in `src/assets/theme/variables.scss` / `a11y.scss`: controls
  size from `--dcf-control-height`; hit targets use one documented helper/token (reconcile the
  library 42px floor with the graph 44px requirement by an explicit hit-area primitive or a
  shared 44px touch token). Remove broad `.dcf-touch-target` use from component control
  classes; compact icon exceptions are declared once.
- Convert entry raw controls to library primitives or shared theme recipes:
  `ngx-decaf-button` for gantt view buttons (drop `[unstyled]` and use its theme),
  scanner/storyboard/builders actions, cron raw inputs to the shared input-field/control
  recipe, scanner manual input to the input-field/select recipe, calendar day cells to a shared
  calendar cell/control recipe, scrum wrappers to no sizing. Entry theme maps then hold only
  layout/colour slots, not one-off height strings.
- Add a contract test/guard (extend `tokens.spec.ts` or a new entry contract spec) that
  rejects a control combining `.dcf-touch-target` with a conflicting fixed height or a
  non-token control height.

Open question 2 — fonts (one scale, enforced everywhere):

- Extend the C14 scanner in `src/lib/tokens.spec.ts:560-601` from
  `['src/lib','src/terminal','src/assets/theme']` to every secondary entry
  (`src/calendar`, `cron`, `gantt`, `kanban`, `scanner`, `scrum`, `storyboard`, `code-editor`,
  `math`, `charts`, `builders`, `diagrams`, `agent`, ...), forbidding literal `font-size`,
  `text-[...px/rem]`, fixed control heights and `text-theme-*` in entries (or aliasing the
  compact theme levels once if the side menu is migrated too). This is the guard that removes
  recurrence.
- Move shared control/typography helpers to `src/lib/shared` (or the existing theme contract)
  so entry theme files consume one recipe; builders uses derived `text-sm/xs`; no entry owns a
  fixed compact level.
- Charts: introduce one framework-agnostic chart typography resolver token bridge consumed by
  both Apex and ECharts option builders (resolved from host computed tokens), reduce
  `apexcharts.scss` to genuinely third-party-only selectors, remove JS literals from
  `apex-options.ts` and update `apex-options.spec.ts:309` for the display exception contract.
- Code-editor and math: bind editor/formula internal variables and MathLive `--ui-font-size` to
  the derived scale in stylesheet plus contract tests; update component READMEs/specs.

Open question 3 — diagrams (structural: full migration to `--dcf-*`/`text-*`, retire `--gx-*`):

- Retire `src/diagrams/components/graph/tokens/graph-design.tokens.scss:29-231` and
  `graph-design.tokens.ts:129-216` sizing/typography/density tokens (and, if the graph palette
  is also consolidated, the remaining `--gx-*` surface/colour tokens in
  `graph-theme.scss` into the Decaf semantic token set and `.dcf-palette-dark`). Replace all
  graph component SCSS literals and `--gx-*` references (including 113 literal font-size and 52
  literal height declarations across the 17 component files per findings, 83
  `var(--gx-font-size-*)` and 49 `var(--gx-touch-target, 44px)` references) with
  `--dcf-*` variables and Tailwind `text-*`/token utilities; keep 44px hit targets via the
  shared primitive.
- Delete or replace the local duplicate `src/diagrams/variables.scss` token sheet
  (`:215-228,487-529,558-562`) so no 42px/font-size copy can diverge.
- `GRAPH_DESIGN_TOKEN_VALUES` (`graph-design.tokens.ts:129-210`), `GRAPH_DESIGN_TOKENS` and
  `graph-design.tokens.spec.ts` are removed or reduced to a compatibility shim that exposes
  library token names; this is a breaking public API change (check `src/diagrams/public-api.ts`
  exports and the foundation story `graph-design-foundation.stories.ts`). The graph token spec
  is replaced by the entry-wide token contract spec.
- Rewrite the graph design doc invariant in `08-graph-design.md:3070-3077,3613-3634`:
  remove the `--gx-*` sizing/typography contract and `--gx-touch-target` paragraph, point to
  the library token contract (`--dcf-control-height`, `--text-*`, touch hit contract) and state
  the 44×44 a11y requirement and its enforcement in the Playwright gate.

Open question 4 — small fixings:

- Covered by the primitive/shared-recipe conversion above: calendar day cells and nav/today
  share the calendar control recipe; gantt view buttons use the library button theme; builders
  edit button uses a shared button/round recipe (or keeps nowrap + token slot) with label
  `whitespace-nowrap`; cron inputs and scanner input use the input-field/control recipe;
  storyboard imperative buttons (`storyboard-tutorial.message.ts:173`) use a shared button
  class map/theme; scrum wrappers carry no `min-h-11`; touch utility and `--dcf-size-touch` are
  reconciled once and covered by the guard.

### Blast radius

All secondary entry points and their specs/stories; `src/lib` token spec and shared theme/
helpers; `src/assets/theme/variables.scss`/`a11y.scss`/`DESIGN.md`; graph component SCSS/
templates and public token API (`graph-design.tokens.ts`, `GRAPH_DESIGN_TOKEN_VALUES`,
`GRAPH_DESIGN_TOKENS`, foundation story and token spec); `src/diagrams/variables.scss`; the
parent `08-graph-design.md`; Playwright graph a11y gate. Potentially ECharts option theme and
every entry README that documents theme slots. This is a multi-slice program, not a single
change.

### Pros

- Removes the root cause: one token system, one control recipe and one enforced contract across
  every entry; future fixed literals or touch-target override bugs fail CI.
- Solves all small fixings by eliminating raw/duplicated control chrome rather than patching
  each file.
- Graph loses its parallel `--gx-*` sizing/typography system and its stale numeric TS API
  mismatch; design doc and code become consistent.
- Consumer overrides and narrow/touch scaling work uniformly, including charts and graph.

### Cons

- Largest diff and longest delivery; touches nearly every entry, graph public exports, story
  and normative parent-repo design doc.
- Breaking public API change (`GRAPH_DESIGN_TOKEN_VALUES`/`--gx-*` retirement) needs explicit
  owner approval and migration notes.
- High visual-regression surface in graph (17+ SCSS files, compact/comfortable density,
  node/inspector geometry) and entry primitives; requires staged implementation, browser
  checks and a11y gate reruns.
- Risks over-abstraction if the library primitives cannot express entries' visual variants
  (gantt view active/unstyled, storyboard imperative bubbles, builders overlay animation).
- Cross-repo doc/gate coordination for the parent graph design specification.

### Risk

High. Structural changes to shared tokens, graph public tokens, and hundreds of SCSS
declarations can regress layout and density; the graph Playwright a11y gate and design-doc
invariant must be updated in the same change. Mitigate by splitting into slices (contract
guard first, entry primitives per area, graph last) and gating each slice with the token/
component specs and browser screenshots (never committed, per project rule).

## Recommendations per sub-question

No single proposal is selected overall. Mapping of each open question to the proposal that
best answers it and why:

| Open question | P1 minimal/local | P2 boundary | P3 structural | Which fits and why |
| --- | --- | --- | --- | --- |
| 1. `.dcf-touch-target` 42px vs `--dcf-control-height` | Drop class on token-sized entry controls; update scanner/calendar/kanban specs; utility stays 42px | Re-point utility to `var(--dcf-control-height, var(--dcf-size-touch))`; keep 42px for hit expansion; split visual vs hit semantics | Unify touch/control contract and guard against conflicts | P2 is the single-source answer and keeps class assertions; P1 is safer if changing agent/camera/lib touch-target behavior is unacceptable now. Either way keep the 42px hit-expansion utility explicit. |
| 2a. Builders `text-theme-xs/sm` | Swap to `text-sm`/`text-xs` in builders theme | Same at entry theme boundary; global alias to derived documented as wider option only | Retire/alias fixed compact levels and scan entries | P1/P2 local theme swap; global alias only if side menu/badge are pulled into scope (tokens.spec C5 + DESIGN change). |
| 2b. Chart label typography | CSS overrides in `apexcharts.scss` + variant JS exceptions | Resolve computed `--text-*` from host into `IApexPalette`, update options/spec | Shared chart typography resolver for Apex + ECharts, CSS override reduced to third-party | P2 answers all families/variants cleanly and respects overrides; P1 is partial; P3 removes the class if both chart engines are consolidated. |
| 2c. Code-editor 13px / math inner `--ui-font-size` | Bind direct CSS to `var(--text-sm)`/`var(--text-base)` | Bind internal variables at component CSS boundary; same mapping | Shared contract + scanner guard | P1/P2 differ only in scope; both answer the mapping (`text-sm` for code-editor, `text-sm`/`text-base` for math). P3 prevents regression. |
| 3. Diagrams graph scope | Only primary control chrome; no token/spec/doc-system change | Bind `--gx-*` foundation to library tokens; replace literals with graph tokens; update `GRAPH_DESIGN_TOKEN_VALUES`, token spec, graph doc and a11y note | Full migration to `--dcf-*`/text utilities; retire `--gx-*`, TS token object and duplicated variables sheet; rewrite normative doc/gate | P2 fits alignment with manageable blast radius and preserves graph identity; P1 only if an interim fix is required; P3 if the decision is to retire the graph design system entirely. |
| 4a. Calendar day cells vs buttons | Tokenize as buttons (drop 42px class; `min-h` token) | Same via utility re-point; remove stale classes | Shared calendar control recipe + guard | P1/P2 both answer: day cells are buttons and follow 36/44; P1/P2 differ only in mechanism. Verify 7-column grid visual. |
| 4b. Gantt view buttons | Token classes in `theme.view`; remove stale `min-h-8` | Theme boundary token classes; update spec | Use library button default (drop `unstyled`) | P1/P2 direct; P3 removes the custom recipe. |
| 4c. Builders edit button 58px | `whitespace-nowrap` on label + token height | Same at theme boundary; label fix | Shared button recipe / primitive | Root cause is zero-width wrapping (`editButtonLabel` max-w-0); P1/P2 fix it directly without changing hover animation. |
| 4d. Cron raw inputs / scanner manual input / storyboard bubble buttons | Theme/scss token height + scale fonts | Theme/CSS-variable boundary | Shared input/button primitives | P1/P2 both fix; P2 centralizes variables; P3 avoids per-entry styling. |
| 4e. Scrum inert `min-h-11` wrappers | Remove from theme slots | Remove at theme boundary | Guard against wrapper sizing | P1/P2 direct one-line removal; P3 enforces it. |
| 4f. `dcf-touch-target` utility vs `--dcf-size-touch` | Leave utility; stop using on tokens | Re-point utility to control token; keep 42px hit floor | Shared hit-target contract and graph 44px reconciliation | P2 is the boundary decision; P3 ensures the contract stays enforced; P1 defers it. |
