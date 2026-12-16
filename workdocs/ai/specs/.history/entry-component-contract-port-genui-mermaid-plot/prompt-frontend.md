# Frontend task prompt (complement) — entry component contract port, gen-ui mermaid and plot

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **ANALOG:** `src/gen-ui/components/genui-visual/genui-visual.component.ts:89` (`@Dynamic()`),
  `:90` (`@Component`), `:96` (`implements IDecafComponent, OnInit, OnDestroy`), `:103`
  (media-service inject), `:111` (`className` input), `:113` (`uid` input default), `:115` (`locale`
  model), `:117` (`refreshing` model), `:119` (`enableDarkMode` input), `:130` (`elementClass`
  computed), `:163` (dark-palette effect with `toggleClass` inside `untracked`);
  `src/gen-ui/components/genui-visual/theme.ts:25` (interface) and `:43` (const with
  `as const satisfies`); `src/gen-ui/components/genui-visual/genui-visual.component.scss:1-3`
  (`@use "../genui-palette";` + `@include genui-palette.dark-palette;`, then token-chain colours at
  `:27` and `:32`); template slot bindings at `genui-visual.component.html:2` (`elementClass()`),
  `:4` (`theme.title`), `:8` (`theme.frame`), `:18` (`theme.error`), `:26` (`theme.invalid`); README
  structure at `src/gen-ui/components/genui-visual/README.md:6` (What it is), `:18` (Consumer API),
  `:46` (sandbox/contract), `:61` (Class and data hook contract), `:74` (Gotchas), `:90` (Spec).
  Contract interface: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`). Binding.
- **SKILLS:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  then `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/vitest/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/frontend-design/SKILL.md` (only if you add
  visual states). Repository-local skills override the global ones where they differ.
- **FACTS — gen-ui mermaid (`src/gen-ui/components/engines/genui-mermaid.component.ts`, 186 lines):**
  - Imports `:1-6`; `MermaidApi` `:8-11`; module counter `:13`; class JSDoc `:15-51`; `@Component`
    `:52-77` (selector `:53`, inline template `:54-62`, inline styles `:63-75`, standalone `:76`);
    class `:78`; injected fields `assets` `:79`, `sanitizer` `:80`, `i18n` `:81`.
  - Public surface to preserve: input `code` `:84` (default `''`); signals `html` `:86`,
    `failed` `:88`, `failureText` `:90`, `loadingText` `:92`; computed `resolved` `:185`;
    effect constructor `:94-99`; private `render` `:109-151`, `renderSource` `:158-164`,
    `applySvg` `:176-183`.
  - Behavior to preserve exactly: `render` clears html/failed `:110-111`; blank code fails `:112-115`;
    `ensureFlowchartKind` `:116`, `mermaidKind` `:117`, `MERMAID_DIAGRAM_KINDS` rejection and
    `mermaid.unsupported` with `{ kind: kind || '?' }` `:118-122`; Sankey
    `prepareSankeySource` `:123-124` and restore `:131`/`:145`; `renderSource` loads through
    `assets.load('mermaid')` `:159`, initializes with
    `{ startOnLoad: false, securityLevel: 'strict', suppressErrorRendering: true }` `:160`, uses id
    `genui-mermaid-${++mermaidSequence}` `:161`; error path repairs once `:133`, no retry when
    unchanged `:134-138`, retries repaired `:140`, second failure sets `mermaid.failed` `:147-149`;
    `applySvg` trims, requires `/^<svg[\s>]/i` `:178`, otherwise failed `:179`, and sets
    `sanitizer.bypassSecurityTrustHtml(cleaned)` `:182`.
  - Template branches to extract (`:55-61`): success `<figure class="genui-mermaid"
    [innerHTML]="content">`; failure `<p class="genui-empty">{{ failureText() }}</p>`; loading
    `<p class="genui-empty">{{ loadingText }}</p>`. Hooks to move into `theme.ts` byte for byte:
    `genui-mermaid` (`:56`), `genui-empty` (`:58`, `:60` — one shared slot).
  - Inline styles to extract (`:64-74`): `.genui-mermaid { display: flex; justify-content: center;
    overflow: auto; }` and `.genui-mermaid ::ng-deep svg { max-width: 100%; height: auto; }`;
    prepend `@use "../genui-palette";` and `@include genui-palette.dark-palette;` as the first two
    rules. No colour literal exists today.
  - Helpers that stay unchanged: `src/gen-ui/mermaid-safe.ts:31` (`mermaidKind`), `:49`
    (`repairMermaidSource`), `:166` (`prepareSankeySource`), `:209` (`ensureFlowchartKind`);
    `src/gen-ui/schema.ts:133` (`MERMAID_DIAGRAM_KINDS`);
    `src/gen-ui/genui-asset-loader.service.ts:52` (`load`); i18n keys
    `src/gen-ui/i18n/genui-i18n.ts:40-41` (`mermaid.failed`, `mermaid.unsupported`), `:49`
    (`map.loading`), pt at `:159-160`, `:168`; limits `src/gen-ui/limits.ts:82` (`maxMermaid`);
    type `src/gen-ui/types.ts:1337-1340` (`GenuiMermaid`).
  - Wiring: `src/gen-ui/index.ts:43`; `src/gen-ui/components/genui-node/genui-node.component.ts:12`
    (`imports` `:52`; tag at `genui-node.component.html:755`); palette spec imports `:6-14`, table
    `:36-46`; `src/gen-ui/genui.module.ts` lists no mermaid component.
  - No component spec exists; create
    `src/gen-ui/components/genui-mermaid/genui-mermaid.component.spec.ts` covering criterion 7
    (stub `GenuiAssetLoaderService` and `NgxMediaService`, deterministic, no real engine/network).
- **FACTS — gen-ui plot (`src/gen-ui/components/engines/genui-plot.component.ts`, 127 lines):**
  - Imports `:1-4`; `PlotSeries` `:6-12`; `RenderedSeries` `:14-20`; `PALETTE` `:22` with six
    off-palette hexes `#3b5bdb`, `#22a06b`, `#e8590c`, `#9c36b5`, `#1f9ed4`, `#c2255c`; class JSDoc
    `:24-30`; `@Component` `:31-76` (selector `:32`, inline template `:33-65`, inline styles
    `:66-74`, standalone `:75`); class `:77`; `i18n` `:78`.
  - Public surface to preserve: required input `node` `:81` (`GenuiNode`); field `fallback` `:83`
    (`plot.failed`); computed `title` `:86` (reads `node.title`); computed `series` `:89-126`.
  - Behavior to preserve exactly: `series` reads `node.series ?? []` `:97`, defaults `xMin`
    `-2 * Math.PI` `:98`, `xMax` `2 * Math.PI` `:99`, samples with
    `sampleExpr(entry.expr, xMin, xMax, 160, params)` `:102`, returns `[]` when all samples are empty
    `:104-105`, y bounds from node or min/max `:107-108`, span fallback `1` `:109`, projects to
    `x: ((x - xMin) / (xMax - xMin || 1)) * 100` and `y: 58 - ((y - yMin) / span) * 56` `:111-114`,
    path `M`/`L` with `toFixed(2)` `:115-117`, `label: entry.label ?? entry.expr` `:119`,
    `color: entry.color ?? PALETTE[index % PALETTE.length]!` `:120`, `kind: entry.kind ?? 'line'`
    `:121`.
  - Template to extract (`:34-64`): empty fallback `<p class="genui-empty">{{ fallback }}</p>`;
    `<figure class="genui-plot">` with optional `<figcaption>{{ title() }}</figcaption>`,
    `<svg viewBox="0 0 100 60" preserveAspectRatio="none" role="img"
    [attr.aria-label]="title() ?? 'plot'">`, scatter `<circle ... r="0.7" [attr.fill]="entry.color">`,
    non-scatter `<path ... fill="none" [attr.stroke]="entry.color" stroke-width="1.2"
    vector-effect="non-scaling-stroke">`, and `<ul class="genui-legend">` with
    `<span class="genui-legend__swatch" [style.background]="entry.color">`. Hooks to move into
    `theme.ts` byte for byte: `genui-empty` (`:35`), `genui-plot` (`:37`), `genui-legend` (`:58`),
    `genui-legend__swatch` (`:60`). Bind series colors through `[style.fill]`/`[style.stroke]` so the
    token expressions resolve; keep the author `entry.color` override.
  - Inline styles to extract (`:67-73`): `.genui-plot svg { width: 100%; height: 220px;
    overflow: visible; }`; prepend `@use "../genui-palette";` and
    `@include genui-palette.dark-palette;` as the first two rules. No colour literal exists in the
    stylesheet; the six palette literals are in `PALETTE` at `:22`.
  - Palette-compliant token palette to implement (criterion 14, review round 2; exact chains and
    the measured 3:1 table are in `IMPLEMENTER-PROMPT.md`, "Plot palette defaults"): index 0
    `var(--dsl-g-chart-1, var(--dsw-alias-chart-1, var(--decaf-accent-color, var(--dcf-color-secondary))))`;
    index 1 `var(--dsl-g-chart-2, var(--dsw-alias-chart-2, var(--dcf-color-success-shade)))`;
    index 2 `var(--dsl-g-chart-3, var(--dsw-alias-chart-3, color-mix(in srgb, var(--dcf-color-warning-shade) 85%, var(--dcf-color-contrast-black))))`;
    index 3 `var(--dsl-g-chart-4, var(--dsw-alias-chart-4, var(--genui-plot-chart-4, var(--dcf-color-primary))))`;
    index 4 `var(--dsl-g-chart-5, var(--dsw-alias-chart-5, var(--dcf-color-tertiary)))`;
    index 5 `var(--dsl-g-chart-6, var(--dsw-alias-chart-6, var(--dcf-color-danger)))`. Add
    `:host-context(.dcf-palette-dark) { --genui-plot-chart-4: color-mix(in srgb, var(--dcf-color-primary) 55%, var(--dcf-color-contrast-white)); }`
    to the stylesheet after the mixin. Every ink clears 3:1 on `#fff`, gray-8 and gray-9.
  - Helpers that stay unchanged: `src/gen-ui/safe-math.ts:405` (`sampleExpr`);
    `src/gen-ui/limits.ts:102-103` (`maxPlotSeries`, `maxPlotParams`); i18n
    `src/gen-ui/i18n/genui-i18n.ts:42` (`plot.failed`), pt `:161`; types
    `src/gen-ui/types.ts:1017-1054` (`GenuiPlotSeries`, `GenuiPlot`).
  - Wiring: `src/gen-ui/index.ts:45`; `src/gen-ui/components/genui-node/genui-node.component.ts:13`
    (`imports` `:53`; tag at `genui-node.component.html:763`); palette spec has no plot entry today;
    `src/gen-ui/genui.module.ts` lists no plot component.
  - No component spec exists; create `src/gen-ui/components/genui-plot/genui-plot.component.spec.ts`
    covering criterion 16 (deterministic, no engine/network) and reading the moved stylesheet path
    `src/gen-ui/components/genui-plot/genui-plot.component.scss` to prove the palette mixin and no
    off-palette literals.
