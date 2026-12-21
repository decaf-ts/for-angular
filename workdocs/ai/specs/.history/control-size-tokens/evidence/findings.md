# Planner findings — control size and font tokens

Read at branch `DECAF-26_control-size-tokens`, task base `622199a5`, planner HEAD `d47eeced`
(unreviewed first pass on the branch; the feature diff is `git diff 622199a5..HEAD`).
Every line reference below comes from a file opened in this run.

## Code trace

### Base tokens (first pass, present at `d47eeced`)

- `src/assets/theme/variables.scss:119-128` — `:root` declares `--dcf-control-height: 2.25rem`
  (36px), `--dcf-font-size: 0.875rem` (14px), and the unlayered derived Tailwind text scale:
  `--text-xs: calc(var(--dcf-font-size) - 0.125rem)`, `--text-sm: var(--dcf-font-size)`,
  `--text-base: calc(var(--dcf-font-size) + 0.125rem)`,
  `--text-lg: calc(var(--dcf-font-size) + 0.1875rem)`,
  `--text-xl: calc(var(--dcf-font-size) + 0.4375rem)`. Every value carries its px comment.
- `src/assets/theme/variables.scss:314-320` — `@media (max-width: 767.98px), (pointer: coarse)`
  overrides `--dcf-control-height: 2.75rem` (44px) and `--dcf-font-size: 1rem` (16px).
- `src/tailwind.theme.css:27-72` — `@theme` still holds the Tailwind defaults and the custom
  compact levels `--text-theme-xs: 12px` / `--text-theme-sm: 14px` (lines 68-71); it is unchanged
  by the first pass. `text-2xl` and above are Tailwind defaults, untouched.
- `DESIGN.md:79-80,133,139` — first pass documents `control-height: 2.25rem`,
  `control-height-touch: 2.75rem`, the derived type scale and the control-height sentence.
  `npx @google/design.md lint DESIGN.md` at HEAD: 0 errors, 0 warnings, 1 info, exit 0.

### Heights (first pass)

- `src/lib/components/button/theme.ts:114-119` — size map `default: h-(--dcf-control-height)`,
  `small: h-[calc(var(--dcf-control-height)-0.5rem)]`,
  `large: h-[calc(var(--dcf-control-height)+0.75rem)]`; `shape.round:
  rounded-full w-(--dcf-control-height) h-(--dcf-control-height) p-0 text-sm`.
- `src/lib/components/button/button.component.ts:260-262` — `shape === 'round'` skips the size
  slot ("A round button is always the default square; the shape slot carries its whole box").
- `src/lib/components/form-elements/input-field/theme.ts:58-62` — same three formulas with
  `text-sm leading-5` / `text-base leading-6`.
- `src/lib/components/searchbar/theme.ts:60-62` — same three formulas for the shell; input text
  classes unchanged.
- `src/lib/components/form-elements/file-input/theme.ts:55` — `h-(--dcf-control-height)`.
- `src/lib/components/form-elements/multi-input/theme.ts:84` — `row` `h-(--dcf-control-height)`.
- `src/lib/components/form-elements/multi-select/theme.ts:107` — `min-h-(--dcf-control-height)
  py-0.5`.
- `src/lib/components/form-elements/select/theme.ts:101` — trigger
  `min-h-(--dcf-control-height) py-0!`.
- `src/lib/components/form-elements/pin/theme.ts:144` — box `size-(--dcf-control-height)`.
- `src/lib/components/form-elements/date-picker/theme.ts:18-20,58` and
  `src/lib/components/form-elements/time-picker/theme.ts:18-20,58` — new `control` slot
  `h-(--dcf-control-height) py-0!` appended on both branches of the input. The first pass
  inserted the `@property {string} control` JSDoc line inside the `inputWrap` description
  (broken JSDoc: lines 18-20).
- `src/assets/theme/overrides/ionic.scss:343` — `ion-item.dcf-list-item --min-height:
  calc(var(--dcf-control-height) + 0.5rem)` (base + 0.5rem = 44px desktop, 52px touch);
  `:481` action popover `ion-item --min-height: var(--dcf-control-height)`; `:565`
  `ion-select.dcf-select min-height: var(--dcf-control-height)` with `--padding-top/bottom: 0`
  (`:558-559`); `:701` select popover `ion-item --min-height: var(--dcf-control-height)`.
- `src/terminal/components/terminal-approval/theme.ts:98-104` and
  `src/terminal/components/terminal-question/theme.ts:99-106` — terminal buttons and the
  question input carry `h-(--dcf-control-height)` (removing the fixed `py-[7px]`/`py-2`).

### Fonts (first pass)

