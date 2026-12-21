# Control size and font tokens in the secondary entry points checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`; `npm run check:lib-css`
Run unit: `npm run test:fast -- --include='theme/entry-tokens.spec.ts' --include='lib/tokens.spec.ts' --include='calendar/**/*.spec.ts' --include='cron/**/*.spec.ts' --include='gantt/**/*.spec.ts' --include='kanban/**/*.spec.ts' --include='scanner/**/*.spec.ts' --include='scrum/**/*.spec.ts' --include='storyboard/**/*.spec.ts' --include='code-editor/**/*.spec.ts' --include='math/**/*.spec.ts' --include='charts/**/*.spec.ts' --include='builders/**/*.spec.ts' --include='terminal/**/*.spec.ts' --include='diagrams/components/graph/tokens/graph-design.tokens.spec.ts'`
Run graph: `npm run test:fast -- --include='diagrams/components/graph/**/*.spec.ts'`
Run full: `npm run test:fast`
Run css: `npm run check:lib-css`
Run storybook: `npm run storybook:build`
Run screenshots: `test -z "$(git ls-files 'workdocs/ai/specs/features/control-size-entry-points/*.png' 'workdocs/ai/specs/features/control-size-entry-points/**/*.png' 'workdocs/ai/reports/control-plugins-shots/*.png')" && echo "no tracked screenshots"`
Plan: `workdocs/ai/specs/features/control-size-entry-points/plan.md`

21 checks in 5 slices · 2 one-way doors · 0 open, of which 0 block

Note: `vitest` prints one `✓ for-angular-app <spec>` line per file; `run unit` and `run graph`
proofs name that line. The `browser` proofs run on the dev server (`npm start`, port 8110, reuse if
up) or the Storybook build/dev server (reuse if up) and save text evidence under
`workdocs/ai/specs/features/control-size-entry-points/evidence/` and screenshots under
`workdocs/ai/reports/control-plugins-shots/` (git-ignored, never committed). BEFORE measurements
are in `evidence/findings.md` (`form-elements-measurements.json`, `entries-measurements.json`).

## Checks

### S1 - Entry controls follow the control token

**C1** - Every enumerated entry control measures 36px at 1280px and 44px at 390px from `--dcf-control-height` (AC 1)
Proof: run unit | ✓ for-angular-app src/theme/entry-tokens.spec.ts
Proof: run unit | ✓ for-angular-app src/calendar/components/calendar/calendar.component.spec.ts
Proof: run unit | ✓ for-angular-app src/scanner/scanner/scanner.component.spec.ts
Proof: run unit | ✓ for-angular-app src/kanban/components/kanban-board/kanban-board.component.spec.ts
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt.component.spec.ts
Proof: browser - open the calendar, cron builder, gantt, kanban error-state, scanner and builders default stories in Storybook at 1280 and 390: calendar nav/today/day, cron preset and field inputs, gantt view buttons, kanban retry, scanner buttons and manual input, builders edit button all measure 36px / 44px (small preset 28px / 36px where the control is small)

**C2** - Entry control class maps carry the token formulas, no `.dcf-touch-target` and no fixed control heights; gantt `toolbarEdit`/`retry` have no `min-h-8`, scrum wrappers no `min-h-11` (AC 2)
Proof: run unit | ✓ for-angular-app src/theme/entry-tokens.spec.ts
Proof: run unit | ✓ for-angular-app src/scanner/scanner/scanner.component.spec.ts
Proof: run unit | ✓ for-angular-app src/kanban/components/kanban-board/kanban-board.component.spec.ts
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt.component.spec.ts

**C3** - Storyboard bubble action buttons use the small control formula (28px / 36px) and `var(--text-xs)`; close button, inline icon affordances, tile delete and select panel filter stay compact (AC 3)
Proof: run unit | ✓ for-angular-app src/theme/entry-tokens.spec.ts
Proof: browser - open the storyboard tutorial auto-start story at 1280 and 390: bubble action buttons measure 28px / 36px with 12px / 14px text, the close button stays compact, spotlight and callout badges stay 24px and 22px

**C4** - Builders dashboard edit button measures 36px / 44px at rest and while hovered/focused with its label visible; tile delete stays 24x24px (AC 4)
Proof: run unit | ✓ for-angular-app src/theme/entry-tokens.spec.ts
Proof: browser - open the Storybook builders dashboard read and default stories at 1280 and 390: edit button 36px / 44px at rest and focused with the label rendered on one line; tile delete chip 24x24px

