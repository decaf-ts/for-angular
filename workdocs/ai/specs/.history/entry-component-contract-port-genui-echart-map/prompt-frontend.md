# Frontend task prompt (complement) — entry component contract port, gen-ui echart and map

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **ANALOG:** `src/gen-ui/components/genui-visual/genui-visual.component.ts:89` (`@Dynamic()`),
  `:96` (`implements IDecafComponent, OnInit, OnDestroy`), `:103` (media-service inject), `:111`
  (`className` input), `:113` (`uid` input default), `:115` (`locale` model), `:117`
  (`refreshing` model), `:119` (`enableDarkMode` input), `:130` (`elementClass` computed), `:163`
  (dark-palette effect with `toggleClass` inside `untracked`);
  `src/gen-ui/components/genui-visual/theme.ts:25` (interface) and `:43` (const with
  `as const satisfies`);
  `src/gen-ui/components/genui-visual/genui-visual.component.scss:1-3` (`@use "../genui-palette";`
  + `@include genui-palette.dark-palette;`, then token-chain colours ending in
  `var(--dcf-color-danger, currentColor)`); template slot bindings at
  `genui-visual.component.html:2` (`elementClass()`), `:4` (`theme.title`), `:8` (`theme.frame`),
  `:18` (`theme.error`), `:26` (`theme.invalid`); README structure at
  `src/gen-ui/components/genui-visual/README.md:6` (What it is), `:18` (Consumer API), `:61`
  (Class and data hook contract), `:74` (Gotchas), `:90` (Spec). Contract interface:
  `src/lib/shared/interfaces.ts:194` (`IDecafComponent`). Binding.
- **SKILLS:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  then `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/vitest/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/frontend-design/SKILL.md` (only if you add
  visual states). Repository-local skills override the global ones where they differ.
- **FACTS — gen-ui echart (`src/gen-ui/components/engines/genui-echart.component.ts`, 368 lines):**
  - Imports `:1-7`; `EChartsInstance`/`EChartsApi` interfaces `:9-17`; `asRecord` `:19-23`; class
    JSDoc `:25-51`; `@Component` `:52-84` (selector `:53`, inline template `:54-69`, inline styles
    `:70-82`, standalone `:83`); class `:85`.
  - Public surface to preserve: inputs `node` `:91`, `state` `:93`; `host` `:95`; `failed` `:97`;
    `failureText` `:99` (`chart.failed`); lifecycle `ngOnInit` `:121`, `ngOnDestroy` `:135`;
    private/module members the existing spec exercises by name: `doc` `:86`, `assets` `:87`,
    `i18n` `:88`, `instance` `:101`, `lastNode` `:102`, `observer` `:103`, `data` `:142`,
    `buildOption` `:148`, `themeColors` `:253`, `themeDefaults` `:277`, `withThemeDefaults` `:301`,
    `applyTheme` `:335`, `render` `:355`.
  - **Baseline defect to fix in this slice:** template calls `title()` at `:58`/`:66` and
    `height()` at `:64`, but the class defines neither; `GenuiEChart` declares `title?: string`
    and `height?: number` at `src/gen-ui/types.ts:1610-1619`. Add public computeds `title` and
    `height` over `node` so the extracted template renders; the title renders in the `figcaption`
    and sets the host `aria-label` (fallback `'chart'`), the height drives
    `[style.height.px]="height()"`.
  - Hex occurrences to resolve: line `:255` returns `{ primary: '#1f2430', secondary: '#4b5563',
    border: '#d9dee8' }` when `defaultView` is null; lines `:262-264` use the same three literals
    as fallbacks inside `themeColors`. Convert to computed-style token chains: primary
    `--dsl-g-font` → `--dsw-alias-label-primary` → `--decaf-text-color` → `--dcf-color-gray-9`;
    secondary `--dsl-g-font-meta` → `--dsl-g-font-data` → `--dsw-alias-label-secondary` →
    `--decaf-muted-color` → `--dcf-color-gray-6`; border `--dsl-g-border-strong` → `--dsl-g-border`
    → `--decaf-border-color` → `--dcf-color-gray-3`; when `defaultView` is null return palette token
    expressions (no hex).
  - Template shape to extract: `@if (failed()) { <p class="genui-empty">{{ failureText }}</p> } @else
    { @if (title()) { <figcaption class="genui-echart__title">{{ title() }}</figcaption> } <div #host
    class="genui-echart" [style.height.px]="height()" role="img" [attr.aria-label]="title() ??
    'chart'"></div> }`. Bind `theme.empty`, `theme.title` and `elementClass()` on the host; keep the
    three hooks byte for byte.
  - Existing spec `genui-echart.component.spec.ts` (162 lines, 4 tests at `:86`, `:111`, `:133`,
    `:149`; prototype cast `:42`; TOKENS `:44-48`). Keep those tests, update the moved path, and
    add rendered-DOM proofs for the title/height, theme slots, token fallback chain, contract
    surface and dark reaction.
  - Wiring: `src/gen-ui/index.ts:44`; `src/gen-ui/components/genui-node/genui-node.component.ts:10`
    (`imports` `:50`; tag at `genui-node.component.html:767`); `src/gen-ui/components/genui-palette.spec.ts`
    has no echart import/row today (`imports` `:6-14`, table `:36-46`); `src/gen-ui/genui.module.ts`
    lists no echart component.
