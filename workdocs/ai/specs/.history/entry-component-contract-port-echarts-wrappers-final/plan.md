# Entry component contract port — charts slice: ECharts line, pie, scatter wrappers and curve editor

**Approved**: 2026-12-17 - user: "pode adicionar __pycache__ ao ignore, segue com a spec, so para quando entregar tudo agora (DA SPEC DOS COMPONENTS, nada de ticket e bug - uma ressalva pra o que fala das dependencias que tem que ir pra peer). 4 lanes"

## Problem

This spec takes the four remaining `charts` rows of the shared
`entry-component-contract-port` inventory, all already assigned to this spec name:

- row 26 `DcfLineChartComponent` (`ngx-decaf-line-chart`) at
  `src/charts/components/echarts/line/line-chart.component.ts`;
- row 27 `DcfPieChartComponent` (`ngx-decaf-pie-chart`) at
  `src/charts/components/echarts/pie/pie-chart.component.ts`;
- row 28 `DcfScatterChartComponent` (`ngx-decaf-scatter-chart`) at
  `src/charts/components/echarts/scatter/scatter-chart.component.ts`;
- row 135 `DcfCurveEditorComponent` (`ngx-decaf-curve-editor`) at
  `src/charts/components/echarts/curve-editor/curve-editor.component.ts`.

The bar wrapper (row 24) established the wrapper contract: a wrapper keeps only its class file and
its own contract spec, inherits the base folder's template, stylesheet and theme, and proves what
it inherits through the live ECharts option and the rendered DOM. Line, pie and scatter did not get
that proof: their folders hold a single class file each, and the roadmap audit reads them as
`no html; no scss; no theme.ts; no spec; no IDecafComponent/base` (the html/scss/theme gap is by
design for a wrapper; the missing proof is not). Nothing fails if a wrapper silently stops pinning
its family, stops inheriting the accessible template, or loses its token-coloured series.

The curve editor is the last `charts` row and carries a different defect: its `theme.ts` hardcodes
three off-palette hex pairs — `#3880ff` / `#5f9cff` for the curve and the handle stroke,
`#ffffff` / `#1f2937` for the handle fill. `#3880ff` is an Ionic default that is not the shipped
palette at all. Anyone rendering the editor where the design tokens change gets colours the design
system never approved, and the canvas cannot follow the palette or the dark scheme through tokens.

What is different when this ships: the four wrappers carry deterministic proofs of the contract they
inherit, the curve editor resolves every canvas colour through the same `--dcf-*` token chains and
the same strict resolver the chart base already uses, and the charts entry can be regenerated from
one pattern without a palette exception.

## Shape

This reuses the delivered bar wrapper proof (`src/charts/components/echarts/bar/bar-chart.component.spec.ts`)
and the base folder contract (`src/charts/components/echarts/chart/`, rows 24-25), and it reuses the
chart base's own token-chain policy by extracting it once into the entry's theme-resolution module
(`echarts-theme.ts`) instead of duplicating a second strict walker. The rules that change an outcome
(which family a wrapper renders; which colour reaches the ECharts canvas) run in the component and
in `echarts-theme.ts`, both reachable by the repository's Vitest specs without a browser.

1. Host inputs (exists) -> `DcfChartComponent` (exists) resolves rows (`virtual-dataset`, exists) and
   the option (`chart-options`, exists)
2. `paletteOption` (exists) -> `echarts-theme.ts` (exists) `resolveEChartColorToken` (new exported
   helper in an existing module) walks each `--dcf-*` chain with `var()` dereference and oklch
   conversion, returning `var(<terminal>)` when nothing resolves
3. `DcfLineChartComponent` (exists), `DcfPieChartComponent` (exists) and
   `DcfScatterChartComponent` (exists) select a family and inherit the base folder's template,
   stylesheet and theme
4. `DcfCurveEditorComponent` (exists) resolves `curveEditorTheme` chains (moved from hex literals to
   token chains, same module) through the same helper and paints the series and handles
5. out: the ECharts canvas, the accessible data table and the empty/status regions; nothing is
   persisted

