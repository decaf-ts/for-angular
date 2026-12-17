# Report — entry component contract port, charts slice: apex charts

**Base commit:** dee91418f5c6e20bacaaaa587503e409ababd522
(branch `spec/entry-component-contract-port-builder-dashboard`, 2026-12-16; `roadmap.md` and
`evidence/inventory.tsv` carry the orchestrator's rows 18/19 assignment in the planning tree — this
spec did not write them)

## Playbook: refactoring

Route: **spec** via `spec-lean`. Roadmap rows 18 (`DcfApexChartComponent`) and 19
(`DcfApexBarChartComponent`) of the `charts` entry reach the component contract: the Apex base moves
into its own folder with its template, stylesheet, `theme.ts`, spec and family README; the three
off-palette palette fallbacks become named constants; the five family wrappers point at the family
artifacts; the bar wrapper gains its contract spec. No behaviour changes: the template and
stylesheet are byte-identical copies, the class strings move byte for byte and the rendered DOM is
unchanged.

The classification is the spec route by the program's own rules (series roadmap, sibling specs and
the task's delivery list: plan, checks, report, prompts, evidence and contract gate). The playbook is
`refactoring` because the structure changes and the behaviour does not.

## Trace

Read in full before planning: the Apex base component (`src/charts/components/apex/apex-chart.component.ts`,
458 lines), its spec (155 lines, 3 tests), the family specs (`apex-config.spec.ts`,
`apex-options.spec.ts`, `apex-families.spec.ts` 123 lines / 15 tests), the five wrappers, the family
README, the entry barrel (`src/charts/public-api.ts`), the direct-import guard
(`src/charts/direct-apex-wrapper-import.spec.ts`), the borrowed ECharts presentation
(`chart.component.html` 75 lines, `chart.component.scss` 5 lines, `echarts/theme.ts` with
`IChartTheme` + `chartTheme`), the ECharts component's palette and slot-proof passages, the story
(`src/stories/charts/apex-chart.stories.ts`, 177 lines), the design tokens
(`src/assets/theme/variables.scss:278,280`) and the demo-app importers
(`src/app/models/ChartsPageModel.ts:11`, `src/app/models/ngx-providers.spec.ts:10`). The `saaskit`
counterpart was inspected (base differs only by the `APEX_DEFAULT_TYPE` refactor; bar wrapper,
README and spec byte-identical).

## Pin

The characterization test is the scoped apex run:

`npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts' --include='**/charts/direct-apex-wrapper-import.spec.ts'`

5 files, 49 tests, green at the base commit (recorded in `evidence/index.md`). It captures the
container-width labels (BUG-23-11-2026-09), the five families, the token/`colors` behaviour, the
config/option builders and the direct-import guard. It must stay green after every slice; the new
slot walk and the bar spec are added, existing assertions are not weakened.

A README defect was found while measuring the pin: the family README's recorded command
(`npx ng test for-angular-app --no-watch --include='**/charts/components/apex/**'`) makes the custom
esbuild builder read `README.md` itself and fail with `No loader is configured for ".md" files` —
the recorded command in this spec uses `**/*.spec.ts` globs instead.

## Target shape

- `src/charts/components/apex/apex-chart/apex-chart.component.ts` (moved): own
  `templateUrl`/`styleUrl`, theme from `./theme`, palette fallbacks from the theme constants; every
  public member unchanged.
- `src/charts/components/apex/apex-chart/apex-chart.component.html` / `.scss` (new): byte-identical
  copies of the ECharts pair.
- `src/charts/components/apex/apex-chart/theme.ts` (new): `apexChartTheme` (`as const satisfies
  IChartTheme`, seven slots) + `APEX_TEXT_FALLBACK_LIGHT`, `APEX_TEXT_FALLBACK_DARK`,
  `APEX_GRID_FALLBACK`.
- `src/charts/components/apex/apex-chart/apex-chart.component.spec.ts` (moved): the 3 existing
  tests plus the every-slot DOM walk.
