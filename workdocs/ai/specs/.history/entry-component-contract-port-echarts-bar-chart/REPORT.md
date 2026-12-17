# Report — entry component contract port, charts slice: echarts bar and chart

**Base commit:** c7868d45 (full `c7868d45f8db725fd86e06d07186cbf883a0aa3e`, branch `spec/wave5`,
2026-12-17; `roadmap.md` and `evidence/inventory.tsv` carry the orchestrator's rows 24/25
assignment in the planning tree — this spec did not write them)

## Playbook: refactoring

Route: **spec** via `spec-lean`. Roadmap rows 24 (`DcfBarChartComponent`) and 25
(`DcfChartComponent`) of the `charts` entry reach the component contract: the ECharts base moves
into its own folder with its template, stylesheet, `theme.ts`, spec and family README; every
off-palette palette fallback becomes a `--dcf-*` token chain; the four family wrappers point at the
family artifacts; the bar wrapper gains its contract spec. The template and stylesheet move byte for
byte and the rendered DOM is unchanged; the colour delta is confined to hosts where the design
tokens do not resolve (see `## Decision`).

The playbook is `refactoring` because the structure changes and the behaviour, wherever the shipped
theme is loaded, does not; the delivered Apex slice (rows 18-23) classified the same way. The
palette fallback path is the one authorized behaviour delta, named in `## Decision` and in the
reviewer prompt so it is judged, not discovered.

## Behaviour contract (what callers observe)

- Selectors `ngx-decaf-chart`, `ngx-decaf-line-chart`, `ngx-decaf-bar-chart`,
  `ngx-decaf-pie-chart`, `ngx-decaf-scatter-chart`; inputs `data`, `dataset`, `datasetQuery`,
  `config` (model), `height` (default `320`) and inherited `operation`; outputs `configChanged`,
  `chartError`; every computed member and the `tableRowLimit` getter.
- `READ` renders the chart and the accessible table; `CREATE`/`UPDATE` render the decorated
  configuration form; a completed empty load renders the empty state; a failed load emits
  `chartError` and announces the translated error.
- Palette: text/background/grid/series resolve from the `--dcf-*` tokens under `.dcf-palette-dark`;
  `enableDarkMode` selects the dark class and the dark series table; forced-colors uses system
  colours and decal patterns; reduced motion disables animation.
- Public API: `@decaf-ts/for-angular/charts` exports the same symbol names; only internal module
  paths move.

## Pin

The characterization test is the scoped charts run:

`npm run test:fast -- --include='**/charts/**/*.spec.ts'`

21 files, 254 tests, green at the base commit (recorded in `evidence/index.md`). It captures the 48
base chart tests (slot walk, data loading, status, i18n, table, palette, contrast, forced-colors,
a11y), the 15 wrapper tests, the option/config/virtual-dataset/preset/theme/runtime/curve-editor
suites, the five Apex family specs and the direct-import guard. It must stay green after every
slice; the new bar spec is added, and the only expectation changes are the three that named a
removed literal.

## Target shape

- `src/charts/components/echarts/chart/chart.component.ts` (moved): own `templateUrl`/`styleUrl`,
  theme from `./theme`, helper imports re-rooted to `../`, every public member unchanged.
- `chart/chart.component.html` / `.scss` (moved): byte-identical to the base commit; the stylesheet
  stays `:host`-only.
- `chart/theme.ts` (moved): the seven-slot `chartTheme` (class strings byte for byte), the chart
  types, `CHART_TYPES`, the two series tables as two-element `--dcf-color-*` token chains, and the
  `CHART_TEXT_TOKEN_CHAIN` / `CHART_BACKGROUND_TOKEN_CHAIN` / `CHART_GRID_TOKEN_CHAIN` chrome
  chains; no hex.
- `chart/chart.component.spec.ts` (moved): the 48 base tests with the three literal expectations
  replaced by token resolution / terminal token expression claims.
- `chart/README.md` (moved from `echarts/README.md`): family README with updated paths, the wrapper
  inheritance statement and a `## Tests` section; `src/charts/README.md` points at it.
- `echarts/bar/bar-chart.component.spec.ts` (new): live `bar` family, seven slots in their states,
  inherited models and registries.
- The four wrappers, the helper modules and specs, the apex modules and the two demo-app components
  resolve the theme/component/wrappers from the new paths; `public-api.ts` keeps the same exports.

