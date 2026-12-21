# Control size and font tokens checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`; `npm run check:lib-css`
Run unit: `npm run test:fast -- --include='lib/tokens.spec.ts' --include='lib/components/button/button.component.spec.ts' --include='lib/components/searchbar/searchbar.component.spec.ts' --include='lib/components/empty-state/empty-state.component.spec.ts' --include='lib/components/form-elements/**/*.spec.ts' --include='lib/components/modal/modal.component.spec.ts' --include='lib/components/utils/**/*.spec.ts' --include='lib/components/list/list.component.spec.ts' --include='lib/components/progress/progress.component.spec.ts' --include='lib/directives/form-field/form-field.directive.spec.ts' --include='terminal/**/*.spec.ts'`
Run full: `npm run test:fast`
Run css: `npm run check:lib-css`
Run design: `npx @google/design.md lint DESIGN.md`
Run design-export: `npx @google/design.md export --format css-tailwind DESIGN.md`
Run storybook: `npm run storybook:build`
Run screenshots: `test -z "$(git ls-files 'workdocs/ai/specs/features/control-size-tokens/*.png' 'workdocs/ai/specs/features/control-size-tokens/**/*.png' 'workdocs/ai/reports/control-tokens-shots/*.png')" && echo "no tracked screenshots"`
Plan: `workdocs/ai/specs/features/control-size-tokens/plan.md`

22 checks in 5 slices · 2 one-way doors · 0 open, of which 0 block

Note: `vitest` prints one `✓ for-angular-app <spec>` line per file; `run unit` proofs name that line. The
`browser` proofs run on the dev server (`npm start`, port 8110, reuse if up) or the Storybook dev server
(`npm run storybook`, reuse if up) and save screenshots under `workdocs/ai/reports/control-tokens-shots/`
(never committed).

## Checks

### S1 - Base tokens and derived type scale

**C1** - `:root` declares `--dcf-control-height: 2.25rem`, `--dcf-font-size: 0.875rem` and the five `--text-*` steps as `calc(var(--dcf-font-size) ± …)` with px comments and no literal derived px value (AC 1)
Proof: run unit | ✓ for-angular-app src/lib/tokens.spec.ts
Proof: browser - at 1280px read `getComputedStyle(document.documentElement)`: `--dcf-control-height` is `2.25rem`, `--dcf-font-size` is `0.875rem`, and the computed `font-size` of `text-xs`/`text-sm`/`text-base`/`text-lg`/`text-xl` elements is 12/14/16/17/21px

**C2** - The `(max-width: 767.98px), (pointer: coarse)` media query overrides `--dcf-control-height: 2.75rem` and `--dcf-font-size: 1rem` (AC 2)
Proof: run unit | ✓ for-angular-app src/lib/tokens.spec.ts
Proof: browser - at 390px read the same computed root tokens: `2.75rem` and `1rem`, and the five text utilities compute 14/16/18/19/23px

**C3** - The derived `--text-*` are unlayered `:root` declarations that win over Tailwind's `@layer theme`, `text-2xl` stays Tailwind's default, and the committed generated CSS matches a fresh compile (AC 3)
Proof: run unit | ✓ for-angular-app src/lib/tokens.spec.ts
Proof: browser - a `text-2xl` element computes 24px at both widths and `.text-sm` resolves through `var(--text-sm)` in the loaded stylesheet
Proof: run css | All committed generated CSS matches its sources.

**C4** - A consumer override of `--dcf-control-height` on `:root` or an ancestor resizes controls (48px for `3rem`); a `:root` `--dcf-font-size: 1rem` makes `text-sm` 16px; a scoped `--text-sm: 1.25rem` makes text 20px; the contract is documented in `DESIGN.md` (AC 4)
Proof: browser - inject `style` overrides on the live page and read computed `height`/`font-size` of a token button and a `text-sm` element for each of the three modes
Proof: walk - read the override contract section of `DESIGN.md` against AC 4

**C5** - `--text-theme-xs: 12px` and `--text-theme-sm: 14px` keep their current values in `src/tailwind.theme.css` (AC 5)
Proof: run unit | ✓ for-angular-app src/lib/tokens.spec.ts