```mermaid
flowchart LR
    A["Host inputs (exists)"] --> B["DcfChartComponent (exists)"]
    A --> B2["DcfLineChartComponent, DcfPieChartComponent, DcfScatterChartComponent (exists)"]
    B2 --> B
    B --> C["virtual-dataset (exists)"]
    B --> D["chart-options (exists)"]
    D --> E["paletteOption (exists)"]
    F["chart/theme.ts token chains (exists)"] --> E
    G["curveEditorTheme token chains (new shape, existing module)"] --> H["DcfCurveEditorComponent (exists)"]
    E --> I["resolveEChartColorToken (new helper in echarts-theme.ts, exists module)"]
    H --> I
    I --> J["ECharts canvas, table, status regions (exists)"]
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | the curve editor's palette moves from off-palette hex literals to `--dcf-*` token chains. With the shipped theme the resolved colours follow the palette (primary shade/base instead of the Ionic `#3880ff`, background instead of `#ffffff`/`#1f2937`); where tokens do not resolve the terminal `var(--dcf-color-…)` expression renders, never a hex |
| stored data | nothing to migrate - no persisted shape, no schema, no seed; colours are derived per render |
| readers | every consumer of `ngx-decaf-curve-editor` and of the four ECharts wrappers; the public `curveEditorTheme` / `ICurveEditorTheme` export changes value shape (the Landing door below); `public-api.ts` keeps the same exported names; the stories import the barrel and do not change |

Data: none - the charts store nothing; the palette and the option are derived per render from the
configuration, the rows and the resolved CSS tokens.

## Surface

None - no route, HTTP surface or command changes. The one consumed contract that changes is the
exported `ICurveEditorTheme` value shape, recorded as the `Landing` door below; selectors, inputs,
outputs, models, handler/event registries, story ids and every other exported symbol keep their
names and types.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| Exported curve-editor theme colour values change from `string` to token chains | `export type CurveEditorColorChain = readonly string[];` and `ICurveEditorTheme` carries `Readonly<Record<CurveEditorPalette, CurveEditorColorChain>>` for `curveColor`, `handleFill` and `handleStroke`; `curveEditorTheme.curveColor.light = ['--dcf-color-primary-shade', '--dcf-color-primary']` | Keep the public values as colour strings and add a parallel private chain constant: rejected because a public API that returns a hex the palette never approved keeps lying to consumers, and two colour sources in one theme drift. Precedent: the barcode renderer accepted a breaking option shape because no external consumer uses it yet |

- Nothing else in this change is one-way: the wrapper specs, the helper extraction and the
  documentation are reversible, and no dependency, schema or entry-point layout changes.

## Criteria

### S1: line wrapper contract proof (row 26) (P1)

The line wrapper proves what it inherits instead of being an unverified subclass.

**Acceptance Criteria**

1. The system SHALL keep `DcfLineChartComponent` at
   `src/charts/components/echarts/line/line-chart.component.ts` with selector
   `ngx-decaf-line-chart`, `@Dynamic()`, `ChangeDetectionStrategy.OnPush`, `extends
   DcfChartComponent`, family `line`, and `templateUrl: '../chart/chart.component.html'` /
   `styleUrl: '../chart/chart.component.scss'`; no component behaviour changes.
2. The system SHALL add `src/charts/components/echarts/line/line-chart.component.spec.ts`
   proving through `DcfLineChartComponent`: the live ECharts option carries the `line` series type
   with the design-token series colours (`var(--dcf-color-primary-shade)` when no token resolves);
   every one of the seven `chartTheme` slots reaches the DOM in a state that renders it (READ with
   rows for `root`, `canvas`, `tableWrapper`, `table`, `caption`; UPDATE for `form`; a completed
   empty load for `emptyText`); and the wrapper inherits the base's writable `data` and `config`
   models and its `handlers` and `events` registries.
3. The system SHALL name the new spec in the family README
   (`src/charts/components/echarts/chart/README.md`, `## Tests`) beside the bar wrapper's spec,
   keeping every other README section and the scoped test command.

### S2: pie wrapper contract proof (row 27) (P1)