## Subtraction list

- The six flat files at `src/charts/components/echarts/` (component, template, stylesheet, spec,
  theme, README): moved into the component folder, no duplicate left behind.
- The thirteen off-palette hex fallbacks (three in `paletteOption`, ten in the series tables).
- The `enabled ? resolved : literal` colour branch in `paletteOption` (colour resolution no longer
  depends on a literal branch).
- The stale README structure (no Tests section; paths naming the flat files).

## Decision

Three calls, judged from `evidence/PROPOSALS.md` (written by the planner itself: it runs on a
`subagent` entry, the exception the playbook README names):

1. **Palette fallback shape — chosen: token chains with the terminal palette token expression**
   (P2). Alternatives: P1 named hex constants (rejected: the audit gap is the hex, and two Ionic
   defaults would become canonical); P3 entry-wide resolver refactor (deferred: touches the
   delivered Apex family for no contract value this lane owes).
2. **TailAdmin parity for the ECharts family — not applied.** The in-flight
   `apex-tailadmin-visual-parity` spec scopes parity to Apex and states the ECharts family is not
   touched; the rows 24-25 gaps name structure and hex, not parity defaults. Applying parity here
   would be an unrequested visual change to every ECharts consumer.
3. **Slice order — S1 = row 25 (base), S2 = row 24 (bar).** The wrapper inherits the base folder's
   artifacts, so the base must land first; the Apex slice ordered the same way.

DECISION FLAGGED FOR REVIEW: ECharts family without TailAdmin parity vs bringing the same family
defaults (bar radius, line gradient, single-series legend off, donut hole) to ECharts — parity is
an owner-visible restyle of every ECharts chart and no row, policy or approved spec asks for it; the
alternative remains open as a separate parity spec.

DECISION FLAGGED FOR REVIEW: series/token fallbacks as `--dcf-color-*` chains returning the
terminal `var(--dcf-color-…)` expression vs named system-colour constants (the Apex family's shape
for text/grid) — the series needs five distinguishable colours, and two of the old literals were
not palette values; the chain keeps the values palette-true and matches this entry's own
`resolveEChartThemeColors` contract. The no-resolution path now hands `var(…)` to zrender, which
does not parse it; that path is unreachable with the shipped theme.

DECISION FLAGGED FOR REVIEW: base folder `src/charts/components/echarts/chart/` (file name kept
`chart.component.ts`) vs `echarts/echarts-chart/` with a renamed file — the folder follows the
program's `<area>/<name>/` shape while avoiding a gratuitous class-file rename; the class name
`DcfChartComponent` and the file stem stay as delivered.

## Throughput

- Blocking first steps: none beyond S1 before S2 (the bar wrapper inherits the base folder's
  artifacts).
- Independent workstreams: none - S1 and S2 share the base folder and the public API, so they run in
  sequence in one worktree.
- Shared mutable state: `theme.ts`, `public-api.ts` and `src/charts/README.md` are touched by both
  slices; serialized in one implementer.
- Smallest safe decomposition: one implementer for the two slices; the move, the palette contract
  and the bar spec are one coherent reshape with one pin (splitting them across implementers would
  duplicate the gate runs on shared files).

## Baseline gates

Measured at the planning tree, one at a time; full output in `evidence/index.md`.

| Gate | Result |
| --- | --- |
| `npm run test:fast -- --include='**/charts/**/*.spec.ts'` | 21 files, 254 tests passed; 6.66 s |
| `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no output |
| `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no output |
| `rtk proxy npm run lint` | `All files pass linting.` |
| `node .../entry-component-contract-port-program/check-roadmap.mjs` | `173 rows, 48 ported, 10 pending, 70 done, 8 in spec, 37 excluded`, exit 0 |
| `node .../check-echarts-bar-chart-contract.mjs` | `rows 24, 25 assigned to entry-component-contract-port-echarts-bar-chart`, exit 0 |
| `node .../check-echarts-bar-chart-contract.mjs --contract` | red by design (30 errors: flat base, missing folder artifacts, stale wrapper paths, bar spec absent) |
| `validate_plan.py` | `0 error(s), 0 warning(s)`, exit 0 |
| `validate_checks.py` | `0 error(s), 3 warning(s)` (typecheck proofs name no test selector - lone proofs judged by exit code), exit 0 |

