# Planner findings — control sizes in the browser and the entry points outside src/lib

Task: owner request `"validou em browser os tamanhos, temos a pagina form elements, para fazer isso. e tem os outros componentes fora de src/lib, para vermos tmbm. time pdm pra isso"`
(planner page `prompts/control-size-plugins-planner.md`, 2026-12-21). Branch
`DECAF-26_control-size-tokens`, base HEAD `3f141901` (work in place, no worktree).

This file is the BEFORE table: every value below was measured or read at `3f141901` before any
change. The token contract it is checked against is the one the previous delivery closed
(`workdocs/ai/specs/.history/control-size-tokens/`): `--dcf-control-height: 2.25rem` (36px) desktop,
`2.75rem` (44px) under `@media (max-width: 767.98px), (pointer: coarse)`; `--dcf-font-size: 0.875rem`
(14px) / `1rem` (16px); derived `--text-xs/sm/base/lg/xl` = 12/14/16/17/21px desktop and
14/16/18/19/23px narrow; `text-2xl` 24px both; small = base - 0.5rem, large = base + 0.75rem.

## Method

- Dev server: `npm start` (port 8110, started for this run), Playwright chromium 1255, computed
  `getBoundingClientRect()` and `getComputedStyle()` at 1280×1000 and 390×844, light and dark
  (`.dcf-palette-dark` on `document.documentElement`). Raw output:
  `evidence/form-elements-measurements.json`; BEFORE shots (git-ignored) in
  `workdocs/ai/reports/control-plugins-shots/before-form-elements-*.png`.
- Entry points: static Storybook build (`dist/storybook/for-angular`, built at the previous
  delivery head `79c04003`; the only later commit is docs-only skills), served on a local static
  port, default story of each entry at 1280 and 390, light. Raw output:
  `evidence/entries-measurements.json`. Sizes read from the sources as `file:line`.

## 1. Form-elements page (`/features/form-elements`) — BEFORE

Root tokens at 1280: `--dcf-control-height: 2.25rem`, `--dcf-font-size: 0.875rem`; at 390:
`2.75rem` / `1rem`. Computed scale probe 1280: `text-xs/sm/base/lg/xl/2xl` = 12/14/16/17/21/24px;
390: 14/16/18/19/23/24px. `scrollWidth === clientWidth` in all 4 states (no horizontal overflow).
Light and dark measure identically; the two palettes differ only in colours.

| Field kind (3 forms) | Measured 1280 light | Measured 390 light | Token expected (1280 / 390) | Follows |
| --- | --- | --- | --- | --- |
| text input (3) | 36px, 14px | 44px, 16px | 36 / 44, `text-sm` 14 / 16 | yes |
| number input (2) | 36px, 14px | 44px, 16px | 36 / 44 | yes |
| e-mail input (2) | 36px, 14px | 44px, 16px | 36 / 44 | yes |
| password input (2) | 36px, 14px | 44px, 16px | 36 / 44 | yes |
| password visibility toggle (2) | 26×26 icon button | 26×26 | inline icon affordance — compact exception | n/a (exception) |
| textarea (2) | 82px / 102px, 14px | 90.5px / 113.4px, 16px | textarea height out of scope; text follows | n/a (height), yes (font) |
| select trigger (2) | 36px, 14px | 44px, 16px | 36 / 44 | yes |
| multi-select trigger (2) | 36px, 14px | 44px, 16px | 36 / 44 | yes |
| multi-select chip remove (2) | 24×24 icon button | 24×24 | inline icon affordance — compact exception | n/a (exception) |
| checkbox (2) | 20×20 | 20×20 | height out of scope; label text 14px (span `text-sm`) | n/a (height), yes (font) |
| radio (6 native) | 1×1 native input (custom radio label 14px) | 1×1 (16px) | height out of scope | n/a |
| range (1) | 8px track | 8px | height out of scope | n/a |
| date picker (visible Flatpickr `altInput`, 1) | 36px, 14px (wrapper 36px) | 44px, 16px | 36 / 44 | yes |
| time picker (1) | 36px, 14px | 44px, 16px | 36 / 44 | yes |
| file input (2) | 36px, 14px | 44px, 16px | 36 / 44 | yes |
| multi-input row (1) | row 36px (inner input 34px), 14px | row 44px (inner 42px), 16px | row `h-(--dcf-control-height)` | yes |
| buttons, default (4: Select File, Create x3) | 36px, 14px | 44px, 16px | 36 / 44 | yes |
| buttons, small (2: Add first item) | 28px, 12px | 36px, 14px | small 28 / 36 | yes |
| fieldset remove icon button (1) | 28×28 | 28×28 | inline icon affordance — compact exception | n/a (exception) |
| labels | 14px (checkbox label span 14px) | 16px | `text-sm` 14 / 16 | yes |
| helper text | 12px | 14px | `text-xs` 12 / 14 | yes |

