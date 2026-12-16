# Entry component contract port — gen-ui slice: mermaid and plot

**Approved**: 2026-12-16 - user: "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap rows 113 and 114 of the shared `entry-component-contract-port` inventory,
the next two `pending` gen-ui rows in roadmap order after the in-flight gen-ui rows 102-104 and
110-112 (rows 105-109 belong to the `agent` entry and are out of this planner's scope; the graph
editor is excluded):

- `GenuiMermaidComponent` (`ngx-decaf-genui-mermaid`, added 2026-11-20 in `24097fad`, roadmap row
  113): 186-line class at `src/gen-ui/components/engines/genui-mermaid.component.ts` with an inline
  template at lines 54-62 and inline styles at lines 63-75. It has no `.html`, no `.scss`, no
  `theme.ts`, no folder `README.md`, no component spec, no `@Dynamic()` and no `IDecafComponent`;
  its class imports none of the library contract symbols. Its story
  `src/stories/gen-ui/genui-mermaid.stories.ts` (103 lines, five exports ending in `Dark mode`,
  with no `Default` play) and its 3-test story spec already name the class and tag, so the roadmap
  records no story gap; `src/gen-ui/README.md` mentions the lazy `mermaid` engine in prose at lines
  148 and 161 but neither the class nor the folder. The class carries the security-sensitive
  contract that must not move: `MERMAID_DIAGRAM_KINDS` allowlist, `ensureFlowchartKind` /
  `mermaidKind` kind detection, `prepareSankeySource` / `restore` for non-ASCII Sankey labels,
  one retry with `repairMermaidSource`, `securityLevel: 'strict'`, and a trimmed `<svg[\s>]` root
  check before `DomSanitizer.bypassSecurityTrustHtml`.
- `GenuiPlotComponent` (`ngx-decaf-genui-plot`, added 2026-11-20 in `24097fad`, roadmap row 114):
  127-line class at `src/gen-ui/components/engines/genui-plot.component.ts` with an inline template
  at lines 33-65 and inline styles at lines 66-74. It has no `.html`, no `.scss`, no `theme.ts`, no
  folder `README.md`, no component spec, no `@Dynamic()` and no `IDecafComponent`; its
  `PALETTE` constant at line 22 carries six off-palette hex values — `#3b5bdb`, `#22a06b`,
  `#e8590c`, `#9c36b5`, `#1f9ed4` and `#c2255c` (the roadmap audit lists only four of them:
  `#1f9ed4`, `#22a06b`, `#3b5bdb`, `#9c36b5`; all six must be resolved). Its story
  `src/stories/gen-ui/genui-plot.stories.ts` (158 lines, eight exports ending in `Dark mode`, with
  no `Default` play) and its 3-test story spec already name the class and tag, so the roadmap
  records no story gap; `src/gen-ui/README.md` names the inline `plot` kind in prose at line 163 but
  neither the class nor the folder.

Neither component lives in its own folder with the six contract artifacts, exposes the shared
`IDecafComponent` surface, carries `@Dynamic()` or follows the media service's dark palette; both
keep class hooks inside inline templates, both bypass the entry's palette-only token chain even
though the entry ships `_genui-palette.scss` with the 12 dark `--decaf-*` tokens, and the plot's
default series palette paints off-palette literals in the SVG.

When this ships, both renderers live in per-component folders with their own template, stylesheet,
`theme.ts`, spec and README, their look is palette-only SCSS compiled with the dark mixin, their
class hooks come from `theme.ts` slots, they implement `IDecafComponent`, carry `@Dynamic()` and
follow the media service's dark palette, the mermaid keeps every kind, sankey, repair, trusted-SVG
and failure behavior intact, the plot keeps its sampling, projection, series-kind and color-override
behavior with a palette-token default palette, both story sets gain a `Default` play, and the entry
README names both classes and folders.

## Shape

This reuses the contract pattern already delivered in the `gen-ui` entry by
`src/gen-ui/components/genui-visual/` (`theme.ts` slots, external template and stylesheet,
`IDecafComponent`, `@Dynamic()`, media-service dark toggle inside `untracked`, folder README) and
the in-flight gen-ui slices `entry-component-contract-port-genui-gantt-schedule/`,
`entry-component-contract-port-genui-social-diagram/` and
`entry-component-contract-port-genui-echart-map/`. No new abstraction is introduced. The rules
that change an outcome stay where they are: the Mermaid kind/allowlist/sankey/repair helpers in
`src/gen-ui/mermaid-safe.ts` and `src/gen-ui/schema.ts`, the engine loader in
`src/gen-ui/genui-asset-loader.service.ts`, the expression sampler in `src/gen-ui/safe-math.ts`,
the limits in `src/gen-ui/limits.ts`, the node payloads in `src/gen-ui/types.ts` and the i18n
catalogs in `src/gen-ui/i18n/genui-i18n.ts`, all unchanged in behavior.

1. `GenuiMermaidComponent` (exists) moves into `src/gen-ui/components/genui-mermaid/` and renders
   through `genui-mermaid.component.html` (new) and `genui-mermaid.component.scss` (new), binding
   the slots of `genui-mermaid/theme.ts` (new); it keeps loading the engine through
   `GenuiAssetLoaderService` (exists) and keeps `mermaid-safe.ts` (exists) and `schema.ts` (exists).
2. The mermaid class (exists) gains `@Dynamic()`, the `IDecafComponent` surface, the
   `NgxMediaService` (exists) dark toggle inside `untracked`, `genui-mermaid.component.spec.ts`
   (new) and `README.md` (new).
3. `GenuiPlotComponent` (exists) moves into `src/gen-ui/components/genui-plot/`, renders through
   `genui-plot.component.html` (new) and `genui-plot.component.scss` (new), and binds the slots of
   `genui-plot/theme.ts` (new).
4. The plot class (exists) resolves its six default series colors through the entry palette token
   chain, binds series colors through SVG style bindings, gains `@Dynamic()`, the
   `IDecafComponent` surface, the dark toggle, `genui-plot.component.spec.ts` (new) and
   `README.md` (new).