- **FACTS — gen-ui map (`src/gen-ui/components/engines/genui-map.component.ts`, 186 lines):**
  - Imports `:1-5`; `MapPoint` `:7-13`; class JSDoc `:15-21`; `@Component` `:22-107` (selector
    `:23`, inline template `:24-67`, inline styles `:68-105`, standalone `:106`); class `:108`.
  - Public surface to preserve: inputs `node` `:112`, `state` `:114`; fields `emptyText` `:117`
    (`map.empty`), `offlineText` `:119` (`map.offline`), `canvasLabel` `:121` (`map.canvas`),
    `selectLabel` `:123` (`map.select`); computed `title` `:125`, `id` `:126`, `selected` `:128-131`,
    `points` `:148-162`, `routes` `:164-180`; method `select` `:182-185`; private `bounds`
    `:133-146`.
  - Template hooks to move into `theme.ts` slots byte for byte: `genui-map` `:25`, `genui-map__title`
    `:27`, `genui-empty` `:30`, `genui-map__canvas` `:32`, `genui-map__surface` `:33`,
    `genui-map__route` `:35`, `genui-map__marker` `:39`, `genui-map__marker--selected` `:40`,
    `genui-map__list` `:48`, `genui-map__item--selected` `:53`, `genui-map__note` `:64`.
  - Hex occurrences to resolve: styles `:75` `#eef2f8`, `:78` `#3b5bdb`, `:83` `#3b5bdb` (plain
    marker fill, no `var`), `:87` `#e8590c` (selected marker), `:98` `#3b5bdb`, `:102` `#6b7280`.
    Map to the token chain: surface `--dcf-color-gray-1`, route/marker/selected outline
    `--dcf-color-secondary`, selected marker `--dcf-color-warning`, note `--dcf-color-gray-6`.
  - Immutable helpers: `GENUI_LIMITS` caps `src/gen-ui/limits.ts:108-110`; types `GenuiMapLocation`
    `src/gen-ui/types.ts:1631`, `GenuiMapRoute` `:1646`, `GenuiMap` `:1666`; i18n keys
    `src/gen-ui/i18n/genui-i18n.ts:43-49`; state `src/gen-ui/render-context.ts:103`.
  - Wiring: `src/gen-ui/index.ts:47`; `src/gen-ui/components/genui-node/genui-node.component.ts:11`
    (`imports` `:51`; tag at `genui-node.component.html:775`); palette spec has no map entry today;
    `src/gen-ui/genui.module.ts` lists no map component.
  - No component spec exists; create `src/gen-ui/components/genui-map/genui-map.component.spec.ts`
    covering the theme-slot walk, contract surface, stylesheet palette read, projection and limits,
    selection from state and click select, empty state, aria labels and dark reaction.
