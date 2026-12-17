# Entry component contract port — charts slice: apex line and pie

**Approved**: 2026-12-17 - user: "eh pra seguir com a spec, só saia se eu pedir explicitamente, e a cada entrega me passe a lista dos componentes a checar, com o link dos stories. passa a lista e segue a spec, 4 lanes por vez" (the wave size was later reduced to two lanes per wave).

## Problem

This spec takes roadmap rows 20 and 21 of the shared `entry-component-contract-port` inventory,
both in the `charts` entry and both already assigned to this spec name:

- row 20 `DcfApexLineChartComponent` (`ngx-decaf-apex-line-chart`, added 2026-12-10 in `946806ba`)
  at `src/charts/components/apex/line/apex-line-chart.component.ts`;
- row 21 `DcfApexPieChartComponent` (`ngx-decaf-apex-pie-chart`) at
  `src/charts/components/apex/pie/apex-pie-chart.component.ts`.

Both wrappers are 37-line family selectors that extend `DcfApexChartComponent` and point
`templateUrl`/`styleUrl` at the family artifacts in
`src/charts/components/apex/apex-chart/`, delivered by rows 18-19. Their folders carry no spec at
all, and the roadmap audit therefore reads the inherited artifacts as missing (`no html; no scss; no
theme.ts; no spec; no IDecafComponent/base`). The base and the wrapper inheritance are in fact
present — the audit records nothing proving it, exactly as row 19's bar folder was before the
`bar` contract spec, which the roadmap names as the wrapper pattern for rows 20-23.

Two documentation gaps sit beside the rows: the family README's Tests list names the base, the bar
spec and the helper specs but not the line and pie wrappers, and `src/charts/README.md` still says
"The family is currently restricted to bars; the base selector also renders bars by default", which
contradicts the five wrappers and the family README at HEAD.

The cost is unproven inheritance inside one entry: nothing proves that the line and pie wrappers
render their own family, resolve the inherited theme slots in the states that render them, or keep
the writable models and handler/event registries the model routes rely on. When this ships, each
wrapper folder carries its contract spec beside its class, the family README lists both specs, and
the entry README describes the family as it is. No production file changes: the wrappers, the
family artifacts and the story are already at HEAD.

## Shape

This copies the wrapper pattern delivered for row 19 in
`src/charts/components/apex/bar/apex-bar-chart.component.spec.ts` and adds no new production code.
The family has one implementation (`DcfApexChartComponent`) and five thin selectors; the base
folder owns the presentation artifacts and the family README, each wrapper folder keeps its class
and gains its own contract spec.

1. `src/charts/components/apex/line/apex-line-chart.component.ts` (exists) stays unchanged: selector
   `ngx-decaf-apex-line-chart`, `@Dynamic()`, `ChangeDetectionStrategy.OnPush`,
   `extends DcfApexChartComponent`, family `line`, base imported from
   `../apex-chart/apex-chart.component`, `templateUrl: '../apex-chart/apex-chart.component.html'`
   and `styleUrl: '../apex-chart/apex-chart.component.scss'`.
2. `src/charts/components/apex/line/apex-line-chart.component.spec.ts` (new) proves the wrapper
   contract: family, design tokens, all seven theme slots through the DOM, inherited writable models
   and registries.
3. `src/charts/components/apex/pie/apex-pie-chart.component.ts` (exists) stays unchanged with the
   same decoration and family `pie`.
4. `src/charts/components/apex/pie/apex-pie-chart.component.spec.ts` (new) proves the pie wrapper
   contract: the `donut` type the pie family renders by default, slice labels from a `data` write,
   the seven slots, models and registries.
5. `src/charts/components/apex/apex-chart/README.md` (exists) gains the two spec files in its Tests
   section; it already documents all six classes and owns the family artifacts the wrappers inherit.
6. `src/charts/README.md` (exists) replaces the stale bars-only sentence with one true at HEAD.
7. `src/stories/charts/apex-chart.stories.ts` (exists) is unchanged: it imports the barrel,
   registers all six classes and ends with the `Dark mode` entry.