5. `src/gen-ui/index.ts` (exists, lines 43 and 45), `src/gen-ui/components/genui-node/genui-node.component.ts`
   (exists, lines 12-13) and `src/gen-ui/components/genui-palette.spec.ts` (exists) update their
   imports; the palette spec adds both components to its table; `src/gen-ui/genui.module.ts`
   (exists) stays unchanged.
6. `src/stories/gen-ui/genui-mermaid.stories.ts` (exists) and
   `src/stories/gen-ui/genui-plot.stories.ts` (exists) keep their story sets and gain a `Default`
   play; both 3-test story specs stay and pin the play; `src/gen-ui/README.md` (exists) names both
   classes and folders additively.
7. out: every selector, input, public signal/computed/method, class hook, i18n key and rendered
   behavior stays identical; the folders, `theme.ts` slots, `IDecafComponent` surface, palette-only
   styles, plot token palette, story plays and READMEs are the new observable surface.

```mermaid
flowchart LR
    A["GenuiMermaidComponent (exists, moves)"] --> B["genui-mermaid.component.html (new)"]
    B --> C["genui-mermaid/theme.ts (new)"]
    A --> D["genui-mermaid.component.scss (new)"]
    D --> E["_genui-palette.scss (exists)"]
    A --> F["GenuiAssetLoaderService (exists)"]
    A --> G["mermaid-safe.ts (exists)"]
    A --> H["schema.ts (exists)"]
    A --> I["GenuiI18nService (exists)"]
    A --> J["NgxMediaService (exists)"]
    K["GenuiPlotComponent (exists, moves)"] --> L["genui-plot.component.html (new)"]
    L --> M["genui-plot/theme.ts (new)"]
    K --> N["genui-plot.component.scss (new)"]
    N --> E
    K --> O["safe-math.ts (exists)"]
    K --> I
    K --> J
    P["src/gen-ui/index.ts (exists)"] --> A
    P --> K
    Q["genui-node.component.ts (exists)"] --> A
    Q --> K
    R["genui-palette.spec.ts (exists)"] --> A
    R --> K
    S["genui-mermaid.stories.ts (exists)"] --> A
    T["genui-plot.stories.ts (exists)"] --> K
    U["src/gen-ui/README.md (exists)"] --> A
    U --> K
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - both selectors, the `code`/`node` inputs, every public signal/computed/method, every class hook, every `aria-*` binding and every i18n key keep their names, types and behavior; the plot default series colors become palette token expressions while an explicit `entry.color` still wins |
| stored data | nothing to migrate - both renderers are presentation-only: the mermaid reads Mermaid source and holds local signals, the plot reads a validated `GenuiPlot` node and renders sampled SVG |
| readers | `src/gen-ui/index.ts` and `src/gen-ui/components/genui-node/genui-node.component.ts` import the same classes from their folder paths; `genui-palette.spec.ts` imports both and lists them in its component table; the moved/new component specs read their folder paths; both story files and the entry README are updated readers |
| palette | the mermaid stylesheet compiles `_genui-palette.scss` and introduces no colour literal; `GenuiPlotComponent`'s six default series colors resolve through `--dsl-g-chart-N` → `--dsw-alias-chart-N` → `--dcf-color-*` token expressions with no literal hex, every ink clears the WCAG 2.2 1.4.11 3:1 floor on `#fff`, gray-8 and gray-9, and the one ink that cannot pass in dark (primary) has a `:host-context(.dcf-palette-dark)` token override |

Data: none - both components render caller-supplied data and keep local UI state; nothing is
persisted, fetched or seeded by this slice (the mermaid fetches its engine through the existing
configured lazy asset loader, unchanged).

## Surface

None - nothing consumed outside: no route, service, fetch or persisted shape is added. The
selectors `ngx-decaf-genui-mermaid` and `ngx-decaf-genui-plot`, the exported class names, the
`code`/`node` inputs, every public signal/computed/method, every class hook and the i18n keys keep
their names and types. The only public-contract details that move are the module paths of the two
classes, which the entry re-exports unchanged, and the shared contract members
(`className`, `uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass`) plus the `@Dynamic()`
registry registration that every gen-ui renderer already publishes.

## Landing

None - no persisted schema, no new dependency and no package-naming change; the `theme.ts` pattern,
`@Dynamic()`, `IDecafComponent`, the `_genui-palette.scss` mixin, the secondary entry's exports,
the `GenuiNode` payloads and the story utilities already exist in the repository.

## Slices

Three slices, each independently verifiable and committed separately. S1 and S2 are **sequential,
not parallel**: their product folders and story files are disjoint, but they edit the same three
wiring files (`src/gen-ui/index.ts`,
`src/gen-ui/components/genui-node/genui-node.component.ts`,
`src/gen-ui/components/genui-palette.spec.ts`), and moving a class without its import updates
turns the tree-wide spec typecheck red. S3 waits for both. Across specs, this spec runs **after**
the in-flight `entry-component-contract-port-genui-gantt-schedule/` (rows 102-103),
`entry-component-contract-port-genui-social-diagram/` (rows 104 and 110) and
`entry-component-contract-port-genui-echart-map/` (rows 111-112), which edit the same wiring files,
move their classes out of `components/renderers/` and `components/engines/`, and update
`src/gen-ui/README.md` (the in-flight `genui.module.ts` edits belong to the gantt/schedule and
social-post moves only); no product file is shared, and the slices sequence at those shared files.
The in-flight harness-ui rows share no file: they touch `src/harness-ui/**`,
`src/harness-ui/README.md` and `src/stories/harness-ui/**` only.

1. **S1 — mermaid contract.** Move `genui-mermaid.component.ts` into
   `src/gen-ui/components/genui-mermaid/`, extract the template and styles into
   `genui-mermaid.component.{html,scss}` with the palette mixin first, create `theme.ts`
   (2 class slots) and `README.md`, create `genui-mermaid.component.spec.ts` (loading, valid SVG
   render, blank/unsupported failures, repair retry, non-SVG rejection, sankey encode/restore,
   theme-slot walk, contract surface, renderable registration and dark reaction), add `@Dynamic()`,
   `IDecafComponent` and the dark-palette effect, update the three wiring files for the mermaid,
   add the `Default` play to the existing mermaid story and pin it in its 3-test story spec.
   Verification: the scoped lib unit run and the contract gate.