- **FACTS — stories:**
  - `src/stories/gen-ui/genui-mermaid.stories.ts` (103 lines; JSDoc `:8-15`; SVG stub `:16-17`;
    rendering/failing/loading loaders `:19-37`; meta `:45-56`, title `Components/Gen UI/Mermaid`
    `:46`, CODE `:39-43`; `Default` `:60` with no play; `Loading` `:62`; `UnsupportedKind` `:71`;
    `Failure` `:76`; `DarkMode` `:85-103`) and `genui-mermaid.stories.spec.ts:16-39` (3 tests). Add
    the `Default` play per criterion 8 and pin it in the story spec.
  - `src/stories/gen-ui/genui-plot.stories.ts` (158 lines; JSDoc `:7-15`; plot node `:16-24`; meta
    `:26-37`, title `Components/Gen UI/Plot` `:27`; `Default` `:41` with no play; `SeriesKinds`
    `:43`; `Axes` `:71`; `Params` `:86`; `LongLabels` `:104`; `Empty` `:118`; `Failure` `:129`;
    `DarkMode` `:140-158`) and `genui-plot.stories.spec.ts:19-49` (3 tests). Add the `Default` play
    per criterion 17 and pin it in the story spec.
- **FACTS — shared:**
  - Palette mixin: `src/gen-ui/components/_genui-palette.scss:14-33` (`@mixin dark-palette`, 12
    `--decaf-*` tokens under `:host-context(.dcf-palette-dark)`).
  - Palette tokens: `src/assets/theme/variables.scss:20-50` (primary, secondary, tertiary, success,
    warning, danger, info hex values), `:131-166` (`--dcf-color-primary` … `--dcf-color-danger`),
    `:203-213` (`--dcf-color-gray-0..10`).
  - Entry README: `src/gen-ui/README.md` theming `:99-115`, security boundaries `:147-157` (mermaid
    sentence `:148`), heavy engines `:159-165` (`mermaid` `:161`, `plot` `:163`); name both classes
    and folders additively.
  - Existing gen-ui palette spec `src/gen-ui/components/genui-palette.spec.ts`: imports `:6-14`,
    `COMPONENTS` table `:36-46`, 11 tests today; after this spec it lists both new classes (and the
    in-flight gen-ui slices' classes) and its `it.each` dark-token proof covers them.
  - Contract API: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`);
    `src/lib/services/media/media.service.ts:98` (`isDarkModeSignal`), `:812` (`toggleClass`);
    `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`);
    `src/lib/shared/helpers.ts:352` (`generateRandomValue`).
  - Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
    (no screenshots; `OnPush` not required on an existing component; graph editor excluded).
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository that
  is already up; never start a second one) and walk `Components/Gen UI/Mermaid` and
  `Components/Gen UI/Plot` in light and dark, plus a 390 px width layout check; walk the mermaid
  `Default`, `Loading`, `Unsupported kind`, `Failure` and `Dark mode` (the `Unsupported kind`
  story keeps its pre-existing edge-bearing args and renders the stub figure by the allowlist
  behaviour; the unsupported message branch is proved by the component spec, not that story); walk
  the plot `Default`, `Series kinds`, `Custom axes`, `Expression params`, `Long labels`, `Empty`,
  `Failure` and `Dark mode` (in dark, confirm the primary series paints the lifted
  `--genui-plot-chart-4` ink). Record the result as prose in `REPORT.md` (no screenshots, per
  `POLICY.md`, 2026-12-16). A state that cannot be reached is reported, never faked.
- **GATES:** `npm run test:fast -- --include='**/genui-mermaid*.spec.ts' --include='**/genui-plot*.spec.ts' --include='**/genui-palette.spec.ts'`;
  `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port-genui-mermaid-plot/check-genui-mermaid-plot-contract.mjs [--contract]`;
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
   `<figure>`, `<svg>`, `<path>`, `<circle>`, `<ul>` and `<span>` elements; no library primitive
   replaces them in this slice, and any visual override stays in the entry's own files.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live where
   the repository keeps them (`theme.ts`/the template). Dark variants included. Palette only: no
   off-palette hex or rgb/hsl literal, no new colour. Gen-ui resolves colours through the
   `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` chain and compiles
   `_genui-palette.scss`; `theme.ts` holds the class-name slots byte for byte; the mermaid styles
   are palette-free layout + dark mixin; the plot's six default series colors are the exact token
   chains of criterion 14 and paint through style bindings, with explicit `entry.color` still
   winning.
6. **Labels never wrap** on tabs, segments and buttons; at narrow widths change the layout (stack),
   not the label. Legend labels and chart labels may truncate with ellipsis as today.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; keep the plot
   `svg[role="img"]` with its `aria-label`, the mermaid figure/loading/failure structure, the list
   and interactive names, the localized empty/failure/loading states and the focus outlines;
   contrast at least 4.5:1 through the palette tokens; targets at least 24x24 CSS px;
   `prefers-reduced-motion` respected.
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` on disabled ones, through
   shared styling where practical.
9. **States and feedback.** Keep the mermaid loading/failed/figure branches, kind allowlist,
   sankey handling, repair retry and trusted-SVG root rule; keep the plot title/empty/figure
   branches, sampler, projection, series kinds (line and area open paths, scatter circles), legend
   and color override. Message copy is library-owned through the existing `mermaid.failed`,
   `mermaid.unsupported`, `plot.failed` and `map.loading` keys; no new key, no invented copy, no raw
   enum on screen.
10. **Localization.** Every changed string keeps its key and params; no raw enum or status value on
    screen; no new key. `loadingText` keeps the existing `map.loading` key.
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
    the Storybook dev server: mermaid and plot render in light and dark; loading, unsupported,
    failure, series kinds, axes, params, empty and dark states reachable"). No screenshots are
    produced, stored or indexed (`POLICY.md`, 2026-12-16). If the app cannot be run, stop short of
    claiming done: report `not visually verified` with the reason.
16. **Visual verification is not typecheck.** Typecheck and tests passing is not visual
    verification.

### Frontend report (added to the completion summary)

Reference Map; deviations from the analog and why; quality checklist (decoration, states,
accessibility), each `verified` or `not checked`; the visual-check note (what was seen in the
Storybook dev server, light and dark) or `not visually verified - check <list>`; kit findings worth
a ticket; flagged decisions. No screenshot paths (`POLICY.md`, 2026-12-16).

### Reviewer focus (when this prompt goes to the reviewer)

Check the diff against ANALOG and the rules above, not against taste: a kit primitive bypassed, a
hard-coded colour left in a token chain or in the plot palette, a `theme.ts` slot not bound in the
template or holding a colour instead of a hook, the mermaid `<svg` root check or strict engine
config weakened, a dropped class hook or public member, an area path turned into a filled shape, a
missing state, a missing locale key change, a wrapped label, an inaccessible name, lost focus, a
test that mocks instead of rendering, a claim of visual correctness with no stated visual check, or
the dark palette mixin missing from a compiled stylesheet.
