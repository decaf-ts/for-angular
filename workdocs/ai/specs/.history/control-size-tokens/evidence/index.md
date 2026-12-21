# Evidence index — control size and font tokens

Flow folder: `workdocs/ai/specs/features/control-size-tokens/`.
Feature diff: `622199a5..HEAD` on `DECAF-26_control-size-tokens` (base `622199a5`, first pass
`d47eeced`, implementer slices `6909b22`, `76ef14b`, `7e27bdd`, `1efe8ab` + slice 5).

Text evidence in this folder:

- `measurements.json` — dev-server pages (`/features/form-elements`, `/demos/categories`,
  `/model/CategoryModel`) at 1280/390px, light/dark: root tokens, text scale, control heights,
  list rows, searchbar alignment, horizontal overflow.
- `overrides.json` — C4 consumer override experiment (root and scoped).
- `keyboard.json` — C19 keyboard walk focus indicators on `/features/form-elements`.
- `axe.json` — C19 axe-core scans (critical/serious) on the three pages in both palettes.
- `stories.json` — Storybook static build measurements (terminal, progress, input-field sizes,
  action popover, ion-select branch, terminal focus outlines).
- `stories-extra.json` — Storybook measurements of empty-state action button sizes, modal
  lightbox close box and the multi-select focus probe.
- `header-toggles.json` — header menu/theme/lang round buttons measured at 1280 and 390.
- `findings.md`, `PROPOSALS.md` — planner trace and token-placement proposals.

Screenshots live in `workdocs/ai/reports/control-tokens-shots/` (git-ignored, never committed).
BEFORE shots are the planner's first-pass captures at `d47eeced`, copied to `before-*.png`
in the same folder; AFTER shots were captured at the implementation head.

| Claim | BEFORE | AFTER |
| --- | --- | --- |
| form-elements 1280 light | `before-features-form-elements-1280-light.png` | `after-features-form-elements-1280-light.png` |
| form-elements 390 light | `before-features-form-elements-390-light.png` | `after-features-form-elements-390-light.png` |
| model CategoryModel 1280 light | `before-model-CategoryModel-1280-light.png` | `after-model-CategoryModel-1280-light.png` |
| model CategoryModel 390 light | `before-model-CategoryModel-390-light.png` | `after-model-CategoryModel-390-light.png` |
| form-elements 1280 dark | — | `after-features-form-elements-1280-dark.png` |
| form-elements 390 dark | — | `after-features-form-elements-390-dark.png` |
| demos/categories 1280 light/dark | — | `after-demos-categories-1280-light.png`, `after-demos-categories-1280-dark.png` |
| demos/categories 390 light/dark | — | `after-demos-categories-390-light.png`, `after-demos-categories-390-dark.png` |
| model CategoryModel 1280 dark | — | `after-model-CategoryModel-1280-dark.png` |
| model CategoryModel 390 dark | — | `after-model-CategoryModel-390-dark.png` |
| terminal approval/question 1280/390 light, 1280 dark | — | `after-terminal-approval-*.png`, `after-terminal-question-*.png` |
| progress label inside 1280/390 | — | `after-progress-label-inside-1280-light.png`, `-390-light.png` |
| input-field sizes 1280/390 | — | `after-input-field-sizes-1280-light.png`, `-390-light.png` |
| list-item action popover 1280 | — | `after-list-item-popover-1280-light.png` |
| select ionic branch open 1280 | — | `after-select-ionic-open-1280-light.png` |

Dark shots were checked numerically (mean RGB over a 64×64 downsample): dark shots 22.7–37.9,
light shots 248–255, and `document.documentElement` carries `dcf-palette-dark` in every dark state.

## Checks

### S1 — Base tokens and derived type scale

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `tokens.spec.ts` (unit) + `measurements.json` | unit green (65+ tests in the spec); at 1280: root `--dcf-control-height: 2.25rem`, `--dcf-font-size: 0.875rem`, computed scale 12/14/16/17/21/24px |
| C2 | `tokens.spec.ts` + `measurements.json` | at 390: root `--dcf-control-height: 2.75rem`, `--dcf-font-size: 1rem`, computed scale 14/16/18/19/23/24px |
| C3 | `tokens.spec.ts` + `npm run check:lib-css` | variables.scss has no `@layer`; `core.css` `.text-xs…xl{font-size:var(--text-*)}`; `text-2xl` 24px; `check:lib-css` green |
| C4 | `overrides.json` + DESIGN.md walk | root override: input 48px, `text-sm` 16px (`--text-sm: 1rem`); scoped `--dcf-control-height`: inside 48px, outside 36px; scoped `--text-sm: 1.25rem`: inside 20px, outside 14px; scoped `--dcf-font-size` does not re-derive (14px / `0.875rem`) — matches the DESIGN.md contract |
| C5 | `tokens.spec.ts` | `src/tailwind.theme.css` keeps `--text-theme-xs: 12px`, `--text-theme-sm: 14px` |
| C6 | `npx @google/design.md lint DESIGN.md` + export + walk | lint exit 0 (0 errors, 0 warnings, 1 info); export exit 0; front matter has `control-height: 2.25rem` / `control-height-touch: 2.75rem`; Typography/Layout prose documents the derivation and override contract |