## Delivered components and stories (owner list)

| Row | Component | Selector | Story file | Title / ids to open |
| --- | --- | --- | --- | --- |
| 25 | `DcfChartComponent` | `ngx-decaf-chart` | `src/stories/charts/chart.stories.ts` | title `Libraries/Charts`; `libraries-charts--default` (`Default`), `libraries-charts--editing` (`Editing`), `libraries-charts--empty-data` (`EmptyData`), `libraries-charts--dark-mode` (`Dark mode`) |
| 24 | `DcfBarChartComponent` | `ngx-decaf-bar-chart` | `src/stories/charts/chart.stories.ts` | `libraries-charts--bar` (`Bar`), `libraries-charts--stacked-bar` (`StackedBar`), `libraries-charts--horizontal-bar` (`HorizontalBar`); `libraries-charts--dark-mode` ends the story |

The story is unchanged by this spec (it imports the barrel, registers all five classes and carries
the `Dark mode` entry); no screenshot is produced (`POLICY.md`, 2026-12-16).

## Roadmap / inventory changes for the orchestrator to fold at close

This run did not edit `roadmap.md` or `evidence/inventory.tsv` (other lanes write the same files).
At close, apply:

- Rows 24 and 25: status stays `in spec entry-component-contract-port-echarts-bar-chart` during the
  build; move both to `done <commit>` when the reviewer approves.
- Row 25 inventory `path`: `src/charts/components/echarts/chart.component.ts` →
  `src/charts/components/echarts/chart/chart.component.ts`.
- Row 25 gaps: clear (`off-palette hex #0891b2,#0e7490,#111827,#1d4ed8` and the other literals
  closed by the token chains). Row 24 gaps: clear (`no html; no scss; no theme.ts` are the family
  artifacts the wrapper inherits from the base folder; `no spec` closed by the new bar spec; `no
  IDecafComponent/base` was an audit false positive — the wrapper extends `DcfChartComponent`, i.e.
  `DcfFormDirective`).
- Rows 26-28 (line, pie, scatter): their gap lists stay as they are, but their files received the
  mechanical import/`templateUrl`/`styleUrl` change forced by the base move; a future spec for them
  reuses `src/charts/components/echarts/chart/{chart.component.html,.scss,theme.ts}` and the family
  README instead of duplicating the artifacts.

## Complexity

**6** — a 531-line component and its spec move folder, a 185-line theme module changes its colour
contract, ~15 production files change path or import, and one new contract spec lands; the public
API and the rendered DOM stay identical, and there is no one-way door.

## Tokens

- planner: input 195589, output 102449, cache read 22122997, cache write 0, cost_usd not available (session-usage.py)
- implementer: input 163748, output 66692, cache read 20021455, cache write 0, cost_usd not available (session-usage.py)

## Planner steps run in this session

1. Read the ai-memory planning page, the program policy, roadmap/inventory rows 24-25, the archived
   Apex slice and the delivered Apex artifacts; read the ECharts family, its specs, the story, the
   token stylesheet, the entry README and the demo-app importers in full.
2. Traced the behaviour contract and named the pin (scoped charts run, 21 files / 254 tests).
3. Ran the baseline gates (table above) and the new contract gate in both modes.
4. Wrote `evidence/PROPOSALS.md`, judged it in `## Decision`, wrote `plan.md` and `checks.md`, ran
   both validators until exit 0.
5. Wrote `IMPLEMENTER-PROMPT.md`, `REVIEWER-PROMPT.md`, `prompt-frontend.md`, this report and
   `evidence/index.md`.

## Implementation

Both slices landed in the session worktree (branch `spec/wave6`), one commit each, and the planner's
three flagged decisions were followed as judged (no TailAdmin parity for the ECharts family, token
chains with the terminal `var(…)` expression, folder `echarts/chart/`).

