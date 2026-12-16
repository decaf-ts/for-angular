# Entry component contract port — gen-ui slice: echart and map

**Approved**: 2026-12-16 - user: "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap rows 111 and 112 of the shared `entry-component-contract-port` inventory,
the next two `pending` gen-ui rows in roadmap order after the in-flight gen-ui rows 102-104 and 110
(rows 105-109 belong to the `agent` entry and are out of this planner's scope; the graph editor is
excluded):

- `GenuiEchartComponent` (`ngx-decaf-genui-echart`, added 2026-11-20 in `24097fad`, roadmap row
  111): 368-line class at `src/gen-ui/components/engines/genui-echart.component.ts` with an inline
  template at lines 54-69 and inline styles at lines 70-82, plus a 162-line component spec (4
  tests) beside it. It has no `.html`, no `.scss`, no `theme.ts`, no folder `README.md`, no
  `@Dynamic()` and no `IDecafComponent`; its `themeColors` helper carries the off-palette hex
  fallbacks `#1f2430`, `#4b5563` and `#d9dee8` at lines 255 and 262-264, and its class imports
  none of the library contract symbols. The template already calls `title()` and `height()` at
  lines 58, 64 and 66, but the class defines neither member: `GenuiEChart` declares `title` and
  `height` (`src/gen-ui/types.ts:1610-1619`), so the baseline component throws on its own change
  detection when rendered (the existing spec never instantiates it) and no test covers it. Its
  story `src/stories/gen-ui/genui-echart.stories.ts` (179 lines, six exports ending in `Dark mode`,
  with a `Dispose` play but no `Default` play) and its 3-test story spec already name the class and
  tag, so the roadmap records no story gap; `src/gen-ui/README.md` mentions the heavy `echarts`
  engine only at lines 159-165 and names neither the class nor the folder.
- `GenuiMapComponent` (`ngx-decaf-genui-map`, added 2026-11-20 in `24097fad`, roadmap row 112):
  186-line class at `src/gen-ui/components/engines/genui-map.component.ts` with an inline template
  at lines 24-67 and inline styles at lines 68-105. It has no `.html`, no `.scss`, no `theme.ts`,
  no folder `README.md`, no component spec, no `@Dynamic()` and no `IDecafComponent`; its inline
  styles carry the off-palette hex values `#eef2f8`, `#3b5bdb`, `#e8590c` and `#6b7280` at lines
  75, 78, 83, 87, 98 and 102, and its marker fill and selected fill are hardcoded `#3b5bdb` and
  `#e8590c`. Its story `src/stories/gen-ui/genui-map.stories.ts` (105 lines, four exports ending in
  `Dark mode`, with a `Default` play selecting a location) and its 3-test story spec already name
  the class and tag, so the roadmap records no story gap; `src/gen-ui/README.md` names the map
  renderer in prose at line 164 but neither the class nor the folder.

Neither component lives in its own folder with the six contract artifacts, exposes the shared
`IDecafComponent` surface, carries `@Dynamic()` or follows the media service's dark palette; both
keep class hooks inside inline templates, both bypass the entry's palette-only token chain even
though the entry already ships `_genui-palette.scss` with the 12 dark `--decaf-*` tokens, and the
echart template cannot render because its `title` and `height` members are absent.

When this ships, both renderers live in per-component folders with their own template, stylesheet,
`theme.ts`, spec and README, their look is palette-only SCSS compiled with the dark mixin, their
class hooks come from `theme.ts` slots, they implement `IDecafComponent`, carry `@Dynamic()` and
follow the media service's dark palette, the echart renders its node title and height again with
every existing preset and theme-patch behavior intact, the map keeps its offline projection and
selection contract with a new behavior spec, and the two story sets and entry README name both
classes.

## Shape

This reuses the contract pattern already delivered in the `gen-ui` entry by
`src/gen-ui/components/genui-visual/` (`theme.ts` slots, external template and stylesheet,
`IDecafComponent`, `@Dynamic()`, media-service dark toggle inside `untracked`, folder README) and
the in-flight gen-ui slices `entry-component-contract-port-genui-gantt-schedule/` and
`entry-component-contract-port-genui-social-diagram/`. No new abstraction is introduced. The rules
that change an outcome stay where they are: the preset expansion and theme patch in
`GenuiEchartComponent`, the option sanitizer in `src/gen-ui/sanitize.ts`, the coordinate
projection and limits in `GenuiMapComponent` and `src/gen-ui/limits.ts`, and the node payloads in
`src/gen-ui/types.ts`, all unchanged in behavior.

1. `GenuiEchartComponent` (exists) moves into `src/gen-ui/components/genui-echart/` and renders
   through `genui-echart.component.html` (new) and `genui-echart.component.scss` (new), binding the
   slots of `genui-echart/theme.ts` (new); it keeps loading the engine through
   `GenuiAssetLoaderService` (exists).