**Acceptance Criteria**

4. The system SHALL keep `DcfPieChartComponent` at
   `src/charts/components/echarts/pie/pie-chart.component.ts` with selector `ngx-decaf-pie-chart`,
   `@Dynamic()`, `ChangeDetectionStrategy.OnPush`, `extends DcfChartComponent`, family `pie`, and
   the inherited family template/stylesheet; no component behaviour changes.
5. The system SHALL add `src/charts/components/echarts/pie/pie-chart.component.spec.ts` proving
   through `DcfPieChartComponent`: the live ECharts option carries the `pie` series type with
   slice colours from the design-token palette, the seven `chartTheme` slots in the states that
   render them, and the inherited writable `data`/`config` models and `handlers`/`events`
   registries.
6. The system SHALL keep story `Pie` (`libraries-charts--pie`) rendering `ngx-decaf-pie-chart`
   in `src/stories/charts/chart.stories.ts`, unchanged.

### S3: scatter wrapper contract proof (row 28) (P1)

**Acceptance Criteria**

7. The system SHALL keep `DcfScatterChartComponent` at
   `src/charts/components/echarts/scatter/scatter-chart.component.ts` with selector
   `ngx-decaf-scatter-chart`, `@Dynamic()`, `ChangeDetectionStrategy.OnPush`, `extends
   DcfChartComponent`, family `scatter`, and the inherited family template/stylesheet; no
   component behaviour changes.
8. The system SHALL add `src/charts/components/echarts/scatter/scatter-chart.component.spec.ts`
   proving through `DcfScatterChartComponent`: the live ECharts option carries the `scatter` series
   type with design-token series colours and the configured `symbolSize`, the seven `chartTheme`
   slots in the states that render them, and the inherited writable `data`/`config` models and
   `handlers`/`events` registries.
9. The system SHALL keep story `Scatter` (`libraries-charts--scatter`) rendering
   `ngx-decaf-scatter-chart` in `src/charts/stories/chart.stories.ts` path
   `src/stories/charts/chart.stories.ts`, unchanged.

### S4: curve editor palette token chains (row 135) (P1)

The curve editor paints only through palette token chains resolved by the entry's shared helper.

**Acceptance Criteria**

10. The system SHALL keep `ICurveEditorTheme` in
    `src/charts/components/echarts/curve-editor/theme.ts` with the class slots `root` and `chart`
    byte-identical to the base commit and SHALL change the three colour channels (`curveColor`,
    `handleFill`, `handleStroke`) to `Readonly<Record<CurveEditorPalette, CurveEditorColorChain>>`
    where `CurveEditorColorChain = readonly string[]`; `curveColor` and `handleStroke` SHALL be
    `['--dcf-color-primary-shade', '--dcf-color-primary']` in light and
    `['--dcf-color-primary', '--dcf-color-primary-shade']` in dark; `handleFill` SHALL be
    `['--dcf-background-color', '--dcf-color-gray-1']` in light and
    `['--dcf-background-color', '--dcf-color-gray-9']` in dark; the module SHALL carry zero hex
    literals.
11. The system SHALL export `resolveEChartColorToken(style, chain)` from
    `src/charts/components/echarts/echarts-theme.ts` (existing module, no new module): it SHALL walk
    the chain over `getPropertyValue`, dereference `var(--*)` values up to depth 8, convert
    `oklch(...)` to hex for ECharts, and return `var(<terminal token>)` when no chain member
    resolves or the style reader is absent.
12. WHEN either component resolves a palette channel THEN the system SHALL call
    `resolveEChartColorToken`: `DcfChartComponent` SHALL use it for every palette channel (same
    behaviour as its former private walk: base `chart.component.spec.ts` stays green, unedited),
    and `DcfCurveEditorComponent` SHALL resolve its three channels once per render from the host
    computed style and pass the resolved colours to the series and the draggable handles.
13. WHEN a palette token resolves on the curve editor host THEN the ECharts option SHALL carry the
    resolved colour; IF no chain member resolves THEN the option SHALL carry the terminal
    `var(--dcf-color-…)` expression, never a hex; the dark scheme SHALL keep selecting the dark
    chain and toggling `dcf-palette-dark`, with the existing dark re-colour test unweakened.
