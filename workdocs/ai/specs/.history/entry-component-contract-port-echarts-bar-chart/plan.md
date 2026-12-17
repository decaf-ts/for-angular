# Entry component contract port — charts slice: echarts bar and chart

**Approved**: 2026-12-17 - user: "pode adicionar __pycache__ ao ignore, segue com a spec, so para quando entregar tudo agora (DA SPEC DOS COMPONENTS, nada de ticket e bug - uma ressalva pra o que fala das dependencias que tem que ir pra peer). 4 lanes"

## Problem

This spec takes roadmap rows 24 and 25 of the shared `entry-component-contract-port`
inventory, both in the `charts` entry and both already assigned to this spec name:

- row 24 `DcfBarChartComponent` (`ngx-decaf-bar-chart`, added 2026-12-10 in `946806ba`) at
  `src/charts/components/echarts/bar/bar-chart.component.ts`;
- row 25 `DcfChartComponent` (`ngx-decaf-chart`) at
  `src/charts/components/echarts/chart.component.ts`.

The Apex family (rows 18-23) was delivered with the entry-point contract folder: the base
component owns its component, template, stylesheet, `theme.ts`, spec and README in one folder,
and every wrapper carries a proof of what it inherits. The ECharts family — the older one, and
the only family rows 24 and 25 still open — did not get that treatment. Its base sits flat in
`src/charts/components/echarts/` next to five helper modules, shares the area-level template,
stylesheet and `theme.ts` with four wrappers that have no folder of their own beyond their class
file, and its bar wrapper carries no spec: the roadmap audit reads it as `no html; no scss; no
theme.ts; no spec; no IDecafComponent/base`. Its palette also falls back to off-palette hex
literals: the three chart-chrome literals in `paletteOption` (`#111827`, `#374151`, `#e5e7eb`) and
the ten series-token literals in `theme.ts`, two of which (`#d63349`, `#eb445a`) are Ionic
defaults that are not the shipped palette at all (the palette defines `#b91c1c` and `#dc2626` for
danger). Anyone rendering a chart where the `--dcf-*` tokens do not resolve gets colours the
design system never approved, and the two chart families in one published entry have two
different shapes.

The cost is that the charts entry cannot be regenerated from a single pattern: the ECharts
family's presentation and palette live at the area root, the bar wrapper's inheritance is
unproven, and colour values drift from the palette without a mechanical gate noticing. When this
ships, the ECharts base owns its six contract artifacts in
`src/charts/components/echarts/chart/`, every chart colour resolves through `--dcf-*` token
chains with no hex fallback, the bar wrapper carries its own contract proof, and the rendered
chart, the public surface and the story are unchanged wherever the design tokens resolve.

## Shape

This reuses the contract folder and proof pattern the Apex family delivered in
`src/charts/components/apex/apex-chart/` (family-owned template, stylesheet and class map; child
wrappers documented in the parent README) and this entry's own token-chain resolver contract from
`resolveEChartThemeColors` (`echarts-theme.ts`: chains that end in a `--dcf-color-*` token and
return the palette token expression when no view resolves it). The helper modules
(`chart-config.models.ts`, `chart-options.ts`, `virtual-dataset.ts`, `echarts-presets.ts`,
`echarts-sanitize.ts`, `echarts-theme.ts`, `echarts-runtime.ts`) keep their flat location; only the
component and its presentation move. The rules that change an outcome (which colour reaches
ECharts, which family a wrapper renders) run in the component and `chart-options.ts`, both
reachable by the repository's unit tests without a browser.

1. Host bindings and inputs -> `DcfChartComponent` (exists) - moved to
   `src/charts/components/echarts/chart/chart.component.ts`; it resolves rows through
   `virtual-dataset` (exists) and the option through `chart-options` (exists)
2. `paletteOption` (exists in the component) - resolves text, background, grid and series colours
   through the token chains of `theme.ts` (exists, moved to `chart/theme.ts`) and hands the
   finished option to the engine
3. `echarts.init` (exists) - paints the canvas outside Angular's zone; `DcfBarChartComponent`
   (exists), `DcfLineChartComponent`, `DcfPieChartComponent` and `DcfScatterChartComponent`
   (exists) select a family and inherit the base folder's template, stylesheet and theme
4. out: the painted canvas, the accessible data table and the empty/status regions; nothing is
   persisted