- `src/charts/components/apex/apex-chart/README.md` (moved from
  `src/charts/components/apex/README.md`): family README, six classes, scoped Tests command;
  `src/charts/README.md:219` points at the new path.
- `src/charts/components/apex/bar/apex-bar-chart.component.spec.ts` (new): bar family, inherited
  theme slots, models and registries.
- The five wrappers: import from `../apex-chart/apex-chart.component` and
  `../apex-chart.component.html`/`.scss`; nothing else changes.
- `src/charts/public-api.ts`: `DcfApexChartComponent` exported from its new path.

## Subtraction list

- The flat `src/charts/components/apex/apex-chart.component.ts` and `apex-chart.component.spec.ts`
  (moved into the component folder) and the area-root `README.md` (moved).
- The three off-palette hex fallbacks in `palette()` (`#111827`, `#374151`, `#e5e7eb`).
- The apex family's dependency on the ECharts template, stylesheet and class map for its
  presentation.
- The stale README Tests command.

## Decision

One obvious shape: the program's fixed contract (own folder, six artifacts, palette-only literals,
every slot proven). The shape admits one alternative worth naming — keeping the family on the
ECharts presentation and recording the sharing as an exception — rejected because the program text
says a component's six artifacts live together and because the current sharing silently re-skins the
Apex family on every ECharts change. Three sub-calls are flagged:

DECISION FLAGGED FOR REVIEW: give the Apex family its own template/stylesheet/theme copies vs keep
referencing the ECharts files and record the sharing as a contract exception — the program contract
asks for the artifacts to live together and the copy removes a cross-engine coupling; the cost is a
byte-identical template copy that the README declares.

DECISION FLAGGED FOR REVIEW: type `apexChartTheme` with the shared `IChartTheme` interface vs
declare a local `IApexChartTheme` — the interface is shared by both chart families and is public
API; reusing it follows the shared-first rule and only the class map becomes family-owned.

DECISION FLAGGED FOR REVIEW: replace the palette hex fallbacks with system colours
(`CanvasText`, `GrayText`, plus the allowed `#ffffff`) vs keep the hexes as named constants — the
program forbids off-palette hex, and the fallbacks only surface where the design tokens do not
resolve or where `enableDarkMode` is false; the system colours match the vocabulary the ECharts
forced-colors path already uses. A grid that reads slightly darker in those two degenerate states is
the accepted cost.

## Baseline gates

Measured at the planning tree, one at a time; full output in `evidence/index.md`.

| Gate | Result |
| --- | --- |
| `npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts' --include='**/charts/direct-apex-wrapper-import.spec.ts'` | 5 files, 49 tests passed; 5.19 s |
| `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found` |
| `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found` |
| `rtk proxy npm run lint` | `All files pass linting.` |
| `node .../check-roadmap.mjs` | `173 rows, 48 ported, 34 pending, 46 done, 8 in spec, 37 excluded`, exit 0 |
| `node .../check-apex-charts-contract.mjs` | `rows 18, 19 assigned to entry-component-contract-port-apex-charts`, exit 0 |
| `node .../check-apex-charts-contract.mjs --contract` | red by design (25 errors: flat base, missing folder artifacts, stale wrapper paths, bar spec absent) |
| `validate_plan.py` / `validate_checks.py` | see `evidence/index.md` (both exit 0) |

## Delivered components and stories (owner list)

| Row | Component | Selector | Story file | Title / id to open |
| --- | --- | --- | --- | --- |
| 18 | `DcfApexChartComponent` | `ngx-decaf-apex-chart` | `src/stories/charts/apex-chart.stories.ts` | title `Libraries/Charts/Apex`; the base is registered in the meta's component list (`getStoryMeta([...])`) — no dedicated canvas entry exists; the family canvases below render the same template the base owns |
| 19 | `DcfApexBarChartComponent` | `ngx-decaf-apex-bar-chart` | `src/stories/charts/apex-chart.stories.ts` | `libraries-charts-apex--bar` (`Bar`) and `libraries-charts-apex--stacked-bar` (`StackedBar`); the story ends with `libraries-charts-apex--dark-mode` (`Dark mode`) |