2. The echart class (exists) adds the missing `title` and `height` computeds over its `node` input
   and resolves its theme colors through the entry palette token chain instead of hex fallbacks.
3. `GenuiMapComponent` (exists) moves into `src/gen-ui/components/genui-map/`, renders through
   `genui-map.component.html` (new) and `genui-map.component.scss` (new), and binds the slots of
   `genui-map/theme.ts` (new).
4. Both components gain `@Dynamic()`, the `IDecafComponent` surface, the `NgxMediaService` (exists)
   dark toggle inside `untracked`, and a folder `README.md`; the map gains
   `genui-map.component.spec.ts` (new).
5. `src/gen-ui/index.ts` (exists, lines 44 and 47), `src/gen-ui/components/genui-node/genui-node.component.ts`
   (exists, lines 10-11) and `src/gen-ui/components/genui-palette.spec.ts` (exists) update their
   imports; the palette spec adds both components to its table; `src/gen-ui/genui.module.ts`
   (exists) stays unchanged.
6. `src/stories/gen-ui/genui-echart.stories.ts` (exists) keeps its story set and gains a `Default`
   play; `src/stories/gen-ui/genui-map.stories.ts` (exists) keeps its story set and play; both
   3-test story specs stay; `src/gen-ui/README.md` (exists) names both classes and folders
   additively.
7. out: every selector, input, public signal/computed/method, class hook, i18n key and rendered
   behavior stays identical; the folders, `theme.ts` slots, `IDecafComponent` surface, palette-only
   styles, the echart title/height restore, the story play and the READMEs are the new observable
   surface.

