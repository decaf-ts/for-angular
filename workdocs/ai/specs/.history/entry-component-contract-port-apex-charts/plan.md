# Entry component contract port — charts slice: apex charts

**Approved**: 2026-12-16 - user: "eh pra seguir com a spec, só saia se eu pedir explicitamente, e a cada entrega me passe a lista dos componentes a checar, com o link dos stories. passa a lista e segue a spec, 4 lanes por vez"

## Problem

This spec takes roadmap rows 18 and 19 of the shared `entry-component-contract-port` inventory,
both in the `charts` entry and both already assigned to this spec name:

- row 18 `DcfApexChartComponent` (`ngx-decaf-apex-chart`, added 2026-12-10 in `946806ba`) at
  `src/charts/components/apex/apex-chart.component.ts`;
- row 19 `DcfApexBarChartComponent` (`ngx-decaf-apex-bar-chart`) at
  `src/charts/components/apex/bar/apex-bar-chart.component.ts`.

Today the base Apex component sits flat in the apex area root next to two helper modules
(`apex-config.ts`, `apex-options.ts`) and three helper specs, and it borrows its whole presentation
from the ECharts family: `templateUrl: '../echarts/chart.component.html'`, `styleUrl:
'../echarts/chart.component.scss'` and the `chartTheme` class map. Its own folder therefore carries
no template, no stylesheet and no theme, which the roadmap audit records as `no html; no scss; no
theme.ts`; on top of that the component resolves its chart text and grid colour from three
off-palette hex literals (`#111827`, `#374151`, `#e5e7eb`) inside `palette()`. The bar wrapper is a
35-line family selector whose folder carries no spec at all, and the audit reads its inherited
artifacts as missing (`no html; no scss; no theme.ts; no spec; no IDecafComponent/base`) — the base
is in fact inherited (`extends DcfApexChartComponent` → `DcfFormDirective`), but nothing proves it.

The cost is contract drift inside one entry: two engines share one template, one stylesheet and one
class map, so a future ECharts look change silently re-skins the Apex family, and the Apex family's
own palette fallbacks live as literals no theme module owns. When this ships, the Apex family owns
its presentation in `src/charts/components/apex/apex-chart/` (component, template, stylesheet,
theme, spec, README), the bar wrapper carries a proof of what it inherits, and the palette
fallbacks are named constants with no off-palette hex. The rendered DOM and the class strings do
not change; no component API changes.

## Shape