**C5** - Calendar month grid keeps 7 columns visible, day cells 36px / 44px and no horizontal overflow at 1280px and 390px (AC 5)
Proof: run unit | ✓ for-angular-app src/calendar/components/calendar/calendar.component.spec.ts
Proof: browser - open the calendar default story at 1280 and 390: 7 column headers and 7 day cells per row visible, day cell computed min-height 36px / 44px, documentElement scrollWidth equals clientWidth

### S2 - Entry typography follows the derived scale

**C6** - Builders dashboard uses `text-sm`/`text-xs`, and `--text-theme-xs: 12px` / `--text-theme-sm: 14px` stay unchanged (AC 6)
Proof: run unit | ✓ for-angular-app src/theme/entry-tokens.spec.ts
Proof: run unit | ✓ for-angular-app src/lib/tokens.spec.ts
Proof: browser - open the builders dashboard default story at 1280 and 390: palette heading, tile and confirm text compute 14px / 16px and config summary 12px / 14px

**C7** - Calendar title, weekday and markerMore use `text-lg`/`text-xs`/`text-xs` with no fixed text size; they compute 17px / 19px and 12px / 14px (AC 7)
Proof: run unit | ✓ for-angular-app src/theme/entry-tokens.spec.ts
Proof: run unit | ✓ for-angular-app src/calendar/components/calendar/calendar.component.spec.ts
Proof: browser - open the calendar default story at 1280 and 390: title computes 17px / 19px, weekday 12px / 14px, event-more marker 12px / 14px

**C8** - Gantt title, view, issues/help and micro labels use `text-base`/`text-sm`/`text-xs`; no `text-[0.xxrem]` remains in `gantt/theme.ts` (AC 8)
Proof: run unit | ✓ for-angular-app src/theme/entry-tokens.spec.ts
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt.component.spec.ts
Proof: browser - open the gantt default and error-state stories at 1280 and 390: title 16px / 18px, view buttons 14px / 16px, table range and duration 12px / 14px, issues and help 14px / 16px

**C9** - Storyboard stylesheet text reads `var(--text-base)`/`var(--text-sm)`/`var(--text-xs)` and badge box heights stay 24px/22px (AC 9)
Proof: run unit | ✓ for-angular-app src/theme/entry-tokens.spec.ts
Proof: browser - open the storyboard tutorial auto-start story at 1280 and 390: bubble title 16px / 18px, content 14px / 16px, progress and action buttons 12px / 14px; spotlight badge 24px and callout badge 22px

**C10** - Code-editor `.cm-editor` computes `var(--text-sm)` (14px / 16px) and formula min-height is `calc(var(--dcf-control-height) - 0.5rem)` (28px / 36px) in theme and stylesheet; code-mode 160px defaults stay (AC 10)
Proof: run unit | ✓ for-angular-app src/theme/entry-tokens.spec.ts
Proof: run unit | ✓ for-angular-app src/code-editor/components/code-editor/code-editor.component.spec.ts
Proof: browser - open the code-editor default and formula stories at 1280 and 390: `.cm-editor` font-size 14px / 16px, formula host min-height 28px / 36px, code-mode host height 160px default

**C11** - Math input `--ui-font-size` reads `var(--text-sm)` (small/default) and `var(--text-base)` (large); stale height comment removed (AC 11)
Proof: run unit | ✓ for-angular-app src/theme/entry-tokens.spec.ts
Proof: run unit | ✓ for-angular-app src/math/components/math-input/math-input.component.spec.ts
Proof: browser - open the math input sizes story at 1280 and 390: the MathLive content inside the math-field shadow root computes 14px / 16px for small and default and 16px / 18px for large; field boxes stay 28/36/48px and 36/44/56px

**C12** - Apex palette carries resolved `fontSizes` from host `--text-*`; option builders use them for legend, every bar/line `xaxis` and `yaxis` label (including horizontal bars) and radar axes; only the 40px radial-semi display value stays literal; absent `fontSizes` keeps desktop fallbacks (AC 12)
Proof: run unit | ✓ for-angular-app src/charts/components/apex/apex-options.spec.ts
Proof: run unit | ✓ for-angular-app src/charts/components/apex/apex-chart/apex-chart.component.spec.ts
Proof: run unit | ✓ for-angular-app src/theme/entry-tokens.spec.ts
Proof: browser - open the apex bar, line, donut and radial stories at 1280 and 390: SVG legend computes 14px / 16px, bar and line x-axis and y-axis labels 12px / 14px (x-axis category labels follow a `--dcf-font-size` override), donut label 14px / 16px and value 24px, radial name 16px / 18px