```mermaid
flowchart LR
    A["GenuiEchartComponent (exists, moves)"] --> B["genui-echart.component.html (new)"]
    B --> C["genui-echart/theme.ts (new)"]
    A --> D["genui-echart.component.scss (new)"]
    D --> E["_genui-palette.scss (exists)"]
    A --> F["GenuiAssetLoaderService (exists)"]
    A --> G["sanitizeEChartOption (exists)"]
    A --> H["NgxMediaService (exists)"]
    I["GenuiMapComponent (exists, moves)"] --> J["genui-map.component.html (new)"]
    J --> K["genui-map/theme.ts (new)"]
    I --> L["genui-map.component.scss (new)"]
    L --> E
    I --> M["GenuiI18nService (exists)"]
    I --> N["GENUI_LIMITS (exists)"]
    I --> H
    O["src/gen-ui/index.ts (exists)"] --> A
    O --> I
    P["src/gen-ui/components/genui-node/genui-node.component.ts (exists)"] --> A
    P --> I
    Q["src/gen-ui/components/genui-palette.spec.ts (exists)"] --> A
    Q --> I
    R["src/stories/gen-ui/genui-echart.stories.ts (exists)"] --> A
    S["src/stories/gen-ui/genui-map.stories.ts (exists)"] --> I
    T["src/gen-ui/README.md (exists)"] --> A
    T --> I
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - both selectors, the `node`/`state` inputs, every public signal/computed/method, every class hook, every `aria-*` binding and every i18n key keep their names, types and behavior; the echart adds the `title` and `height` computeds its template and `GenuiEChart` type already declare |
| stored data | nothing to migrate - both renderers are presentation-only: they read a validated `GenuiEChart`/`GenuiMap` node and keep local UI state or write the selection into the caller-owned `GenuiBlockState` |
| readers | `src/gen-ui/index.ts` and `src/gen-ui/components/genui-node/genui-node.component.ts` import the same classes from their folder paths; `genui-palette.spec.ts` imports both and lists them in its component table; the moved/new component specs read their folder paths; both story files and the entry README are updated readers |
| palette | `GenuiEchartComponent.themeColors` resolves the three chart colors through the computed-style token chain ending in `--dcf-color-*`; `GenuiMapComponent` stylesheet colors resolve through the same chain; no literal color remains |

Data: none - both components render caller-supplied node data and keep local UI state; nothing is
persisted, fetched or seeded by this slice (the map makes no network request by design).

## Surface

None - nothing consumed outside: no route, service, fetch or persisted shape is added. The
selectors `ngx-decaf-genui-echart` and `ngx-decaf-genui-map`, the exported class names, the
`node`/`state` inputs, every public signal/computed/method, every class hook and the i18n keys keep
their names and types. The only public-contract detail that moves is the module path of the two
classes, which the entry re-exports unchanged.

## Landing

None - no persisted schema, no new dependency and no package-naming change; the `theme.ts` pattern,
`@Dynamic()`, `IDecafComponent`, the `_genui-palette.scss` mixin, the secondary entry's exports,
the `GenuiBlockState` state and the story utilities already exist in the repository.

## Slices

Three slices, each independently verifiable and committed separately. S1 and S2 are **sequential,
not parallel**: their product folders and story files are disjoint, but they edit the same three
wiring files (`src/gen-ui/index.ts`,
`src/gen-ui/components/genui-node/genui-node.component.ts`,
`src/gen-ui/components/genui-palette.spec.ts`), and moving a class without its import updates
turns the tree-wide spec typecheck red. S3 waits for both. Across specs, this spec runs **after**
the in-flight `entry-component-contract-port-genui-gantt-schedule/` (rows 102-103) and
`entry-component-contract-port-genui-social-diagram/` (rows 104 and 110), which edit the same
wiring files (plus `src/gen-ui/genui.module.ts`), move their classes out of
`components/renderers/` and `components/engines/`, and update `src/gen-ui/README.md`; no product
file is shared, and the slices sequence at those shared files. The in-flight harness-ui rows 80-92
share no file: they touch `src/harness-ui/**`, `src/harness-ui/README.md` and
`src/stories/harness-ui/**` only.

1. **S1 — echart contract.** Move `genui-echart.component.{ts,spec.ts}` into
   `src/gen-ui/components/genui-echart/`, extract the template and styles into
   `genui-echart.component.{html,scss}` with the palette mixin first, create `theme.ts`
   (3 class slots) and `README.md`, restore the `title`/`height` computeds, convert `themeColors`
   to the palette token chain, add `@Dynamic()`, `IDecafComponent` and the dark-palette effect,
   extend the 4 existing tests in place with title/height render, theme-slot walk, token-chain
   fallback, contract-surface and dark-mode proofs, update the three wiring files for the echart,
   add the `Default` play to the existing echart story and pin it in its 3-test story spec.
   Verification: the scoped lib unit run and the contract gate.
2. **S2 — map contract.** Move `genui-map.component.ts` into
   `src/gen-ui/components/genui-map/`, extract `genui-map.component.{html,scss}` with the palette
   mixin first, create `theme.ts` (11 class slots), `README.md` and `genui-map.component.spec.ts`
   (theme-slot walk, contract surface, palette tokens, projection/limits/selection behaviors,
   empty state, dark reaction); convert the inline styles to palette tokens; add `@Dynamic()`,
   `IDecafComponent` and the dark-palette effect; update the three wiring files for the map and
   keep the existing map story and its 3-test story spec. Runs after S1. Verification: the scoped
   lib unit run and the contract gate.
3. **S3 — entry README, evidence and gates.** Update `src/gen-ui/README.md` once for both
   components, fill the evidence index with the real gate output, keep the shared roadmap rows
   current, and run every gate.

## Criteria

### S1: GenuiEchartComponent (P1)

The ECharts renderer reaches the contract layout, palette-only styling, registration surface and
renders its declared title and height without changing its preset or theme-patch behavior.

**Acceptance Criteria**

1. The system SHALL place `GenuiEchartComponent` in
   `src/gen-ui/components/genui-echart/` with `genui-echart.component.ts`,
   `genui-echart.component.html`, `genui-echart.component.scss`, `theme.ts`,
   `genui-echart.component.spec.ts` and `README.md`; the flat
   `src/gen-ui/components/engines/genui-echart.component.ts` and
   `src/gen-ui/components/engines/genui-echart.component.spec.ts` SHALL be gone;
   `src/gen-ui/index.ts:44` SHALL export the class from
   `./components/genui-echart/genui-echart.component`;
   `src/gen-ui/components/genui-node/genui-node.component.ts:10` SHALL import it from
   `../genui-echart/genui-echart.component`;
   `src/gen-ui/components/genui-palette.spec.ts` SHALL import it from
   `./genui-echart/genui-echart.component` and list `GenuiEchartComponent` in its component table;
   `src/gen-ui/genui.module.ts` SHALL stay unchanged; and no file SHALL import the old
   `engines/genui-echart.component` path.
2. The component SHALL render through `templateUrl` and `styleUrl` with no inline `template:` or
   `styles:` property; the `.html` SHALL keep the localized failure paragraph, the optional title
   `figcaption`, and the chart host `div#host` with `[style.height.px]="height()"`, `role="img"`
   and `[attr.aria-label]="title() ?? 'chart'"`; the `.scss` SHALL keep `@use "../genui-palette";`
   and `@include genui-palette.dark-palette;` as its first two rules, so the compiled stylesheet
   carries the 12 dark `--decaf-*` tokens under `.dcf-palette-dark`.
3. The component SHALL keep its public contract: selector `ngx-decaf-genui-echart`; required input
   `node` (`GenuiNode`); optional input `state` (`GenuiBlockState | null`, default `null`); public
   field `host`; `failed` signal; `failureText`; lifecycle methods `ngOnInit` and `ngOnDestroy`;
   the internal members the existing spec exercises by name (`data`, `buildOption`, `themeColors`,
   `themeDefaults`, `withThemeDefaults`, `applyTheme`, `lastNode`, `instance`) SHALL stay; the
   class SHALL define public computeds `title` reading `node.title` and `height` reading
   `node.height` so the template resolves; no `ChangeDetectionStrategy` SHALL be added (POLICY);
   and the 4 existing behavior tests SHALL stay.
4. The `theme.ts` module SHALL expose `IGenuiEchartTheme` and `genuiEchartTheme`
   (`as const satisfies`) with the 3 slots `root`, `title` and `empty`, whose values SHALL be the
   current `genui-echart`, `genui-echart__title` and `genui-empty` class hooks byte for byte; the
   component SHALL expose `protected readonly theme: IGenuiEchartTheme = genuiEchartTheme`; the
   template SHALL bind the title and empty slots through `theme` and the chart host SHALL bind
   `elementClass()`; and the component spec SHALL walk every slot through the rendered DOM reading
   each class string from the theme constant, never hardcoded.
5. The `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values (every hex
   except `#fff`, `#ffffff`, `#000`, `#000000`; the fallbacks `#1f2430`, `#4b5563` and `#d9dee8`
   must be resolved), zero `rgb()`/`rgba()`/`hsl()`/`hsla()` literal other than pure black or white
   alpha, and zero relative `src/lib` imports; `themeColors(element)` SHALL resolve each channel by
   reading the computed style through the token chain ending in a `--dcf-color-*` token (primary
   `--dsl-g-font` → `--dsw-alias-label-primary` → `--decaf-text-color` → `--dcf-color-gray-9`;
   secondary `--dsl-g-font-meta` → `--dsl-g-font-data` → `--dsw-alias-label-secondary` →
   `--decaf-muted-color` → `--dcf-color-gray-6`; border `--dsl-g-border-strong` →
   `--dsl-g-border` → `--decaf-border-color` → `--dcf-color-gray-3`) and SHALL return palette token
   expressions with no literal hex when `defaultView` is absent; the component spec SHALL prove the
   `--dsl-g-*` host tokens still win and the fallback chain resolves the next token when the host
   token is empty.
6. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
   defaulting to `dcf-genui-echart-<generated value>`, a `locale` model, a `refreshing` model, an
   `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining the root
   slot with caller classes; the chart host SHALL bind `elementClass()`; the class SHALL carry
   `@Dynamic()` and SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from
   `NgxMediaService.isDarkModeSignal()` inside `untracked`.
7. The component SHALL preserve every existing behavior: the localized `chart.failed` paragraph on
   failure and `role="img"` with the `title` fallback on success; the preset expansion for `bar`,
   `line`, `area`, `pie`, `scatter`, `radar`, `gauge`, `funnel`, `treemap`, `sankey`, `graph`,
   `heatmap`, `bigline` and `wordCloud`; raw `option` sanitization through `sanitizeEChartOption`;
   authored styles winning over theme defaults; the appearance-only theme patch applied with
   `notMerge: false`; instance disposal on destroy; the `GenuiNodeComponent` echart case rendering
   the component with `[node]`; and the unchanged `GENUI_LIMITS` ECharts caps.
8. The existing `src/stories/gen-ui/genui-echart.stories.ts` SHALL keep meta title
   `Components/Gen UI/Echart`, `component: GenuiEchartComponent`, the `Default`, `Presets`,
   `Options`, `Error`, `Dispose` and closing `Dark mode` exports (the dark story entering dark
   with the in-canvas theme toggle); a `Default` play SHALL assert the rendered
   `figcaption` carries `Monthly sessions` and the chart host carries `role="img"`; and
   `src/stories/gen-ui/genui-echart.stories.spec.ts` SHALL keep its 3 tests pinning the meta,
   every export, the wired args and the `Default` play.
9. The folder `README.md` SHALL document what it is, the Consumer API (inputs, public members and
   contract members), the lazy engine load, the sanitizer, the theme-default and patch contract,
   the palette token resolution, the `chart.failed` i18n key, the theme-slot class contract, the
   dark mixin, the gotchas and the scoped spec command.

### S2: GenuiMapComponent (P1)

The offline map renderer reaches the contract layout, palette-only styling and registration
surface while keeping its coordinate projection, selection and limits behavior.

**Acceptance Criteria**

10. The system SHALL place `GenuiMapComponent` in `src/gen-ui/components/genui-map/` with
    `genui-map.component.ts`, `genui-map.component.html`, `genui-map.component.scss`, `theme.ts`,
    `genui-map.component.spec.ts` and `README.md`; the flat
    `src/gen-ui/components/engines/genui-map.component.ts` SHALL be gone; `src/gen-ui/index.ts:47`
    SHALL export the class from `./components/genui-map/genui-map.component`;
    `src/gen-ui/components/genui-node/genui-node.component.ts:11` SHALL import it from
    `../genui-map/genui-map.component`; `src/gen-ui/components/genui-palette.spec.ts` SHALL import
    it from `./genui-map/genui-map.component` and list `GenuiMapComponent` in its component table;
    `src/gen-ui/genui.module.ts` SHALL stay unchanged; and no file SHALL import the old
    `engines/genui-map.component` path.
11. The component SHALL render through `templateUrl` and `styleUrl` with no inline `template:` or
    `styles:` property; the `.html` SHALL keep the `figure`, the optional title `figcaption`, the
    localized empty paragraph, the offline SVG with `viewBox="0 0 100 60"`, `role="img"` and its
    canvas `aria-label`, the routes, markers, location list and offline note; the `.scss` SHALL
    keep `@use "../genui-palette";` and `@include genui-palette.dark-palette;` as its first two
    rules, so the compiled stylesheet carries the 12 dark `--decaf-*` tokens under
    `.dcf-palette-dark`.
12. The component SHALL keep its public contract: selector `ngx-decaf-genui-map`; required inputs
    `node` (`GenuiNode`) and `state` (`GenuiBlockState`); public fields `emptyText`, `offlineText`,
    `canvasLabel` and `selectLabel`; computeds `title`, `id`, `selected`, `points` and `routes`;
    method `select(id)`; no `ChangeDetectionStrategy` SHALL be added (POLICY); `points` SHALL clamp
    locations to `GENUI_LIMITS.maxMapLocations` and project them into the `0..100` by `0..60` view
    box; `routes` SHALL clamp to `GENUI_LIMITS.maxMapRoutes` and
    `GENUI_LIMITS.maxMapRoutePoints`; and `select(id)` SHALL write the id into the block field
    named by the node `id`.
13. The `theme.ts` module SHALL expose `IGenuiMapTheme` and `genuiMapTheme` (`as const
    satisfies`) with the 11 slots `root`, `title`, `empty`, `canvas`, `surface`, `route`, `marker`,
    `markerSelected`, `list`, `itemSelected` and `note`, whose values SHALL be the current
    `genui-map`, `genui-map__title`, `genui-empty`, `genui-map__canvas`, `genui-map__surface`,
    `genui-map__route`, `genui-map__marker`, `genui-map__marker--selected`, `genui-map__list`,
    `genui-map__item--selected` and `genui-map__note` class hooks byte for byte; the component
    SHALL expose `protected readonly theme: IGenuiMapTheme = genuiMapTheme`; the template SHALL
    bind every slot through `theme` (root through `elementClass()`), the selected marker and item
    classes SHALL flip with `selected()`; and the component spec SHALL walk every slot through the
    rendered DOM reading each class string from the theme constant, never hardcoded.
14. The `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values (every hex
    except `#fff`, `#ffffff`, `#000`, `#000000`; the occurrences `#3b5bdb`, `#6b7280`, `#e8590c`
    and `#eef2f8` must be resolved), zero `rgb()`/`rgba()`/`hsl()`/`hsla()` literal other than pure
    black or white alpha, and zero relative `src/lib` imports; every colour SHALL resolve through
    the entry token chain (`--dsl-g-*`, then `--dsw-alias-*`, then `--decaf-*`) ending in a
    `--dcf-color-*` token or an inherited keyword, with surface `--dcf-color-gray-1`, accent
    `--dcf-color-secondary`, selected marker `--dcf-color-warning` and muted text
    `--dcf-color-gray-6`; and the component spec SHALL read
    `src/gen-ui/components/genui-map/genui-map.component.scss` and assert the palette mixin and
    absence of off-palette literals.
15. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
    defaulting to `dcf-genui-map-<generated value>`, a `locale` model, a `refreshing` model, an
    `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining the root
    slot with caller classes; the root `figure` SHALL bind `elementClass()`; the class SHALL carry
    `@Dynamic()` and SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from
    `NgxMediaService.isDarkModeSignal()` inside `untracked`.
16. The component SHALL preserve every behavior and hook: the `map.empty` paragraph when there are
    no locations; the localized `map.canvas`, `map.select` and `map.offline` texts; the SVG
    surface, route polylines and marker circles with their `<title>` labels; clicking a marker or
    a list button SHALL call `select(id)` and flip the selected classes; the `selected` computed
    SHALL reflect the state field named by the node `id`; the `GenuiNodeComponent` map case SHALL
    render the component with `[node]` and `[state]`; and the component SHALL make no network
    request.
17. The existing `src/stories/gen-ui/genui-map.stories.ts` SHALL keep meta title
    `Components/Gen UI/Map`, `component: GenuiMapComponent`, its module JSDoc `@summary`, and the
    `Default` (with its play selecting the first location and asserting the selected class),
    `Selection`, `Empty` and closing `Dark mode` exports (the dark story entering dark with the
    in-canvas theme toggle); and `src/stories/gen-ui/genui-map.stories.spec.ts` SHALL keep its 3
    tests pinning the meta, every export, the wired args and the play.
18. The folder `README.md` SHALL document what it is, the Consumer API (inputs, public members and
    contract members), the offline coordinate projection and limits, the selection state contract,
    the `map.*` i18n keys, the theme-slot class contract, the dark mixin, the gotchas and the
    scoped spec command.

### S3: entry README, evidence, roadmap and gates (P1)

Both components are proven by the contract gate, the deterministic specs and the recorded gate
commands, with the entry README and the series guide kept current.

**Acceptance Criteria**

19. The system SHALL update `src/gen-ui/README.md` to name `GenuiEchartComponent`
    (`components/genui-echart/`) and `GenuiMapComponent` (`components/genui-map/`) additively,
    keeping every existing statement in the additive-renderers, theming, security and heavy-engines
    sections true and not rewording another slice's text.
20. The evidence index SHALL record the scoped lib unit run, lint, the spec typecheck, the lib
    typecheck, both contract-gate modes and the parent roadmap gate with their exit status at the
    reviewed HEAD.
21. The shared roadmap rows 111 and 112 SHALL read
    `in spec entry-component-contract-port-genui-echart-map` in `roadmap.md` (status and spec
    column) and in `evidence/inventory.tsv` (status column); row 101 SHALL stay `excluded`; rows
    102-110 and 113 SHALL not be assigned to this spec; and at the reviewed HEAD
    `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` and
    `node workdocs/ai/specs/features/entry-component-contract-port-genui-echart-map/check-genui-echart-map-contract.mjs`
    SHALL exit 0 in default mode.
22. The scoped lib unit run SHALL pass the moved echart spec, the new map spec, the two 3-test
    story specs and the palette spec (13 tests covering both added components); the lint gate and
    the two TypeScript gates SHALL pass.
23. The system SHALL have
    `node workdocs/ai/specs/features/entry-component-contract-port-genui-echart-map/check-genui-echart-map-contract.mjs --contract`
    exit 0 at the reviewed HEAD, proving the six artifacts per component, the 3 + 11 theme slots
    bound through the templates, `@Dynamic()`, `IDecafComponent`, the palette-only sources, the
    folder moves and wiring, the echart title/height restore, the two story sets and the entry
    README names.

## Out of scope

| Excluded | Why |
| --- | --- |
| Rows 102-104 and 110 (`GenuiGanttComponent`, `GenuiScheduleComponent`, `GenuiSocialPostComponent`, `GenuiDiagramComponent`) and their specs | In flight; this spec runs after them at the shared wiring files and never edits their files or spec folders |
| Rows 105-109 (agent entry), row 113 and every later row | Rows 105-109 belong to another entry; this planner's scope is harness-ui and gen-ui entries, with row 113 and later following from the roadmap |
| The graph editor rows (`src/diagrams/components/graph/**`) | Program scope excludes the graph editor (owner decision 2026-12-16, "nao pow, nao inclui graph!") |
| Adding either component to `src/gen-ui/genui.module.ts` | Neither component is in `GenuiModule` today; the entry export and `GenuiNodeComponent` import are their consumers, and adding a new NgModule export is an unrequested public API change |
| Changing the `node`/`state` inputs, the `GenuiEChart`/`GenuiMap` types, `sanitize.ts`, `limits.ts`, `genui-asset-loader.service.ts` or the i18n catalogs | They are the proven behavior contracts; the components keep importing them unchanged |
| Renaming the `genui-echart*`/`genui-map*`/`genui-empty` class hooks or changing the `aria-*` bindings | They are the published selector and accessibility contract used by the component specs and the story plays |
| Adding `ChangeDetectionStrategy.OnPush` | Program policy: an existing component that lacks it stays as-is |
| Moving `theme.ts` slots into Tailwind utilities or renaming hooks to `dcf-*` | The entry's published styling system is token-based SCSS with the dark mixin; the gen-ui precedent keeps the hook names byte for byte |
| Adding i18n keys or changing copy | Both components resolve every visible string through existing `chart.*`/`map.*` keys; no new key is invented |
| Running the full suite, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped lib run, lint and the two typechecks settle this delivery |
| Screenshots of any state | Program evidence policy (2026-12-16): no PNG evidence; a visual check is prose in `REPORT.md` |
| Adding seed data or fixtures | The components persist nothing |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Two rows in this spec | Rows 111 (`GenuiEchartComponent`, 368 class lines, 162 spec lines) and 112 (`GenuiMapComponent`, 186 lines, no spec), three slices | The task names rows 111 and 112; both are the next `pending` gen-ui rows and both sit below the program's 1144-line solo benchmark; they share no product file | n |
| Sequential slices | S1 (echart) then S2 (map); S3 after both | Both slices edit the same three wiring files (`src/gen-ui/index.ts`, `genui-node.component.ts`, `genui-palette.spec.ts`); moving a class without its import updates turns the tree-wide spec typecheck red | n |
| Shared-file sequencing against in-flight rows 102-104 and 110 | This spec runs after `entry-component-contract-port-genui-gantt-schedule` and `entry-component-contract-port-genui-social-diagram` land at `src/gen-ui/index.ts`, `src/gen-ui/components/genui-node/genui-node.component.ts`, `src/gen-ui/components/genui-palette.spec.ts` and `src/gen-ui/README.md` | Those specs edit the same four files on their own lines (and `genui.module.ts` for rows 102-104); running concurrently would conflict and leave the typecheck red mid-move | y |
| Shared files against in-flight harness-ui rows 80-92 | No shared file: those rows touch `src/harness-ui/**`, `src/harness-ui/README.md` and `src/stories/harness-ui/**` only | Different secondary entry; the gen-ui entry is untouched by those slices | y |
| Folder layout | `src/gen-ui/components/genui-echart/` and `src/gen-ui/components/genui-map/` | The roadmap rule moves a flat component into its own `<area>/<name>/` folder so `theme.ts` and the README live with it; `engines/` keeps mermaid, plot, scene3d and svg after rows 110-112 move | n |
| Theme shape | Class-name slots (3 echart, 11 map) whose values are the current hooks byte for byte; colours stay in token-based SCSS compiled with `_genui-palette.scss` (and in the echart's runtime token resolution) | Matches the delivered `genui-visual` precedent: gen-ui styling is design-system token SCSS, not Tailwind utilities; the slots are the hooks the specs and consumers already select | n |
| Echart template member restore | Add public `title` and `height` computeds over `node` | The baseline template already calls `title()` and `height()` (`genui-echart.component.ts:58,64,66`) and `GenuiEChart` declares both fields (`types.ts:1610-1619`); without them the extracted template throws on render and the theme-slot spec cannot mount the component | n |
| Echart palette resolution | `themeColors` reads the computed style through token chains ending in `--dcf-color-*`, keeping `--dsl-g-*` host tokens first; null `defaultView` returns palette token expressions | ECharts canvas needs resolved color strings, not CSS `var()`; reading the computed token value preserves the published host-token override while removing the three literal hex fallbacks | n |
| Map palette conversion | Stylesheet expressions end in `--dcf-color-gray-1` (surface), `--dcf-color-secondary` (route, marker, selected outline), `--dcf-color-warning` (selected marker) and `--dcf-color-gray-6` (note) | Replaces the four off-palette hex literals with existing palette tokens while preserving the distinct selected-marker state and the dark mixin vocabulary | n |
| Echart story strengthening | Keep `genui-echart.stories.ts` and add a `Default` play asserting the title `figcaption` and chart host; keep 3-test story spec and pin the play | Row 111 already has a story naming the class and closing with `Dark mode`; the play proves the restored `title`/`height` template render without adding a new story file | n |
| `GenuiModule` registration | Neither component is added to `src/gen-ui/genui.module.ts`; the entry exports and `GenuiNodeComponent` imports stay their consumers | Neither is in the NgModule today; adding new exports is an unrequested public API change | n |
| Neighbour gate relaxation | None needed | Every `check-*.mjs` was scanned on 2026-12-16: no neighbour gate pins row 111 or 112, both classes, both tags or the old `engines/genui-echart`/`engines/genui-map` paths | y |
| `saaskit/angular` counterpart | None; the reference checkout was searched on 2026-12-16 for both classes, tags and feature strings (0 matches) | The owner asked to inspect the counterpart before porting; the roadmap records `saaskit: none` for both rows | y |

**Parallel safety.** S1 and S2 are sequential because of the three shared wiring files; their
product folders and story files are disjoint. S3 touches `src/gen-ui/README.md`, the spec folder
and the two shared roadmap files. Across specs, no in-flight harness-ui row (80-92) shares a file
with this slice; the in-flight rows 102-104 and 110 sequence before this spec at the wiring files
and the entry README; the next gen-ui row (113) shares no file.

**Open questions:** none blocking - the pairing, the sequential slices, the folder layout, the
theme shapes, the echart member restore, the palette conversions and the story strengthening are
recorded above and do not stop the deliverable.

## Differences from the source

None - no visual design source binds this change; the current components are the evidence, and the
contract in `decaf-angular-component`, the `genui-visual` precedent and the styling skill's palette
define the target.

## Sources

- Owner instruction, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".
- Scope instruction, 2026-12-16 (verbatim, as relayed): only harness-ui and gen-ui entries; next pending gen-ui rows after 110 are 111 then 112; rows 105-109 belong to other entries; graph excluded.
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate plus deterministic specs and the recorded gate commands; `OnPush` is not required on an existing component; the graph editor is excluded.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` rows 111 and 112, `evidence/inventory.tsv`); the freshest sliced templates `entry-component-contract-port-genui-social-diagram/` (rows 104 and 110) and `entry-component-contract-port-genui-gantt-schedule/` (rows 102-103).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract and secondary-entry rules), `decaf-angular-styling` (palette, dark, hook naming), `decaf-angular-storybook` (closing `Dark mode`, module JSDoc, plays), `decaf-angular-testing` (theme slot proof through the DOM).
- Current state - echart: `src/gen-ui/components/engines/genui-echart.component.ts` (368 lines; interfaces 9-17, `asRecord` 19-23, class JSDoc 25-51, `@Component` 52-84 with inline template 54-69 and inline styles 70-82, class 85, `node` 91, `state` 93, `host` 95, `failed` 97, `failureText` 99, effect 105-113, `ngOnInit` 121, `ngOnDestroy` 135, `data` 142, `buildOption` 148-244, `themeColors` 253-266 with hex fallbacks 255/262-264, `themeDefaults` 277-289, `withThemeDefaults` 301-326, `applyTheme` 335-347, `render` 355-367); `genui-echart.component.spec.ts` (162 lines, 4 tests at 86, 111, 133, 149, prototype cast at 42, TOKENS at 44-48).
- Current state - map: `src/gen-ui/components/engines/genui-map.component.ts` (186 lines; `MapPoint` 7-13, class JSDoc 15-21, `@Component` 22-107 with inline template 24-67 and inline styles 68-105, class 108, `i18n` 109, `node` 112, `state` 114, `emptyText` 117, `offlineText` 119, `canvasLabel` 121, `selectLabel` 123, `title` 125, `id` 126, `selected` 128-131, `bounds` 133-146, `points` 148-162, `routes` 164-180, `select` 182-185); hex occurrences at 75, 78, 83, 87, 98, 102.
- Consumers and wiring: `src/gen-ui/index.ts:44` (echart) and `:47` (map); `src/gen-ui/components/genui-node/genui-node.component.ts:10`/`:50` (echart) and `:11`/`:51` (map), tags rendered at `genui-node.component.html:767`/`:775`; `src/gen-ui/components/genui-palette.spec.ts` has no import or table row for either component today; `src/gen-ui/genui.module.ts` lists neither component.
- Stories and story specs: `src/stories/gen-ui/genui-echart.stories.ts` (179 lines; meta 55-68, `Default` 72, `Presets` 76, `Options` 112, `Error` 125, `Dispose` 133 with play 146-158, `DarkMode` 160-178) plus its 3-test `genui-echart.stories.spec.ts` (43 lines); `src/stories/gen-ui/genui-map.stories.ts` (105 lines; meta 49-62, `Default` 66-73 with play, `Selection` 75, `Empty` 78, `DarkMode` 84-104) plus its 3-test `genui-map.stories.spec.ts` (35 lines).
- Entry README: `src/gen-ui/README.md` theming 99-115, security boundaries 149-157, heavy engines 159-165 (the `echarts` mention at 161, the map mention at 164).
- Contract analog: `src/gen-ui/components/genui-visual/` (component `@Dynamic()` at 89, `implements IDecafComponent` at 96, media service at 103, contract inputs 111-119, `elementClass` at 130, dark effect at 163; `theme.ts:25`/`:43`; `.scss:1-3` palette and token chain; README); `src/lib/shared/interfaces.ts:194` (`IDecafComponent`), `src/lib/services/media/media.service.ts:98` (`isDarkModeSignal`), `:812` (`toggleClass`), `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`), `src/lib/shared/helpers.ts:349`/`:352` (`generateRandomValue`).
- Unchanged dependencies: `src/gen-ui/sanitize.ts:207` (`sanitizeEChartOption`), `src/gen-ui/genui-asset-loader.service.ts:52` (`load`), `src/gen-ui/limits.ts:100` (`maxChartPoints`), `:108-110` (`maxMapLocations`, `maxMapRoutes`, `maxMapRoutePoints`), `:142-146` (ECharts option limits), `src/gen-ui/types.ts:1610-1619` (`GenuiEChart`), `:1631-1671` (`GenuiMap*`), `src/gen-ui/i18n/genui-i18n.ts:38-39` (`chart.empty`, `chart.failed`), `:43-49` (`map.*`), `src/gen-ui/render-context.ts:103` (`GenuiBlockState`), `src/gen-ui/components/_genui-palette.scss:14-35` (12 dark tokens), `src/assets/theme/variables.scss:203-213` (`--dcf-color-gray-0..10`), `:131-178` (semantic tokens).
- The `saaskit/angular` reference checkout at `/home/demerson/development/saaskit/angular` holds no counterpart (searched 2026-12-16 for `GenuiEchart`, `GenuiMap`, `genui-echart` and `genui-map` across `src/` and `tests/`; 0 matches).