- **S1 — `f9e1d45`** `DECAF-26 refactor(charts): move the ECharts chart base into its contract
  folder`. The six flat files moved into `src/charts/components/echarts/chart/` (`git mv`, 29 files
  in the commit counting deletions and importers); `chart/theme.ts` now exports the two-element
  series chains `CHART_LIGHT_SERIES_TOKENS` / `CHART_DARK_SERIES_TOKENS` and the chrome chains
  `CHART_TEXT_TOKEN_CHAIN`, `CHART_BACKGROUND_TOKEN_CHAIN`, `CHART_GRID_TOKEN_CHAIN`; `chartTheme`
  class strings are byte-identical. `paletteOption` resolves text, background, grid and series
  through one chain walker and returns the terminal `var(--dcf-color-…)` when nothing resolves; the
  `enabled ? resolved : literal` branch is gone, `enableDarkMode` still selects the dark class and
  the dark series table, and forced-colors keeps `Canvas`/`CanvasText`/`GrayText`. The four
  wrappers, the helper modules and their spec, the five apex modules, their six spec fallback
  constants, the two demo-app importers, `public-api.ts` and the two READMEs follow the new paths;
  the apex `palette()` passes the chain terminal to `cssColor` as a `var(…)` expression so its
  fallback is a palette token, not a hex.
- **S2 — the commit carrying this report** (subject `DECAF-26 test(charts): prove the ECharts bar
  wrapper contract`; its sha is `git log -1` at the reviewed HEAD). Adds `src/charts/components/echarts/bar/bar-chart.component.spec.ts` (live `bar` series
  type and the design-token series colours, including the resolved token and the terminal
  expression through the wrapper; the seven `chartTheme` slots in the state that renders each; the
  inherited writable `data` input and `config` model plus the `handlers`/`events` registries) and
  updates `evidence/index.md` and this report.

### What got simpler

- Thirteen off-palette hex fallbacks (three chart-chrome literals in `paletteOption`, ten series
  literals in the theme) are gone; there is no literal colour branch left to drift from the palette.
- The family presentation lives in one folder; the wrappers carry no presentation of their own and
  the bar wrapper now proves what it inherits.
- One chain walker replaces the previous `token`/`useToken` pair.

### Pin and equivalence proof

- Pin: `npm run test:fast -- --include='**/charts/**/*.spec.ts'` — 21 files / 254 tests green
  before the change, 22 files / 257 tests green at the reviewed HEAD (the moved base spec keeps its
  48 tests; the bar wrapper spec adds 3). Real output in `evidence/index.md`.
- Equivalence: the template and stylesheet are byte-identical to `c7868d45` (diff exit 0, recorded
  in `evidence/index.md`); `chartTheme` class strings are byte-identical (contract gate); where the
  `--dcf-*` tokens resolve, the rendered colours are unchanged (the three updated base expectations
  only exchange removed literals for token values or the terminal token expression).

### Deviations from the plan

- The six apex spec fallback constants (`FIRST_TOKEN` in `apex-families.spec.ts` and the bar, line,
  pie, radar and radial wrapper specs) changed from `'#4c25b8'` to `'var(--dcf-color-primary)'`.
  The required `palette()` change passes the chain terminal to `cssColor` as a `var(…)`; keeping the
  old hex expectation would require keeping a hex fallback in production, which criterion 4
  forbids. The instruction "only touch them if an import path forces it" is read with its own
  escape clause twice removed: a required behaviour change forced them, and the suite proves it.
- AC 10 says "writable `data` and `config` models". `DcfChartComponent.data` is an `input()` at the
  base commit and the public surface is frozen, so the bar spec proves the writable input binding
  (`setInput`) plus the writable `config` model; changing `data` to a `model()` would change the
  surface `## Surface` declares unchanged.
- The `enableDarkMode: false` proof sets the light token inline on the fixture host: jsdom does not
  inherit custom properties from `documentElement` into the component host's computed style, so
  the claim is proven on the element the component actually reads.
- The contract gate's state check was red while the worktree's committed `roadmap.md` /
  `inventory.tsv` still had rows 24/25 `pending`; the orchestrator folded the `in spec …`
  assignment into the worktree's working tree during the run (this lane never edited those files),
  and both gate modes are green at the reviewed HEAD (`contract green`, exit 0). `check-roadmap.mjs`
  exits 0.

DECISION FLAGGED FOR REVIEW: apex spec fallback constant updated to the palette token expression
vs keeping `#4c25b8` and a hex fallback in the apex palette — the hex kept only in tests would pass
the suite while the production fallback drifted off-palette, which is the defect this spec closes;
the alternative is to revert the apex `palette()` change entirely, which leaves the malformed
`var(--token, --token)` fallback the chain tables now produce.
