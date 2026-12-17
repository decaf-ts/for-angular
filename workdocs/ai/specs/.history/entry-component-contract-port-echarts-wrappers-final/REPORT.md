# REPORT — entry-component-contract-port-echarts-wrappers-final

**Base commit:** 89c017af

## Playbook: feature

New/changed behaviour (the wrapper contract proofs and the curve-editor palette contract), spec
route, four slices. Picked after reading the code: the task is not a defect report (no `BUG-*` source),
it changes what the components render (palette) and what the program proves (wrapper specs), and it
already carries an assigned spec name in the shared roadmap.

## Planner steps

1. **Trace** — `charts` entry: wrappers are thin `DcfChartComponent` subclasses inheriting the
   `chart/` folder template/stylesheet/theme and the base's CRUD/render pipeline; the curve editor is
   an independent ECharts component with its own theme map. Read `bar-chart.component.spec.ts` (the
   delivered wrapper pattern), `chart/README.md`, `curve-editor/theme.ts|component|spec|README`,
   `chart.component.ts` (private token walker), `echarts-theme.ts` (soft resolver used by GenUI),
   both chart stories, the palette tokens in `variables.scss`, the roadmap/inventory rows, and the
   `@decaf-ts/for-angular` counterparts (curve theme byte-identical; wrapper files differ only by the
   delivered chart-folder paths).
2. **Data shape** — the wrapper pattern is one shape with four instances (family + inherited
   presentation + inherited registries, proven through the live option and the DOM slots); the palette
   shape is one chain walk (`EChartStyleTokens` -> chain -> `var()` deref -> oklch -> hex, terminal
   `var(<token>)` fallback) owned once by `echarts-theme.ts` and consumed by both ECharts components.
3. **Throughput checkpoint**
   - blocking first steps: nothing before S1 — the three wrapper specs are independent; S4's theme
     chains and the shared helper land before the curve spec assertions that prove them.
   - independent workstreams: S1/S2/S3 are disjoint files and can run in any order; S4 touches
     `echarts-theme.ts` + `chart.component.ts` + the curve folder, and `chart/README.md` is shared
     with S1-S3 only as documentation (one writer, sequential).
   - shared mutable state: none beyond `chart/README.md`; no database, port or global registry —
     sequence the README edit after the three specs.
   - smallest safe decomposition: one implementer, four sequential slices, because each slice ends in
     the same single scoped test run and the contract gate is one file; parallelising adds no safety.
4. **Proposals and decision** — the token-walker placement admits more than one valid shape; the three
   lenses are in `evidence/PROPOSALS.md` (written by this planner itself: it runs on the
   `skt-planner` subagent entry and cannot start a subagent of its own, per the playbook README).
5. **Live scenario** — on the real surface: render each family through the Storybook dev server
   (`npm run storybook`, story `Libraries/Charts` and `Libraries/Charts/Curve Editor`), read the
   rendered chart and the dark-mode entry. Pass predicate: each family draws its own series type; the
   curve editor draws the curve and handles with palette colours and re-colours under the dark entry;
   all seven `chartTheme` slots render; no off-palette colour is visible. The deterministic proof on
   the spec route is `checks.md` C1-C20 (option + DOM assertions); the visual check is prose only
   (POLICY 2026-12-16).
6. **Already there** — the wrapper classes, stories and curve-editor artifacts exist, but the
   contract gate is red in `--contract` mode (27 errors: three missing wrapper specs, hex literals,
   missing resolver) — not an "already resolved" task.

## Decision

Chosen: **P2 — one shared strict resolver** `resolveEChartColorToken(style, chain)` in
`echarts-theme.ts`, used by the chart base and by the curve editor.

Reasoning against the rubric: right boundary — `echarts-theme.ts` is the entry's theme-resolution
module and already exports the soft resolver; testability — a pure function over a style reader,
unit-tested without a browser; blast radius — the chart base's 48-test spec stays unedited as the
carried verification; smallest diff — the extraction moves an existing algorithm instead of writing
a second one.

DECISION FLAGGED FOR REVIEW: shared helper in `echarts-theme.ts` (P2) vs private copy in the curve
editor (P1) — P2 adds a carried change to the delivered chart base (row 25) for row 135's need; P1
keeps the blast radius local but lets two strict colour policies drift inside one entry. P2 chosen
for the single policy point and the pure-function testability. P3 (rebuild
`resolveEChartThemeColors` on the strict walker) was rejected: it changes the observable colours of
the GenUI ECharts component, outside this lane's rows.

