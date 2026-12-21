# Control size and font tokens in the secondary entry points

**Approved**: 2026-12-21 - user: "validou em browser os tamanhos, temos a pagina form elements, para fazer isso. e tem os outros componentes fora de src/lib, para vermos tmbm. time pdm pra isso" (team mode: plan review waived; verification is the team reviewer's)

## Problem

The previous delivery put the library's fields, buttons and terminal controls on
`--dcf-control-height` (36px desktop, 44px narrow/touch) and derived the `--text-xs..xl` scale
from `--dcf-font-size` (14px / 16px). On `/features/form-elements`, measured in the browser at
1280px and 390px in both palettes, every field, button and label already measures the token sizes
(`evidence/findings.md` §1). Every other secondary entry point outside `src/lib` still pins its
own sizes: `.dcf-touch-target` (unlayered 42px) beats Tailwind `min-h-*`, so calendar
nav/today/day cells, the kanban retry button and the scanner buttons render 42px at both widths;
cron raw inputs are 38 → 40.8px; gantt view buttons stay 32px with 11.2–15.2px literal text; the
storyboard bubble action buttons are 30.8px with 0.7–0.95rem text; code-editor text is 13px at
both widths; the math input pins its inner `--ui-font-size` at 0.875rem/1rem; the builders
dashboard uses the fixed `text-theme-xs/sm` levels and its floating edit button measures 58px
because its zero-width label wraps; Apex chart labels carry fixed 11–40px options; and the
diagrams graph editor runs its own SCSS design system with `--gx-*` foundation tokens (32/40px
control, 13/15/11px type), a local variables copy and 123 literal font-size plus 53 literal
height declarations across 17 component stylesheets. A consumer overriding
`--dcf-control-height` or `--dcf-font-size` resizes only `src/lib` and terminal today, and the
narrow/touch breakpoint cannot enlarge entry controls or text.

When this ships, a consumer's `--dcf-control-height` / `--dcf-font-size` override resizes and
rescales every in-scope entry component too; narrow/touch screens show 44px controls and 16px
body text across calendar, cron, gantt, kanban, scanner, scrum, storyboard, builders,
code-editor, math, charts and the graph editor; and chart/editor labels follow the same type
scale.

## Shape

Reuse the existing runtime tokens (`--dcf-control-height`, `--dcf-font-size`, derived
`--text-xs..xl` in `src/assets/theme/variables.scss`) and the existing `theme.ts` class-map
convention; no new root variables. Every rule that changes a rendered box or text size runs in a
class map (`theme.ts`), a component stylesheet variable/declaration, or the graph foundation
token sheet — all reached by the repo's Vitest specs and browser measurements.

1. `src/assets/theme/variables.scss` (exists) - keeps `--dcf-control-height` (2.25rem / 2.75rem),
   `--dcf-font-size` (0.875rem / 1rem) and the unlayered derived `--text-xs..xl`; unchanged.
2. `theme.ts` (exists) - the in-scope entry class maps (`builders/dashboard`, `calendar`,
   `cron-builder`, `gantt`, `kanban-board`, `scanner`, `scrum`, `apex-options`) drop
   `.dcf-touch-target` from token-sized controls and express boxes with `--dcf-control-height`
   formulas and text with `text-*` scale steps; stylesheet entries
   (`storyboard-tutorial.component.scss`, `code-editor.component.scss`,
   `math-input.component.scss`) bind their sizes to `var(--dcf-control-height)` and
   `var(--text-*)`.
3. `graph-design.tokens.scss` (exists) - binds `--gx-control-height`,
   `--gx-control-height-lg` and `--gx-font-size-body-sm/body/label` to the library tokens, keeps
   `--gx-touch-target: 44px`; every graph component scope re-declares the same aliases from the
   library tokens (`:host`, or the root scope class for the `ViewEncapsulation.None` renderer) so a
   scoped `--dcf-control-height` / `--text-*` override on any ancestor resolves there, and the
   comfortable density rule sets `--gx-density-control-height` for the hosts to pick up; the graph
   component SCSS files read those graph tokens instead of literal font sizes and control heights;
   `src/diagrams/variables.scss` size/typography copies read the library tokens.
4. `apex-chart.component.ts` (exists) -> `apex-options.ts` (exists) - the component resolves the
   host's computed `--text-*` values into `IApexPalette.fontSizes`; the option builders use them
   for legend, axis and data labels instead of literal px strings.
5. out: rendered control boxes and text in the browser (36/44px controls, 14/16px body,
   12/14px micros) on `/features/form-elements` and the entry stories; `src/theme/entry-tokens.spec.ts`
   guards the contract in Vitest.

```mermaid
sequenceDiagram
    participant CSS as variables.scss (exists)
    participant THEME as theme.ts (exists)
    participant GX as graph-design.tokens.scss (exists)
    participant APEXC as apex-chart.component.ts (exists)
    participant APEX as apex-options.ts (exists)
    participant B as Browser
    CSS->>THEME: 1. --dcf-control-height, --dcf-font-size, --text-xs..xl
    CSS->>GX: 3. --gx-control-height, --gx-font-size-* alias the library tokens
    THEME->>B: 2. h-(--dcf-control-height), min-h-(--dcf-control-height), text-xs..xl
    GX->>B: 3. --gx-control-height / --gx-font-size-* on graph controls and text
    APEXC->>APEX: 4. resolved --text-* sizes in IApexPalette.fontSizes
    APEX->>B: 4. resolved font sizes in legend, axis and data labels
    B->>B: 5. computed box height and font size
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | `--gx-control-height` / `--gx-control-height-lg` / `--gx-font-size-body-sm/body/label` in the graph foundation now alias `--dcf-control-height` / `--text-*` (desktop 13/15/11px → 14/16/12px, 32/40px → 36/48px; narrow 44/56px) and each graph component scope re-declares the aliases so scoped overrides resolve there; `.dcf-touch-target` no longer applied to token-sized entry controls |
| stored data | nothing to migrate - CSS custom properties, class strings and SCSS variables only |
| readers | every consumer of the in-scope entries renders token boxes and scale text; apex chart labels and the graph editor read the resolved tokens; `src/theme/entry-tokens.spec.ts` guards the contract; READMEs and the graph design doc describe the binding |

```mermaid
erDiagram
    ControlToken ||--o{ EntryControlBox : "sizes"
    FontToken ||--o{ TextScaleStep : "derives"
    TextScaleStep ||--o{ EntryTheme : "sizes text"
    GraphFoundationToken ||--o{ EntryTheme : "aliases"
```

Data: none - the change reads and emits no stored data; it defines CSS custom properties, class strings and SCSS variables.
New: nothing - read only.

## Surface

None - nothing consumed outside through a route or API. The public contract touched is the graph design-token foundation named in `## Landing`.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| Graph foundation sizing and typography tokens alias the library tokens | In `src/diagrams/components/graph/tokens/graph-design.tokens.scss`: `--gx-control-height: var(--dcf-control-height); --gx-control-height-lg: calc(var(--dcf-control-height) + 0.75rem); --gx-touch-target: 44px; --gx-font-size-body-sm: var(--text-sm); --gx-font-size-body: var(--text-base); --gx-font-size-label: var(--text-xs);` and desktop reference values in `GRAPH_DESIGN_TOKEN_VALUES` (`bodySmall: 14`, `body: 16`, `label: 12`, `compactControlHeight: 36`, `comfortableControlHeight: 48`, `touchTarget: 44`). Because a custom property containing `var()` resolves on the element that declares it, every graph component scope re-declares the aliases from the library tokens: `:host { --gx-control-height: var(--gx-density-control-height, var(--dcf-control-height)); --gx-control-height-lg: calc(var(--dcf-control-height) + 0.75rem); --gx-font-size-body-sm: var(--text-sm); --gx-font-size-body: var(--text-base); --gx-font-size-label: var(--text-xs); }` (the root `.graph-renderer` scope for the `ViewEncapsulation.None` renderer), and the comfortable density rule adds `--gx-density-control-height: calc(var(--dcf-control-height) + 0.75rem)` beside `--gx-control-height: var(--gx-control-height-lg)` | Keeping the graph's fixed 32/40px and 13/15/11px foundation (P1) - leaves two sizing scales in one package and the graph ignores consumer overrides of `--dcf-control-height` / `--dcf-font-size`; graph rules reading `--dcf-control-height` / `--text-*` directly (reviewer F3 option 2) - leaves the `--gx-*` sizing/typography tokens unconsumed, breaks the `[data-gx-density="comfortable"]` / `.gx-density--comfortable` density contract and custom node templates reading `--gx-*`; retiring `--gx-*` outright (P3) - breaking public token API, foundation story removal and normative graph doc/gate rewrite |
| Entry fixed font sizes map to derived scale steps | `text-xs` for 10-12px sources, `text-sm` for 12.8-14px (`text-xs` for the compact storyboard bubble button and 10-12.8px graph micros), `text-base` for 15-16px (graph `body`), `text-lg` for 16.8px, `text-2xl` for the 24px donut value; `40px` radial-semi value stays a documented display exception; SCSS uses `var(--text-xs|sm|base|lg)` | Adding per-entry root font variables - the owner rejected derived root variables for size presets; leaving literal px/rem - drift and no scaling at narrow/touch |

- Nothing else in this change is hard to reverse: `.dcf-touch-target` and `--dcf-size-touch: 42px` stay untouched; `IApexPalette.fontSizes` is an optional additive field with desktop fallbacks; `--dcf-control-height` / `--dcf-font-size` / `--text-*` values in `variables.scss` are unchanged.

## Criteria

### S1: Entry controls follow the control token (P1)

The in-scope entry controls outside `src/lib` render their box from `--dcf-control-height` (36px desktop / 44px narrow) and stop carrying the 42px touch-target class or fixed heights.

**Acceptance Criteria**

1. WHEN an in-scope entry control renders with a fine pointer and viewport wider than 767.98px THEN its computed box height SHALL be 36px from `var(--dcf-control-height)`, and under `@media (max-width: 767.98px), (pointer: coarse)` SHALL be 44px: calendar `.dcf-calendar__nav` (36x36 / 44x44 square), `.dcf-calendar__today`, `.dcf-calendar__day`, cron `presetInput` and `fieldInput`, gantt `.dcf-gantt-view`, kanban `.dcf-kanban-retry`, scanner `iconButton`, `textButton`, `primaryButton`, `secondaryButton` and `input`, builders `.dcf-builder-dashboard-edit-button`.
2. The enumerated entry control class maps SHALL carry no `.dcf-touch-target` class and no fixed control height: calendar nav is `size-(--dcf-control-height)`, today and day are `min-h-(--dcf-control-height)`, kanban retry and gantt view are `min-h-(--dcf-control-height) min-w-(--dcf-control-height)` (gantt view keeps `[unstyled]="true"`), scanner icon button is `size-(--dcf-control-height)` and its text/modal buttons are `min-h-(--dcf-control-height)`, cron inputs and the scanner manual input are `h-(--dcf-control-height)` with no vertical padding, the builders edit button is `min-h-(--dcf-control-height)` with `whitespace-nowrap` on its label; gantt `toolbarEdit` and `retry` carry no `min-h-8 min-w-8`; scrum `control` slots carry no `min-h-11`.
3. WHEN a storyboard tutorial bubble renders THEN its action buttons SHALL have `min-height: calc(var(--dcf-control-height) - 0.5rem)` (28px desktop / 36px narrow) and `font-size: var(--text-xs)`; the bubble close button, inline icon affordances (field clear/chevron, password toggle, multi-select chip remove, cron stepper chevrons, builders tile delete `size-6`) and the select panel filter SHALL stay compact with no token height.
4. WHEN the builders dashboard edit button renders at rest THEN its computed height SHALL be 36px desktop / 44px narrow (was 58px) and after hover/focus SHALL stay 36/44px with the label visible; the tile delete chip SHALL stay 24x24px.
5. WHEN the calendar month grid renders at 1280px and 390px THEN all 7 columns SHALL stay visible, day cells SHALL measure 36px / 44px min-height and the page SHALL NOT scroll horizontally.

### S2: Entry typography follows the derived scale (P1)

Every fixed font-size declaration in an in-scope entry reads the derived scale or `var(--text-*)`, and chart labels use sizes resolved from the host tokens.

**Acceptance Criteria**

6. The builders dashboard theme SHALL use `text-sm` (palette heading, palette empty, settings label, tile, edit button, confirm text) and `text-xs` (config summary) instead of `text-theme-sm` / `text-theme-xs`; `--text-theme-xs: 12px` and `--text-theme-sm: 14px` SHALL keep their current values in `src/tailwind.theme.css`.
7. The calendar theme SHALL set title `text-lg`, weekday `text-xs` and markerMore `text-xs`; the fixed `text-[1.05rem]`, `max-[640px]:text-base`, `max-[640px]:text-[0.65rem]` and `text-[10px]` SHALL be gone, so the title computes 17px / 19px and weekday and marker compute 12px / 14px.
8. The gantt theme SHALL set title `text-base`, view `text-sm`, issues and help `text-sm`, and table range, group count, bar duration and milestone date `text-xs`; no `text-[0.xxrem]` SHALL remain in `src/gantt/components/gantt/theme.ts`.
9. The storyboard tutorial stylesheet SHALL use `var(--text-base)` (bubble title and close), `var(--text-sm)` (bubble content) and `var(--text-xs)` (progress, action buttons, spotlight and callout badges, hint, callout hint); the badge box heights SHALL stay 24px (spotlight) and 22px (callout).
10. The code-editor `.cm-editor` rule SHALL compute `var(--text-sm)` (14px desktop / 16px narrow) instead of 13px, and the formula minimum height SHALL be `calc(var(--dcf-control-height) - 0.5rem)` (28px / 36px) in both `codeEditorTheme.hostFormula` and the stylesheet; the code-mode `--code-editor-height` / `--code-editor-min-height` 160px defaults SHALL stay.
11. The math input `--ui-font-size` SHALL be `var(--text-sm)` for small and default and `var(--text-base)` for large, so the inner MathLive text computes 14px / 16px and 16px / 18px; the stale `small h-9, default h-11, large h-14` comment SHALL be removed.
12. The Apex charts palette `IApexPalette` SHALL carry optional `fontSizes` (`xs`, `sm`, `base`, `lg`, `xl`) resolved from the host's computed `--text-*` values in `DcfApexChartComponent.palette()`, and the apex option builders SHALL read them (legend `sm`, every axis label `xs` — both `xaxis` and `yaxis` in bar and line charts, including the horizontal-bar category axis, plus radar `xaxis`/`yaxis` — donut label `sm` / value `2xl`, radial name `base` / value `base` or the 40px radial-semi display value); no `fontSize: '<N>px'` literal SHALL remain in `apex-options.ts` except the documented `40px` radial-semi display value, and an absent `fontSizes` SHALL keep the desktop fallbacks.

### S3: Diagrams graph foundation tokens alias the library tokens (P1)

The graph editor's sizing and typography derive from the library tokens and every graph component stylesheet uses the graph tokens instead of literals.

**Acceptance Criteria**

13. WHEN the graph foundation token sheet compiles THEN `src/diagrams/components/graph/tokens/graph-design.tokens.scss` SHALL declare `--gx-font-size-body-sm: var(--text-sm)`, `--gx-font-size-body: var(--text-base)`, `--gx-font-size-label: var(--text-xs)`, `--gx-control-height: var(--dcf-control-height)`, `--gx-control-height-lg: calc(var(--dcf-control-height) + 0.75rem)` and keep `--gx-touch-target: 44px`, and SHALL NOT declare the fixed 13/15/11px, 32px/40px values or the `@media (max-width: 640px)` control-height override.
14. The `GRAPH_DESIGN_TOKEN_VALUES` object SHALL expose the desktop reference values (`bodySmall: 14`, `body: 16`, `label: 12`, `compactControlHeight: 36`, `comfortableControlHeight: 48`, `touchTarget: 44`), and `graph-design.tokens.spec.ts` SHALL resolve the `var()` chains against `src/assets/theme/variables.scss` asserting desktop 14/16/12px and 36px/48px and narrow 16/18/14px and 44px/56px; the foundation story SHALL stay renderable.
15. The graph component SCSS text `font-size` declarations SHALL read `--gx-font-size-label` (10-12.8px sources), `--gx-font-size-body-sm` (13-15px) or `--gx-font-size-body` (15px+ headings), and control heights SHALL read `--gx-control-height` or `--gx-touch-target`, except canvas/media/node/edge/port/badge geometry and icon-glyph font sizes; every graph component scope SHALL re-declare `--gx-control-height`, `--gx-control-height-lg` and `--gx-font-size-body-sm/body/label` from the library tokens (`:host`, or the root scope class for a `ViewEncapsulation.None` component) so WHEN a consumer sets `--dcf-control-height` or `--text-*` on any ancestor THEN the graph subtree SHALL resolve the `--gx-*` aliases to that value while `--gx-touch-target: 44px` stays the 44×44 touch floor, and `[data-gx-density="comfortable"]` / `.gx-density--comfortable` SHALL keep working inside and outside a graph host; graph `ion-input` and `ion-select` fields SHALL set `--min-height: var(--gx-control-height)` so they measure 36px desktop / 44px narrow instead of Ionic's 44px default; `src/diagrams/variables.scss` button/field height and typography copies SHALL read the library tokens or be removed so no 42px or fixed-font copy remains.
16. The graph design doc `decaf-ts/workdocs/ai/project/technical-docs/design-specification/08-graph-design.md` SHALL record the sizing/typography binding to the library tokens in its theming note and keep the 44x44 touch-target rule; the external path edit SHALL be reported in `REPORT.md`.

### S4: Regression guard and documentation (P1)

A test fails when an entry slips back to fixed sizes, and the docs describe the new bindings.

**Acceptance Criteria**

17. The new `src/theme/entry-tokens.spec.ts` SHALL assert that the entry control slots and text slots read the token formulas and scale steps, that no token-sized entry control carries `.dcf-touch-target`, that the graph foundation tokens alias the library tokens and `GRAPH_DESIGN_TOKEN_VALUES` holds the desktop reference, the apex `fontSizes` contract, and a source scan of the in-scope entry roots rejecting fixed text font-size and control-height declarations outside the documented exception list (icon glyphs, canvas/media geometry, 40px radial display).
18. The component READMEs, JSDoc and comments that describe changed sizing or typography SHALL be updated in the same change (`code-editor`, `math-input` comment, graph token comments/JSDoc, in-scope entry READMEs that name sizes), and no stale size text SHALL remain.

### S5: Live verification and gates (P1/P2)

The tokens hold on the real surface and every gate is green at the head.

**Acceptance Criteria**

19. WHEN `/features/form-elements` renders at 1280px and 390px in light and dark THEN every in-scope field and button SHALL measure 36px / 44px (small 28px / 36px), labels and helpers SHALL compute 14px / 16px and 12px / 14px, the text scale SHALL compute 12/14/16/17/21px at 1280px and 14/16/18/19/23px at 390px, `text-2xl` SHALL be 24px, and there SHALL be no horizontal overflow; a BEFORE/AFTER measurement table SHALL be saved under `evidence/`.
20. WHEN the in-scope entry stories render in Storybook at 1280px and 390px THEN the enumerated entry controls SHALL measure the token heights (36px / 44px; small 28px / 36px; graph controls 36px / 44px) and text SHALL compute the derived scale, with no new axe-core critical/serious violation and no horizontal overflow; `npm run storybook:build` SHALL exit 0.
21. The regression gates SHALL pass at HEAD: the repository's full test script, `npx tsc -p tsconfig.spec.json --noEmit`, `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`, `rtk proxy npm run lint` and `npm run check:lib-css`; no screenshot SHALL be committed.

## Out of scope

| Excluded | Why |
| --- | --- |
| `src/gen-ui/**`, `src/harness-ui/**`, `src/files/**`, `src/slots/**`, `src/agent/**` | Owner out-of-scope list (harness plugins) |
| Side menu (`imenu`) styling and the global `--text-theme-xs/sm` values | Owner out-of-scope list; `src/lib/tokens.spec.ts` C5 locks the compact levels at 12/14px |
| textarea, checkbox, radio and range heights | Owner out-of-scope list |
| Inline icon affordances (field clear/chevron, password toggle, multi-select chip remove, cron stepper chevrons, builders tile delete `size-6`, storyboard bubble close) and the select panel filter input | Exception already accepted by the owner: compact parts of a larger control |
| Canvas/media/layout geometry: gantt timeline `--gantt-*` heights and canvas, chart canvas/plot heights, kanban card/column/board min-heights, code-editor code-mode 160px defaults, calendar marker dots, storyboard badge circles and arrow geometry, graph node/edge/port/ghost box sizes and header/toolbar layout heights | Geometry, not control boxes or text sizes |
| Icon-glyph `font-size` declarations (graph node action glyphs and status symbol, storyboard close `x`, `filter.component.scss` `ion-icon` 1.25rem) | Icon geometry, the same exception the previous delivery kept |
| The 40px radial-semi chart value | Display metric with no close derived step; documented exception inside the checks |
| Re-pointing `.dcf-touch-target` or changing `--dcf-size-touch: 42px` | Would change out-of-scope consumers (agent, lib icon affordances, camera stories) in one blast |
| Fixing the pre-existing `npm run docs` failure in untouched `src/harness-ui/**` JSDoc | Red at base, untouched by this task |
| Committed screenshots | Repository policy: screenshots are never committed |
| `workdocs/ai/skills/**` and `.claude/skills/**` | Another agent edits the project skills concurrently |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| How `.dcf-touch-target` stops pinning entry controls | Remove the class from token-sized entry controls and size them with `--dcf-control-height`; the utility and `--dcf-size-touch: 42px` stay unchanged | Re-pointing the utility would shrink out-of-scope consumers (agent, lib icon affordances, camera stories) from 42px to 36px; the token box 36/44px clears the WCAG 2.5.8 AA 24px floor | n |
| Calendar day cells | Treated as buttons and follow the token (`min-h-(--dcf-control-height)`, 36/44px) | They are `<button role="gridcell">`; the 7-column grid was checked visually | n |
| Storyboard bubble action buttons | Small preset formula `calc(var(--dcf-control-height) - 0.5rem)` (28/36px) with `var(--text-xs)` | Matches `buttonTheme.size.small` (height formula + `text-xs`) and keeps the 340px bubble compact | n |
| Builders edit button | Label `whitespace-nowrap`, box `min-h-(--dcf-control-height)` with no vertical padding | Root cause of the 58px box is the zero-width wrapped label; the hover/focus expansion animation stays | n |
| Global compact text levels | `--text-theme-xs/sm` stay 12/14px; builders uses `text-sm`/`text-xs` locally | Side menu, badge and card are out of scope; `tokens.spec.ts` C5 and `DESIGN.md` lock them | n |
| Chart radial-semi value | Keep the 40px literal as a documented display exception | No derived step is close; the other chart labels use resolved `--text-*` sizes | n |
| Graph canvas geometry and icon glyphs | Stay literal; only text font sizes and control heights read the graph tokens | Node/edge/port/badge boxes and glyph sizes are geometry, as in gantt and the previous delivery's `ion-icon` exception | n |
| Graph design doc update | Edit the parent-repo `08-graph-design.md` in the same change and report the external path | The graph invariant requires the doc update; the repo commit lives in the parent repo | n |
| Graph scoped override resolution | `--dcf-control-height` and `--text-*` set on any ancestor reach graph components because each component host re-declares the `--gx-*` aliases from the library tokens; a direct ancestor override of `--gx-control-height` / `--gx-font-size-*` is superseded inside a graph host | Custom properties holding `var()` resolve on their declaring element; re-declaring at the host is the CSS-only way to let an ancestor `--dcf-control-height` / `--text-*` through while keeping the `--gx-*` public names, the density contract and the 44×44 touch floor | n |
| Unchanged entries (barcode, camera, primitives, terminal) | No code change; the audit table records why | No controls or already token-driven from the previous delivery | n |

**Open questions:** none - all resolved or logged above.

## Sources

- Owner task request (planner task page `prompts/control-size-plugins-planner.md`, 2026-12-21; owner words quoted in the Approved line) - authoritative - settles the scope (form-elements browser validation, entry points outside `src/lib`, exceptions, out-of-scope list).
- `workdocs/ai/specs/.history/control-size-tokens/plan.md` and `REPORT.md` - authoritative - the token contract (`--dcf-control-height`, `--dcf-font-size`, derived `--text-*`, narrow/touch media query, size formulas) this task extends.
- `workdocs/ai/specs/features/control-size-entry-points/evidence/findings.md` - planner BEFORE measurements and entry audit table (`form-elements-measurements.json`, `entries-measurements.json`).
- `workdocs/ai/specs/features/control-size-entry-points/evidence/PROPOSALS.md` - the three shapes (P1/P2/P3) judged in `REPORT.md` `## Decision`.
- `src/assets/theme/variables.scss`, `src/assets/theme/utils/a11y.scss` and `DESIGN.md` - token contract and touch-target analog.
- `workdocs/ai/specs/features/control-size-entry-points/evidence/REVIEW-VERDICT.md` and `evidence/DECISION-F3.md` - review findings F1-F3 and the planner's F3 decision (fix round 1).