2. **S2 — plot contract.** Move `genui-plot.component.ts` into
   `src/gen-ui/components/genui-plot/`, extract `genui-plot.component.{html,scss}` with the palette
   mixin first, create `theme.ts` (4 class slots), `README.md` and
   `genui-plot.component.spec.ts` (empty and invalid-expression fallbacks, figure/title/aria/legend
   rendering, sampling and projection math, line/area/scatter rendering, color override and token
   palette cycle, theme-slot walk, contract surface, renderable registration and dark reaction);
   convert the six default `PALETTE` hexes to the palette-compliant token chains of criterion 14,
   add the `:host-context(.dcf-palette-dark)` `--genui-plot-chart-4` override to the stylesheet, and
   bind series colors through SVG style bindings; add `@Dynamic()`, the `IDecafComponent` surface and the dark-palette
   effect; update the three wiring files for the plot; add the `Default` play to the existing plot
   story and pin it in its 3-test story spec. Runs after S1. Verification: the scoped lib unit run
   and the contract gate.
3. **S3 — entry README, evidence and gates.** Update `src/gen-ui/README.md` once for both
   components, fill the evidence index with the real gate output, keep the shared roadmap rows
   current, and run every gate.

## Criteria

### S1: GenuiMermaidComponent (P1)

The Mermaid renderer reaches the contract layout, palette-only styling, registration surface and
keeps its lazy engine, security boundary and retry behavior unchanged.

**Acceptance Criteria**

1. The system SHALL place `GenuiMermaidComponent` in
   `src/gen-ui/components/genui-mermaid/` with `genui-mermaid.component.ts`,
   `genui-mermaid.component.html`, `genui-mermaid.component.scss`, `theme.ts`,
   `genui-mermaid.component.spec.ts` and `README.md`; the flat
   `src/gen-ui/components/engines/genui-mermaid.component.ts` SHALL be gone;
   `src/gen-ui/index.ts:43` SHALL export the class from
   `./components/genui-mermaid/genui-mermaid.component`;
   `src/gen-ui/components/genui-node/genui-node.component.ts:12` SHALL import it from
   `../genui-mermaid/genui-mermaid.component` (the `imports` entry and the
   `genui-node.component.html:755` tag stay unchanged); `src/gen-ui/components/genui-palette.spec.ts`
   SHALL import it from `./genui-mermaid/genui-mermaid.component` and list
   `GenuiMermaidComponent` in its component table; `src/gen-ui/genui.module.ts` SHALL stay
   unchanged (it lists neither component); and no file SHALL import the old
   `engines/genui-mermaid.component` path.
2. The component SHALL render through `templateUrl` and `styleUrl` with no inline `template:` or
   `styles:` property; the `.html` SHALL keep the three branches — success `<figure>` with
   `[innerHTML]` of the trusted content, failure `<p>` with `failureText()`, and loading `<p>` with
   `loadingText` — binding the figure through `elementClass()` and the two paragraphs through
   `theme.empty`; the `.scss` SHALL keep `@use "../genui-palette";` and
   `@include genui-palette.dark-palette;` as its first two rules, keep the `.genui-mermaid` flex
   centering/overflow rule and the `.genui-mermaid ::ng-deep svg` max-width/auto-height rule, and
   the compiled stylesheet SHALL carry the 12 dark `--decaf-*` tokens under `.dcf-palette-dark`.
3. The component SHALL keep its public contract: selector `ngx-decaf-genui-mermaid`; input `code`
   (`string`, default `''`); public signals `html` (`SafeHtml | null`), `failed` (boolean),
   `failureText` (string) and `loadingText` (string); computed `resolved` true iff `html()` is not
   null; no `ChangeDetectionStrategy` SHALL be added (POLICY); and the existing behavior SHALL
   stay: kind read past comments/frontmatter with `mermaidKind`, header inference with
   `ensureFlowchartKind`, `MERMAID_DIAGRAM_KINDS` allowlist rejection, lazy
   `GenuiAssetLoaderService.load('mermaid')`, `initialize({ startOnLoad: false, securityLevel: 'strict', suppressErrorRendering: true })`,
   render id prefixed `genui-mermaid-`, Sankey ASCII encode/restore for `sankey`/`sankey-beta`,
   at most one retry with `repairMermaidSource` only when it changes the source, localized
   `mermaid.failed` / `mermaid.unsupported` with `{ kind: kind || '?' }`, `map.loading` as the
   loading text, and rejection of any rendered string whose trimmed form does not start with
   `<svg` followed by whitespace or `>`; `src/gen-ui/mermaid-safe.ts`, `src/gen-ui/schema.ts`,
   `src/gen-ui/genui-asset-loader.service.ts` and `src/gen-ui/i18n/genui-i18n.ts` SHALL stay
   unchanged.
4. The `theme.ts` module SHALL expose `IGenuiMermaidTheme` and `genuiMermaidTheme`
   (`as const satisfies`) with the 2 slots `root` and `empty`, whose values SHALL be the current
   `genui-mermaid` and `genui-empty` class hooks byte for byte; the component SHALL expose
   `protected readonly theme: IGenuiMermaidTheme = genuiMermaidTheme`; the template SHALL bind the
   root slot through `elementClass()` and both failure and loading paragraphs through
   `theme.empty`; and the component spec SHALL walk both slots through the rendered DOM reading
   each class string from the theme constant, never hardcoded.
5. The `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values (every hex
   except `#fff`, `#ffffff`, `#000`, `#000000`), zero `rgb()`/`rgba()`/`hsl()`/`hsla()` literal
   other than pure black or white alpha, and zero relative `src/lib` imports; `theme.ts` SHALL
   hold class hooks only; the scss SHALL stay palette-only; and the trusted-SVG path SHALL stay
   exactly the trimmed `<svg` root check followed by `DomSanitizer.bypassSecurityTrustHtml`,
   with no other HTML sink and no weakened `securityLevel`.
6. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
   defaulting to `dcf-genui-mermaid-<generated value>`, a `locale` model, a `refreshing` model, an
   `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining the root
   slot with caller classes; the success figure SHALL bind `elementClass()`; the class SHALL carry
   `@Dynamic()` and SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from
   `NgxMediaService.isDarkModeSignal()` inside `untracked`; and the component spec SHALL assert
   `NgxRenderingEngine.components('ngx-decaf-genui-mermaid').constructor` is the component class.
7. The new `genui-mermaid.component.spec.ts` SHALL be deterministic (a stub
   `GenuiAssetLoaderService`, no real engine import or network) and SHALL prove: the loading
   paragraph while the engine promise is pending; the trusted SVG rendered in the figure with
   `resolved()` true; blank code failing with localized `mermaid.failed` and no engine load;
   an unsupported kind failing with the localized `mermaid.unsupported` message containing the
   kind and no engine load; kind detection past a leading comment/frontmatter and the inferred
   header for a headerless flowchart; one repair retry on a repairable render error with the
   repaired source and no retry when unchanged; the second failure setting `mermaid.failed`; a
   non-SVG engine result rejected with `html` null and `failed` true; a Sankey source encoded for
   the engine and its labels restored in the displayed SVG; the engine initialized with
   `startOnLoad: false`, `securityLevel: 'strict'` and `suppressErrorRendering: true`; the
   Portuguese locale resolution; the theme slots; the contract surface; and the dark reaction.
8. The existing `src/stories/gen-ui/genui-mermaid.stories.ts` SHALL keep meta title
   `Components/Gen UI/Mermaid`, `component: GenuiMermaidComponent`, its module JSDoc `@summary`,
   the `Default`, `Loading`, `UnsupportedKind`, `Failure` and closing `Dark mode` exports (the dark
   story entering dark with the in-canvas theme toggle), and the existing loader providers; a
   `Default` play SHALL assert the rendered `figure.genui-mermaid` contains the stub SVG and the
   text `Storybook Mermaid stub`; the `UnsupportedKind` story SHALL keep its pre-existing
   `unknownKind\n  A --> B` args, whose flowchart edge is inferred into an allowlisted `graph`, so
   that story renders the stub figure — the pre-existing allowlist behaviour, not a failure; the
   localized `mermaid.unsupported` branch is proved by the component spec, never by that story; and
   `genui-mermaid.stories.spec.ts` SHALL keep its 3 tests pinning the meta, every export, the wired
   args/providers and the `Default` play.
9. The folder `README.md` SHALL document what it is, the Consumer API (input, public
   signals/computed and contract members), the lazy engine load, the kind detection and allowlist,
   the Sankey label handling, the repair-retry rule, the trusted-SVG root rule and security
   boundary, the `mermaid.failed`/`mermaid.unsupported`/`map.loading` i18n keys, the theme-slot
   class contract, the dark mixin, the gotchas and the scoped spec command.

### S2: GenuiPlotComponent (P1)

The plot renderer reaches the contract layout, palette-only styling and registration surface while
keeping its sampling, projection, series-kind and color-override behavior.

**Acceptance Criteria**

10. The system SHALL place `GenuiPlotComponent` in `src/gen-ui/components/genui-plot/` with
    `genui-plot.component.ts`, `genui-plot.component.html`, `genui-plot.component.scss`, `theme.ts`,
    `genui-plot.component.spec.ts` and `README.md`; the flat
    `src/gen-ui/components/engines/genui-plot.component.ts` SHALL be gone; `src/gen-ui/index.ts:45`
    SHALL export the class from `./components/genui-plot/genui-plot.component`;
    `src/gen-ui/components/genui-node/genui-node.component.ts:13` SHALL import it from
    `../genui-plot/genui-plot.component` (the `imports` entry and the
    `genui-node.component.html:763` tag stay unchanged); `src/gen-ui/components/genui-palette.spec.ts`
    SHALL import it from `./genui-plot/genui-plot.component` and list `GenuiPlotComponent` in its
    component table; `src/gen-ui/genui.module.ts` SHALL stay unchanged (it lists neither
    component); and no file SHALL import the old `engines/genui-plot.component` path.
11. The component SHALL render through `templateUrl` and `styleUrl` with no inline `template:` or
    `styles:` property; the `.html` SHALL keep the empty fallback paragraph (binding `theme.empty`
    and `fallback`), the figure root (binding `elementClass()`), the optional title `figcaption`,
    the `svg` with `viewBox="0 0 100 60"`, `preserveAspectRatio="none"`, `role="img"` and
    `[attr.aria-label]="title() ?? 'plot'"`, the series loop (scatter `circle` with `r="0.7"`,
    non-scatter `path` with `fill="none"`, `stroke-width="1.2"` and
    `vector-effect="non-scaling-stroke"`), and the legend `ul` binding `theme.legend` with each
    swatch `span` binding `theme.swatch`; the `.scss` SHALL keep `@use "../genui-palette";` and
    `@include genui-palette.dark-palette;` as its first two rules and keep the `.genui-plot svg`
    `width: 100%`, `height: 220px`, `overflow: visible` rule; and the compiled stylesheet SHALL
    carry the 12 dark `--decaf-*` tokens under `.dcf-palette-dark`.
12. The component SHALL keep its public contract: selector `ngx-decaf-genui-plot`; required input
    `node` (`GenuiNode`); public field `fallback` (`plot.failed`); computed `title` reading
    `node.title`; computed `series` returning rendered series with `label` (falling back to the
    expression), `color` (an explicit `entry.color` winning over the default palette cycle),
    `kind` (defaulting to `'line'`), `path` (`M`/`L` commands with two decimals) and `points`
    projected into x `0..100` and y `2..58` with default `xMin` `-2 * Math.PI`, default `xMax`
    `2 * Math.PI`, 160 samples per expression, node-supplied `yMin`/`yMax`, fallback y bounds from
    all sampled points and a fallback span of `1`; no `ChangeDetectionStrategy` SHALL be added
    (POLICY); and the current kind rendering SHALL stay: line and area as open paths with
    `fill="none"`, scatter as circles; `src/gen-ui/safe-math.ts`, `src/gen-ui/limits.ts` and
    `src/gen-ui/i18n/genui-i18n.ts` SHALL stay unchanged.
13. The `theme.ts` module SHALL expose `IGenuiPlotTheme` and `genuiPlotTheme`
    (`as const satisfies`) with the 4 slots `root`, `empty`, `legend` and `swatch`, whose values
    SHALL be the current `genui-plot`, `genui-empty`, `genui-legend` and `genui-legend__swatch`
    class hooks byte for byte; the component SHALL expose
    `protected readonly theme: IGenuiPlotTheme = genuiPlotTheme`; the template SHALL bind every
    slot (root through `elementClass()`, the rest through `theme`); and the component spec SHALL
    walk every slot through the rendered DOM reading each class string from the theme constant,
    never hardcoded.
14. The `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values (every hex
    except `#fff`, `#ffffff`, `#000`, `#000000`; the six `PALETTE` occurrences `#3b5bdb`, `#22a06b`,
    `#e8590c`, `#9c36b5`, `#1f9ed4` and `#c2255c` at current line 22 must be resolved), zero
    `rgb()`/`rgba()`/`hsl()`/`hsla()` literal other than pure black or white alpha, and zero
    relative `src/lib` imports; the six default series colors SHALL be exactly these
    palette-compliant chains — index 0
    `var(--dsl-g-chart-1, var(--dsw-alias-chart-1, var(--decaf-accent-color, var(--dcf-color-secondary))))`,
    index 1 `var(--dsl-g-chart-2, var(--dsw-alias-chart-2, var(--dcf-color-success-shade)))`,
    index 2
    `var(--dsl-g-chart-3, var(--dsw-alias-chart-3, color-mix(in srgb, var(--dcf-color-warning-shade) 85%, var(--dcf-color-contrast-black))))`,
    index 3 `var(--dsl-g-chart-4, var(--dsw-alias-chart-4, var(--genui-plot-chart-4, var(--dcf-color-primary))))`,
    index 4 `var(--dsl-g-chart-5, var(--dsw-alias-chart-5, var(--dcf-color-tertiary)))`,
    index 5 `var(--dsl-g-chart-6, var(--dsw-alias-chart-6, var(--dcf-color-danger)))` — with no
    literal hex; EVERY default series ink SHALL clear the WCAG 2.2 SC 1.4.11 3:1 non-text floor on
    the light surface `#fff`, the dark card gray-8 `#1e293b` and the dark page gray-9 `#111827`
    (measured values and the full probe are in `## Decision`); the `.scss` SHALL add
    `:host-context(.dcf-palette-dark) { --genui-plot-chart-4: color-mix(in srgb, var(--dcf-color-primary) 55%, var(--dcf-color-contrast-white)); }`
    after the palette mixin and before the `.genui-plot svg` rule, so the primary ink passes on the
    dark surfaces; an explicit `entry.color` SHALL still win unchanged; SVG shapes and legend
    swatches SHALL paint the series color through style bindings so the token expressions resolve;
    and the component spec SHALL read the moved stylesheet path proving the palette mixin, the
    absence of off-palette literals, the exact six chains and the dark override, SHALL read each
    `PALETTE` entry from the component and SHALL assert the override precedence.
15. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
    defaulting to `dcf-genui-plot-<generated value>`, a `locale` model, a `refreshing` model, an
    `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining the root
    slot with caller classes; the root `figure` SHALL bind `elementClass()`; the class SHALL carry
    `@Dynamic()` and SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from
    `NgxMediaService.isDarkModeSignal()` inside `untracked`; and the component spec SHALL assert
    `NgxRenderingEngine.components('ngx-decaf-genui-plot').constructor` is the component class.
16. The new `genui-plot.component.spec.ts` SHALL be deterministic (no external engine or network)
    and SHALL prove: the localized `plot.failed` fallback for an empty series list and for an
    expression that fails to compile; the figure, title figcaption, `svg[role="img"]` aria-label
    with the `'plot'` fallback, and legend labels falling back to the expression; sampling and
    projection with the default bounds (160 points per series, coordinates within `0..100` and
    `2..58`), custom `xMin`/`xMax`/`yMin`/`yMax` and series `params`; line, area and scatter
    rendering with area remaining an open `fill="none"` path; explicit color precedence and the
    six-entry token palette cycle (including index 6 wrapping) with the exact criterion-14 chains
    and the stylesheet's `--genui-plot-chart-4` dark override; the Portuguese locale; the theme
    slots; the contract surface; the renderable registration; and the dark reaction.
17. The existing `src/stories/gen-ui/genui-plot.stories.ts` SHALL keep meta title
    `Components/Gen UI/Plot`, `component: GenuiPlotComponent`, its module JSDoc `@summary`, the
    `Default`, `SeriesKinds`, `Axes`, `Params`, `LongLabels`, `Empty`, `Failure` and closing
    `Dark mode` exports (the dark story entering dark with the in-canvas theme toggle), and the
    existing args/render functions; a `Default` play SHALL assert the rendered figure, the
    `Waveforms` figcaption, the `svg[role="img"]` aria-label `Waveforms`, the three legend items
    and both path and scatter circle shapes; and `genui-plot.stories.spec.ts` SHALL keep its 3
    tests pinning the meta, every export, the wired args and the `Default` play.
18. The folder `README.md` SHALL document what it is, the Consumer API (input, public
    field/computeds and contract members), the sampling and projection math with its defaults, the
    line/area/scatter rendering (including the current open-path area behavior), the token palette
    cycle with its 3:1 surfaces and explicit color precedence, the `plot.failed` i18n key, the
    theme-slot class contract, the dark mixin, the gotchas and the scoped spec command; its colour
    audit wording SHALL be accurate: the contract gate scans the component `.ts`, `.html`, `.scss`
    and `theme.ts`, while the component spec scans only the stylesheet.

### S3: entry README, evidence, roadmap and gates (P1)

Both components are proven by the contract gate, the deterministic specs and the recorded gate
commands, with the entry README and the series guide kept current.

**Acceptance Criteria**

19. The system SHALL update `src/gen-ui/README.md` to name `GenuiMermaidComponent`
    (`components/genui-mermaid/`) and `GenuiPlotComponent` (`components/genui-plot/`) additively,
    keeping every existing statement in the additive-renderers, theming, security-boundaries and
    heavy-engines sections true and not rewording another slice's text.
20. The evidence index SHALL record the scoped lib unit run, lint, the spec typecheck, the lib
    typecheck, both contract-gate modes and the parent roadmap gate with their exit status at the
    reviewed HEAD.
21. The shared roadmap rows 113 and 114 SHALL read
    `in spec entry-component-contract-port-genui-mermaid-plot` in `roadmap.md` (status and spec
    column) and in `evidence/inventory.tsv` (status column); row 101 SHALL stay `excluded`; rows
    102-112 and 115 SHALL not be assigned to this spec; and at the reviewed HEAD
    `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` and
    `node workdocs/ai/specs/features/entry-component-contract-port-genui-mermaid-plot/check-genui-mermaid-plot-contract.mjs`
    SHALL exit 0 in default mode.
22. The scoped lib unit run SHALL pass the new mermaid component spec, the new plot component
    spec, the two 3-test story specs and the palette spec with both added components in its table;
    the lint gate and the two TypeScript gates SHALL pass.
23. The system SHALL have
    `node workdocs/ai/specs/features/entry-component-contract-port-genui-mermaid-plot/check-genui-mermaid-plot-contract.mjs --contract`
    exit 0 at the reviewed HEAD, proving the six artifacts per component, the 2 + 4 theme slots
    bound through the templates, `@Dynamic()`, `IDecafComponent`, the palette-only sources, the
    folder moves and wiring, both story plays and the entry README names.

## Out of scope

| Excluded | Why |
| --- | --- |
| Rows 102-104 and 110-112 (`GenuiGanttComponent`, `GenuiScheduleComponent`, `GenuiSocialPostComponent`, `GenuiDiagramComponent`, `GenuiEchartComponent`, `GenuiMapComponent`) and their specs | In flight; this spec runs after them at the shared wiring files and never edits their files or spec folders |
| Rows 105-109 (agent entry), row 115 and every later row | Rows 105-109 belong to another entry; this planner's scope is harness-ui and gen-ui entries, with row 115 and later following from the roadmap |
| The graph editor rows (`src/diagrams/components/graph/**`) | Program scope excludes the graph editor (owner decision 2026-12-16, "nao pow, nao inclui graph!") |
| Adding either component to `src/gen-ui/genui.module.ts` | Neither component is in `GenuiModule` today; the entry exports and `GenuiNodeComponent` imports are their consumers, and adding a new NgModule export is an unrequested public API change |
| Changing the `code`/`node` inputs, the `GenuiMermaid`/`GenuiPlot` types, `mermaid-safe.ts`, `schema.ts`, `safe-math.ts`, `genui-asset-loader.service.ts`, `limits.ts` or the i18n catalogs | They are the proven behavior contracts; the components keep importing them unchanged |
| Adding `GENUI_LIMITS` clamping to the plot series list or Mermaid source that the current components do not apply | The port preserves the current behavior; the caps stay enforced upstream/schema-side as today |
| Renaming the `genui-mermaid*`, `genui-plot*`, `genui-legend*` or `genui-empty` class hooks or changing the `aria-*`, `viewBox`, `preserveAspectRatio` or SVG shape bindings | They are the published selector, accessibility and rendering contract used by the component specs and the story plays |
| Changing the plot's area series to a filled path | The current kind rendering is the behavior contract; line and area render as open `fill="none"` paths and scatter as circles |
| Weakening the Mermaid security boundary (`securityLevel`, `<svg` root check, `bypassSecurityTrustHtml`) | The engine renders untrusted source at strict level and its own output is trusted only after the root check; the spec preserves this exactly |
| Adding `ChangeDetectionStrategy.OnPush` | Program policy: an existing component that lacks it stays as-is |
| Moving `theme.ts` slots into Tailwind utilities or renaming hooks to `dcf-*` | The entry's published styling system is token-based SCSS with the dark mixin; the gen-ui precedent keeps the hook names byte for byte |
| Adding i18n keys or changing copy | Both components resolve every visible string through existing `mermaid.*`, `plot.failed` and `map.loading` keys; no new key is invented |
| Adding new story files or removing existing stories | Both rows already have per-component stories naming the class and closing with `Dark mode`; the spec only strengthens the `Default` play and pins it |
| Running the full suite, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped lib run, lint and the two typechecks settle this delivery |
| Screenshots of any state | Program evidence policy (2026-12-16): no PNG evidence; a visual check is prose in `REPORT.md` |
| Adding seed data or fixtures | The components persist nothing |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Two rows in this spec | Rows 113 (`GenuiMermaidComponent`, 186 class lines) and 114 (`GenuiPlotComponent`, 127 class lines), three slices | The task names rows 113 and 114; both are the next `pending` gen-ui rows and sit far below the program's 1144-line solo benchmark; they share no product file | n |
| Sequential slices | S1 (mermaid) then S2 (plot); S3 after both | Both slices edit the same three wiring files (`src/gen-ui/index.ts`, `genui-node.component.ts`, `genui-palette.spec.ts`); moving a class without its import updates turns the tree-wide spec typecheck red | n |
| Shared-file sequencing against in-flight rows 102-104 and 110-112 | This spec runs after `entry-component-contract-port-genui-gantt-schedule`, `entry-component-contract-port-genui-social-diagram` and `entry-component-contract-port-genui-echart-map` land at `src/gen-ui/index.ts`, `src/gen-ui/components/genui-node/genui-node.component.ts`, `src/gen-ui/components/genui-palette.spec.ts` and `src/gen-ui/README.md`; the in-flight `genui.module.ts` edits are untouched here | Those specs edit the same files on their own lines and move their classes out of `components/renderers/` and `components/engines/`; running concurrently would conflict and leave the typecheck red mid-move | y |
| Shared files against in-flight harness-ui rows | No shared file: those rows touch `src/harness-ui/**`, `src/harness-ui/README.md` and `src/stories/harness-ui/**` only | Different secondary entry; the gen-ui entry is untouched by those slices | y |
| Folder layout | `src/gen-ui/components/genui-mermaid/` and `src/gen-ui/components/genui-plot/` | The roadmap rule moves a flat component into its own `<area>/<name>/` folder so `theme.ts` and the README live with it; `engines/` keeps scene3d and svg after rows 110-114 move | n |
| Theme shape | Class-name slots (2 mermaid: `root`, `empty`; 4 plot: `root`, `empty`, `legend`, `swatch`) whose values are the current hooks byte for byte; colours stay out of `theme.ts` | Matches the delivered `genui-visual` precedent: gen-ui styling is design-system token SCSS, not Tailwind utilities; the slots are the hooks the specs and consumers already select | n |
| Mermaid shared empty slot | One `empty` slot (`genui-empty`) binds both the failure and loading paragraphs | Both paragraphs already carry the single `genui-empty` hook; splitting it would invent a loading hook nobody selects | n |
| Plot palette conversion (revised, review round 2) | The six default series colors become `--dsl-g-chart-N` → `--dsw-alias-chart-N` → token expressions: index 0 secondary (dark `--decaf-accent-color`), index 1 success-shade, index 2 85% warning-shade + contrast-black, index 3 primary with a dark `--genui-plot-chart-4` lift, index 4 tertiary, index 5 danger; no literal hex | The program's palette-only rule bans the six hex literals, and the first conversion failed WCAG 2.2 1.4.11 on the real surfaces (success 2.33 and warning 1.98 on `#fff`; primary 1.89 on gray-8 and 2.30 on gray-9). Shade tokens fix success and a black mix fixes warning on light; only primary needs the dark override because no semantic primary variant clears 3:1 on gray-8. Full numbers and rationale in `## Decision` | n |
| Plot color binding | Series colors paint through SVG style bindings (`[style.fill]`/`[style.stroke]`) and the existing `[style.background]` swatch | CSS `var()` token expressions resolve reliably as inline style values; attribute fill/stroke bindings are less predictable with custom properties; explicit `entry.color` keeps winning | n |
| Plot area rendering | Keep line and area as open `fill="none"` paths and scatter as circles | Preserves the current template behavior exactly; adding an area fill is an unrequested visual change | n |
| Mermaid security path | Keep `securityLevel: 'strict'`, the trimmed `<svg` root check and `bypassSecurityTrustHtml` unchanged | The engine renders untrusted source at strict level; the current trust rule is documented as the security boundary and must not be weakened or widened | n |
| Stories | Keep both existing story files with their story sets; add a `Default` play to each and pin it in the existing 3-test story spec | Both rows already have stories naming the class and closing with `Dark mode`; the plays prove the restored external-template render deterministically | n |
| `GenuiModule` registration | Neither component is added to `src/gen-ui/genui.module.ts` | Neither is in the NgModule today; the entry exports and `GenuiNodeComponent` imports are their consumers, and adding new exports is an unrequested public API change | n |
| Plot/Mermaid limits | Keep `GENUI_LIMITS` caps unchanged; do not add new clamping inside these two components | Current components do not clamp their payloads; the port preserves behavior, and `limits.ts` stays untouched | n |
| Neighbour gate relaxation | None needed | Every active `check-*.mjs` was scanned on 2026-12-16: none pins row 113, row 114, either class, either tag or the old `engines/genui-mermaid`/`engines/genui-plot` paths; the echart-map gate accepts row 113 under its status vocabulary | y |
| `saaskit/angular` counterpart | None; the reference checkout was searched on 2026-12-16 for both classes, tags and feature strings (0 matches) | The owner asked to inspect the counterpart before porting; the roadmap records `saaskit: none` for both rows | y |

**Parallel safety.** S1 and S2 are sequential because of the three shared wiring files; their
product folders and story files are disjoint. S3 touches `src/gen-ui/README.md`, the spec folder
and the two shared roadmap files. Across specs, no in-flight harness-ui row shares a file with
this slice; the in-flight rows 102-104 and 110-112 sequence before this spec at the wiring files,
`src/gen-ui/genui.module.ts` (gantt/social only) and the entry README; the next gen-ui row (115)
shares no file.

**Open questions:** none blocking - the pairing, the sequential slices, the folder layout, the
theme shapes, the palette conversion, the plot color binding and the story strengthening are
recorded above and do not stop the deliverable.

## Decision

**Review round 2 — chart ink palette (planner, 2026-12-16).** Review round 1 (finding B1) measured
the default series chains pinned by criterion 14 below the WCAG 2.2 SC 1.4.11 3:1 non-text floor on
the surfaces the plot actually paints: success `#00bfa5` 2.33:1 and warning `#ffa420` 1.98:1 on the
light `#fff`, primary `#5b2ecc` 1.89:1 on gray-8 and 2.30:1 on gray-9. No single semantic token
clears both a white and a dark surface, so the cycle keeps the host override chain and resolves a
surface-aware ink per series: the light-passing token is the chain fallback, and the one series that
cannot pass in dark (primary) is lifted by a `:host-context(.dcf-palette-dark)` token override. No
new token and no literal colour are introduced; the precedence is unchanged (an explicit
`entry.color` still wins).

Surfaces: light `#fff` (the gen-ui block/normal surface), dark card gray-8 `#1e293b`
(`--decaf-surface-color`) and dark page gray-9 `#111827` (`--decaf-surface-alt`). Contrast is the
WCAG relative-luminance ratio on the resolved token values (computed 2026-12-16 with a script;
the `oklch` grays were converted to sRGB):

| # | Light ink | on `#fff` | Dark ink | on gray-8 | on gray-9 |
| --- | --- | --- | --- | --- | --- |
| 0 | `--dcf-color-secondary` `#2563eb` | 5.17 | `--decaf-accent-color` `#87a9f4` | 6.28 | 7.61 |
| 1 | `--dcf-color-success-shade` `#009e89` | 3.36 | same `#009e89` | 4.36 | 5.28 |
| 2 | 85% `--dcf-color-warning-shade` + `--dcf-color-contrast-black` `#c07200` | 3.72 | same `#c07200` | 3.93 | 4.77 |
| 3 | `--dcf-color-primary` `#5b2ecc` | 7.76 | 55% primary + `--dcf-color-contrast-white` `#a58ce3` | 5.20 | 6.30 |
| 4 | `--dcf-color-tertiary` `#0891b2` | 3.68 | same `#0891b2` | 3.97 | 4.82 |
| 5 | `--dcf-color-danger` `#dc2626` | 4.83 | same `#dc2626` | 3.03 | 3.67 |

Every row clears 3:1 on all three surfaces. Index 5 on gray-8 is the thinnest margin (3.03) and is
still above the floor, so no lighter danger variant is added. A host `--dsl-g-chart-N` /
`--dsw-alias-chart-N` override still wins first in every chain; criterion 14 pins only the fallback
semantics.

## Differences from the source

None - no visual design source binds this change; the current components are the evidence, and the
contract in `decaf-angular-component`, the `genui-visual` precedent and the styling skill's palette
define the target.

## Sources

- Owner instruction, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".
- Scope instruction, 2026-12-16 (verbatim, as relayed): only harness-ui and gen-ui entries; next pending gen-ui rows after 112 are 113 then 114; graph excluded.
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate plus deterministic specs and the recorded gate commands; `OnPush` is not required on an existing component; the graph editor is excluded.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` rows 113 and 114, `evidence/inventory.tsv`); the freshest sliced templates `entry-component-contract-port-genui-echart-map/` (rows 111-112) and `entry-component-contract-port-genui-social-diagram/` (rows 104 and 110).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract and secondary-entry rules), `decaf-angular-styling` (palette, dark, hook naming), `decaf-angular-storybook` (closing `Dark mode`, module JSDoc, plays), `decaf-angular-testing` (theme slot proof through the DOM).
- Current state - mermaid: `src/gen-ui/components/engines/genui-mermaid.component.ts` (186 lines; imports 1-6; `MermaidApi` 8-11; `mermaidSequence` 13; class JSDoc 15-51; `@Component` 52-77 with selector 53, inline template 54-62, inline styles 63-75, standalone 76; class 78; injected `assets` 79, `sanitizer` 80, `i18n` 81; `code` 84, `html` 86, `failed` 88, `failureText` 90, `loadingText` 92; effect 94-99; `render` 109-151 with allowlist 118-122, sankey 123-124, repair retry 132-150; `renderSource` 158-164 with strict init 160 and id 161; `applySvg` 176-183; `resolved` 185).
- Current state - plot: `src/gen-ui/components/engines/genui-plot.component.ts` (127 lines; imports 1-4; `PlotSeries` 6-12; `RenderedSeries` 14-20; `PALETTE` 22 with six hex literals; class JSDoc 24-30; `@Component` 31-76 with selector 32, inline template 33-65, inline styles 66-74, standalone 75; class 77; `i18n` 78; `node` 81; `fallback` 83; `title` 86; `series` 89-126 with sampling 102 and color fallback 120; hex occurrence only at 22).
- Consumers and wiring: `src/gen-ui/index.ts:43` (mermaid) and `:45` (plot); `src/gen-ui/components/genui-node/genui-node.component.ts:12`/`:52` (mermaid) and `:13`/`:53` (plot), tags rendered at `genui-node.component.html:755`/`:763`; `src/gen-ui/components/genui-palette.spec.ts` imports 6-14 and component table 36-46 list neither component today; `src/gen-ui/genui.module.ts` lists neither component.
- Stories and story specs: `src/stories/gen-ui/genui-mermaid.stories.ts` (103 lines; JSDoc 8-15; SVG stub 16-17; loaders 19-37; meta 45-56, title `Components/Gen UI/Mermaid` 46; `Default` 60; `Loading` 62; `UnsupportedKind` 71; `Failure` 76; `DarkMode` 85-103) plus its 3-test `genui-mermaid.stories.spec.ts` (39 lines; tests 16, 26, 33); `src/stories/gen-ui/genui-plot.stories.ts` (158 lines; JSDoc 7-15; plot node 16-24; meta 26-37, title `Components/Gen UI/Plot` 27; `Default` 41; `SeriesKinds` 43; `Axes` 71; `Params` 86; `LongLabels` 104; `Empty` 118; `Failure` 129; `DarkMode` 140-158) plus its 3-test `genui-plot.stories.spec.ts` (49 lines; tests 19, 32, 40).
- Entry README: `src/gen-ui/README.md` theming 99-115, security boundaries 147-157 (mermaid sentence at 148), heavy engines 159-165 (`mermaid` at 161, `plot` at 163); it names neither class nor folder.
- Contract analog: `src/gen-ui/components/genui-visual/` (component `@Dynamic()` at 89, `implements IDecafComponent` at 96, media service at 103, contract inputs 111-119, `elementClass` at 130, dark effect at 163; `theme.ts:25`/`:43`; `.scss:1-3` palette and token chain; README); `src/lib/shared/interfaces.ts:194` (`IDecafComponent`), `src/lib/services/media/media.service.ts:98` (`isDarkModeSignal`), `:812` (`toggleClass`), `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`), `src/lib/shared/helpers.ts:352` (`generateRandomValue`).
- Unchanged dependencies: `src/gen-ui/mermaid-safe.ts` (`mermaidKind`, `repairMermaidSource`, `prepareSankeySource`, `ensureFlowchartKind`), `src/gen-ui/schema.ts:133` (`MERMAID_DIAGRAM_KINDS`), `src/gen-ui/genui-asset-loader.service.ts:52` (`load`), `src/gen-ui/safe-math.ts:405` (`sampleExpr`), `src/gen-ui/limits.ts:82`/`:102-103` (`maxMermaid`, `maxPlotSeries`, `maxPlotParams`), `src/gen-ui/types.ts:1017-1054` (`GenuiPlot*`), `:1337-1340` (`GenuiMermaid`), `src/gen-ui/i18n/genui-i18n.ts:40-42` (`mermaid.failed`, `mermaid.unsupported`, `plot.failed`), `:49` (`map.loading`), `src/gen-ui/components/_genui-palette.scss:14-33` (12 dark tokens), `src/assets/theme/variables.scss:20-50` (semantic palette hexes), `:131-166` (semantic tokens), `:203-213` (`--dcf-color-gray-0..10`).
- The `saaskit/angular` reference checkout at `/home/demerson/development/saaskit/angular` holds no counterpart (searched 2026-12-16 for `GenuiMermaid`, `GenuiPlot`, `genui-mermaid` and `genui-plot` across `src/` and `tests/`; 0 matches).