### S2 — Fields, buttons and terminal controls

| Check | Proof | Result |
| --- | --- | --- |
| C7 | `tokens.spec.ts` | button/input-field/searchbar size maps are `h-(--dcf-control-height)`, `h-[calc(...-0.5rem)]`, `h-[calc(...+0.75rem)]`; no `h-9/10/11/14` in those maps; no `--dcf-control-height-sm/lg` root variables |
| C8 | `button.component.spec.ts` + `measurements.json` | round slot carries `w-(--dcf-control-height) h-(--dcf-control-height) p-0 text-sm`; all three size presets keep the same square and no size class applies; header round toggles measure 36px at 1280 and 44px at 390 |
| C9 | form-elements specs + `measurements.json` + `stories.json` | specs green (date-picker altInput + both branches, time-picker both branches, multi-input row, select/multi-select/pin/file-input theme contracts); dev page at 1280: 7 inputs 36, 2 password 36, 2 select triggers 36, 2 multi-select triggers 36, 1 date altInput 36, 1 time input 36, 2 file inputs 36, 1 multi-input row 36; at 390: all 44; input-field Sizes story: default 36/44, small 28/36, large 48/56 |
| C10 | toggle/empty-state/modal specs + `measurements.json` + `header-toggles.json` + `stories-extra.json` | theme/lang toggle specs assert token square and no fixed pins; header round toggles measure 36×36 at 1280 and 44×44 at 390; empty-state action button slot is `h-auto` + token `min-h` (story Sizes: 28/36/48 at 1280, 36/44/56 at 390); modal lightbox close spec asserts `h-(--dcf-control-height)! w-(--dcf-control-height)!` and no `h-9!/w-9!` (story: 36×36 at 1280, 44×44 at 390 with both token classes); alert/toast close and clear/chevron affordance slots untouched |
| C11 | `tokens.spec.ts` + `measurements.json` + `stories.json` | ionic.scss rules asserted; browser: list row shadow `.item-native` computed `min-height` 44px (1280) / 52px (390) and host `--min-height: calc(var(--dcf-control-height) + 0.5rem)` (row box is content-driven at 66px/86.34px because Category rows render two text lines plus actions, above the floor); action popover items 36/44; select popover items 36/44; `ion-select.dcf-select` computed `min-height` 36px/44px, padding top/bottom 0px (rendered outer box 38px/46px: the 1px border around Ionic's 36/44px internal `.select-wrapper`) |
| C12 | terminal specs + `stories.json` | approval buttons 36 (1280) / 44 (390); question input and buttons 36/44 |

### S3 — Fonts follow the derived scale

| Check | Proof | Result |
| --- | --- | --- |
| C13 | `tokens.spec.ts` + `measurements.json` + `stories.json` | computed 12/14/16/17/21px desktop, 14/16/18/19/23px narrow, `text-2xl` 24px both; real `.text-sm` 14px/16px |
| C14 | `tokens.spec.ts` + progress/terminal specs + `stories.json` | no fixed `font-size`/`text-[..px]` outside filter's 1.25rem `ion-icon` glyph and commented modal CSS; terminal approval chip/term and surface itemKind `text-xs`; progress innerLabel `text-xs` (story: 12px/14px); apexcharts tooltip title `var(--text-xs)` |
| C15 | walk | READMEs/JSDoc for button, input-field, searchbar, select, multi-select, multi-input, empty-state, theme-toggle, lang-toggle, list and both pickers describe the token formulas; both picker `theme.ts` JSDoc has `@property {string} control` on its own line after the complete `inputWrap` description |

### S4 — List search alignment and documentation

| Check | Proof | Result |
| --- | --- | --- |
| C16 | `list.component.spec.ts` + `measurements.json` | list spec asserts no host height by default and explicit override; browser: `/model/CategoryModel` 1280 shell 36px top 189.5 vs create 36px top 190 → 0.5px offset; `/demos/categories` 1280 shell top 122.5 vs create top 123 → 0.5px; at 390 shell 44px bottom 238 and create 44px top 250 (stacked, 12px gap, host height 43 ≈ shell 44, no clipping), same in dark |
| C17 | walk | `searchbarHeight` JSDoc, `list.component.scss` comment and `list/README.md` example reference `--dcf-control-height`; `model.page.html` has no `[searchbarHeight]="'40px'"` |

### S5 — Live verification, accessibility and gates

| Check | Proof | Result |
| --- | --- | --- |
| C18 | `measurements.json` | 12 states (3 pages × 2 widths × 2 palettes): every in-scope field measures its token height (36/44); default buttons 36/44, two small action buttons 28/36 (a header/footer `dcf-app-menu-footer` button is display-hidden at 390 with height 0); `scrollWidth === clientWidth` at all states |
| C19 | `keyboard.json`, `axe.json`, `stories.json`, `form-field.directive.spec.ts` | text inputs/password/textarea/file input: `focus:outline-hidden` + primary border + 3px ring; select and multi-select combobox triggers: `focus:outline-hidden` + primary border + 3px ring (multi-select transitions in ~150ms; measured after settling); buttons: 2px white + 2px primary ring (no outline); checkbox/radio/password toggle/multi-select remove: solid outline (radio/multi-select remove only outline); terminal approval buttons/question submit/cancel: solid 2px outline; terminal input: ring + primary border. One indicator per control. Axe: `/features/form-elements` 0 critical/serious in all 4 states; list pages have pre-existing serious findings in untouched markup (`aria-prohibited-attr` on `.dcf-menu-separator-collapsed` in the app menu, `nested-interactive` on `ion-item` list rows — templates untouched by this task) — no new violation introduced |
| C20 | `npm run storybook:build` + walk | `Storybook build completed successfully`; input-field and password-field story arg descriptions describe the token formulas; terminal/progress/list-item/select stories render in the built Storybook |
| C21 | gates | see REPORT.md gate results: full suite, tsc spec/lib, lint, check:lib-css, DESIGN.md lint/export, storybook build |
| C22 | `git ls-files` check | `no tracked screenshots` |

## Reference Map (frontend rules)

- **Analog:** `src/assets/theme/variables.scss:119-128,314-320` (base tokens, derived unlayered-
  scale, narrow/touch media query), `src/lib/components/form-elements/input-field/theme.ts:58-62`
  (three-formula size map), `src/lib/components/button/theme.ts:111-121` (size + round shape),
  `src/assets/theme/overrides/ionic.scss:342-343,481,558-566,701` (Ionic token consumption).
- **Kit/tokens used:** `--dcf-control-height`, `--dcf-font-size`, derived `--text-xs…xl`,
  `buttontheme`/`inputFieldTheme`/`searchbarTheme` size maps, `selectTheme`/`multiSelectTheme`
  base/trigger, `pinTheme.box`, `fileInputTheme.input`, `datePickerTheme.control`/
  `timePickerTheme.control`, `emptyStateTheme.actionButton`, `themeToggleTheme.base`/
  `langToggleTheme.full|icon`, terminal approval/question/surface themes, `progressTheme.innerLabel`.
- **Skills loaded:** `decaf-angular-styling`, `decaf-angular-component`, `decaf-angular-testing`,
  `decaf-angular-storybook`, `skt-code-documenter` (documentation contract), browser tooling
  skills (`browser-harness`, `playwright-cli`) — the Playwright script used the project's
  installed `playwright` + `@axe-core/playwright`.

## Frontend quality checklist

- [x] Tokens only: no new literal colours or sizes; all new boxes/font sizes read tokens/scale.
- [x] Dark palette checked at 1280/390 on form-elements, model and list pages and terminal stories.
- [x] Labels/copy unchanged (sizing/typography only).
- [x] Accessibility: one visible focus indicator per control kind (keyboard walk); target sizes
      36px desktop / 44px narrow (>= 24px); axe critical/serious: none new.
- [x] Horizontal overflow: none at 1280/390, light/dark.
- [x] Before/after screenshots saved under the git-ignored shots folder (none committed).
- [x] Stories renderable; `storybook:build` exit 0.
- [x] Empty-state action button (28/36/48 desktop, 36/44/56 narrow) and modal lightbox close
      (36×36 / 44×44) measured in Storybook (`stories-extra.json`).
- [x] Kit finding flagged for review: the `agent-chat` spec target-size regex was updated to
      accept the token-height classes (`src/agent/**` is on the owner out-of-scope list; see
      REPORT.md `DECISION FLAGGED FOR REVIEW`).