```mermaid
flowchart LR
    A["Host inputs (exists)"] --> B["DcfChartComponent (exists, moved to chart/)"]
    B --> C["virtual-dataset (exists)"]
    B --> D["chart-options (exists)"]
    B --> E["chart/theme.ts token chains (exists, moved)"]
    D --> F["paletteOption (exists)"]
    E --> F
    F --> G["echarts.init (exists)"]
    H["DcfBarChartComponent, line, pie, scatter wrappers (exists)"] --> B
    G --> I["Canvas, accessible table, status regions (exists)"]
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | the ECharts base moves into its contract folder; the family class map moves from the area root into `chart/theme.ts`; the chart palette stops falling back to hex literals and resolves through `--dcf-*` token chains, returning the terminal palette token expression (`var(--dcf-color-…)`) when nothing resolves. Colours resolved from the shipped theme are unchanged except two danger fallbacks that were Ionic defaults (`#d63349`, `#eb445a`) and now follow the palette chains |
| stored data | nothing to migrate - no persisted shape, no schema, no seed; the change moves modules and derives colours at render time |
| readers | every consumer of `ngx-decaf-bar-chart` and `ngx-decaf-chart` and the four ECharts wrappers; the apex family modules import the theme from its new path; the demo app components `chart-controls` and `chart-family` import the theme and the wrappers from their new paths; `public-api.ts` re-exports the same symbols from the new paths; the story imports the barrel and does not change |

Data: none - the charts do not store anything; the palette and the option are derived per render
from the configuration, the rows and the resolved CSS tokens.

## Surface

None - nothing consumed outside changes: selectors `ngx-decaf-chart` and `ngx-decaf-bar-chart`,
every input (`data`, `dataset`, `datasetQuery`, `config`, `height`, inherited `operation`), model
(`config`), outputs (`configChanged`, `chartError`), computed member, handler and i18n key keep
their names, types and defaults; `@decaf-ts/for-angular/charts` keeps the same exported symbols,
only their internal specifiers move.

## Landing

None - no persisted schema, no new dependency, no secondary entry point change (same
`src/charts/ng-package.json` and entry file); the barrel keeps the same exported names, and no
external consumer binds to the deep module paths, which are internal to the entry.

## Criteria

### S1: echarts base component contract (P1)

The ECharts base component owns its contract artifacts in one folder, and its palette resolves
only through palette tokens.

**Acceptance Criteria**

1. The system SHALL place `DcfChartComponent` at
   `src/charts/components/echarts/chart/chart.component.ts` with `chart.component.html`,
   `chart.component.scss`, `theme.ts`, `chart.component.spec.ts` and `README.md` in the same
   folder; the flat `src/charts/components/echarts/chart.component.ts`,
   `chart.component.html`, `chart.component.scss`, `chart.component.spec.ts` and `theme.ts`
   SHALL NOT exist; `src/charts/components/echarts/README.md` SHALL move to
   `chart/README.md`; `src/charts/components/echarts/chart/` SHALL declare the module path
   `charts/components/echarts/chart/chart.component` in its `@module` and `@memberOf` JSDoc.
2. The component SHALL declare `templateUrl: './chart.component.html'` and
   `styleUrl: './chart.component.scss'`; the template and the stylesheet SHALL be byte-identical
   to `git show c7868d45:src/charts/components/echarts/chart.component.html` and `.scss`; the
   stylesheet SHALL remain `:host`-only; the component SHALL keep selector `ngx-decaf-chart`,
   `@Dynamic()`, `ChangeDetectionStrategy.OnPush`, the `DcfFormDirective` base, `elementClass`
   and every public member named in `## Shape`.
3. The system SHALL keep `theme.ts` exporting `IChartTheme`, `chartTheme` (the seven slots `root`, `form`,
   `canvas`, `tableWrapper`, `table`, `caption`, `emptyText` with the same class strings as at
   the base commit, byte for byte), `ChartType`, `CHART_TYPES`, `CHART_DEFAULT_TYPE`,
   `CHART_TABLE_ROW_LIMIT`, `CHART_SERIES_SYMBOLS`, the chart configuration/data types and the
   two series tables; the series tables SHALL become two-element chains of `--dcf-color-*` token
   names and the module SHALL export the chrome chains `CHART_TEXT_TOKEN_CHAIN`
   (`--dcf-text-color` -> `--dcf-color-gray-9`), `CHART_BACKGROUND_TOKEN_CHAIN`
   (`--dcf-background-color` -> `--dcf-color-gray-1`) and `CHART_GRID_TOKEN_CHAIN`
   (`--dcf-border-color` -> `--dcf-color-gray-2`).