Second flagged call: the exported `ICurveEditorTheme` colour values change from strings to token
chains (the plan's `Landing` door). Keeping the public string shape would force the hex literals
back or a second colour source; no consumer reads `curveEditorTheme` today except the component.

## Baseline gates (planning tree, base 89c017af)

| Gate | Command | Result |
| --- | --- | --- |
| scoped charts suite | `npm run test:fast -- --include='**/charts/**/*.spec.ts'` | green — 22 files / 257 tests |
| spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | 0 errors |
| lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | 0 errors |
| lint | `rtk proxy npm run lint` | All files pass linting |
| shared roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | 173 rows, 48 ported, 0 pending, 78 done, 10 in spec, 37 excluded |
| new contract gate (state) | `node …/check-echarts-wrappers-final-contract.mjs` | green — rows 26/27/28/135 assigned |
| new contract gate (`--contract`) | `node …/check-echarts-wrappers-final-contract.mjs --contract` | red — 27 expected errors (the gap this spec closes) |
| plan validator | `validate_plan.py <flow folder>` | 0 errors, 0 warnings |
| checks validator | `validate_checks.py <flow folder>` | 0 errors, 2 warnings (lone `tsc` Build proofs on C20) |

Full outputs: `evidence/index.md`.

## Files written by the planner (this flow folder only)

- `plan.md`, `checks.md`
- `check-echarts-wrappers-final-contract.mjs` (mechanical gate, both modes)
- `IMPLEMENTER-PROMPT.md`, `REVIEWER-PROMPT.md`, `REPORT.md`
- `evidence/index.md`, `evidence/PROPOSALS.md`

No file outside `workdocs/ai/` was touched; `roadmap.md` and `evidence/inventory.tsv` carry the
orchestrator's row assignment and were not edited. No `prompt-frontend.md`: the dispatch's Produce
list omits it, the change is a contract/palette port, not a visual design task, and the stories are
untouched.

## Delivered components and story links (for the closing report)

| Row | Component | Story file | Title | Ids |
| --- | --- | --- | --- | --- |
| 26 | `DcfLineChartComponent` | `src/stories/charts/chart.stories.ts` | `Libraries/Charts` | `libraries-charts--default`, `--editing`, `--virtual-dataset-source`, `--empty-data`, `--caller-classes`, `--dark-mode` |
| 27 | `DcfPieChartComponent` | `src/stories/charts/chart.stories.ts` | `Libraries/Charts` | `libraries-charts--pie` |
| 28 | `DcfScatterChartComponent` | `src/stories/charts/chart.stories.ts` | `Libraries/Charts` | `libraries-charts--scatter` |
| 135 | `DcfCurveEditorComponent` | `src/stories/charts/curve-editor.stories.ts` | `Libraries/Charts/Curve Editor` | `libraries-charts-curve-editor--default`, `--linear`, `--formula-driven`, `--unlocked-endpoints`, `--custom-ranges`, `--empty`, `--dark-mode` |

Bar context (delivered, unchanged): `libraries-charts--bar`, `--stacked-bar`, `--horizontal-bar`.

## Complexity

**4 / 10** — four slices; three are a copied, delivered proof pattern over existing thin wrappers,
and the fourth is a mechanical extraction of an existing algorithm plus a theme literal swap across
four source files. No new dependency, schema, route or public symbol name; the only consumed-contract
change is the curve-editor theme value shape, recorded as the plan's one-way door.

## Tokens

- planner: input 134793, output 58764, cache read 8021560, cache write 0, cost_usd not available (session-usage.py)
- implementer: input 96224, output 34437, cache read 10586162, cache write 0, cost_usd not available (session-usage.py)
- reviewer: input 120353, output 33761, cache read 5033306, cache write 0, cost_usd not available (session-usage.py)

## Implementation

Worktree `.claude/worktrees/wave7`, branch `spec/wave7`, base `89c017af`.

### Slices delivered

1. **S1 line wrapper proof (row 26)** — `line/line-chart.component.spec.ts` copied from the delivered
   bar pattern (family `line` through the live option, token series colours plus the resolved
   `--dcf-color-primary` and its terminal `var(--dcf-color-primary-shade)` expression, the seven
   `chartTheme` slots in READ, UPDATE and the completed empty load, the inherited writable
   `data`/`config` models and `handlers`/`events` registries). Family README `## Tests` names it.
2. **S2 pie wrapper proof (row 27)** — `pie/pie-chart.component.spec.ts`: `pie` series with slice
   names/values, palette slice colours (top-level `color` channels, resolved and terminal), the
   seven slots, the inherited models/registries. Family README names it.
3. **S3 scatter wrapper proof (row 28)** — `scatter/scatter-chart.component.spec.ts`: `scatter`
   series with `[x, y]` data, palette series colours, default `symbolSize` 10 and the configured
   `symbolSize` 24 through the config model, the seven slots, the inherited models/registries.
   Family README names it.
4. **S4 curve editor palette token chains (row 135)** — `resolveEChartColorToken(style, chain)` in
   `echarts-theme.ts` (strict walk, `var()` dereference to depth 8, oklch to hex, terminal
   `var(<token>)`); `chart.component.ts`'s private walker and `toEchartsColor` removed in favour of
   the shared helper (base spec unedited and green); `curve-editor/theme.ts` colour channels are
   `CurveEditorColorChain` token chains with zero hex literals; `DcfCurveEditorComponent` resolves
   the three chains once per render from the host computed style and passes the resolved colours to
   the series and the draggable handles; `echarts-theme.spec.ts` covers the helper; the curve spec
   covers the chain declarations, the resolved colours, the terminal fallback and the dark chain
   selection; `curve-editor/README.md` Theme/Gotchas/Tests updated; `public-api.ts` exports the
   helper.

### Data shape

The wrapper pattern is one shape with four instances. The palette shape is one chain walk
(`chain -> getPropertyValue -> var() dereference -> oklch -> hex`, terminal `var(<token>)`) owned
once by `echarts-theme.ts` and consumed by both ECharts canvas components. Nothing is persisted.

### Deviations

- The spec's own contract gate declared the wrong chain terminals for `curveColor`/`handleStroke`
  in `CURVE_CLASS_CHAINS` (light terminal `--dcf-color-primary-shade`, dark terminal
  `--dcf-color-primary`), contradicting plan AC 10 and checks C14 (shade-first in light, base-first
  in dark, matching `CHART_LIGHT_SERIES_TOKENS`/`CHART_DARK_SERIES_TOKENS`). The gate array was
  corrected to the plan's literal chains; the implementation follows AC 10.
- `public-api.ts` additionally exports `resolveEChartColorToken` so the entry's public theme surface
  matches its module exports; no existing export changed.

### Flagged decisions

- DECISION FLAGGED FOR REVIEW: corrected the contract gate's expected chain terminals vs leaving
  the gate as written and swapping the theme chains — the plan AC 10 (the contract) and the chart
  base's own light/dark ordering both put the shade token first in light and the base token first
  in dark; changing the gate keeps one palette policy across the entry, whereas changing the theme
  would make the curve editor disagree with every chart series in light mode.
- DECISION FLAGGED FOR REVIEW (carried from the plan): the exported `ICurveEditorTheme` colour
  values changed from strings to token chains (plan `Landing` door); no consumer reads
  `curveEditorTheme` except the component.

### Scenario result

No server was started (the dispatch states Node work needs none; the spec's proof is
deterministic). No screenshot or capture was produced or stored (POLICY 2026-12-16). A visual check
of the four families and the curve editor in the Storybook dev server was not performed in this
run; the wrapper specs (family, palette, seven slots) and the curve palette specs are the
deterministic proof on the spec route.

### Gates at implementation HEAD

| Gate | Command | Result |
| --- | --- | --- |
| scoped charts suite | `npm run test:fast -- --include='**/charts/**/*.spec.ts'` | green — 25 files / 270 tests (baseline 22 / 257 + 3 wrapper specs + helper/curve assertions) |
| spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | 0 errors |
| lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | 0 errors |
| lint | `rtk proxy npm run lint` | All files pass linting |
| contract gate | `node …/check-echarts-wrappers-final-contract.mjs` | green — rows 26/27/28/135 assigned |
| contract gate (`--contract`) | `node …/check-echarts-wrappers-final-contract.mjs --contract` | green |
| shared roadmap | `node …/entry-component-contract-port-program/check-roadmap.mjs` | 173 rows, 48 ported, 0 pending, 78 done, 10 in spec, 37 excluded |

Full outputs: `evidence/index.md` `## Implementation`.

### Changed files (slice 4 commit and earlier slices)

- `src/charts/components/echarts/line/line-chart.component.spec.ts` (new)
- `src/charts/components/echarts/pie/pie-chart.component.spec.ts` (new)
- `src/charts/components/echarts/scatter/scatter-chart.component.spec.ts` (new)
- `src/charts/components/echarts/chart/README.md`
- `src/charts/components/echarts/echarts-theme.ts`, `echarts-theme.spec.ts`
- `src/charts/components/echarts/chart/chart.component.ts`
- `src/charts/components/echarts/curve-editor/theme.ts`, `curve-editor.component.ts`,
  `curve-editor.component.spec.ts`, `README.md`
- `src/charts/public-api.ts`
- `workdocs/ai/specs/features/entry-component-contract-port-echarts-wrappers-final/REPORT.md`,
  `evidence/index.md`, `check-echarts-wrappers-final-contract.mjs`