The story is unchanged by this spec (it imports the barrel, registers all six classes and carries
the `Dark mode` entry); no screenshot is produced (`POLICY.md`, 2026-12-16).

## Roadmap / inventory changes for the orchestrator to fold at close

This run did not edit `roadmap.md` or `evidence/inventory.tsv` (other lanes write the same files).
At close, apply:

- Rows 18 and 19: status stays `in spec entry-component-contract-port-apex-charts` during the build;
  move both to `done <commit>` when the reviewer approves, with spec name
  `entry-component-contract-port-apex-charts` and the two delivered commit shas.
- Row 18 inventory `path`: `src/charts/components/apex/apex-chart.component.ts` →
  `src/charts/components/apex/apex-chart/apex-chart.component.ts`.
- Row 18 gaps: clear (`no html; no scss; no theme.ts; off-palette hex #111827,#374151,#e5e7eb` all
  closed). Row 19 gaps: clear (`no html; no scss; no theme.ts` are the family artifacts it inherits
  and the base folder owns; `no spec` closed by the new bar spec; `no IDecafComponent/base` was an
  audit false positive — the wrapper extends `DcfApexChartComponent`, i.e. `DcfFormDirective`).
- Rows 20-23 (line, pie, radar, radial wrappers): their gap lists stay as they are, but their files
  received the mechanical import/`templateUrl`/`styleUrl` change forced by the base move; a future
  spec for them reuses `src/charts/components/apex/apex-chart/{apex-chart.component.html,.scss,theme.ts}`
  and the family README instead of duplicating the artifacts.
- Row 22's note: the suite gained `src/charts/components/apex/bar/apex-bar-chart.component.spec.ts`
  (the wrapper pattern a later row can copy).

## Complexity

**5** — two components, two slices, one folder move plus one new module and one new spec; a
byte-identical template copy and a palette-constant replacement are the only content edits; no
public API change, no shared-code change, no one-way door.

## Tokens

- planner: input 198897, output 87254, cache read 11758845, cache write 0, cost_usd not available (session-usage.py)
- implementer: input 173941, output 45276, cache read 10626593, cache write 0, cost_usd not available (session-usage.py)
- reviewer: input 99063, output 27907, cache read 4057722, cache write 0, cost_usd not available (session-usage.py)

## Implementer report — 2026-12-16

Worktree `.claude/worktrees/eccp-wave2`, branch `spec/entry-component-contract-port-program`.
Slices: S1 `e329bf4f`, S2 the commit carrying this report.

### Structure that changed

- `src/charts/components/apex/apex-chart.component.ts` → `src/charts/components/apex/apex-chart/apex-chart.component.ts`
  (`git mv`), same members, `templateUrl: './apex-chart.component.html'`,
  `styleUrl: './apex-chart.component.scss'`, theme read from `./theme`, relative imports re-rooted
  (`../../echarts/*` inside the folder, `../apex-config` / `../apex-options` to the area root).
- `apex-chart.component.html` / `.scss`: new byte-identical copies of the ECharts pair (proved by
  `git diff --no-index`, evidence index).
- `theme.ts`: `apexChartTheme` (seven slots, `chartTheme` strings byte for byte, `satisfies
  IChartTheme` reused from `../../echarts/theme`) plus `APEX_TEXT_FALLBACK_LIGHT = 'CanvasText'`,
  `APEX_TEXT_FALLBACK_DARK = '#ffffff'`, `APEX_GRID_FALLBACK = 'GrayText'`; `palette()` reads the
  constants, the three off-palette hexes are gone.