14. The system SHALL keep story `Libraries/Charts/Curve Editor` (ids `--default`, `--linear`,
    `--formula-driven`, `--unlocked-endpoints`, `--custom-ranges`, `--empty`, `--dark-mode`) and
    SHALL update `curve-editor/README.md` Theme/Gotchas/Tests sections and
    `echarts-theme.spec.ts` for the new helper, keeping every other assertion of the folder.
15. The reviewed HEAD SHALL pass the spec's contract gate in default mode and in `--contract`
    mode, the shared roadmap gate, the scoped charts run
    (`npm run test:fast -- --include='**/charts/**/*.spec.ts'`, at least the 257 baseline tests
    plus the new assertions), `npx tsc -p tsconfig.spec.json --noEmit`,
    `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` and `rtk proxy npm run lint`.

## Out of scope

| Excluded | Why |
| --- | --- |
| Rows 24 and 25 (`DcfBarChartComponent`, `DcfChartComponent`) | Delivered (`1482c069`, `f9e1d457`); this spec only uses their pattern and carries the chart component to the extracted helper, verified by its unedited spec |
| Other lanes: `agent` and `primitives`+`storyboard` entries | Owned by their lanes; the charts entry is this lane's whole scope |
| Wrapper `html`/`scss`/`theme.ts` copies | Wrapper inheritance is the delivered contract (rows 19-24): the base folder owns the presentation and each wrapper keeps only its class file and spec |
| New stories or story changes | The chart story already renders all four families with a `Dark mode` entry, and the curve editor story already carries its seven ids |
| TailAdmin pixel parity for the ECharts family | Owned by `apex-tailadmin-visual-parity` for the Apex family; the ECharts gap here is structure and palette, not parity defaults |
| Adding `ChangeDetectionStrategy.OnPush` anywhere new | POLICY 2026-12-16: an existing one stays, a missing one is not added |
| Screenshots or captures | POLICY 2026-12-16: none produced, stored or indexed; a visual check stays prose in `REPORT.md` |
| `npm run test:app`, `npm run storybook:build`, `npm run build:lib`, Playwright | Not packaging-visible (same exported names; same entry point); the story files are untouched, so no storybook build is needed; the spec typecheck compiles every `src/app` spec |
| Editing `roadmap.md` or `evidence/inventory.tsv` | The orchestrator folds the row status at close; the planner and implementer never edit them |
| A `BUG-*.md` / `TICKET-*.md` for anything found here | Owner directive: the program runs to completion with no ticket or bug; the only exception is a dependency that must become a peer dependency, and no dependency changes here |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Wrapper artifact set | `.ts` + `.spec.ts`; template, stylesheet and theme inherited from `../chart/` | Exactly how rows 19-24 were delivered and what the family README states; duplicating four template copies re-creates the drift the port removes | n |
| Wrapper proof shape | Copy the delivered bar spec, swapping the family and its data | One pattern with five instances; the bar spec already proves family, token colours, the seven slots and the inherited registries | n |
| Where the strict token walker lives | Exported helper `resolveEChartColorToken` in `echarts-theme.ts`; chart component and curve editor both use it | The module is the entry's theme-resolution home and is already exported by `public-api.ts`; a second private walker in the curve editor would let two colour policies drift (see `evidence/PROPOSALS.md`) | n |
| Chart base touched | Yes: its two private colour methods move behind the shared helper, no behaviour change | A shared primitive changed for this feature is carried to all its consumers, each verified; `chart.component.spec.ts` stays unedited and green | n |
| Curve editor public theme shape | Colour values become token chains; documented as the Landing door | Keeping strings forces the hex back or a second colour source; no consumer reads `curveEditorTheme` today except the component | n |
| Terminal fallback | `var(--dcf-color-…)` expression, matching the chart base | The entry's own approved contract (row 25); the canvas gets a valid CSS expression where a host supports it and never an unapproved literal | n |
| `saaskit/angular` counterpart | Nothing to migrate: the curve-editor `theme.ts` and the three wrapper class files are byte-identical or differ only by the local chart-folder template paths already delivered | Roadmap rows inspected against the read-only reference checkout `/home/demerson/development/saaskit/angular` on 2026-12-17 | y |
| Base commit | `89c017af` on branch `spec/wave6` | The planning tree HEAD the orchestrator pinned; `roadmap.md` / `inventory.tsv` carry the orchestrator's row assignment, not touched by this spec | y |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - no visual source binds this change; the contract is defined by the program policy, the
component skill and the roadmap rows. The curve editor's palette change only reaches hosts through
the design tokens the palette already defines.