```mermaid
flowchart LR
    A["src/charts/components/apex/apex-chart/apex-chart.component.ts (exists)"] --> B["src/charts/components/apex/apex-chart/apex-chart.component.html (exists)"]
    A --> C["src/charts/components/apex/apex-chart/apex-chart.component.scss (exists)"]
    A --> D["src/charts/components/apex/apex-chart/theme.ts (exists)"]
    E["src/charts/components/apex/line/apex-line-chart.component.ts (exists)"] --> A
    E --> F["src/charts/components/apex/line/apex-line-chart.component.spec.ts (new)"]
    G["src/charts/components/apex/pie/apex-pie-chart.component.ts (exists)"] --> A
    G --> H["src/charts/components/apex/pie/apex-pie-chart.component.spec.ts (new)"]
    F --> D
    H --> D
    I["src/charts/components/apex/apex-chart/README.md (exists)"] --> F
    I --> H
    J["src/charts/README.md (exists)"] --> I
    K["src/stories/charts/apex-chart.stories.ts (exists)"] --> E
    K --> G
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - both wrappers keep their selector, decoration, base class and family value; the base keeps every input, model, output, computed and handler |
| stored data | nothing to migrate - the family persists nothing; the specs read the live ApexCharts instance options |
| readers | the family README (Tests list) and `src/charts/README.md` (one stale sentence) gain true statements; no import path, export or selector changes |

Data: none - the change adds specs and documentation and reads no stored data.

## Surface

None - nothing is consumed outside: selectors `ngx-decaf-apex-line-chart` and
`ngx-decaf-apex-pie-chart`, every input, model, output, computed and handler keep their names, types
and defaults, and `@decaf-ts/for-angular/charts` exports the same symbols; this spec changes no
production file.

## Landing

None - no persisted schema, no new dependency and no secondary entry point change; the new files
are two specs, a documentation line and the spec's own gate script.

## Criteria

### S1: apex line wrapper contract (P1)

The line wrapper carries its contract spec, and the family README names it.

**Acceptance Criteria**

1. The system SHALL keep `DcfApexLineChartComponent` at
   `src/charts/components/apex/line/apex-line-chart.component.ts` with selector
   `ngx-decaf-apex-line-chart`, `@Dynamic()`, `ChangeDetectionStrategy.OnPush`, its
   `extends DcfApexChartComponent` base and family value `line`, importing the base from
   `../apex-chart/apex-chart.component` and declaring `templateUrl:
   '../apex-chart/apex-chart.component.html'` and `styleUrl:
   '../apex-chart/apex-chart.component.scss'`, with no template, stylesheet or `theme.ts` of its own
   in the wrapper folder and no other change to the file.
2. The system SHALL add `src/charts/components/apex/line/apex-line-chart.component.spec.ts` proving
   through `DcfApexLineChartComponent`, loaded from `@decaf-ts/for-angular/charts`: the `line`
   family in the live ApexCharts instance; the design-token default series colour; all seven
   `apexChartTheme` slots through the rendered DOM of the states that render them (READ with rows for
   `root`, `canvas`, `tableWrapper`, `table`, `caption`; UPDATE for `form`; a completed empty load for
   `emptyText`); the inherited writable `data` and `config` models; and the writable `handlers` and
   `events` registries; a `data` write SHALL change the live x-axis categories and a `config` write
   SHALL change the canvas `aria-label`; the fixture SHALL be destroyed while the stubbed globals
   still exist, and ApexCharts SHALL stay real (its lazy import is not mocked).
3. The system SHALL name `apex-line-chart.component.spec.ts` in the Tests section of
   `src/charts/components/apex/apex-chart/README.md`, beside the base, bar and helper specs it
   already lists.

### S2: apex pie wrapper contract (P1)

The pie wrapper carries its contract spec, and the two documentation gaps close.

**Acceptance Criteria**

4. The system SHALL keep `DcfApexPieChartComponent` at
   `src/charts/components/apex/pie/apex-pie-chart.component.ts` with selector
   `ngx-decaf-apex-pie-chart`, `@Dynamic()`, `ChangeDetectionStrategy.OnPush`, its
   `extends DcfApexChartComponent` base and family value `pie`, importing the base from
   `../apex-chart/apex-chart.component` and declaring `templateUrl:
   '../apex-chart/apex-chart.component.html'` and `styleUrl:
   '../apex-chart/apex-chart.component.scss'`, with no template, stylesheet or `theme.ts` of its own
   in the wrapper folder and no other change to the file.
5. The system SHALL add `src/charts/components/apex/pie/apex-pie-chart.component.spec.ts` proving
   through `DcfApexPieChartComponent`, loaded from `@decaf-ts/for-angular/charts`: the `donut` type
   the pie family renders by default in the live ApexCharts instance; the design-token default
   series colour; all seven `apexChartTheme` slots through the rendered DOM of the states that render
   them (READ with slice rows for `root`, `canvas`, `tableWrapper`, `table`, `caption`; UPDATE for
   `form`; a completed empty load for `emptyText`); the inherited writable `data` and `config`
   models; and the writable `handlers` and `events` registries; a `data` write SHALL change the live
   slice labels and a `config` write SHALL change the canvas `aria-label`; the fixture SHALL be
   destroyed while the stubbed globals still exist, and ApexCharts SHALL stay real (its lazy import
   is not mocked).
6. The system SHALL name `apex-pie-chart.component.spec.ts` in the Tests section of
   `src/charts/components/apex/apex-chart/README.md`, beside the base, bar, line and helper specs.
7. The system SHALL remove the sentence "The family is currently restricted to bars; the base
   selector also renders bars by default." from `src/charts/README.md` and replace it with a
   statement true at HEAD: every wrapper selects its family, and the base selector renders bars by
   default.

### S3: delivery gates (P1)

**Acceptance Criteria**

8. The reviewed HEAD SHALL pass the spec's contract gate in default mode and in `--contract` mode,
   the shared roadmap gate, one scoped apex run covering the component, config, options, family,
   line, pie and direct-import specs, `npx tsc -p tsconfig.spec.json --noEmit`,
   `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` and `rtk proxy npm run lint`.

## Out of scope

| Excluded | Why |
| --- | --- |
| Row 19 (`DcfApexBarChartComponent`) and rows 22-23 (`DcfApexRadarChartComponent`, `DcfApexRadialChartComponent`) | Each takes its own spec from the roadmap; this spec copies the bar pattern and changes nothing in the bar, radar or radial files |
| Rows 24-28 (the ECharts components) and the ECharts presentation | The ECharts family keeps its own artifacts and rows 24-28 own their contract work |
| Adding a template, stylesheet or `theme.ts` to the line and pie wrapper folders | The family owns them in `src/charts/components/apex/apex-chart/` and the family README documents the wrappers as children; duplicating them would create six divergent skins |
| Replacing the shared `IChartTheme` interface, the chart configuration models or the dataset layer | They are shared by both chart families and public API; this spec adds proofs and documentation only |
| Changing the rendered classes, colours, copy or i18n keys | Contract proof and documentation only: no production file changes |
| Adding or removing `ChangeDetectionStrategy.OnPush` | POLICY 2026-12-16: an existing one stays, a missing one is not added; both wrappers already declare it |
| A story change or a dedicated story entry | `src/stories/charts/apex-chart.stories.ts` already registers both classes (`Line`, `SmoothArea`, `CustomColors` for line; `Donut`, `Pie` and the `Dark mode` entry for pie) |
| Screenshots or capture files | POLICY 2026-12-16: none produced, stored or indexed; the contract gate fails if one appears in the spec folder |
| `npm run test:app`, `storybook:build`, `build:lib` and Playwright | The change is not packaging-visible (no export changes) and touches no rendered screen; the spec typecheck compiles every `src/**/*.spec.ts` |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Two rows in one spec | Row 20 (slice 1) then row 21 (slice 2), same spec | The orchestrator assigned both rows to this lane and asked for two slices of one spec; the slices touch disjoint files (one spec per wrapper folder) and share only the family README | y |
| Wrapper artifacts | The wrapper folders carry no template, stylesheet or `theme.ts`; they inherit the family folder's artifacts | Row 19's delivered bar wrapper establishes the pattern the roadmap names for rows 20-23; the family README documents all six classes; duplicating the artifacts would let six skins drift | n |
| Spec shape | Each wrapper spec copies the bar wrapper contract: family, tokens, seven slots, models, registries | The bar spec is the delivered wrapper pattern and the family specs (`apex-families.spec.ts`) already prove the five families render and honour `colors`; the wrapper contract proves inheritance, not a duplicate matrix | n |
| Pie family type | The pie spec asserts the `donut` chart type | `buildApexPieOptions` renders `donut` unless `donut: false`; the live instance type is the `donut` string, so the spec asserts what renders | n |
| Spec loads the wrapper | Each spec imports its wrapper from `@decaf-ts/for-angular/charts`, never by path | The family README gotcha records the bundle-cycle defect a second direct entry caused (BUG-24-11-2026-04); the direct-import guard keeps its own single direct import | n |
| Entry README correction | Replace the stale bars-only sentence with the family as it is at HEAD | The sentence contradicts the five wrappers and the family README; the correction is one line inside the entry this lane owns | n |
| Story | Unchanged | It imports the barrel, registers all six classes and carries the `Dark mode` entry; no contract gap names the story | n |
| `saaskit/angular` counterpart | Inspected: both wrappers there are the pre-port versions (ECharts template paths, base imported from the flat path, no specs); the local files are already updated and nothing else exists to migrate | The reference checkout is read-only and its line/pie files carry no artifact this spec lacks | y |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - no binding visual source; the contract is defined by the program policy, the component skill
and the roadmap rows. No production file changes and no rendered difference.

## Sources

- Owner decision, 2026-12-17 (verbatim, as relayed with this planning task): "eh pra seguir com a spec, só saia se eu pedir explicitamente, e a cada entrega me passe a lista dos componentes a checar, com o link dos stories. passa a lista e segue a spec, 4 lanes por vez" (two lanes per wave after the reduction).
- Orchestrator instruction for this lane (2026-12-17): rows 20 and 21 are already assigned to `entry-component-contract-port-apex-line-pie`; plan both as two slices; do not edit `roadmap.md` or `evidence/inventory.tsv` (status and gap changes go to `REPORT.md`).
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/roadmap.md` (rows 18-19 `done ac45a540`; rows 20-21 `in spec entry-component-contract-port-apex-line-pie`; row 22 `pending`) and `evidence/inventory.tsv` (same rows and statuses).
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate, the deterministic specs and the recorded gate commands; `OnPush` is not added to an existing component; the graph editor is excluded.
- Delivered wrapper pattern: `src/charts/components/apex/bar/apex-bar-chart.component.spec.ts` (160 lines, 2 tests; `expectSlotRendered` helper, stubbed `ResizeObserver`/`getBoundingClientRect`/canvas, real ApexCharts with animations disabled) and its sibling spec `workdocs/ai/specs/.history/entry-component-contract-port-apex-charts/` (plan, checks, contract gate, evidence index).
- Current state: `src/charts/components/apex/line/apex-line-chart.component.ts:22-37` (selector :24, family `line` at :35) and `src/charts/components/apex/pie/apex-pie-chart.component.ts:22-37` (selector :24, family `pie` at :35), both importing the base at :11 and declaring the family template/style at :28-29; no spec file exists in either folder.
- Family artifacts inherited: `src/charts/components/apex/apex-chart/theme.ts` (`apexChartTheme`, seven slots, `APEX_*` fallbacks), `apex-chart.component.html`, `apex-chart.component.scss`, `README.md` (What it is, Consumer API, Families and configuration, Behavior contracts, Gotchas, Tests) and `apex-chart.component.spec.ts`.
- Base behaviour the specs assert: `src/charts/components/apex/apex-chart/apex-chart.component.ts` computes `ariaLabel` from `resolvedConfig().title` (:169-177) and keeps `handlers`/`events` (:81-83) plus `config`/`data` (:85-91) as writable models; the template binds `role="img"` with `aria-label` at `apex-chart.component.html:17-19` and renders `ngx-decaf-empty-state` at :68; `buildApexLineOptions` emits `xaxis.categories` and `chart.type: 'line'|'area'` (`src/charts/components/apex/apex-options.ts:184-240`); `buildApexPieOptions` emits `labels`, `series` and `chart.type: donut ? 'donut' : 'pie'` (`apex-options.ts:255-300`).
- Family specs that stay green and unweakened: `src/charts/components/apex/apex-families.spec.ts` (15 tests, all five families, the `colors` input), `apex-config.spec.ts`, `apex-options.spec.ts` and `src/charts/direct-apex-wrapper-import.spec.ts`.
- Story: `src/stories/charts/apex-chart.stories.ts` (title `Libraries/Charts/Apex`; `Line`, `SmoothArea`, `CustomColors` render `ngx-decaf-apex-line-chart`; `Donut`, `Pie` and `DarkMode` render `ngx-decaf-apex-pie-chart`; class list registered in `getStoryMeta`).
- Entry README stale line: `src/charts/README.md:222-223` ("The family is currently restricted to bars; the base selector also renders bars by default.") inside the apex family section that already describes the five wrappers and points at `components/apex/apex-chart/README.md` (:219).
- `saaskit/angular` reference checkout `/home/demerson/development/saaskit/angular/src/charts/components/apex/{line,pie}/` (read-only, inspected 2026-12-17): pre-port wrappers (`templateUrl: '../../echarts/chart.component.html'`, base from the flat `../apex-chart.component`), no specs, no README; nothing there is missing here.
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme.ts contract, child components documented in the parent README), `decaf-angular-styling`, `decaf-angular-testing` (theme slot proof through the DOM, one `test:fast` call per affected group), `decaf-angular-storybook`.