### S3 - Diagrams graph foundation tokens alias the library tokens

**C13** - `graph-design.tokens.scss` declares the library-token aliases (`--gx-control-height: var(--dcf-control-height)`, `--gx-control-height-lg: calc(var(--dcf-control-height) + 0.75rem)`, `--gx-font-size-body-sm: var(--text-sm)`, `body: var(--text-base)`, `label: var(--text-xs)`), keeps `--gx-touch-target: 44px`, and removes the fixed values and the 640px override (AC 13)
Proof: run unit | ✓ for-angular-app src/diagrams/components/graph/tokens/graph-design.tokens.spec.ts

**C14** - `GRAPH_DESIGN_TOKEN_VALUES` holds the desktop reference values (14/16/12px, 36/48px, touch 44); the token spec resolves the `var()` chains to desktop and narrow values; the foundation story renders (AC 14)
Proof: run unit | ✓ for-angular-app src/diagrams/components/graph/tokens/graph-design.tokens.spec.ts
Proof: run storybook | Storybook build completed successfully

**C15** - Graph component SCSS text and control heights read `--gx-font-size-*`/`--gx-control-height`/`--gx-touch-target` (except canvas geometry and icon glyphs); every graph component scope re-declares the `var()` aliases from the library tokens so a scoped `--dcf-control-height` / `--text-*` override on any ancestor resolves there; graph `ion-input`/`ion-select` fields set `--min-height: var(--gx-control-height)`; density comfortable keeps working; `src/diagrams/variables.scss` size/typography copies read the library tokens or are removed; graph suite green (AC 15)
Proof: run unit | ✓ for-angular-app src/theme/entry-tokens.spec.ts
Proof: run graph | Test Files 90 passed (90)
Proof: browser - open the Storybook graph stories (sidebar menu, templates gallery, node edit modal, logs widget, condition editor, workflow picker, graph home, port field, switch edit modal, inline editor, breadcrumbs) at 1280 and 390: controls measure 36px / 44px and text computes the derived scale (12/14, 14/16, 16/18px); Ionic fields measure 36px at 1280 and 44px at 390; with `--dcf-control-height: 3rem` on a graph story root element the scoped subtree controls (graph home tabs) measure 48px while an outside probe stays 36px, and a scoped `--text-sm` override changes graph `--gx-font-size-body-sm` text

**C16** - Graph design doc theming/a11y notes record the sizing/typography binding and keep the 44x44 touch-target rule; the external path edit is reported in `REPORT.md` (AC 16)
Proof: walk - open `decaf-ts/workdocs/ai/project/technical-docs/design-specification/08-graph-design.md` theming and a11y notes and compare with AC 16, and `REPORT.md` for the reported external path

### S4 - Regression guard and documentation

**C17** - `src/theme/entry-tokens.spec.ts` asserts the entry control and text slots, the absence of `.dcf-touch-target` on token-sized entry controls, the graph foundation aliases and TS values, the per-component-scope alias re-declaration and graph ion-field height guard, the apex `fontSizes` contract (including bar/line `xaxis` labels), and the source scan rejecting fixed text font-size and control-height declarations outside the exception list (AC 17)
Proof: run unit | ✓ for-angular-app src/theme/entry-tokens.spec.ts

**C18** - Changed READMEs, JSDoc and comments describe the new sizing and typography; no stale size text remains (AC 18)
Proof: walk - open the changed READMEs, JSDoc blocks and comments listed in `REPORT.md` against AC 18

### S5 - Live verification and gates

**C19** - On `/features/form-elements` at 1280px and 390px in light and dark every field and button measures 36px/44px (small 28/36), labels/helpers 14/16px and 12/14px, the scale computes 12/14/16/17/21px and 14/16/18/19/23px, `text-2xl` 24px, no horizontal overflow; BEFORE/AFTER table saved under `evidence/` (AC 19)
Proof: browser - open `/features/form-elements` on the dev server at 1280 and 390 in light and dark: read every field, button, label and helper box and font size plus the root tokens and scale probe, assert no horizontal overflow, and write `evidence/measurements-after.json` and the BEFORE/AFTER table