Size presets (Storybook `For Angular/Form Elements/Input Field` → Sizes, checked at the same
head): small/default/large = 28/36/48px at 1280 and 36/44/56px at 390, fonts 14/14/16 and
16/16/18px — matches `buttonTheme` / `inputFieldTheme` formulas.

**Verdict:** every in-scope field, button and text on the form-elements page already follows the
tokens in both widths and both palettes; nothing on the page needs a size change.

## 2. Entry points outside src/lib — BEFORE

Legend: height columns are measured computed box heights at 1280 → 390 (default story); `font`
columns are the computed font sizes found. `dcf-touch-target` is the global unlayered a11y utility
(`src/assets/theme/utils/a11y.scss:22-25`, `min-width/min-height: var(--dcf-size-touch)` = 42px from
`src/assets/theme/variables.scss:135`); because it is unlayered it beats Tailwind `min-h-*`
utilities, so any control carrying it renders 42px whatever its `min-h` class says.

| Entry | Controls measured (1280 → 390) | Fixed font sizes measured / found | Fixed declarations (file:line) | Follows tokens? |
| --- | --- | --- | --- | --- |
| barcode | none (SVG image; error `text-sm`) | — | — | yes, no change |
| builders (dashboard) | `ngx-decaf-button` / `ngx-decaf-select`: 36 → 44 ✓ (small 28 → 36 ✓); raw edit button (`theme.editButton`, `py-2 text-theme-sm`) measured 58px high at rest (zero-width wrapped label), 46 wide; tile delete chip `size-6` (24px icon chip) | `text-theme-sm` (14px fixed) headings/labels/tile/confirm; `text-theme-xs` summary (12px fixed); tile title `text-theme-sm` | `src/builders/dashboard/theme.ts:340,347,351,355,361,366,370,383`; `builder-dashboard.component.ts:1087,1102` (`size-4` icons) | **no** (raw edit button not token-sized; text-theme-* does not scale) |
| calendar | nav 42×42, today 42px, day cells 42px at BOTH widths (`dcf-touch-target` 42 beats `min-h-11`/`max-[640px]:min-h-10`) | title 16.8px → 18px (narrow grows via `max-[640px]:text-base`), weekday 12px → 10.4px, markerMore 10px | `src/calendar/components/calendar/theme.ts:214,215,217,223,224,242`; spec locks the narrow overrides at `calendar.component.spec.ts:781-783` | **no** (controls 42px always; fonts fixed) |
| camera | none (spinner `h-8 w-8` decorative; `text-sm`) | — | `src/camera/camera/theme.ts:148` (spinner) | yes, no change |
| charts (apex / echarts) | none (no controls; canvas geometry `min-h-40` / `min-h-[200px]` / plot 260) | Apex SVG text fixed: axis 12px, legend 14px, donut label 14px / value 24px, radial 16px/40px; options literals 11, 12, 13, 14, 16, 24, 40px. ECharts draws on canvas (library default, no repo literal) | `src/charts/components/apex/apex-options.ts:105,178,251,312,316,325,394,396,447,450`; `apex-options.spec.ts:309` expects `fontSize: '40px'`; canvas slots `echarts/chart/theme.ts:221,223`, `apex/apex-chart/theme.ts:60,62`, `curve-editor/theme.ts:67` | **no** (fixed chart-label font sizes) |
| code-editor | no buttons/fields; code/formula editor surface (`.cm-editor` 13px in both modes and both widths) | 13px (`0.8125rem`) everywhere; formula min-height 28px (`min-h-7` / `1.75rem`) | `code-editor.component.scss:6` (`font-size: 0.8125rem`), `:15` (`min-height: 1.75rem`); `theme.ts:47-48` (`hostSized` `--code-editor-height`/`--code-editor-min-height` 160px custom props, `hostFormula h-auto min-h-7 max-h-30`) | **no** (fixed text size; formula height) |
| cron | raw preset inputs and raw field inputs 38px → 40.8px (not 36/44); selects 36 → 44 ✓; buttons 28/36 → 36/44 ✓; stepper chevrons 16×24 (compact); `everyToggle` text buttons 20 → 22.8px (inline text toggle) | `text-sm`/`text-xs` utilities only (scale ✓) | `src/cron/components/cron-builder/theme.ts:244,247,250,255,265`; `cron-selector-field/theme.ts:68` (`labelFixed py-4`) | **no** (7 raw inputs 38/40.8px) |
| diagrams (graph) | sidebar icon buttons 28×28 / nav 29×32 → 44 mobile; templates gallery actions 37.5px → 44, close 36×36 → 44; logs toggle 22.4px, filter 24.8px, icon-btn 25.3px → 44 mobile; workflow picker close 20px → 44; condition editor mode buttons 20px × 10.56px text, input 44px; graph home tabs 48.5px; graph tokens desktop `--gx-control-height: 32px`, comfortable 40px, touch target 44px | node edit modal 12.5/13.1/14.4px; logs 9.9–12.5px; picker 13.6/15.2/20px; templates 12.5/13/14/18px; condition editor 10.6/11.2px; home tabs 15px; graph tokens `--gx-font-size-body-sm 13px`, body 15px, label 11px; 113 literal `font-size` declarations in 17 component SCSS files | `src/diagrams/components/graph/tokens/graph-design.tokens.scss:53-55,103-106,119-123`; `graph-design.tokens.ts:137-139,164-166`; `graph-design.tokens.spec.ts:98-100,112-114,152-154,169-170,220`; `src/diagrams/variables.scss:215-228,562` (`$dcf-size-button-height/field-height/form-field-height: 42px`, `$dcf-font-size-*`); 19 component SCSS (see `graph-toolbar.component.scss:57` `.graph-float-btn height 2.4rem`, `graph-headerbar.component.scss:19,144,178,202`, `sidebar-menu.component.scss:104,125,174`, `graph-logs-widget.component.scss` etc.); storybook `dist/storybook` build; design doc `decaf-ts/workdocs/ai/project/technical-docs/design-specification/08-graph-design.md` §"Angular editor UI rules (normative)" | **no** (own fixed token scale + literal sizes and heights across the whole graph UI) |
| gantt | view buttons 32px at BOTH widths (`[unstyled]` button + `min-h-8`); toolbar edit and retry buttons 36 → 44 ✓ (token default; stale `min-h-8`); timeline bars 22px and canvas `h-[32rem]` (media geometry, keep) | title 15.2px, view text 12.8px, table range / group count / bar duration / milestone date 11.2px, issues / help 12.8px; other text `text-xs`/`text-sm` ✓ | `src/gantt/components/gantt/theme.ts:454,455,458,469,477,483,488,493,495,501`; geometry `gantt-theme.scss:33-35`, `theme.ts:464,472,491`; spec `gantt.component.spec.ts:760` expects `min-h-8` | **no** (view buttons 32px; fixed font literals) |
| kanban | column header action buttons 36 → 44 ✓ (`ngx-decaf-button` default); retry button 42px at BOTH widths (`dcf-touch-target` beats `min-h-11 min-w-11`); cards `min-h-16` / columns `min-h-16` / board `min-h-48` (layout geometry, keep) | `text-sm`/`text-base` utilities ✓; column count via badge small = `text-theme-xs` 12px fixed (lib `badge/theme.ts:77`, out of this task) | `src/kanban/components/kanban-board/theme.ts:44,46,48,50,52`; `kanban-card/theme.ts:51`; spec `kanban-board.component.spec.ts:617` expects `min-h-11` | **no** (retry 42px in both widths) |
| math (math-input) | math-field heights follow input-field: 28/36/48 → 36/44/56 ✓ | inner MathLive `--ui-font-size` pinned 0.875rem (small/default) / 1rem (large) at BOTH widths; host `text-sm`/`text-base` scale ✓ | `src/math/components/math-input/math-input.component.scss:46-60` (stale comment `small h-9, default h-11, large h-14`, fixed `--ui-font-size`/line-height literals) | **no** (inner font pinned, does not scale at narrow) |
| primitives | none (text/badge/surface/stack) | `text-xs`/`text-sm` utilities ✓ | `primitive-model/theme.ts:36` divider only | yes, no change |
| scanner | toolbar icon button 42×42, text button 42px, dialog primary/secondary buttons 42px at BOTH widths (`dcf-touch-target`); manual-entry input not in the default story (`theme.input` `px-3 py-2 text-base` → 42px computed) | dialog title `text-lg` 17 → 19 ✓, text/labels `text-sm` ✓ | `src/scanner/scanner/theme.ts:144-147,161-166`; spec `scanner.component.spec.ts:518,520` asserts `dcf-touch-target` on the buttons | **no** (5 buttons 42px; manual input not token) |
| scrum | selects 36 → 44 ✓ (inner trigger); wrapper slots carry inert `min-h-11`; column header buttons 36 → 44 ✓ | `text-sm` ✓ | `src/scrum/components/sprint-selector/theme.ts:14`; `scrum-backlog/theme.ts:18` | **no** (fixed `min-h-11` slots; controls themselves follow) |
| storyboard (tutorial) | bubble buttons 30.8px high at both widths (`padding: 0.3rem 0.7rem`), bubble close compact, spotlight badge 24px, callout badge 22px (decorative badges) | bubble title 15.2px, content 14px, progress 12px, button 12.8px, close 16px; badge 12.8px, hint 12px, callout badge 12px, callout hint 11.2px | `src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.scss:73,81,87,100,109-120,183-192,214-223,239-253` | **no** (bubble buttons 30.8px; literal font sizes) |
| terminal | approval/question buttons and question input 36 → 44 ✓; checkboxes/radios 16px (out of scope heights) | `text-xs`/`text-sm` ✓ | `terminal-question/theme.ts:88-92` (out-of-scope controls only) | yes, no change |