## Sources

- Owner directive, verbatim (as relayed with this planning task): "pode adicionar __pycache__ ao ignore, segue com a spec, so para quando entregar tudo agora (DA SPEC DOS COMPONENTS, nada de ticket e bug - uma ressalva pra o que fala das dependencias que tem que ir pra peer). 4 lanes".
- Orchestrator dispatch, 2026-12-17: lane 1 of three, the `charts` entry only, rows 26/27/28/135 already assigned to `entry-component-contract-port-echarts-wrappers-final`; four slices; the bar/wrapper pattern at `src/charts/components/echarts/chart/` is the shape to copy; no `BUG-*`/`TICKET-*`; delivery reports list each component with its story links.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/roadmap.md` rows 26-28, 135 (`in spec entry-component-contract-port-echarts-wrappers-final`; rows 24-25 done) and `evidence/inventory.tsv` (same rows).
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate, the deterministic specs and the recorded gate commands; `OnPush` is not added.
- Delivered sibling of the same shape: `workdocs/ai/specs/.history/entry-component-contract-port-echarts-bar-chart/` (plan, checks, contract gate, evidence index, prompts) and the delivered bar spec `src/charts/components/echarts/bar/bar-chart.component.spec.ts`.
- Current state, base `89c017af`: `src/charts/components/echarts/line|pie|scatter/<family>-chart.component.ts` (37 lines each; selector, `@Dynamic()`, `OnPush`, `extends DcfChartComponent`, family getter, inherited `templateUrl`/`styleUrl`; no spec); `src/charts/components/echarts/chart/README.md` (180 lines; Components table at 29-41, Tests at 169-180 naming only the bar wrapper spec); `src/charts/components/echarts/curve-editor/theme.ts` (117 lines; `curveEditorTheme` at 54-70 with the off-palette hex `#3880ff`, `#5f9cff`, `#1d2937`-family at 57-68); `curve-editor.component.ts` (906 lines; theme use at 859-860 and 894-895; `palette()` at 821); `chart.component.ts` (548 lines; private `paletteOption` token walker at 362-390, `toEchartsColor` at 507-532); `echarts-theme.ts` (existing module; `resolveEChartThemeColors` at 76-94 used by the GenUI ECharts component); `src/assets/theme/variables.scss` (`--dcf-color-primary`/`-shade` at 131-132, gray tokens at 204-212, `--dcf-background-color` at 276 and redefined at 325).
- Stories: `src/stories/charts/chart.stories.ts` (title `Libraries/Charts`; registers all five classes; exports Default, Bar, StackedBar, HorizontalBar, Pie, Scatter, Editing, VirtualDatasetSource, EmptyData, CallerClasses, DarkMode) and `src/stories/charts/curve-editor.stories.ts` (title `Libraries/Charts/Curve Editor`; Default, Linear, Formula driven, Unlocked endpoints, Custom ranges, Empty, Dark mode).
- Baseline gates at the planning tree (`evidence/index.md`): scoped charts run 22 files / 257 tests green; both typechecks green; lint green; `check-roadmap.mjs` green (173 rows, 48 ported, 0 pending, 78 done, 10 in spec, 37 excluded).
- `saaskit/angular` reference checkout (read-only), inspected 2026-12-17: `charts/components/echarts/curve-editor/theme.ts` byte-identical to this checkout (same hex gap); wrapper class files differ only by the local chart-folder template paths already delivered in row 24.