**C20** - In-scope entry stories at 1280px and 390px show the token control heights and derived text scale (graph Ionic fields 36/44px included), no new axe-core critical/serious violation, no horizontal overflow; Storybook build exits 0 (AC 20)
Proof: browser - open every in-scope entry story in Storybook at 1280 and 390: read control heights and text font sizes, run `@axe-core/playwright` and assert `documentElement.scrollWidth === clientWidth`
Proof: run storybook | Storybook build completed successfully

**C21** - Full suite, type checks, lint and generated CSS check exit 0 at HEAD; no screenshot is committed (AC 21)
Proof: run full | Test Files passed
Proof: run css | All committed generated CSS matches its sources.
Proof: run screenshots | no tracked screenshots

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| entry controls (14) | calendar nav C1 · calendar today C1 · calendar day C1 · cron presetInput C1 · cron fieldInput C1 · gantt view C1 · kanban retry C1 · scanner iconButton C1 · scanner textButton C1 · scanner primaryButton C1 · scanner secondaryButton C1 · scanner manual input C1 · builders edit button C1 · storyboard bubble action buttons C3 | - |
| entry typography (20) | builders text-theme-sm slots C6 · builders config-summary slots C6 · calendar title C7 · calendar weekday C7 · calendar markerMore C7 · gantt title C8 · gantt view C8 · gantt issues/help C8 · gantt micros C8 · storyboard title/close C9 · storyboard content C9 · storyboard micros C9 · code-editor cm-editor C10 · code-editor formula height C10 · math small/default C11 · math large C11 · apex legend C12 · apex bar/line x-axis and y-axis labels C12 · apex donut labels C12 · apex radial labels C12 | - |
| graph foundation tokens (6) | --gx-control-height C13 · --gx-control-height-lg C13 · --gx-touch-target C13 · --gx-font-size-body-sm C13 · --gx-font-size-body C13 · --gx-font-size-label C13 | - |
| graph TS agreement (6) | bodySmall C14 · body C14 · label C14 · compactControlHeight C14 · comfortableControlHeight C14 · touchTarget C14 | - |
| graph component SCSS files (19) | 19 files table-driven over the in-scope graph component SCSS for token reads, host-scope alias re-declaration and ion-field `--min-height` (19) C15 | - |
| one-way doors (2) | graph foundation token binding C13 · font mapping convention C6, C7, C8, C9, C10, C11, C12 | - |
| widths and palettes (4) | 1280 light C19 · 1280 dark C19 · 390 light C19 · 390 dark C19 | - |
| entry stories in browser (11) | calendar C5 · builders C4 · cron C1 · gantt C8 · kanban C1 · scanner C1 · math C11 · storyboard C3 · code-editor C10 · charts C12 (bar, line, donut, radial) · diagrams C15 (scoped override probe included) | - |
| baseline specs updated (6) | calendar spec C7 · kanban spec C2 · scanner spec C2 · gantt spec C8 · apex specs C12 · graph token spec C14 | - |
| gates (6) | full suite C21 · tsc spec C21 · tsc lib C21 · lint C21 · check:lib-css C21 · storybook build C20 · screenshots C21 | - |

## Swept

- validation: C7, C8, C9, C10, C11, C12 - the fixed font-size and control-height declarations are asserted against the scale and token formulas; no user input is parsed
- failure modes: C1, C2, C5 - controls keep their token box at 390px and 1280px and the calendar works without horizontal overflow
- idempotency: n/a - declarative CSS custom properties, class strings and SCSS variables, no side effects
- authorization: n/a - no authorization surface; sizes are CSS tokens
- concurrency: n/a - no shared mutable state, stylesheet and class-map change only
- data lifecycle: n/a - no persisted data (plan Shape: Data none - read only)
- dependency failure: n/a - no new dependency; existing Tailwind, ApexCharts, MathLive and CodeMirror only
- state transitions: C3, C4 - the builders edit button hover/focus expansion and storyboard bubble button states keep token boxes
- observability: n/a - no logging or metric requirement in this slice

## Handoff

- **Settled mid-build:** none
- **Dispatched:** none yet
- **Boundary:** none
- **Abandoned:** none
- **Walked:** `/features/form-elements` (dev server 8110, 1280/390, light/dark) and the in-scope Storybook entry stories (build served on 6100, 1280/390); evidence in `evidence/measurements-after.md`, `measurements-after.json`, `after-entry-stories.json`, `after-entry-claims.json`.