4. WHEN a token chain resolves no value THEN the system SHALL render the terminal palette token
   expression (`var(--dcf-color-…)`) in the ECharts option, never a literal hex; the
   forced-colors path SHALL keep `Canvas`, `CanvasText` and `GrayText`; `enableDarkMode` SHALL
   keep selecting the dark palette class and the dark series table, and SHALL NOT gate colour
   resolution to a colour literal.
5. The component `.ts`, the template, the stylesheet and `theme.ts` SHALL carry zero off-palette
   hex values (only `#fff`, `#ffffff`, `#000`, `#000000`), zero `color-mix` literals and no
   relative `src/lib` import.
6. IF a spec expectation at the base commit asserted one of the removed literals THEN the system SHALL assert the new contract instead - token
   resolution from the stylesheet in light and dark (the removed literals are `#111827`, `#374151`
   and `#e5e7eb`), the terminal token expression when a token is missing, and the system colours
   in forced-colors - and SHALL keep every other assertion of the 48 base tests unweakened.
7. The system SHALL have `src/charts/public-api.ts` export `DcfChartComponent` from
   `./components/echarts/chart/chart.component` and the theme symbols from
   `./components/echarts/chart/theme`; the four wrappers (`bar`, `line`, `pie`, `scatter`) SHALL
   import the base from `../chart/chart.component` and declare `templateUrl:
   '../chart/chart.component.html'` / `styleUrl: '../chart/chart.component.scss'`; the apex
   modules (the component, `apex-chart/theme.ts`, `apex-config.ts`, `apex-options.ts` and their
   specs), the helper modules and specs (`chart-config.models`, `chart-options`,
   `virtual-dataset`, `chart-wrappers.spec.ts`) and the demo-app components `chart-controls` and
   `chart-family` SHALL resolve the theme, the component and the wrappers from the new paths.
8. The system SHALL keep `chart/README.md` carrying its Usage, Components, Inputs and outputs, Data and query
   behavior, Accessible data and palette, Canvas layout, Theme, Do not regress and Preset option
   layer content, with every path updated; it SHALL state that the four wrappers inherit the base
   folder's template, stylesheet and theme, and SHALL carry a `## Tests` section whose command is
   `npm run test:fast -- --include='**/charts/**/*.spec.ts'`; `src/charts/README.md` SHALL point
   at `components/echarts/chart/README.md` and the new component folder.

### S2: echarts bar wrapper contract (P1)

The bar wrapper proves what it inherits, and the whole family resolves to the base's new
artifacts.

**Acceptance Criteria**

9. The bar wrapper SHALL keep selector `ngx-decaf-bar-chart`, `@Dynamic()`,
   `ChangeDetectionStrategy.OnPush`, `extends DcfChartComponent` and family `bar`, and SHALL
   change only its import, `templateUrl` and `styleUrl`; no other wrapper behaviour changes.
10. The system SHALL add `src/charts/components/echarts/bar/bar-chart.component.spec.ts` proving
    through `DcfBarChartComponent`: the live ECharts option carries the `bar` series type with
    the design-token series colours; every one of the seven `chartTheme` slots reaches the DOM in
    a state that renders it (READ with rows for `root`, `canvas`, `tableWrapper`, `table`,
    `caption`; UPDATE for `form`; a completed empty load for `emptyText`); and the wrapper
    inherits the base's writable `data` and `config` models and its `handlers` and `events`
    registries.
11. The reviewed HEAD SHALL pass the spec's contract gate in default mode and in `--contract`
    mode, the shared roadmap gate, the scoped charts run
    (`npm run test:fast -- --include='**/charts/**/*.spec.ts'`, at least the 254 baseline tests
    plus the new bar assertions), `npx tsc -p tsconfig.spec.json --noEmit`,
    `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` and `rtk proxy npm run lint`.

## Out of scope

