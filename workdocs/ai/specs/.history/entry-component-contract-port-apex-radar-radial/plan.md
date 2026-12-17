# Entry component contract port — charts slice: apex radar and radial

**Approved**: 2026-12-17 - user: "pode adicionar __pycache__ ao ignore, segue com a spec, so para quando entregar tudo agora (DA SPEC DOS COMPONENTS, nada de ticket e bug - uma ressalva pra o que fala das dependencias que tem que ir pra peer). 4 lanes"

## Problem

This spec takes roadmap rows 22 and 23 of the shared `entry-component-contract-port` inventory,
both in the `charts` entry and both already assigned to this spec name:

- row 22 `DcfApexRadarChartComponent` (`ngx-decaf-apex-radar-chart`, added 2026-12-10 in
  `946806ba`) at `src/charts/components/apex/radar/apex-radar-chart.component.ts`;
- row 23 `DcfApexRadialChartComponent` (`ngx-decaf-apex-radial-chart`, added 2026-12-10 in
  `946806ba`) at `src/charts/components/apex/radial/apex-radial-chart.component.ts`.

Both wrappers are family selectors that extend `DcfApexChartComponent` and point
`templateUrl`/`styleUrl` at the family artifacts in
`src/charts/components/apex/apex-chart/`, delivered by rows 18-19. Their folders carry no spec at
all, and the roadmap audit therefore reads the inherited artifacts as missing (`no html; no scss; no
theme.ts; no spec; no IDecafComponent/base`). The base and the wrapper inheritance are in fact
present — the audit records nothing proving it, exactly as rows 19-21 were before their wrapper
contract specs, which the roadmap names as the wrapper pattern for rows 20-23.

One documentation gap sits beside the rows: the family README's Tests list names the base, the bar,
line and pie wrapper specs and the helper specs, but has no radar or radial wrapper spec to name
because none exists. The entry README already states that every wrapper selects its family (the
line-pie slice corrected the stale bars-only sentence), and the story already registers both
wrappers.

The cost is unproven inheritance inside one entry: nothing proves that the radar and radial wrappers
render their own family, resolve the inherited theme slots in the states that render them, or keep
the writable models and handler/event registries the model routes rely on. When this ships, each
wrapper folder carries its contract spec beside its class, the family README lists both specs, and
nothing else changes. No production file changes: the wrappers, the family artifacts and the story
are already at HEAD.

## Shape

This copies the wrapper pattern delivered for rows 19-21
(`src/charts/components/apex/bar/apex-bar-chart.component.spec.ts`,
`line/apex-line-chart.component.spec.ts`, `pie/apex-pie-chart.component.spec.ts`) and adds no new
production code. The family has one implementation (`DcfApexChartComponent`) and five thin
selectors; the base folder owns the presentation artifacts and the family README, each wrapper
folder keeps its class and gains its own contract spec.

1. `src/charts/components/apex/radar/apex-radar-chart.component.ts` (exists) stays unchanged:
   selector `ngx-decaf-apex-radar-chart`, `@Dynamic()`, `ChangeDetectionStrategy.OnPush`,
   `extends DcfApexChartComponent`, family `radar`, base imported from
   `../apex-chart/apex-chart.component`, `templateUrl: '../apex-chart/apex-chart.component.html'`
   and `styleUrl: '../apex-chart/apex-chart.component.scss'`.
2. `src/charts/components/apex/radar/apex-radar-chart.component.spec.ts` (new) proves the wrapper
   contract: family, design tokens, all seven theme slots through the DOM, inherited writable models
   and registries, and the live labels of a `data` write.
3. `src/charts/components/apex/radial/apex-radial-chart.component.ts` (exists) stays unchanged with
   the same decoration and family `radial`.
4. `src/charts/components/apex/radial/apex-radial-chart.component.spec.ts` (new) proves the radial
   wrapper contract: the `radialBar` type the family renders, ring labels from a `data` write, the
   seven slots, models and registries.