- Replaced with `var(--text-*)` / `text-xs|sm|base`: `src/assets/theme/externals/ng-diagram.scss:97`,
  `src/assets/theme/overrides/apexcharts.scss:67`, `src/assets/theme/overrides/ionic.scss:367,463,486,504,566,704`,
  `src/lib/components/file-upload/file-upload.component.scss:7,28,42,49`,
  `src/lib/components/filter/filter.component.scss:150,172,178,196,265`,
  `src/lib/components/form-elements/error-message/error.component.scss:11`,
  `src/lib/components/layout/grid/grid.component.scss:17`,
  `src/lib/components/layout/layout.component.scss:31`,
  `src/lib/components/list/list.component.scss:113`,
  `src/terminal/components/terminal-approval/theme.ts:76-104`,
  `src/terminal/components/terminal-question/theme.ts:78-106`,
  `src/terminal/components/terminal-surface/theme.ts:79-98`.
- Remaining fixed font-size text declarations at HEAD (grep over `src/lib`, `src/terminal`,
  `src/assets`):
  - `src/terminal/components/terminal-approval/theme.ts:82` (`chip` `text-[11px]`),
    `:87` (`term` `text-[11px]`);
  - `src/terminal/components/terminal-surface/theme.ts:90` (`itemKind` `text-[11px]`);
  - `src/lib/components/progress/theme.ts:87` (`innerLabel` `text-[10px]`);
  - `src/assets/theme/overrides/apexcharts.scss:61` (`.apexcharts-tooltip-title`
    `font-size: 10px !important`);
  - `src/lib/components/filter/filter.component.scss:223` `ion-icon { font-size: 1.25rem }` is
    icon glyph sizing, not text; `src/lib/components/modal/modal.component.scss` hits are
    commented-out migrated CSS.
- `src/tailwind.theme.css:68-71` — `--text-theme-xs: 12px` / `--text-theme-sm: 14px` (compact
  levels). Used by `menu` (`src/lib/components/menu/theme.ts:85,100,104`, `tailwind.theme.css:166`),
  `card`, `badge`, `link`, `text`, `add-properties` and `src/builders/dashboard/theme.ts`.
  The side menu (`imenu`, out of scope) sits on the menu component.

### Exact-size overrides that still pin a fixed box (buttons / fields audit)

- `src/lib/components/utils/theme-toggle/theme.ts:22` — `base: '!p-0 !w-10 !h-10 ...'` pins the
  theme toggle to 40px; `src/lib/components/utils/lang-toggle/theme.ts:23-24` — `full: 'h-10 ...'`
  and `icon: '!p-0 !w-10 !h-10 ...'` pin it to 40px. Both render `ngx-decaf-button` with the
  default round shape (`theme-toggle-button.component.html:1-6`, `lang-toggle-button.component.html:2-8`).
  `src/lib/components/utils/theme-toggle/README.md:36` and
  `src/lib/components/utils/lang-toggle/README.md:44` document the `!w-10 !h-10` overrides.
- `src/lib/components/empty-state/theme.ts:39-43` — `actionButton.small: 'h-auto min-h-[34px]'`,
  `default: 'h-auto min-h-10'`, `large: 'h-auto'`; pinned by
  `src/lib/components/empty-state/empty-state.component.spec.ts:277-278` and documented in
  `src/lib/components/empty-state/README.md:51-53,67`. `min-h-10` keeps default buttons at 40px
  on desktop despite the button theme's 36px token.
- `src/lib/components/modal/modal.component.html:89` — lightbox/transparent close button
  `className` pins `h-9! w-9!` (36px on every viewport).
- `src/lib/components/alert/theme.ts:110-111` and `src/lib/components/toast/theme.ts:78,80` —
  close buttons pin `!h-8 !w-8` (32px) with `-mx-1.5 -my-1.5`; micro icon affordances.
- Inline clear/chevron affordances keep fixed icon sizes: `input-field/theme.ts:64` (`size-7`),
  `select/theme.ts:127` (`size-7`), `date-picker/theme.ts:60` and `time-picker/theme.ts:60`
  (`size-7`), `multi-select/theme.ts:125` (`h-6 w-6`), `searchbar/theme.ts:58` (`size-6`).
- `src/lib/components/form-elements/select/theme.ts:114` — dropdown filter input `min-h-8`
  (32px, compact search inside the panel).
- Out of scope per owner: imenu, textarea/checkbox/radio/range heights, entry points gen-ui,
  harness-ui, files, slots, agent, crud-field `size` forwarding.

### The list search bar 5px offset

- `src/app/pages/model/model.page.html:40` still passes `[searchbarHeight]="'40px'"` to
  `ngx-decaf-list` (stale: tuned for the old `h-10` 40px create button).