- **FACTS — stories:**
  - `src/stories/gen-ui/genui-echart.stories.ts` (179 lines; JSDoc `:17-25`; meta `:55-68`, title
    `Components/Gen UI/Echart` `:56`, `Monthly sessions` node `:64`; `Default` `:72`; `Presets`
    `:76`; `Options` `:112`; `Error` `:125`; `Dispose` `:133` with play `:146-158`; `DarkMode`
    `:160-178`) and `genui-echart.stories.spec.ts:16-43` (3 tests). Add the `Default` play per
    criterion 8 and pin it in the story spec.
  - `src/stories/gen-ui/genui-map.stories.ts` (105 lines; JSDoc `:14-21`; meta `:49-62`, title
    `Components/Gen UI/Map`; `Default` `:66-73` with play; `Selection` `:75`; `Empty` `:80`;
    `DarkMode` `:87-104`) and `genui-map.stories.spec.ts:9-34` (3 tests). Keep both unchanged.
- **FACTS — shared:**
  - Palette mixin: `src/gen-ui/components/_genui-palette.scss:14-33` (`@mixin dark-palette`, 12
    `--decaf-*` tokens under `:host-context(.dcf-palette-dark)`).
  - Palette tokens: `src/assets/theme/variables.scss:203-213` (`--dcf-color-gray-0..10`),
    `:25`/`:138` (`--dcf-color-secondary`), `:40`/`:159` (`--dcf-color-warning`).
  - Entry README: `src/gen-ui/README.md` theming `:99-115`, security boundaries `:149-157`,
    heavy engines `:159-165` (`echarts` `:161`, map `:164`); name both classes and folders there
    additively.
  - Existing gen-ui palette spec `src/gen-ui/components/genui-palette.spec.ts`: `COMPONENTS` table
    `:36-46`; after this spec it lists 11 components and its first describe runs 11 table cases
    (13 tests total).
  - Contract API: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`);
    `src/lib/services/media/media.service.ts:98` (`isDarkModeSignal`), `:812` (`toggleClass`);
    `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`); `src/lib/shared/helpers.ts:352`
    (`generateRandomValue`); `src/gen-ui/render-context.ts:103` (`GenuiBlockState`).
  - Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
    (no screenshots; `OnPush` not required on an existing component; graph editor excluded).
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository that
  is already up; never start a second one) and walk `Components/Gen UI/Echart` and
  `Components/Gen UI/Map` in light and dark, plus a 390 px width layout check; walk the echart
  `Default`, `Presets`, `Options`, `Error`, `Dispose` and `Dark mode`; walk the map `Default`
  selection play, `Selection`, `Empty` and `Dark mode`. Record the result as prose in `REPORT.md`
  (no screenshots, per `POLICY.md`, 2026-12-16). A state that cannot be reached is reported, never
  faked.
- **GATES:** `npm run test:fast -- --include='**/genui-echart*.spec.ts' --include='**/genui-map*.spec.ts' --include='**/genui-palette.spec.ts'`;
  `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port-genui-echart-map/check-genui-echart-map-contract.mjs [--contract]`;
  `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`.
  Not yours: the full suite, `npm run build:lib`, `storybook:build`, Playwright e2e, and a second
  dev server (the app server is only `npm start` on port 8110, reused when it answers).

## Prompt

### Frontend rules (mandatory)

1. **Read first.** The repository `AGENTS.md` and the files it imports (imports are not expanded for
   you: project instructions), then the known pitfalls in ai-memory (`memory_query` with the area
   terms, `path_prefix: "gotchas/"`, then `_rules/`; read the top hits and check them against the
   code), then each skill in SKILLS by path (when the Skill tool answers "Unknown skill", read its
   `SKILL.md`). `frontend-design` serves craft only: repository skills, the analog and the existing
   kit win over any aesthetic preference.
2. **Reference Map before the first edit**, printed in your report: target, analog, kit primitives
   used, styles and tokens inherited, repository rules applied, gaps. Every line is a `file:line` of
   a file you opened in this run.
3. **Copy the analog.** ANALOG is the source: mirror its structure, slots, props and class
   conventions. Do not choose between sibling patterns. What the analog does not cover is a
   `DECISION FLAGGED FOR REVIEW`, never a silent choice.
4. **Kit first.** Search the kit's barrel and exports by use-case name before composing generic
   primitives. Compose the ready sibling component through its props: no inline stand-in, no new
   host method, no new primitive, wrapper or stylesheet when the kit or the analog has one. A kit
   component you need that does not exist: stop and report. These renderers keep their native
   `<button>`, `<div>`, `<figure>` and SVG elements; no library primitive replaces them in this
   slice.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live where
   the repository keeps them (`theme.ts`/the template). Dark variants included. Palette only: no
   off-palette hex or rgb/hsl literal, no new colour. Gen-ui resolves colours through the
   `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` chain and compiles
   `_genui-palette.scss`; `theme.ts` holds the class-name slots byte for byte; the echart
   `themeColors` reads the computed-style token chain (no literal hex) and the map styles end in
   `--dcf-color-gray-1`, `--dcf-color-secondary`, `--dcf-color-warning` and
   `--dcf-color-gray-6`.
6. **Labels never wrap** on tabs, segments and buttons; at narrow widths change the layout (stack),
   not the label. Chart labels may truncate with ellipsis as today.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; keep the chart
   host `role="img"` with its `aria-label`, the map SVG `role="img"` with `aria-label`, the list
   `aria-label`, the `<title>` labels on markers, the localized empty/failure states and the focus
   outlines; contrast at least 4.5:1 through the palette tokens; targets at least 24x24 CSS px;
   `prefers-reduced-motion` respected.
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` on disabled ones, through
   shared styling where practical.
