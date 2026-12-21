# Control size and font tokens

**Approved**: 2026-12-21 - user: "Consumers get sensible sizes without doing anything; they can change them by overriding global tokens. `--dcf-control-height`: 2.25rem (36px); 2.75rem (44px) on `(max-width: 767.98px), (pointer: coarse)`. small = base - 0.5rem, large = base + 0.75rem, computed in the component classes, not in derived root variables. `--dcf-font-size`: 0.875rem (14px); 1rem (16px) on the same media query. `--text-xs/sm/base/lg/xl` derived from it (-0.125, 0, +0.125, +0.1875, +0.4375 rem). text-2xl and above unchanged. rem values, with px only as comments. Fields, buttons, list rows (min-height base + 0.5rem), action popover items and terminal controls follow the tokens; fonts follow the scale (fixed font-size text declarations replaced)." (team mode: plan review waived; verification is the team reviewer's)

## Problem

Today the library's control boxes and type sizes are scattered fixed literals: `h-9`/`h-10`/`h-11`/`h-14` classes in each component's `theme.ts`, `min-height: 2.5rem` / `2.25rem` / `2.625rem` in `ionic.scss`, `h-10` in the theme/lang toggles and the empty-state action button, `h-9! w-9!` on the modal lightbox close, and fixed `font-size` values (`0.875rem`, `0.75rem`, `13px`, `11px`, `10px`, `0.925rem`, `1.05rem`) across component stylesheets, terminal themes and Ionic overrides. A consumer who wants smaller or larger controls or type cannot change them without overriding every component one by one, and the narrow/touch breakpoint cannot enlarge targets across the library at all. The first pass on the branch (`d47eeced`) already introduced the two base tokens, the derived text scale and most height replacements, but it is not reviewed, leaves fixed overrides pinning some buttons and micro text, breaks the model page's search alignment, and carries a broken JSDoc block in the date and time picker themes.

When this ships, a consumer gets 36px controls and a 14px type scale on desktop, 44px controls and a 16px base on narrow or touch screens, and can resize the whole library by overriding `--dcf-control-height` / `--dcf-font-size`; every in-scope field, button, list row, popover item and terminal control reads the tokens, and every fixed font-size text declaration reads the derived scale.

## Shape

Reuse the existing `theme.ts` class maps and the single global token sheet (`src/assets/theme/variables.scss`) instead of adding a second sizing layer; the two base tokens and their media query are the only source of truth, and every size preset computes its height with a `calc(var(--dcf-control-height) ± …)` utility in the component class string. Every rule that changes a rendered box or font size runs in a Tailwind utility (`h-(--dcf-control-height)`, `min-h-(--dcf-control-height)`, `size-(--dcf-control-height)`, `text-xs`…`text-xl`), an SCSS `var(--dcf-*)` declaration or an Ionic custom property that the repo's Vitest specs and browser measurements can reach.

1. `src/assets/theme/variables.scss` (exists) - declares `--dcf-control-height: 2.25rem` (36px), `--dcf-font-size: 0.875rem` (14px) and the unlayered derived `--text-xs/sm/base/lg/xl` steps on `:root`; the `(max-width: 767.98px), (pointer: coarse)` media query raises them to `2.75rem` (44px) and `1rem` (16px).
2. Component `theme.ts` class maps (exists) - `button`, `searchbar`, `input-field`, `file-input`, `multi-input`, `multi-select`, `select`, `pin`, `date-picker` and `time-picker` express heights through `--dcf-control-height`; size presets compute `small` = base - 0.5rem and `large` = base + 0.75rem inside the class strings; text utilities read the derived scale.
3. `src/assets/theme/overrides/ionic.scss` (exists) - Ionic shadow parts read the tokens: list rows `calc(var(--dcf-control-height) + 0.5rem)`, action and select popover items `var(--dcf-control-height)`, the `ion-select` trigger `min-height: var(--dcf-control-height)`.
4. Terminal component `theme.ts` maps (exists) - the approval and question controls read `--dcf-control-height` and `text-xs`/`text-sm`; remaining fixed `text-[11px]`/`text-[10px]` labels and `.apexcharts-tooltip-title` read the smallest scale step.
5. Buttons and toggles (exists) - `DcfButtonComponent` size and round-shape slots read the token; the theme/lang toggles, the empty-state action button and the modal lightbox close drop their fixed `h-10`/`min-h-10`/`h-9!` pins; the list searchbar and create button align once the stale `[searchbarHeight]="'40px'"` override is removed from the demo model page.

```mermaid
sequenceDiagram
    participant CSS as variables.scss (exists)
    participant TW as theme.ts class maps (exists)
    participant ION as ionic.scss (exists)
    participant B as Browser
    CSS->>CSS: 1. --dcf-control-height / --dcf-font-size + derived --text-*
    CSS->>B: computed custom properties at :root or media query
    TW->>B: 2. h-(--dcf-control-height), calc(...), text-xs..xl
    ION->>B: 3. Ionic --min-height / min-height from var(--dcf-control-height)
    B->>B: 4. rendered box and computed font size
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | `--dcf-control-height` and `--dcf-font-size` become the library-wide sizing tokens (new public CSS custom properties); `--text-xs..xl` become derived unlayered runtime variables; component size maps and Ionic `--min-height` values switch from fixed Tailwind sizes to token formulas |
| stored data | nothing to migrate - CSS tokens and component class maps only |
| readers | every consumer of `ngx-decaf-button`, form fields, searchbar, select/multi-select, pin, list rows, action/select popovers and terminal components renders the token sizes; `DESIGN.md`, component READMEs, stories and `src/assets/core.css` (generated) document or carry the new classes |

```mermaid
erDiagram
    ControlToken ||--o{ ComponentSizeMap : "feeds"
    FontToken ||--o{ TextScaleStep : "derives"
    TextScaleStep ||--o{ ComponentTheme : "sizes text"
```

Data: none - the change reads and emits no stored data; it defines CSS custom properties and Tailwind class strings.
New: nothing - read only.

## Surface

None - nothing consumed outside through a route or API. The public contract is the CSS custom-property surface named in `## Landing`.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| Public control-size and font-scale custom properties | `:root { --dcf-control-height: 2.25rem; /* 36px */ --dcf-font-size: 0.875rem; /* 14px */ --text-xs: calc(var(--dcf-font-size) - 0.125rem); --text-sm: var(--dcf-font-size); --text-base: calc(var(--dcf-font-size) + 0.125rem); --text-lg: calc(var(--dcf-font-size) + 0.1875rem); --text-xl: calc(var(--dcf-font-size) + 0.4375rem); }` and `@media (max-width: 767.98px), (pointer: coarse) { :root { --dcf-control-height: 2.75rem; --dcf-font-size: 1rem; } }` in `src/assets/theme/variables.scss` | Per-component fixed utilities (`h-11`, `h-10`, `h-9`, `h-14`) and fixed font declarations - every consumer would restyle each control to resize the library and the narrow/touch media query could not resize it from one token |
| Derived small/large heights stay in the component class strings | `h-[calc(var(--dcf-control-height)-0.5rem)]` (small) and `h-[calc(var(--dcf-control-height)+0.75rem)]` (large) in each component `theme.ts`; no `--dcf-control-height-sm` / `-lg` root variables | Derived root variables (`--dcf-control-height-sm`, `--dcf-control-height-lg`) - the owner explicitly chose component-computed formulas so overriding the base token alone drives every preset |

- Nothing else in this change is hard to reverse; the `control` slot added to the date/time picker theme interfaces is internal (their `theme.ts` is not exported from a barrel; only the component classes are).

## Criteria

### S1: Base tokens and derived type scale (P1)

The two base tokens, the narrow/touch media query and the derived text scale exist once in the global token sheet and are documented.

**Acceptance Criteria**

1. The `:root` block of `src/assets/theme/variables.scss` SHALL declare `--dcf-control-height: 2.25rem` (36px comment) and `--dcf-font-size: 0.875rem` (14px comment), plus `--text-xs: calc(var(--dcf-font-size) - 0.125rem)` (12px), `--text-sm: var(--dcf-font-size)` (14px), `--text-base: calc(var(--dcf-font-size) + 0.125rem)` (16px), `--text-lg: calc(var(--dcf-font-size) + 0.1875rem)` (17px) and `--text-xl: calc(var(--dcf-font-size) + 0.4375rem)` (21px), each value carrying its px comment and no derived px value in the declaration itself.
2. WHEN the viewport is at most 767.98px wide or the pointer is coarse THEN `:root` SHALL override `--dcf-control-height: 2.75rem` (44px) and `--dcf-font-size: 1rem` (16px) inside `@media (max-width: 767.98px), (pointer: coarse)`.
3. The five derived `--text-*` declarations SHALL be unlayered `:root` declarations that win over Tailwind's `@layer theme` defaults, leaving `text-2xl` and above at Tailwind's default values, and the committed `src/assets/core.css` SHALL match a fresh compile (`npm run check:lib-css`).
4. WHEN a consumer overrides `--dcf-control-height` on `:root` to `3rem` THEN rendered controls that use the token SHALL compute a 48px height; WHEN the same override is set on an ancestor element THEN the controls inside that subtree SHALL compute the scoped height; WHEN a consumer overrides `--dcf-font-size` on `:root` to `1rem` THEN `text-sm` SHALL compute 16px; and the documented contract SHALL state that a scoped font change overrides `--text-*` on that scope because custom properties resolve `var()` at the declaring element.
5. The compact theme levels `--text-theme-xs: 12px` and `--text-theme-sm: 14px` in `src/tailwind.theme.css` SHALL keep their current values.
6. The `DESIGN.md` file SHALL document `control-height: 2.25rem`, `control-height-touch: 2.75rem` in its front matter, the `--dcf-control-height` / `--dcf-font-size` tokens and the `--text-*` derivation and override contract in its prose, and `npx @google/design.md lint DESIGN.md` and `npx @google/design.md export --format css-tailwind DESIGN.md` SHALL exit 0.

### S2: Fields, buttons and terminal controls follow the tokens (P1)

Every in-scope control box reads `--dcf-control-height`, and the size presets compute small/large in the component classes.

**Acceptance Criteria**

7. The `size` maps of `buttonTheme`, `inputFieldTheme` and `searchbarTheme` SHALL render `default` at `var(--dcf-control-height)` (36px), `small` at `calc(var(--dcf-control-height) - 0.5rem)` (28px) and `large` at `calc(var(--dcf-control-height) + 0.75rem)` (48px) on desktop, and 44px, 36px and 56px under the narrow/touch media query, with no derived `--dcf-control-height-sm`/`-lg` root variable anywhere.
8. WHEN a `DcfButtonComponent` renders with `shape="round"` THEN its box SHALL be `w-(--dcf-control-height) h-(--dcf-control-height)` (a 36px desktop / 44px narrow circle) whatever its `size` input, and its `size` classes SHALL NOT be applied.
9. The `select` trigger, `multi-select` base, `multi-input` row, `pin` box, `file-input` input, `date-picker` input (including the visible flatpickr `altInput`) and `time-picker` input SHALL render at `var(--dcf-control-height)` (36px desktop / 44px narrow); the `date-picker` and `time-picker` `control` theme slot SHALL carry `h-(--dcf-control-height)` and be rendered on both form and standalone branches.
10. The theme toggle button, language toggle button (icon and full modes), empty-state action button (`h-auto` with the preset's `min-h`) and the modal lightbox close button SHALL derive their boxes from `--dcf-control-height` instead of the removed `!w-10 !h-10`, `h-10`, `min-h-10`, `min-h-[34px]` and `h-9! w-9!` pins; alert and toast close buttons and field clear/chevron icon affordances SHALL keep their compact icon sizes.
11. The list rows (`ion-item.dcf-list-item`) SHALL set `--min-height: calc(var(--dcf-control-height) + 0.5rem)` (44px desktop / 52px narrow); the `.dcf-actions-popover` and `.dcf-select-popover` items SHALL set `--min-height: var(--dcf-control-height)`; and the `ion-select.dcf-select` host SHALL set `min-height: var(--dcf-control-height)` with zero vertical padding.
12. The terminal approval buttons, the terminal question input and its buttons SHALL render at `var(--dcf-control-height)` (36px desktop / 44px narrow).

### S3: Fonts follow the derived scale (P1)

Fixed font-size text declarations are replaced by scale utilities or runtime variables, and the remaining micro labels use the smallest scale step.

**Acceptance Criteria**

13. WHEN the page renders at desktop width THEN an element with `text-xs`, `text-sm`, `text-base`, `text-lg` or `text-xl` SHALL compute 12px, 14px, 16px, 17px and 21px respectively; WHEN the viewport is at most 767.98px wide or the pointer is coarse THEN the same five utilities SHALL compute 14px, 16px, 18px, 19px and 23px; and a `text-2xl` element SHALL compute 1.5rem in both.
14. The fixed font-size text declarations under `src/lib`, `src/terminal` and `src/assets/theme` SHALL be replaced by the scale: the remaining `text-[11px]` in `terminal-approval/theme.ts` (`chip`, `term`) and `terminal-surface/theme.ts` (`itemKind`) and `text-[10px]` in `progress/theme.ts` (`innerLabel`) SHALL become `text-xs`, and `.apexcharts-tooltip-title` `font-size: 10px` SHALL become `var(--text-xs)`; only the `ion-icon` glyph size in `filter.component.scss:223` and the commented-out modal CSS SHALL stay literal.
15. The component READMEs and JSDoc that name removed fixed sizes (`h-9`/`h-11`/`h-14`, `h-10`, `h-34px`, `!w-10 !h-10`, `min-h-10`, `min-h-[34px]`) SHALL describe the token formulas; the `date-picker` and `time-picker` `theme.ts` JSDoc SHALL describe `control` as its own `@property` line after the complete `inputWrap` description.

### S4: List search alignment and documentation (P2)

The list searchbar and Create button align on the demo lists, and the stale size documentation is updated.

**Acceptance Criteria**

16. The demo model page (`src/app/pages/model/model.page.html`) SHALL stop passing `[searchbarHeight]="'40px'"`; WHEN `/model/CategoryModel` and `/demos/categories` render at 1280px and 390px in light and dark THEN the searchbar shell and the Create button SHALL share the same height and align within 1px at 1280px and stack without clipping at 390px.
17. The `searchbarHeight` JSDoc in `list.component.ts`, the `list.component.scss` comment and the `list/README.md` consumer example SHALL reference `--dcf-control-height` instead of the removed `h-11`/`h-10` sizes.

### S5: Live verification, accessibility and gates (P1/P2)

The tokens hold on the real surface in both palettes and widths, and all gates are green at the head.

**Acceptance Criteria**

18. WHEN the dev server (`npm start`, port 8110) renders the form-elements page (`/features/form-elements`) and the model page (`/model/CategoryModel`) at 1280px and 390px in light and dark THEN every in-scope field and button SHALL measure its token height (small 28px/36px, default 36px/44px, large 48px/56px where rendered) and the page SHALL NOT scroll horizontally (`document.documentElement.scrollWidth === document.documentElement.clientWidth`).
19. WHEN a keyboard user tabs through the form fields, buttons, select and terminal controls THEN each control SHALL keep exactly one visible focus indicator (text fields keep the `focus:outline-hidden` + strong border + ring combination; buttons, selects and terminal controls keep their outline) and no new axe-core critical or serious violation SHALL appear on the measured pages.
20. The stories covering the changed controls (`button`, `input-field`, `password-field`, `searchbar`, `select`, `empty-state`, `theme-toggle`, `lang-toggle`) SHALL remain renderable and `npm run storybook:build` SHALL exit 0; the input-field and password-field story arg descriptions SHALL describe the token formulas.
21. The regression suite SHALL pass: `src/lib/tokens.spec.ts` asserts the token values, media query, derived scale, unlayered placement, every in-scope size map and `--dcf-control-height` usage; the component specs assert the updated round-button, toggle, empty-state, modal, picker `control` slot and terminal classes; the repository's full test script, `npx tsc -p tsconfig.spec.json --noEmit`, `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`, `rtk proxy npm run lint`, `npm run check:lib-css`, `npx @google/design.md lint DESIGN.md` and `npm run storybook:build` SHALL all exit 0 (the `npm run docs` baseline failure in `src/harness-ui/**` JSDoc is pre-existing and outside this task; see `REPORT.md` baseline gates).
22. WHEN browser evidence is captured THEN no screenshot SHALL be committed to git; browser evidence SHALL live under `workdocs/ai/reports/control-tokens-shots/` and text evidence under `workdocs/ai/specs/features/control-size-tokens/evidence/`.

## Out of scope

| Excluded | Why |
| --- | --- |
| Side menu (`imenu`) styling and sizes | Owner out-of-scope list; the compact `--text-theme-xs/sm` levels used by the menu stay fixed 12px/14px |
| textarea, checkbox, radio and range heights | Owner out-of-scope list |
| Entry points gen-ui, harness-ui, files, slots, agent (harness plugins) | Owner out-of-scope list |
| `crud-field` forwarding the `size` input | Owner out-of-scope list |
| Panel-internal filter inputs (`selectTheme.searchInput` `min-h-8`) and inline icon-only affordances (field clear/chevron buttons, alert/toast close buttons, dropdown/pagination arrows) | Compact parts of a larger control or overlay, not the control box the owner named; kept as-is |
| Non-control badges and media geometry (`crud-wizard` stepBadge, `file-upload` thumbnails and icon circles, `pin` icon wrap, modal icon badge) | Not fields, buttons, rows, popover items or terminal controls |
| Fixing the pre-existing `npm run docs` failure in `src/harness-ui/**` JSDoc (`HarnessDecision.options[number]`, `Partial<SessionSummary> & { sessionId: string }` type expressions) | Untouched by this task and red at the base commit; recorded in `REPORT.md` baseline gates |
| Committed screenshots | Repository policy: screenshots are never committed |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| "Fields" means form-field controls; panel-internal filter inputs and inline icon affordances stay compact | input-field/password-field, searchbar, select/multi-select trigger, multi-input, date-picker, time-picker, file-input and pin follow `--dcf-control-height`; `selectTheme.searchInput` and inline clear/chevron icon buttons keep their compact sizes | Owner named fields as controls; internal panel search and overlaid icons are parts of a larger control with their own compact geometry | n |
| "Buttons" includes DcfButtonComponent presets plus components that override its box with fixed heights | toggles, empty-state action button and modal lightbox close follow the token; alert/toast close and other micro icon buttons keep compact sizes | Same boundary as fields; resizing dismiss buttons tuned to overlay padding risks layout regressions | n |
| `--text-theme-xs` / `--text-theme-sm` stay fixed at 12px / 14px | keep values; only `--text-xs..xl` derive from `--dcf-font-size` | DESIGN.md describes them as separate compact levels; the side menu uses them and is out of scope | n |
| Remaining micro text (`text-[10px]`, `text-[11px]`, apexcharts tooltip title 10px) maps to the smallest scale step | `text-xs` / `var(--text-xs)` (12px desktop, 14px narrow) | Owner requires fixed font-size text declarations replaced; the derived scale starts at `--text-xs` | n |
| Consumer `@theme` overrides of `--text-*` lose to the unlayered declarations | accepted contract; overrides go through `--dcf-control-height` (root or scoped ancestor) and `--dcf-font-size` (root), with `--text-*` overridden directly for a scoped font change; documented in DESIGN.md | The library's runtime override surface is always the `--dcf-*` token (as with colors); the prebuilt `core.css` loads after the live Tailwind compile in this repo, so `@theme` overrides are already unreliable | n |
| A round button ignores the `size` input | always a `--dcf-control-height` square; `small`/`large` apply only to non-round buttons | The shape slot owns the whole box; the base round button was already a fixed `w-10 h-10` and the owner asked that buttons follow the token | n |
| The searchbar follows the control token with the same size formulas as input-field | `small`/`default`/`large` map to the control formulas | It is the shared search text field and already mirrored input-field sizes | n |
| Font-size micro labels inside the progress bar and terminal chips may grow from 10/11px to 12px desktop / 14px narrow | `text-xs` applies; layout is checked in the browser | The owner requires fixed font-size text declarations replaced and no smaller scale step exists | n |

**Open questions:** none - all resolved or logged above.

## Sources

- Owner task request (planner task page `prompts/control-size-tokens-planner.md`, 2026-12-21; requirements and out-of-scope list) - authoritative - settles S1-S5.
- `src/lib/components/form-elements/input-field/theme.ts` (size map) - analog for the three-formula size map and the theme.ts class-map convention - settles S2.
- `workdocs/ai/specs/features/control-size-tokens/evidence/findings.md` - planner code trace, live measurements, override experiments and baseline gates.
- `workdocs/ai/specs/features/control-size-tokens/evidence/PROPOSALS.md` - the three shapes judged in `REPORT.md` `## Decision`.