| Excluded | Why |
| --- | --- |
| Rows 26-28 (`DcfLineChartComponent`, `DcfPieChartComponent`, `DcfScatterChartComponent`) | Each takes its own spec from the roadmap; this spec only updates their import and template/style paths, which the base move forces, and changes nothing else in them |
| TailAdmin pixel parity for the ECharts family (bar radius, gradient fills, legend defaults, donut hole) | The branch `spec/wave5`/`apex-tailadmin-visual-parity` scopes parity to the Apex family and its plan states the ECharts family is not touched; the roadmap gaps for rows 24-25 name structure and off-palette hex, not parity defaults. A parity pass here would be an unrequested visual change to every ECharts consumer |
| Replacing `IChartTheme`, `chartTheme`, `ChartType` or the configuration types with local copies | They are the shared contract of the family and public API; only the class map and the token chains are owned here |
| Moving `chart-config.models.ts`, `chart-options.ts`, `virtual-dataset.ts`, `echarts-presets.ts`, `echarts-sanitize.ts`, `echarts-theme.ts` or `echarts-runtime.ts` | They are helper modules of the entry, shared with the preset layer and the GenUI chart node, not one component's artifacts; moving them would be a rename with no contract value (the Apex spec kept `apex-config.ts` and `apex-options.ts` at the area root) |
| Adding `ChangeDetectionStrategy.OnPush` anywhere or removing it | POLICY 2026-12-16: an existing one stays, a missing one is not added |
| A story change or a new story | `src/stories/charts/chart.stories.ts` already registers all five classes, renders every family (including four bar variants) and closes with the `Dark mode` entry; no input, output or variant changes |
| Screenshots or capture files | POLICY 2026-12-16: none produced, stored or indexed; a visual check stays prose in `REPORT.md` |
| `npm run test:app`, `npm run storybook:build`, `npm run build:lib` and Playwright | The change is not packaging-visible (same exported symbols); the app components change by import path only and the spec typecheck compiles every `src/app` spec; the story is untouched. The apex spec set this precedent |
| Editing `roadmap.md` or `evidence/inventory.tsv` | The orchestrator folds the row status at close; the planner and implementer never edit them |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Two rows in one spec | Row 25 (S1, base) then row 24 (S2, bar), same spec | The orchestrator assigned both rows to this lane and the base folder's artifacts are what the bar wrapper inherits, so the base lands first; the Apex slice ordered the same way (base then wrapper) | y |
| Base folder name | `src/charts/components/echarts/chart/chart.component.ts` | The program shape is `<area>/<name>/<name>.component.ts`; keeping the class file name `chart.component.ts` avoids renaming a public class file for no contract value | n |
| Where the family README lives | `src/charts/components/echarts/chart/README.md` | The Apex family README lives in its base folder and documents the wrappers there; the component skill allows child components documented in the parent's README. `src/charts/README.md` points at it | n |
| Wrapper artifacts | Wrappers keep `.ts` + their own spec; the template, stylesheet and theme are the base folder's, inherited through `templateUrl`/`styleUrl` and the base class | Exactly how rows 19-23 were delivered: a wrapper folder owns its spec and inherits the family presentation; duplicating four template copies would re-create the drift this port removes | n |
| Palette fallback shape | Token chains ending in `--dcf-color-*`; the terminal token expression (`var(--dcf-color-…)`) is the no-resolution fallback, never a hex; forced-colors keeps system colours | This is the entry's own contract in `resolveEChartThemeColors` and the shape the delivered `genui-echart-map` spec approved for a canvas colour; system colours stay where they already were (forced-colors). System-colour series fallbacks were rejected because two of the old literals were Ionic defaults, not palette values, and a five-system-colour series set is not a palette | n |
| `enableDarkMode` semantics | The input keeps the dark class toggle and the dark series table; colour resolution always walks the token chains (no literal branch) | With the shipped theme the resolved colours are identical, so the flag's observable contract (dark scheme ignored when false) is preserved; keeping a literal branch would keep the hex this spec removes | n |
| Existing spec expectations | The three assertions that named removed literals are updated to the new contract; the other 45 base assertions stay | The pin must describe the contract it proves; weakening or deleting an unrelated assertion is a blocking review finding | n |
| `saaskit/angular` counterpart | `charts/components/echarts/chart.component.ts` differs from this checkout only by Prettier formatting; the bar wrapper, `theme.ts` and the template are byte-identical, so nothing is migrated from there | The reference is read-only; the contract source is this repository's program | y |
| Story | Unchanged | It imports the barrel, registers all five classes and has the `Dark mode` entry; no contract gap names the story | n |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - no visual source binds this change; the contract is defined by the program policy, the
component skill and the roadmap rows. The template and stylesheet move byte for byte, and the
palette change only reaches hosts where the design tokens do not resolve.

## Sources