5. `src/charts/components/apex/apex-chart/README.md` (exists) gains the two spec files in its Tests
   section; it already documents all six classes and owns the family artifacts the wrappers inherit.
6. `src/charts/README.md` (exists) and `src/stories/charts/apex-chart.stories.ts` (exists) are
   unchanged: the entry README already states that every wrapper selects its family, and the story
   imports the barrel, registers all six classes and carries the radar and radial entries plus the
   `Dark mode` entry.

```mermaid
flowchart LR
    A["src/charts/components/apex/apex-chart/apex-chart.component.ts (exists)"] --> B["src/charts/components/apex/apex-chart/apex-chart.component.html (exists)"]
    A --> C["src/charts/components/apex/apex-chart/apex-chart.component.scss (exists)"]
    A --> D["src/charts/components/apex/apex-chart/theme.ts (exists)"]
    E["src/charts/components/apex/radar/apex-radar-chart.component.ts (exists)"] --> A
    E --> F["src/charts/components/apex/radar/apex-radar-chart.component.spec.ts (new)"]
    G["src/charts/components/apex/radial/apex-radial-chart.component.ts (exists)"] --> A
    G --> H["src/charts/components/apex/radial/apex-radial-chart.component.spec.ts (new)"]
    F --> D
    H --> D
    I["src/charts/components/apex/apex-chart/README.md (exists)"] --> F
    I --> H
    K["src/stories/charts/apex-chart.stories.ts (exists)"] --> E
    K --> G
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - both wrappers keep their selector, decoration, base class and family value; the base keeps every input, model, output, computed and handler |
| stored data | nothing to migrate - the family persists nothing; the specs read the live ApexCharts instance options |
| readers | the family README (Tests list) gains true statements; no import path, export or selector changes |

Data: none - the change adds specs and a documentation list and reads no stored data.

## Surface

None - nothing is consumed outside: selectors `ngx-decaf-apex-radar-chart` and
`ngx-decaf-apex-radial-chart`, every input, model, output, computed and handler keep their names,
types and defaults, and `@decaf-ts/for-angular/charts` exports the same symbols; this spec changes
no production file.

## Landing

None - no persisted schema, no new dependency and no secondary entry point change; the new files
are two specs, a documentation list and the spec's own gate script.

## Criteria

### S1: apex radar wrapper contract (P1)

The radar wrapper carries its contract spec, and the family README names it.

**Acceptance Criteria**

1. The system SHALL keep `DcfApexRadarChartComponent` at
   `src/charts/components/apex/radar/apex-radar-chart.component.ts` with selector
   `ngx-decaf-apex-radar-chart`, `@Dynamic()`, `ChangeDetectionStrategy.OnPush`, its
   `extends DcfApexChartComponent` base and family value `radar`, importing the base from
   `../apex-chart/apex-chart.component` and declaring `templateUrl:
   '../apex-chart/apex-chart.component.html'` and `styleUrl:
   '../apex-chart/apex-chart.component.scss'`, with no template, stylesheet or `theme.ts` of its own
   in the wrapper folder and no other change to the file.
2. The system SHALL add `src/charts/components/apex/radar/apex-radar-chart.component.spec.ts`
   proving through `DcfApexRadarChartComponent`, loaded from `@decaf-ts/for-angular/charts`: the
   `radar` type in the live ApexCharts instance; the design-token default series colour; all seven
   `apexChartTheme` slots through the rendered DOM of the states that render them (READ with rows for
   `root`, `canvas`, `tableWrapper`, `table`, `caption`; UPDATE for `form`; a completed empty load for
   `emptyText`); the inherited writable `data` and `config` models; and the writable `handlers` and
   `events` registries; a `data` write SHALL change the live labels from `['Jan', 'Feb']` to
   `['Jan', 'Mar']` and a `config` write SHALL change the canvas `aria-label`; the fixture SHALL be
   destroyed while the stubbed globals still exist, and ApexCharts SHALL stay real (its lazy import
   is not mocked).
3. The system SHALL name `apex-radar-chart.component.spec.ts` in the Tests section of
   `src/charts/components/apex/apex-chart/README.md`, beside the base, bar, line, pie and helper
   specs it already lists.

### S2: apex radial wrapper contract (P1)

The radial wrapper carries its contract spec, and the family README names it.

**Acceptance Criteria**

4. The system SHALL keep `DcfApexRadialChartComponent` at
   `src/charts/components/apex/radial/apex-radial-chart.component.ts` with selector
   `ngx-decaf-apex-radial-chart`, `@Dynamic()`, `ChangeDetectionStrategy.OnPush`, its
   `extends DcfApexChartComponent` base and family value `radial`, importing the base from
   `../apex-chart/apex-chart.component` and declaring `templateUrl:
   '../apex-chart/apex-chart.component.html'` and `styleUrl:
   '../apex-chart/apex-chart.component.scss'`, with no template, stylesheet or `theme.ts` of its own
   in the wrapper folder and no other change to the file.
5. The system SHALL add `src/charts/components/apex/radial/apex-radial-chart.component.spec.ts`
   proving through `DcfApexRadialChartComponent`, loaded from `@decaf-ts/for-angular/charts`: the
   `radialBar` type in the live ApexCharts instance; the design-token default series colour; all
   seven `apexChartTheme` slots through the rendered DOM of the states that render them (READ with
   ring rows for `root`, `canvas`, `tableWrapper`, `table`, `caption`; UPDATE for `form`; a completed
   empty load for `emptyText`); the inherited writable `data` and `config` models; and the writable
   `handlers` and `events` registries; a `data` write SHALL change the live labels from
   `['Desktop', 'Mobile']` to `['Desktop', 'Tablet']` and a `config` write SHALL change the canvas
   `aria-label`; the fixture SHALL be destroyed while the stubbed globals still exist, and
   ApexCharts SHALL stay real (its lazy import is not mocked).
6. The system SHALL name `apex-radial-chart.component.spec.ts` in the Tests section of
   `src/charts/components/apex/apex-chart/README.md`, beside the base, bar, line, pie, radar and
   helper specs.

### S3: delivery gates (P1)

**Acceptance Criteria**

7. The reviewed HEAD SHALL pass the spec's contract gate in default mode and in `--contract` mode,
   the shared roadmap gate, one scoped apex run covering the component, config, options, family,
   bar, line, pie, radar, radial and direct-import specs, `npx tsc -p tsconfig.spec.json --noEmit`,
   `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` and `rtk proxy npm run lint`.

## Out of scope

| Excluded | Why |
| --- | --- |
| Row 21 (`DcfApexPieChartComponent`) and rows 24-28 (the ECharts components) | Each takes its own spec from the roadmap; this spec copies the delivered wrapper pattern and changes nothing in the pie or ECharts files |
| Adding a template, stylesheet or `theme.ts` to the radar and radial wrapper folders | The family owns them in `src/charts/components/apex/apex-chart/` and the family README documents the wrappers as children; duplicating them would create six divergent skins |
| Replacing the shared `IChartTheme` interface, the chart configuration models or the dataset layer | They are shared by both chart families and public API; this spec adds proofs and documentation only |
| Changing the rendered classes, colours, copy or i18n keys | Contract proof and documentation only: no production file changes; the radar and radial family keys already exist in `src/lib/i18n/data/en.json` |
| Changing `src/charts/README.md` or the story | The entry README already states that every wrapper selects its family; the story already registers both wrappers with their radar/radial entries and the `Dark mode` entry |
| Adding or removing `ChangeDetectionStrategy.OnPush` | POLICY 2026-12-16: an existing one stays, a missing one is not added; both wrappers already declare it |
| Writing `BUG-*.md` / `TICKET-*.md` | Owner directive: no ticket or bug for anything found on the way, except a dependency that must become a peer dependency; this lane finds none |
| Screenshots or capture files | POLICY 2026-12-16: none produced, stored or indexed; the contract gate fails if one appears in the spec folder |
| `npm run test:app`, `storybook:build`, `build:lib` and Playwright | The change is not packaging-visible (no export changes) and touches no rendered screen; the spec typecheck compiles every `src/**/*.spec.ts` |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Two rows in one spec | Row 22 (slice 1) then row 23 (slice 2), same spec | The orchestrator assigned both rows to this lane and asked for two slices of one spec; the slices touch disjoint files (one spec per wrapper folder) and share only the family README | y |
| Wrapper artifacts | The wrapper folders carry no template, stylesheet or `theme.ts`; they inherit the family folder's artifacts | Rows 19-21 delivered the pattern the roadmap names for rows 20-23; the family README documents all six classes; duplicating the artifacts would let six skins drift | n |
| Spec shape | Each wrapper spec copies the delivered bar/line/pie wrapper contract: family, tokens, seven slots, models, registries | Those specs are the delivered wrapper pattern and the family specs (`apex-families.spec.ts`) already prove the five families render and honour `colors`; the wrapper contract proves inheritance, not a duplicate matrix | n |
| Radar family type | The radar spec asserts the `radar` chart type | `buildApexRadarOptions` emits `chart.type: 'radar'` and `apex-families.spec.ts` asserts the same live value | n |
| Radial family type | The radial spec asserts the `radialBar` chart type | `buildApexRadialOptions` emits `chart.type: 'radialBar'` and `apex-families.spec.ts` asserts the same live value | n |
| Radar data-write surface | The radar spec asserts the live labels through `w.config.labels` (`['Jan', 'Feb']` to `['Jan', 'Mar']`) | `buildApexRadarOptions` emits top-level `labels` and ApexCharts copies them into `labelData.labels` for the spokes; the pie spec proves the same config path on the same options shape | n |
| Radial data-write surface | The radial spec asserts the live labels through `w.config.labels` (`['Desktop', 'Mobile']` to `['Desktop', 'Tablet']`) | `buildApexRadialOptions` emits top-level `labels` from `nameField`; the pie spec proves the same path | n |
| Spec loads the wrapper | Each spec imports its wrapper from `@decaf-ts/for-angular/charts`, never by path | The family README gotcha records the bundle-cycle defect a second direct entry caused (BUG-24-11-2026-04); the direct-import guard keeps its own single direct import | n |
| Story | Unchanged | It registers both wrappers (`Radar`, `Radial`, `RadialRings`, `SemiRadial`, `EditingRadar`, `EditingRadial`) and carries the `Dark mode` entry; no contract gap names the story | n |
| `saaskit/angular` counterpart | Inspected: both wrappers there are the pre-port versions (ECharts template paths, base imported from the flat path, no specs); the local files are already updated and nothing else exists to migrate | The reference checkout is read-only and its radar/radial files carry no artifact this spec lacks | y |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - no binding visual source; the contract is defined by the program policy, the component skill
and the roadmap rows. No production file changes and no rendered difference.

## Sources

- Owner decision, 2026-12-17 (verbatim, as relayed with this planning task): "pode adicionar __pycache__ ao ignore, segue com a spec, so para quando entregar tudo agora (DA SPEC DOS COMPONENTS, nada de ticket e bug - uma ressalva pra o que fala das dependencias que tem que ir pra peer). 4 lanes".
- Orchestrator instruction for this lane (2026-12-17): rows 22 and 23 are already assigned to `entry-component-contract-port-apex-radar-radial`; plan both as two slices; do not edit `roadmap.md` or `evidence/inventory.tsv` (status and gap changes go to `REPORT.md`).
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/roadmap.md` (rows 21-22-23-24: row 21 `done 048e9584`; rows 22-23 `in spec entry-component-contract-port-apex-radar-radial`) and `evidence/inventory.tsv` (same rows and statuses).
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate, the deterministic specs and the recorded gate commands; `OnPush` is not added to an existing component; the graph editor is excluded.
- Delivered wrapper pattern: `src/charts/components/apex/bar/apex-bar-chart.component.spec.ts` (160 lines, 2 tests), `src/charts/components/apex/line/apex-line-chart.component.spec.ts` (4 tests, `w.globals.categoryLabels` surface, area-fill regression) and `src/charts/components/apex/pie/apex-pie-chart.component.spec.ts` (2 tests, `w.config.labels` surface); their archived spec is `workdocs/ai/specs/.history/entry-component-contract-port-apex-line-pie/`.
- Current state: `src/charts/components/apex/radar/apex-radar-chart.component.ts:11,24,28-29,35` (selector :24, family `radar` at :35) and `src/charts/components/apex/radial/apex-radial-chart.component.ts:11,24,28-29,35` (selector :24, family `radial` at :35), both importing the base at :11 and declaring the family template/style at :28-29; no spec file exists in either folder.
- Family artifacts inherited: `src/charts/components/apex/apex-chart/theme.ts` (`apexChartTheme` at :59-66, seven slots, `APEX_*` fallbacks), `apex-chart.component.html` (`role="img"` at :17, empty state at :68), `apex-chart.component.scss`, `README.md` (What it is, Consumer API, Families and configuration, Behavior contracts, Gotchas, Tests at :101-118) and `apex-chart.component.spec.ts`.
- Base behaviour the specs assert: `src/charts/components/apex/apex-chart/apex-chart.component.ts` keeps `handlers`/`events` (:81-83), `config`/`data` (:85, :91) as writable models and computes `ariaLabel` from `resolvedConfig().title` (:169); the template binds `role="img"` with `aria-label` at `apex-chart.component.html:17-19` and renders `ngx-decaf-empty-state` at :68.
- Pure builders the specs assert through: `buildApexRadarOptions` (`src/charts/components/apex/apex-options.ts:354`, top-level `labels`, `chart.type: 'radar'`) and `buildApexRadialOptions` (`apex-options.ts:414`, `labels` from `nameField`, `chart.type: 'radialBar'`); ApexCharts copies the top-level `labels` into `labelData.labels` for both families (`node_modules/apexcharts/src/modules/Data.js:1529`).
- Family specs that stay green and unweakened: `src/charts/components/apex/apex-families.spec.ts` (15 tests, all five families, the `colors` input), `apex-config.spec.ts`, `apex-options.spec.ts` and `src/charts/direct-apex-wrapper-import.spec.ts`.
- Story: `src/stories/charts/apex-chart.stories.ts` (title `Libraries/Charts/Apex` at :49; `Radar` :121, `Radial` :126, `RadialRings` :131, `SemiRadial` :136, `EditingRadar` :151, `EditingRadial` :156, `DarkMode` :161; all six classes registered in `getStoryMeta`).
- Entry README: `src/charts/README.md:219-224` already states "Every wrapper selects its family, and the base selector renders bars by default." and points at `components/apex/apex-chart/README.md`; no edit is owed.
- Public API: `src/charts/public-api.ts:18-23` exports the base and the five wrappers from their folders; no export changes.
- `saaskit/angular` reference checkout `/home/demerson/development/saaskit/angular/src/charts/components/apex/{radar,radial}/` (read-only, inspected 2026-12-17): pre-port wrappers (`templateUrl: '../../echarts/chart.component.html'`, base from the flat `../apex-chart.component`), no specs, no README; nothing there is missing here.
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`,
  `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme.ts contract, child components
  documented in the parent README), `decaf-angular-styling`, `decaf-angular-testing` (theme slot
  proof through the DOM, one `test:fast` call per affected group), `decaf-angular-storybook`.