9. **States and feedback.** Keep the echart failed/title/chart-host branches, preset rendering,
   raw option rendering and theme patch; keep the map title/empty/offline branches, markers,
   routes, list buttons and selection state. Message copy is library-owned through the existing
   `chart.failed` and `map.*` keys; no new key, no invented copy, no raw enum on screen.
10. **Localization.** Every changed string keeps its key and params; no raw enum or status value on
    screen; no new key.
11. **No reflex decoration:** no tracked-out caps eyebrow, middle-dot meta string, trailing arrow on
    links, numbering on non-sequences, gradient wash, identical cards with one radius and one grey
    shadow.
12. **Scope.** Edit only where the task names. Public API, hooks, events and timing stay as they
    are unless the task says otherwise; the class hooks keep their names byte for byte.
13. **Tests and docs travel with the change.** Component tests follow the repository's test skill:
    render for real, never mock the framework's hooks, a test changes only with the claim it
    proves. Update each component README and add/update the stories where the repository keeps
    them; doc comments follow the common rule on code documentation.
14. **Gates.** Run only GATES, in the foreground, one at a time, and report each duration. Run them
    only when the implementation is finished, not during the work. When a gate fails, fix the cause
    and run it again, repeating until it passes; a gate that cannot be made to pass is reported as
    failing with its output, never skipped or weakened. The package manager comes from the lockfile,
    never assumed. The full suite, heavy builds and the owner's dev server are not yours to run
    unless GATES lists them.
15. **Visual verification, per BROWSER.** A task that changes a screen is verified by walking it in
    the dev engine: check for a live one first and never start a second on the same data; walk a
    wide and a 390 px width, light and dark (a dark check must render dark), plus a keyboard walk;
    stop what you started, by PID only. Record the result as prose in `REPORT.md` (e.g. "checked in
    the Storybook dev server: echart and map render in light and dark; presets, raw option, failure,
    dispose, map selection and empty states reachable"). No screenshots are produced, stored or
    indexed (`POLICY.md`, 2026-12-16). If the app cannot be run, stop short of claiming done:
    report `not visually verified` with the reason.
16. **Visual verification is not typecheck.** Typecheck and tests passing is not visual
    verification.

### Frontend report (added to the completion summary)

Reference Map; deviations from the analog and why; quality checklist (decoration, states,
accessibility), each `verified` or `not checked`; the visual-check note (what was seen in the
Storybook dev server, light and dark) or `not visually verified - check <list>`; kit findings worth
a ticket; flagged decisions. No screenshot paths (`POLICY.md`, 2026-12-16).

### Reviewer focus (when this prompt goes to the reviewer)

Check the diff against ANALOG and the rules above, not against taste: a kit primitive bypassed, a
hard-coded colour left in a token chain, a `theme.ts` slot not bound in the template or holding a
colour instead of a hook, the echart `title`/`height` computeds missing or unasserted in the DOM, a
dropped class hook or public member, a missing state, a missing locale key change, a wrapped label,
an inaccessible name, lost focus, a test that mocks instead of rendering, a claim of visual
correctness with no stated visual check, or the dark palette mixin missing from a compiled
stylesheet.