## 3. Cross-cutting findings

- **`dcf-touch-target` (42px) beats the control token.** `src/assets/theme/utils/a11y.scss:22-25`
  is unlayered; Tailwind `min-h-*` utilities sit in `@layer utilities` and lose. Every entry control
  that carries `dcf-touch-target` renders 42px at both widths regardless of its class list:
  calendar nav/today/day (42), kanban retry (42), scanner buttons (42). Calendar `min-h-11`
  (44px), `max-[640px]:min-h-10` (40px), kanban `min-h-11` and scanner sizing are all inert.
- **`text-theme-xs` / `text-theme-sm`** (`src/tailwind.theme.css:68-71`, fixed 12px/14px) are
  used by `builders` dashboard surfaces and by the lib badge small size; they do not follow
  `--dcf-font-size`. The previous spec kept them fixed because the side menu (out of scope) uses
  them; the builders dashboard is the only in-scope entry that sets them directly.
- **Diagrams graph** is a self-contained SCSS design system: foundation tokens `--gx-*` (32/40/44px,
  13/15/11px) locked by `graph-design.tokens.spec.ts`, a local copy of the design variables
  (`src/diagrams/variables.scss` with `$dcf-size-button-height/field-height/form-field-height: 42px`,
  `$dcf-font-size-*`), 17 component SCSS files with 113 literal `font-size` and 52 literal
  `(min-)height` declarations, and the normative graph design doc outside this repo
  (`decaf-ts/workdocs/ai/project/technical-docs/design-specification/08-graph-design.md`), whose
  theming note says global `--dcf-*` tokens stay untouched and whose a11y note records 44×44 touch
  targets on the editor surfaces.
- **`src/assets/theme/overrides/apexcharts.scss:57-68`** already reads `var(--text-xs)` for the
  tooltip title/text; chart label sizes still come from JS options (`apex-options.ts`).
- **Screenshots** are never committed; BEFORE shots saved under
  `workdocs/ai/reports/control-plugins-shots/` (git-ignored).
- The previous delivery's flagged decisions stand (tokens, round button, toggles, micro labels,
  compact exceptions).

## 4. Baseline gates at `3f141901`

- Full suite `npm run test:fast`: `Test Files 607 passed (607)`, `Tests 8671 passed | 1 skipped |
  1 todo (8673)`, 144.26 s, exit 0.
- `rtk proxy npx tsc -p tsconfig.spec.json --noEmit` — exit 0.
- `rtk proxy npx tsc -p tsconfig.lib.json --noEmit --sourceMap` — exit 0.
- `rtk proxy npm run lint` — `All files pass linting.`, exit 0.
- `npm run check:lib-css` — `All committed generated CSS matches its sources.`, exit 0.