**C6** - `DESIGN.md` documents the control-height front-matter tokens, the tokens, the derived scale and the override contract, and both DESIGN.md commands exit 0 (AC 6)
Proof: run design | "errors": 0,
Proof: run design | "warnings": 0,
Proof: run design-export | @theme {
Proof: walk - open `DESIGN.md` and read the typography and layout sections against AC 6

### S2 - Fields, buttons and terminal controls

**C7** - `buttonTheme`, `inputFieldTheme` and `searchbarTheme` size maps use the default/small/large formulas, no derived `--dcf-control-height-sm`/`-lg` root variable exists, and no `h-9`/`h-10`/`h-11`/`h-14` literal remains in those size maps (AC 7)
Proof: run unit | ✓ for-angular-app src/lib/tokens.spec.ts

**C8** - A round `DcfButtonComponent` renders the `--dcf-control-height` square whatever its `size` input and its size classes are not applied (AC 8)
Proof: run unit | ✓ for-angular-app src/lib/components/button/button.component.spec.ts
Proof: browser - a round header button measures 36x36px at 1280px and 44x44px at 390px

**C9** - `select` trigger, `multi-select` base, `multi-input` row, `pin` box, `file-input` input, and the `date-picker` (including the visible flatpickr `altInput`) and `time-picker` inputs render at `--dcf-control-height`; both pickers render the `control` slot on form and standalone branches (AC 9)
Proof: run unit | ✓ for-angular-app src/lib/components/form-elements/input-field/input-field.component.spec.ts
Proof: run unit | ✓ for-angular-app src/lib/components/form-elements/select/select.component.spec.ts
Proof: run unit | ✓ for-angular-app src/lib/components/form-elements/multi-select/multi-select.component.spec.ts
Proof: run unit | ✓ for-angular-app src/lib/components/form-elements/multi-input/multi-input.component.spec.ts
Proof: run unit | ✓ for-angular-app src/lib/components/form-elements/pin/pin.component.spec.ts
Proof: run unit | ✓ for-angular-app src/lib/components/form-elements/file-input/file-input.component.spec.ts
Proof: run unit | ✓ for-angular-app src/lib/components/form-elements/date-picker/date-picker.component.spec.ts
Proof: run unit | ✓ for-angular-app src/lib/components/form-elements/time-picker/time-picker.component.spec.ts
Proof: browser - on `/features/form-elements` at 1280px and 390px measure every field control (including the visible date and time inputs) at 36px and 44px

**C10** - The theme and language toggles, the empty-state action button and the modal lightbox close derive their box from `--dcf-control-height`; alert/toast close buttons and field clear/chevron icon affordances keep their compact sizes (AC 10)
Proof: run unit | ✓ for-angular-app src/lib/components/utils/theme-toggle/theme-toggle-button.component.spec.ts
Proof: run unit | ✓ for-angular-app src/lib/components/utils/lang-toggle/lang-toggle-button.component.spec.ts
Proof: run unit | ✓ for-angular-app src/lib/components/empty-state/empty-state.component.spec.ts
Proof: run unit | ✓ for-angular-app src/lib/components/modal/modal.component.spec.ts
Proof: browser - header toggles measure 36x36px at 1280px and 44x44px at 390px; the empty-state action button and a lightbox modal close button measure 36px/44px

**C11** - Ionic list rows set `--min-height: calc(var(--dcf-control-height) + 0.5rem)`, action and select popover items set `--min-height: var(--dcf-control-height)`, and `ion-select.dcf-select` sets `min-height: var(--dcf-control-height)` with zero vertical padding (AC 11)
Proof: run unit | ✓ for-angular-app src/lib/tokens.spec.ts
Proof: browser - on `/demos/categories` read an `ion-item.dcf-list-item` box height (44px at 1280px, 52px at 390px); on `/features/form-elements` read the `ion-select.dcf-select` box and a select popover item height (36px/44px); open the list action popover and read an item height (36px/44px)

**C12** - Terminal approval buttons, the terminal question input and its buttons render at `var(--dcf-control-height)` (AC 12)
Proof: run unit | ✓ for-angular-app src/terminal/components/terminal-approval/terminal-approval.component.spec.ts
Proof: run unit | ✓ for-angular-app src/terminal/components/terminal-question/terminal-question.component.spec.ts
Proof: browser - open `Libraries/Terminal/Approval` and `Libraries/Terminal/Question` in Storybook at 1280px and 390px and measure the buttons and the question input at 36px/44px

### S3 - Fonts follow the derived scale

**C13** - `text-xs`/`text-sm`/`text-base`/`text-lg`/`text-xl` compute 12/14/16/17/21px at desktop and 14/16/18/19/23px at narrow/touch; `text-2xl` stays 1.5rem (AC 13)
Proof: run unit | ✓ for-angular-app src/lib/tokens.spec.ts
Proof: browser - measure one element of each class at 1280px and 390px on `/features/form-elements` and `text-2xl` on `/demos/categories`

**C14** - No fixed font-size text declaration remains under `src/lib`, `src/terminal` or `src/assets/theme` except the `ion-icon` glyph size and commented-out CSS; the terminal `text-[11px]`, progress `text-[10px]` and apexcharts tooltip title use the `text-xs`/`var(--text-xs)` scale (AC 14)
Proof: run unit | ✓ for-angular-app src/lib/tokens.spec.ts
Proof: run unit | ✓ for-angular-app src/lib/components/progress/progress.component.spec.ts
Proof: run unit | ✓ for-angular-app src/terminal/components/terminal-surface/terminal-surface.component.spec.ts
Proof: browser - read the terminal approval chip/term and the progress inside label computed font sizes (12px desktop, 14px narrow)

**C15** - Component READMEs and JSDoc that named removed fixed sizes describe the token formulas, and the date/time picker `theme.ts` JSDoc describes `control` on its own `@property` line after the complete `inputWrap` description (AC 15)
Proof: walk - open the button, input-field, searchbar, select, empty-state, theme-toggle, lang-toggle, list and date/time-picker READMEs and both picker `theme.ts` JSDoc blocks against AC 15

### S4 - List search alignment and documentation

**C16** - The demo model page no longer passes `[searchbarHeight]="'40px'"`; on `/model/CategoryModel` and `/demos/categories` at 1280px and 390px in light and dark the searchbar shell and Create button share the same height and align within 1px at 1280px, stacking without clipping at 390px (AC 16)
Proof: run unit | ✓ for-angular-app src/lib/components/list/list.component.spec.ts
Proof: browser - measure the shell and the Create button boxes on both pages at both widths in both palettes and compare top/bottom/height

**C17** - `searchbarHeight` JSDoc, the `list.component.scss` comment and the `list/README.md` example reference `--dcf-control-height` instead of `h-11`/`h-10` (AC 17)
Proof: walk - open `src/lib/components/list/list.component.ts`, `list.component.scss` and `list/README.md` against AC 17

### S5 - Live verification, accessibility and gates

**C18** - On `/features/form-elements` and `/model/CategoryModel` at 1280px and 390px in light and dark every in-scope control measures its token height and the document does not scroll horizontally (AC 18)
Proof: browser - measure the controls and assert `document.documentElement.scrollWidth === document.documentElement.clientWidth` at both widths and both palettes
Proof: run unit | ✓ for-angular-app src/lib/components/searchbar/searchbar.component.spec.ts

**C19** - Keyboard focus keeps exactly one visible indicator per control kind and no new axe-core critical or serious violation appears on the measured pages (AC 19)
Proof: browser - run `@axe-core/playwright` over `/features/form-elements`, `/model/CategoryModel` and `/demos/categories` in both palettes and tab through field, button, select and terminal controls reading the focus indicator styles
Proof: run unit | ✓ for-angular-app src/lib/directives/form-field/form-field.directive.spec.ts

**C20** - The changed component stories stay renderable, the Storybook build exits 0, and the input-field/password-field story arg descriptions describe the token formulas (AC 20)
Proof: run storybook | Storybook build completed successfully
Proof: walk - open `src/stories/input-field.stories.ts` and `src/stories/password-field.stories.ts` and the changed component stories against AC 20

**C21** - The regression suite passes, tokens.spec asserts the tokens/scale/placement/size maps, and the full test script, type checks, lint, generated CSS check, DESIGN.md lint and Storybook build all exit 0 (AC 21)
Proof: run unit | ✓ for-angular-app src/lib/tokens.spec.ts
Proof: run full | Test Files passed
Proof: run design | "errors": 0,
Proof: run css | All committed generated CSS matches its sources.
Proof: run storybook | Storybook build completed successfully

**C22** - No screenshot is committed to git; browser evidence lives under `workdocs/ai/reports/control-tokens-shots/` and text evidence under the spec `evidence/` folder (AC 22)
Proof: run screenshots | no tracked screenshots

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| tokens (8) | `--dcf-control-height` C1 · `--dcf-font-size` C1 · `--text-xs` C1 · `--text-sm` C1 · `--text-base` C1 · `--text-lg` C1 · `--text-xl` C1 · narrow/touch media query C2 | - |
| size presets (3) | small C7 · default C7 · large C7 | - |
| in-scope fields (9) | input-field C9 · searchbar C9 · select C9 · multi-select C9 · multi-input C9 · pin C9 · file-input C9 · date-picker C9 · time-picker C9 | - |
| token-driven buttons (4) | theme toggle C10 · lang toggle C10 · empty-state action C10 · modal lightbox close C10 | - |
| ionic rows and popovers (4) | list row C11 · action popover item C11 · select popover item C11 · ion-select trigger C11 | - |
| terminal controls (2) | approval buttons C12 · question input and buttons C12 | - |
| fixed font declarations (5) | terminal approval chip C14 · terminal approval term C14 · terminal surface itemKind C14 · progress innerLabel C14 · apexcharts tooltip title C14 | - |
| one-way doors (2) | public token contract C1 · small/large formulas in component classes C7 | - |
| widths and palettes (4) | 1280 light C18 · 1280 dark C18 · 390 light C18 · 390 dark C18 | - |
| browser override modes (3) | root `--dcf-control-height` C4 · scoped `--dcf-control-height` C4 · root `--dcf-font-size` C4 | - |
| docs and generated assets (4) | DESIGN.md lint C6 · DESIGN.md export C6 · check:lib-css C3 · storybook build C20 | - |
| baseline spec files (10) | tokens spec C1 · button spec C8 · searchbar spec C18 · form-elements specs C9 · empty-state spec C10 · toggles specs C10 · modal spec C10 · list spec C16 · progress spec C14 · terminal specs C12 | - |
| gates (6) | full suite C21 · tsc spec C21 · tsc lib C21 · lint C21 · check:lib-css C21 · storybook build C20 | - |

## Swept

- validation: C1, C2, C14 - the token formulas, the media query values and the replaced font-size declarations are asserted directly; no user input is parsed
- failure modes: C18 - controls keep their token box and the page stays overflow-free at 390px in both palettes
- idempotency: n/a - the change is declarative CSS tokens and Tailwind class strings, no side effects
- authorization: n/a - no authorization surface; tokens are CSS custom properties
- concurrency: n/a - no shared mutable state, stylesheet-only change
- data lifecycle: n/a - no persisted data (plan Shape: Data none - read only)
- dependency failure: n/a - no new dependency; existing Tailwind, flatpickr and Ionic only
- state transitions: C10, C19 - interactive component states (toggle, focus, clear) keep their behavior and indicator
- observability: n/a - no logging or metric requirement in this slice

## Handoff

- **Settled mid-build:** none
- **Dispatched:** none yet
- **Boundary:** none
- **Abandoned:** none
- **Walked:** implementer browser walk at the implementation head — dev server (`npm start`, 8110): `/features/form-elements`, `/demos/categories`, `/model/CategoryModel` at 1280px and 390px, light and dark; Storybook static build: `Libraries/Terminal/Approval`, `Libraries/Terminal/Question`, `For Angular/Progress` (Label inside), `For Angular/Form Elements/Input Field` (Sizes), `For Angular/List/List Item` (Popover Actions), `For Angular/Form Elements/Select` (Ionic `native=false`), `For Angular/Feedback/Empty State` (Sizes), `For Angular/Modal` (Light Box). Evidence and measurements in `evidence/index.md`.