This reuses the component contract folder and proof pattern already delivered in
`src/builders/dashboard/` (theme.ts as the folder's constant home, every-slot DOM walk) and the
family/child layout the component skill allows: child components may be documented inside the
parent's README. The family has one implementation (`DcfApexChartComponent`) and five thin
selectors; the base folder owns the presentation artifacts and the family README, each wrapper
folder keeps its class and gains its own contract spec (row 19 = bar, this spec; rows 20-23 keep
their folders and receive a mechanical import/template path update only).

1. `src/charts/components/apex/apex-chart/apex-chart.component.ts` (exists; moved from the flat path) keeps
   `@Dynamic()`, `OnPush`, the `DcfFormDirective` base, `elementClass` and every public member; it
   declares `templateUrl: './apex-chart.component.html'` and
   `styleUrl: './apex-chart.component.scss'`, and it reads its theme from `./theme`.
2. `src/charts/components/apex/apex-chart/apex-chart.component.html` (new) and
   `apex-chart.component.scss` (new) are byte-identical copies of the ECharts chart template and
   stylesheet at the base commit; the Apex family no longer references the ECharts files.
3. `src/charts/components/apex/apex-chart/theme.ts` (new) exports `apexChartTheme` (the same seven
   slots and class strings as `chartTheme`, typed with the shared `IChartTheme` interface) and the
   named palette fallback constants that replace the three hex literals.
4. `src/charts/components/apex/apex-chart/apex-chart.component.spec.ts` (exists; moved) keeps its three
   container-width tests and gains the every-slot DOM walk.
5. `src/charts/components/apex/apex-chart/README.md` (exists; moved from the area root) is the family README; `src/charts/README.md` points at
   the new path.
6. `src/charts/components/apex/bar/apex-bar-chart.component.spec.ts` (new) proves the bar wrapper's
   family, its inherited theme, models and registries.
7. The five wrapper components `bar` (exists), `line` (exists), `pie` (exists), `radar` (exists) and `radial` (exists) import the base from
   `../apex-chart/apex-chart.component` and point `templateUrl`/`styleUrl` at
   `../apex-chart.component.html`/`.scss`; `src/charts/public-api.ts` exports the base from its new
   path. The story `src/stories/charts/apex-chart.stories.ts` stays unchanged (it imports the
   barrel and already carries the `Dark mode` entry).

```mermaid
flowchart LR
    A["src/charts/components/apex/apex-chart/apex-chart.component.ts (exists)"] --> B["src/charts/components/apex/apex-chart/apex-chart.component.html (new)"]
    A --> C["src/charts/components/apex/apex-chart/apex-chart.component.scss (new)"]
    A --> D["src/charts/components/apex/apex-chart/theme.ts (new)"]
    A --> E["src/charts/components/apex/apex-chart/apex-chart.component.spec.ts (exists)"]
    A --> F["src/charts/components/apex/apex-chart/README.md (exists)"]
    G["src/charts/components/apex/bar/apex-bar-chart.component.ts (exists)"] --> A
    G --> H["src/charts/components/apex/bar/apex-bar-chart.component.spec.ts (new)"]
    I["line, pie, radar, radial wrapper components (exists)"] --> A
    J["src/charts/public-api.ts (exists)"] --> A
    K["src/charts/README.md (exists)"] --> F
    L["src/stories/charts/apex-chart.stories.ts (exists)"] --> G
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - `DcfApexChartComponent` keeps its selector, inputs (`dataset`, `datasetQuery`, `colors`, `height`), models (`config`, `data`, inherited `operation`), outputs (`configChanged`, `chartError`), computeds (`isEditing`, `resolvedConfig`, `ariaLabel`, `tableId`, `tableFields`, `tableRows`, `tableIsTruncated`, `chartHeight`, `showEmptyState`, `emptyStateTitle`, `statusKey`) and handlers (`handleEvent`, `formatCellValue`); the wrappers keep their classes and selectors |
| stored data | nothing to migrate - the family persists nothing; the palette fallbacks are internal colour strings |
| readers | `src/charts/public-api.ts` re-exports the same two classes from new paths; the five wrappers import the base from its new folder; the demo app imports the bar wrapper by its unchanged path (`src/app/models/ChartsPageModel.ts`, `src/app/models/ngx-providers.spec.ts`); `src/charts/direct-apex-wrapper-import.spec.ts` keeps importing the bar wrapper by its unchanged path |

Data: none - the change moves presentation strings and files; it reads and writes no stored data.

## Surface

None - nothing is consumed outside: selectors `ngx-decaf-apex-chart` and `ngx-decaf-apex-bar-chart`,
every input, model, output, computed and handler keep their names, types and defaults; the only
public detail that moves is the deep import path of `DcfApexChartComponent`, which
`@decaf-ts/for-angular/charts` re-exports unchanged.

## Landing

None - no persisted schema, no new dependency, no secondary entry point change and no external
consumer binds to the deep module path; the package layout keeps the same exported symbols.

## Criteria

### S1: apex base component contract (P1)

The Apex base component owns its contract artifacts in one folder, and its palette stops carrying
off-palette hex.

**Acceptance Criteria**

1. The system SHALL place `DcfApexChartComponent` at
   `src/charts/components/apex/apex-chart/apex-chart.component.ts` (module path
   `charts/components/apex/apex-chart/apex-chart.component`), SHALL delete
   `src/charts/components/apex/apex-chart.component.ts`, SHALL move
   `apex-chart.component.spec.ts` into the same folder, and SHALL update every importer
   (`src/charts/public-api.ts` and the five wrapper components).
2. The system SHALL add `apex-chart.component.html` and `apex-chart.component.scss` in that folder
   as byte-identical copies of `src/charts/components/echarts/chart.component.html` and
   `chart.component.scss` at the base commit, and the component SHALL declare
   `templateUrl: './apex-chart.component.html'` and `styleUrl: './apex-chart.component.scss'`.
3. The system SHALL add `theme.ts` exporting `apexChartTheme` typed `satisfies IChartTheme` (the
   shared interface reused from `../echarts/theme`), declaring exactly the slots `root`, `form`,
   `canvas`, `tableWrapper`, `table`, `caption`, `emptyText` with the same class strings as
   `chartTheme`, plus the named palette fallback constants `APEX_TEXT_FALLBACK_LIGHT`,
   `APEX_TEXT_FALLBACK_DARK` and `APEX_GRID_FALLBACK` valued `CanvasText`, `#ffffff` and `GrayText`;
   every declared slot SHALL be referenced from the component or its template, and `palette()`
   SHALL read the three constants instead of hex literals.
4. The component SHALL keep selector `ngx-decaf-apex-chart`, `@Dynamic()`,
   `ChangeDetectionStrategy.OnPush`, the `DcfFormDirective` base, `elementClass` and every public
   member named in Shape; the template SHALL render the same bindings, attributes and translated
   keys as the ECharts template it copies.
5. The component `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values
   (only `#fff`, `#ffffff`, `#000`, `#000000` are allowed), zero `color-mix` literals and no
   relative `src/lib` import.
6. The folder spec SHALL assert every one of the seven slots through the rendered DOM of
   `DcfApexChartComponent`, reading each class string from `apexChartTheme` and reaching each slot
   in a state that renders it: READ with rows (`root`, `canvas`, `tableWrapper`, `table`,
   `caption`), UPDATE with the configuration form (`form`) and a completed empty load
   (`emptyText`); the three existing container-width tests (BUG-23-11-2026-09) SHALL stay green
   and unweakened.
7. The family README SHALL live in that folder, keep its What it is, Consumer API, Families and
   configuration, Behavior contracts, Gotchas and Tests sections, document all six Apex classes,
   and its Tests command SHALL read
   `npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts' --include='**/charts/direct-apex-wrapper-import.spec.ts'`;
   `src/charts/README.md` SHALL point at the new README path.

### S2: apex bar wrapper contract (P1)

The bar wrapper proves what it inherits, and the whole family resolves to the base's new artifacts.

**Acceptance Criteria**

8. The system SHALL keep, in each of the five wrappers, its selector, `@Dynamic()`, `OnPush`, its
   `extends DcfApexChartComponent` base and its family value, SHALL import the base from
   `../apex-chart/apex-chart.component` and SHALL declare
   `templateUrl: '../apex-chart.component.html'` and `styleUrl: '../apex-chart.component.scss'`; no
   other change lands in the wrappers.
9. The system SHALL add `src/charts/components/apex/bar/apex-bar-chart.component.spec.ts` proving
   through `DcfApexBarChartComponent` that it renders the `bar` family with the design tokens, that
   every `apexChartTheme` slot reaches its DOM in the state that renders it (the UPDATE form and
   the completed empty load included), and that it inherits the base's writable `data`/`config` models and
   `handlers`/`events` registries.
10. The bar component's own `.ts` SHALL carry zero off-palette hex and no relative `src/lib`
    import; `src/charts/public-api.ts` SHALL export `DcfApexChartComponent` from
    `./components/apex/apex-chart/apex-chart.component` and keep both wrapper exports resolving.
11. The reviewed HEAD SHALL pass the spec's contract gate in default mode and in `--contract`
    mode, the shared roadmap gate, one scoped apex run covering the component spec, the bar spec,
    the family specs and the direct-import guard, `npx tsc -p tsconfig.spec.json --noEmit`,
    `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` and `rtk proxy npm run lint`.

## Out of scope

| Excluded | Why |
| --- | --- |
| Rows 20-23 (`DcfApexLineChartComponent`, `DcfApexPieChartComponent`, `DcfApexRadarChartComponent`, `DcfApexRadialChartComponent`) and rows 24-28 (ECharts components) | Each takes its own spec from the roadmap; this spec only updates the four wrappers' import and template paths, which the move forces, and changes nothing else in them |
| Copying the ECharts template, stylesheet or `chartTheme` back in any direction, or moving the ECharts files | The ECharts family keeps its own artifacts and rows 24-28 own their contract work; this spec gives the Apex family its own copies and leaves the ECharts files untouched |
| Replacing `IChartTheme` with a local `IApexChartTheme` interface | The interface is shared by both chart families and is public API; reusing it is the shared-first rule, only the class map is family-owned |
| Moving `CHART_LIGHT_SERIES_TOKENS`, `CHART_DARK_SERIES_TOKENS` or `CHART_TABLE_ROW_LIMIT` into the apex folder | They are shared by both chart families and imported from `../echarts/theme`; copying them would redeclare shared constants |
| Changing the rendered classes, colours when the design tokens resolve, copy, i18n keys or the story | Contract alignment only: class strings move byte for byte, the template is a byte-identical copy and the story already covers the family with a `Dark mode` entry |
| Adding `ChangeDetectionStrategy.OnPush` anywhere or removing it | POLICY 2026-12-16: an existing one stays, a missing one is not added |
| A dedicated story or a story change | `src/stories/charts/apex-chart.stories.ts` already registers all six classes, renders every family and ends with the `Dark mode` entry; no story criterion changes |
| Screenshots or capture files | POLICY 2026-12-16: none produced, stored or indexed; the gate fails if one appears in the spec folder |
| `npm run test:app`, `storybook:build`, `build:lib` and Playwright | The app imports the bar wrapper by an unchanged path and the spec typecheck compiles every `src/**/*.spec.ts` and `src/charts/**/*.ts`; the change is not packaging-visible (same exported symbols) |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Two rows in one spec | Row 18 (slice 1) then row 19 (slice 2), same spec | The orchestrator assigned both rows to this lane and asked for two slices of one spec even though the rows share the base module; the slices touch different files (row 18 owns the folder, row 19 owns the bar spec) | y |
| Where the base component lives | `src/charts/components/apex/apex-chart/apex-chart.component.ts` | The program moves a flat component file into its own `<area>/<name>/` folder so the contract artifacts live together; every delivered port (harness-ui, builders) uses this shape, and the docs routine resolves `theme.ts` beside the component | n |
| Where the template, stylesheet and theme live | The base folder owns copies of the template and stylesheet and its own `theme.ts`; wrappers reference them | The mechanical contract wants the artifacts next to the component, and today the Apex family silently re-skins with every ECharts template change; the copy is byte-identical at delivery and the family README states the ownership. The component skill allows child components (the wrappers) to be documented in the parent README rather than repeat the artifacts | n |
| Theme typing | `apexChartTheme` typed with the shared `IChartTheme` from `../echarts/theme` | Shared-first: the interface already exists and is public API; only the class map is family-owned and may evolve with the engine | n |
| Palette fallbacks | `APEX_TEXT_FALLBACK_LIGHT = 'CanvasText'`, `APEX_TEXT_FALLBACK_DARK = '#ffffff'`, `APEX_GRID_FALLBACK = 'GrayText'` | The hexes are off-palette; system colours are the repo's existing fallback vocabulary (the ECharts forced-colors path already uses `CanvasText`/`GrayText`). The change only shows where the design tokens do not resolve or where `enableDarkMode` is false; in a wired consumer the tokens win | n |
| README count | One family README inside the base folder; the wrapper folders carry none | The README already documents base and wrappers together; the component skill explicitly allows child components to be documented in the parent's README | n |
| Bar spec scope | Thin wrapper contract spec (family, inherited slots, models, registries) | The family spec `apex-families.spec.ts` already proves all five wrappers render their family and honour `colors`; duplicating that matrix per wrapper adds nothing, while the wrapper contract (inheritance and family artifacts) needs its proof | n |
| `saaskit/angular` counterpart | Inspected: `apex-chart.component.ts` differs only by the `APEX_DEFAULT_TYPE` refactor, the bar wrapper, README and spec are byte-identical, and no artifact exists there beyond this checkout | The reference is read-only and nothing is migrated further there | y |
| Story | Unchanged | It imports the barrel, registers all six classes and has the `Dark mode` entry; no contract gap names the story | n |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - no binding visual source; the contract is defined by the program policy, the component skill
and the roadmap rows. The template copy is byte-identical, and the palette fallback change only
reaches hosts where the design tokens do not resolve.

## Sources

- Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "eh pra seguir com a spec, só saia se eu pedir explicitamente, e a cada entrega me passe a lista dos componentes a checar, com o link dos stories. passa a lista e segue a spec, 4 lanes por vez".
- Orchestrator instruction for this lane (2026-12-16): rows 18 and 19 are already assigned to `entry-component-contract-port-apex-charts`; plan both as two slices; do not edit `roadmap.md` or `evidence/inventory.tsv` (status and gap changes go to `REPORT.md`).
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/roadmap.md` (rows 18-19 `in spec entry-component-contract-port-apex-charts`; rows 17 and 20 `ported`/`pending`) and `evidence/inventory.tsv` (same rows; row 18 path still the flat path until the orchestrator folds the close).
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate, the deterministic specs and the recorded gate commands; `OnPush` is not added to an existing component; the graph editor is excluded.
- Delivered slice of the same shape: `workdocs/ai/specs/.history/entry-component-contract-port-builder-dashboard/` (plan, checks, contract gate, evidence index); sibling lanes' folders are untouched.
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme.ts contract, secondary-entry isolation, child helpers documented in the parent README), `decaf-angular-styling` (palette and dark rules), `decaf-angular-testing` (theme slot proof through the DOM), `decaf-angular-storybook` (story location and dark entry).
- Current state: `src/charts/components/apex/apex-chart.component.ts` (458 lines; `@Dynamic()` at 72, `@Component` at 73, selector at 74, `templateUrl: '../echarts/chart.component.html'` at 78, `styleUrl` at 79, `OnPush` at 80, class at 82 extending `DcfFormDirective`, `theme` getter at 113-116 returning `chartTheme`, `elementClass` at 157-160, `palette()` at 399-415 with the hex fallbacks at 410-411); `src/charts/components/apex/bar/apex-bar-chart.component.ts` (35 lines; `extends DcfApexChartComponent`, `chartType` `'bar'`); `apex-chart.component.spec.ts` (155 lines, 3 tests, imports the bar wrapper through `@decaf-ts/for-angular/charts`); `apex-families.spec.ts` (123 lines, 15 tests); `apex-config.spec.ts`, `apex-options.spec.ts`; `src/charts/direct-apex-wrapper-import.spec.ts` (1 test); `src/charts/public-api.ts` (apex exports at 18-23); `src/charts/components/apex/README.md` (family README; Tests command is the stale `npx ng test ... --include='**/charts/components/apex/**'`, which the custom builder rejects on the `.md` file it matches); `src/charts/README.md` (apex section at 1055-1082; `components/apex/README.md` referenced at 219); `src/stories/charts/apex-chart.stories.ts` (177 lines, title `Libraries/Charts/Apex`, `DarkMode` export, barrel imports).
- Shared presentation at the base commit: `src/charts/components/echarts/chart.component.html` (75 lines), `chart.component.scss` (5 lines) and `echarts/theme.ts` (`IChartTheme` + `chartTheme` with the seven slots `root`, `form`, `canvas`, `tableWrapper`, `table`, `caption`, `emptyText`; series token constants used by both families).
- Design tokens: `src/assets/theme/variables.scss:278` `--dcf-text-color: var(--dcf-color-gray-9)` (`--dcf-color-gray-9` → `--color-gray-900` at 212) and `:280` `--dcf-border-color: var(--dcf-color-gray-2)`; the ECharts forced-colors path already falls back to `CanvasText`/`GrayText` (`src/charts/components/echarts/chart.component.ts:374-377`).
- Importers: `src/charts/public-api.ts:18-23`, the five wrappers, `src/app/models/ChartsPageModel.ts:11`, `src/app/models/ngx-providers.spec.ts:10`, `src/charts/direct-apex-wrapper-import.spec.ts:4`.
- `saaskit/angular` reference checkout `/home/demerson/development/saaskit/angular/src/charts/components/apex/` (read-only): base component differs only by the `APEX_DEFAULT_TYPE` default-type refactor; the bar wrapper, the README and the spec are byte-identical.
- Illegitimate gate note: the README's Tests command matches `README.md` itself under this repo's custom esbuild builder (`No loader is configured for ".md" files`), so the spec's recorded command uses `**/*.spec.ts` globs in one `test:fast` call.