- `src/lib/components/list/list.component.scss:8-19` caps the searchbar inner shells with
  `max-height: var(--dcf-control-height); margin-top: -1px;` (the comment on line 9 still says
  `(h-11)`). `list.component.html:20-30` binds `[style.height]="searchbarHeight() || null"` on
  the searchbar host.
- `list.component.scss:44-56` keeps `align-self: flex-end` on `ngx-decaf-button.dcf-list-create`
  in the desktop row too (`.dcf-list-actions` is a row with `align-items: center` at
  `min-width: 768px`).
- Live measurement on the dev server at `d47eeced` (Playwright):
  - `/model/CategoryModel` 1280px: searchbar host 40px tall (`191..231`), shell 36px
    (`190..226`, top-aligned through `margin-top: -1px`), create button 36px (`195..231`,
    bottom-aligned through `align-self: flex-end`) → shell top sits 5px above the button top
    and its bottom 4px above the button bottom. 390px: host fixed at 40px while the shell is
    44px (`194..238`) and the create button 44px (`247..291`, stacked column with 12px gap).
  - `/demos/categories` 1280px (no `searchbarHeight`): shell 36px `123.5..159.5`, create button
    36px `124..160` → aligned within 0.5px; root `--dcf-control-height` `2.25rem`.
- Base comparison from the base files: at `622199a5`, `searchbarTheme.size.default` was `h-11`
  (44px) clipped by the list's old `max-height: 40px` to 40px and the create button was
  `buttonTheme.size.default: h-10` (40px) → both 40px tall, no 5px gap. The gap is introduced by
  the first pass (control height 36px) while the model page still passes 40px. **Root cause:
  the stale `[searchbarHeight]="'40px'"` in the demo model page plus the list's bottom-aligned
  create button.**
- `src/lib/components/list/README.md:29` shows `[searchbarHeight]="'40px'"` in the consumer
  example; `src/lib/components/list/list.component.ts:171-178` documents `searchbarHeight`
  against the removed `h-11` / `h-10` sizes.

### Consumer override contract (verified by experiment)

- CSS custom properties compute `var()` at the element where they are declared (Playwright
  `setContent` test): with `:root { --dcf-font-size: 0.875rem; --text-sm: var(--dcf-font-size) }`,
  a `.scope { --dcf-font-size: 1.5rem }` does **not** change `--text-sm` inside the scope
  (still `0.875rem`); a scoped `--text-sm: 1.25rem` does. Scoped `--dcf-control-height: 3rem`
  does work because components read the variable directly (`height: var(--dcf-control-height)`
  measured 48px). So the contract is: `--dcf-control-height` overrides at `:root` or any
  ancestor; `--dcf-font-size` overrides at `:root` (or override `--text-*` at the scope).
- Tailwind `@theme` experiment with the installed tailwindcss v4.3.5:
  - custom `@theme { --text-sm: var(--dcf-font-size) }` overrides Tailwind's default
    `--text-sm` and emits the runtime variable; a consumer `@theme { --text-sm: 2rem }` after
    the import wins within `@layer theme`;
  - without `static`, Tailwind prunes unused theme variables (only `--text-sm` was emitted when
    only `text-sm` was used); `@theme static` emits all five;
  - the repository gotcha holds in the demo app: `core.css` (prebuilt) is loaded after the live
    Tailwind compile, so prebuilt `@layer theme` rules win over the live compile's rules of the
    same specificity. `src/assets/main.scss:13` (core.css `@use`) loads before
    `src/assets/main.no-core.scss` (`@use "./theme/variables.scss"`), and `variables.scss` is
    unlayered so it beats every `@layer theme` value.
- `src/lib/tokens.spec.ts:449-467` (first pass) pins the unlayered placement:
  `expect(variables).not.toMatch(/^\s*@layer/m)`.

### Baseline gates (planner, at `d47eeced`)

- Scoped suite (one call, 43 spec files covering `tokens.spec.ts`, button, searchbar,
  form-elements/**, list, filter, empty-state, modal, utils/**, layout/**, structure/**,
  file-upload/**, theme-contract, theme-regression, terminal/**):
  `Test Files 43 passed (43)`, `Tests 977 passed (977)`, 12.38 s.
- `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` — exit 0.
- `npx tsc -p tsconfig.spec.json --noEmit` — exit 0.
- `rtk proxy npm run lint` — `All files pass linting.`
- `npm run check:lib-css` — all three committed generated assets match their sources.
- `npx @google/design.md lint DESIGN.md` — 0 errors, 0 warnings, exit 0.
- Dev server at `localhost:8110` was up and serving the branch when the planner measured; it
  was stopped after. Live checks in `checks.md` rebuild/start it (`npm start`, port 8110).
- Full suite, `build:lib` and Storybook not run by the planner (not local to one area: the
  change touches shared theme files, so the full suite belongs to the implementer/reviewer at
  the final head).