- Owner decision, verbatim (as relayed with this planning task): "pode adicionar __pycache__ ao ignore, segue com a spec, so para quando entregar tudo agora (DA SPEC DOS COMPONENTS, nada de ticket e bug - uma ressalva pra o que fala das dependencias que tem que ir pra peer). 4 lanes".
- Orchestrator instruction for this lane (2026-12-17): rows 24 and 25 are already assigned to `entry-component-contract-port-echarts-bar-chart`; plan both as two slices; the `charts` entry only; do not edit `roadmap.md` or `evidence/inventory.tsv`.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/roadmap.md` rows 24-25 (`in spec entry-component-contract-port-echarts-bar-chart`; rows 23 done, 26-28 pending) and `evidence/inventory.tsv` (same rows).
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate, the deterministic specs and the recorded gate commands; `OnPush` is not added; the graph editor is excluded.
- Delivered sibling of the same shape: `workdocs/ai/specs/.history/entry-component-contract-port-apex-charts/` (plan, checks, contract gate, evidence index, prompts) and the delivered Apex artifacts under `src/charts/components/apex/apex-chart/`.
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme.ts contract, secondary-entry isolation, children documented in the parent README), `decaf-angular-styling` (palette-only canvas colours, `var(--dcf-*)` fallback rule), `decaf-angular-testing` (slot proof through the DOM), `decaf-angular-storybook` (story location and closing dark entry).
- Current state, base `c7868d45`: `src/charts/components/echarts/chart.component.ts` (531 lines; `@Dynamic()` at 70, `@Component` at 71, selector `ngx-decaf-chart` at 72, `templateUrl: './chart.component.html'` at 76, `styleUrl` at 77, `OnPush` at 78, class at 80 extending `DcfFormDirective`; `paletteOption` at 359-450 with the literals `#ffffff`/`#111827` at 375, `#111827`/`#ffffff` at 376 and `#374151`/`#e5e7eb` at 377; the `useToken` `enabled` gate at 373); `theme.ts` (185 lines; `chartTheme` with the seven slots at 177-185, series fallback hexes at 27-31 and 36-40); `chart.component.spec.ts` (1083 lines, 48 tests; the literal expectations at 957 `#111827`, 951-953 `#ffffff`/`#374151`, 775 `#0b0b0b` token-derived); `chart-wrappers.spec.ts` (15 tests; slot walk through the bar wrapper at 110); `bar/bar-chart.component.ts` (32 lines, no spec); `line/`, `pie/`, `scatter/` wrappers (37 lines each); `src/charts/public-api.ts` (component export at 13, theme exports at 75-88); `src/charts/README.md` (component table at 150-155, "share one template and theme" at 158, preset layer link at 270-274); `src/charts/components/echarts/README.md` (158 lines, no `Tests` section).
- Design tokens: `src/assets/theme/variables.scss` defines `--dcf-color-primary-shade` `#4c25b8` (21/132), `--dcf-color-secondary-shade` `#1d4ed8` (26/139), `--dcf-color-tertiary` `#0891b2` (30/145), `--dcf-color-tertiary-shade` `#0e7490` (31/146), `--dcf-color-danger` `#dc2626` (45/166), `--dcf-color-danger-shade` `#b91c1c` (46/167), `--dcf-color-warning` `#ffa420` (40/159), `--dcf-color-medium-shade` `#475467` (70), plus `--dcf-text-color: var(--dcf-color-gray-9)` (278), `--dcf-background-color: white` (276), `--dcf-border-color: var(--dcf-color-gray-2)` (280), and the dark block `.dcf-palette-dark` redefining text/background/border at 317-327.
- Token-chain precedent: `src/charts/components/echarts/echarts-theme.ts:20-30,76-93` (`ECHART_COLOR_CHAINS` ending in `--dcf-color-*`, `var(...)` expression without a view) and the delivered `workdocs/ai/specs/.history/entry-component-contract-port-genui-echart-map/` criteria (canvas colours resolve through token chains, zero off-palette hex).
- Importers of `components/echarts/theme` and the wrappers outside the entry: `src/app/components/chart-controls/chart-controls.component.ts:9`, `src/app/components/chart-family/chart-family.component.ts:12-16`.
- Story: `src/stories/charts/chart.stories.ts` (148 lines, meta title `Libraries/Charts`, exports `Default`, `Bar`, `StackedBar`, `HorizontalBar`, `Pie`, `Scatter`, `Editing`, `VirtualDatasetSource`, `EmptyData`, `CallerClasses`, `DarkMode`).
- Baseline gates at the planning tree (this spec's `evidence/index.md`): scoped charts run 21 files / 254 tests green; `npx tsc -p tsconfig.spec.json --noEmit` and `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` green; `rtk proxy npm run lint` green; `check-roadmap.mjs` green (173 rows, 48 ported, 10 pending, 70 done, 8 in spec, 37 excluded).
- `saaskit/angular` reference checkout `/home/demerson/development/saaskit/angular/src/charts/components/echarts/` (read-only): `chart.component.ts` differs only by Prettier formatting; `theme.ts`, `chart.component.html` and `bar/bar-chart.component.ts` are byte-identical to this checkout.