- `apex-chart.component.spec.ts` moved beside the component, header re-rooted, the three
  container-width tests untouched, plus the every-slot DOM walk (READ with rows for root, canvas,
  tableWrapper, table, caption; UPDATE for form; completed empty load for emptyText), all read from
  `apexChartTheme`.
- `README.md` moved to the folder: ownership note (template/stylesheet/theme copies), new spec
  names, Tests command `npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts'
  --include='**/charts/direct-apex-wrapper-import.spec.ts'` (and the `.md` loader note);
  `src/charts/README.md:219` points at the new path.
- Five wrappers: import from `../apex-chart/apex-chart.component`, and `templateUrl` /
  `styleUrl` at `../apex-chart/apex-chart.component.html` / `.scss`; nothing else changed.
- New `bar/apex-bar-chart.component.spec.ts`: bar family, design-token default colours, all seven
  inherited slots in their rendering states, writable `data`/`config` models (data write changes
  the chart categories, config write changes the canvas aria-label) and writable
  `handlers`/`events` registries.
- `src/charts/public-api.ts` exports `DcfApexChartComponent` from its new path.

### Pin

`npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts' --include='**/charts/direct-apex-wrapper-import.spec.ts'`
→ green at each slice; final: `Test Files 6 passed (6)`, `Tests 52 passed (52)`, `Duration 5.74s`
(49 baseline tests + the slot walk + the two bar contract tests).

### Equivalence proof

Both contract-gate modes exit 0 (`contract green`; state mode green), the roadmap gate exits 0
(`173 rows, 48 ported, 34 pending, 46 done, 8 in spec, 37 excluded`), lint
`All files pass linting.`, both typechecks `TypeScript: No errors found`, and the template and
stylesheet copies print no diff (outputs in `evidence/index.md`). The rendered DOM is unchanged:
same bindings, same class strings, same i18n keys. Not visually checked in a browser; the policy
requires none and the copy is byte-identical (no screenshot produced or stored).

### What got simpler

- The Apex family no longer borrows the ECharts template, stylesheet and class map: a look change
  in either engine no longer re-skins the other.
- The palette fallbacks are named constants in the folder's `theme.ts`; no off-palette hex remains
  in the Apex base.
- The bar wrapper has a contract spec instead of an asserted-by-inspection inheritance.

### Deviations from the plan

- The plan's criterion 8 / gate script expected `templateUrl: '../apex-chart.component.html'` on
  the wrappers. From `apex/bar/` (and the other wrapper folders) that path resolves to
  `apex/apex-chart.component.html`, which does not exist once the template lives in
  `apex/apex-chart/`; the literal path cannot compile. Implementation uses
  `../apex-chart/apex-chart.component.html` / `.scss`, and the gate script's two string checks were
  updated to match (`check-apex-charts-contract.mjs`). `plan.md` / `checks.md` were not edited
  (do-not-change list).

DECISION FLAGGED FOR REVIEW: wrapper `templateUrl`/`styleUrl` at
`../apex-chart/apex-chart.component.html` / `.scss` plus the two updated gate-script expectations
vs the plan's literal `../apex-chart.component.html` — the literal path resolves one folder above
the template and fails the build; the corrected path is the only one that compiles while keeping
the template in the component folder (AC 2). The AC 8 wording should be corrected when the spec is
archived.

The three planner decisions (own template/stylesheet/theme copies, shared `IChartTheme` reuse,
system-colour fallbacks) are implemented exactly as decided.

### Components to check (owner list, story links)

- `DcfApexChartComponent` (`ngx-decaf-apex-chart`): `src/stories/charts/apex-chart.stories.ts`,
  title `Libraries/Charts/Apex` — registered in the meta component list; no dedicated canvas
  entry.
- `DcfApexBarChartComponent` (`ngx-decaf-apex-bar-chart`): same file, `libraries-charts-apex--bar`
  and `libraries-charts-apex--stacked-bar`; `libraries-charts-apex--dark-mode` ends the story.
- The story is unchanged by this spec; no screenshot is produced (POLICY 2026-12-16).
