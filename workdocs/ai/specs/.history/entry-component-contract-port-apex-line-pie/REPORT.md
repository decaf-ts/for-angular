# Report — entry component contract port, charts slice: apex line and pie

**Base commit:** c41703696eb518517952ff403c38dc3f4d82cbcc (branch `newForAngularMigrations`,
2026-12-17; `roadmap.md` and `evidence/inventory.tsv` carry the orchestrator's rows 20/21 assignment
in the planning tree — this spec did not write them)

## Playbook: feature

Route: **spec** via `spec-lean`. Roadmap rows 20 (`DcfApexLineChartComponent`) and 21
(`DcfApexPieChartComponent`) of the `charts` entry reach the wrapper contract: each wrapper folder
gains its contract spec beside its class, the family README lists both specs in its Tests section,
and `src/charts/README.md` loses its stale bars-only sentence. No production file changes: the
wrappers, the family artifacts and the story are already at HEAD.

The classification is the spec route by the program's own rules (series roadmap, sibling specs and
the lane's delivery list: plan, checks, report, prompts, evidence and contract gate). The playbook
is `feature` because the delivery adds new proof and consumer documentation; it is not
`refactoring` (no production structure changes) and not `small-fix`/`bug-fix` (nothing is broken;
the gaps are unproven inheritance and stale documentation).

## Trace

Read in full before planning: both wrappers
(`src/charts/components/apex/line/apex-line-chart.component.ts:1-37`,
`src/charts/components/apex/pie/apex-pie-chart.component.ts:1-37`), the delivered bar wrapper spec
(`src/charts/components/apex/bar/apex-bar-chart.component.spec.ts`, 160 lines, 2 tests), the Apex
base component (`apex-chart/apex-chart.component.ts`, 458 lines: writable `config`/`data` models at
85-91, `handlers`/`events` at 81-83, `ariaLabel` at 169-177, `palette()` at 399-415), its template
(`role="img"`/`aria-label` at 17-19, empty state at 68) and `theme.ts` (seven slots + three
fallbacks), the family specs (`apex-families.spec.ts` 15 tests, `apex-config.spec.ts`,
`apex-options.spec.ts`), the pure builders (`buildApexLineOptions` at `apex-options.ts:184-240`
with `xaxis.categories` and `chart.type: 'line'|'area'`; `buildApexPieOptions` at :255-300 with
`labels`, `series` and `chart.type: donut ? 'donut' : 'pie'`), the direct-import guard
(`src/charts/direct-apex-wrapper-import.spec.ts`), the family README, the entry README apex section
(`src/charts/README.md:200-223`), the story (`src/stories/charts/apex-chart.stories.ts`, 184 lines,
`Libraries/Charts/Apex` with `Line`, `SmoothArea`, `CustomColors`, `Donut`, `Pie`, `DarkMode`), the
program roadmap rows 18-22 and the shared-roadmap gate (`check-roadmap.mjs`). The `@decaf-ts/for-angular`
counterparts were inspected (read-only): pre-port wrappers, nothing to migrate.

## Data shape

One contract spec per wrapper folder, identical in structure and differing only in the deterministic
family facts: wrapper created through `@decaf-ts/for-angular/charts`; live ApexCharts instance
asserted for the family (`line`, and `donut` for the pie family); design-token default colour
(`#4c25b8`, the first light series token); the seven `apexChartTheme` slots walked through the DOM in
the states that render them; writable `data`/`config` models and `handlers`/`events` registries;
family-specific data write (x-axis categories for line, slice labels for pie) and a config write
reaching the canvas `aria-label`. The harness is the delivered bar spec one: stubbed
`ResizeObserver`, `getBoundingClientRect`, canvas `getContext` returning `null`, global `Apex` with
animations disabled, real ApexCharts, fixture destroyed before the globals are unstubbed.

## Throughput

- Blocking first steps: none — the family artifacts the wrappers inherit already exist at the base; the two new specs import the theme and the barrel that exist.
- Independent workstreams: the two wrapper specs are disjoint files and can be built in either order; the family README Tests list and the entry README sentence are one-line edits touching files no other lane writes (Lane G owns the `agent` entry).
- Shared mutable state: only the family README Tests list, edited once after both specs exist; no other shared file.
- Smallest safe decomposition: one implementer in two slices (line then pie), one commit per slice; the work is two spec files plus two doc lines, so parallel implementers would add coordination cost with no wall-clock gain.

## Decision

One obvious shape: the roadmap names the bar spec as the wrapper pattern for rows 20-23, and the
wrapper contract (family, inherited slots, models, registries) is fixed by the delivered row 19 and
the family specs. The proposals subagent was therefore not dispatched (no competing valid shapes);
the spec's plan is the shape. Two sub-calls are flagged:

DECISION FLAGGED FOR REVIEW: the line and pie wrapper folders carry only their class and contract
spec, inheriting `apex-chart.component.html`/`.scss`/`theme.ts` from the family folder vs duplicating
the artifacts per wrapper — row 19's delivered bar wrapper establishes the inheritance pattern the
roadmap names, and duplicating the presentation would create six divergent skins; the roadmap's
`no html; no scss; no theme.ts` wording is an audit view of the inherited artifacts, not a demand
to copy them.

DECISION FLAGGED FOR REVIEW: correct the stale bars-only sentence in `src/charts/README.md` inside
this spec vs leave it for an entry-wide docs pass — the sentence contradicts the five wrappers and
the family README at HEAD, the fix is one line inside the entry this lane owns, and leaving it would
ship contract work next to a false consumer statement.

## Baseline gates

Measured at the planning tree, one at a time; full output in `evidence/index.md`.

| Gate | Result |
| --- | --- |
| `npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts' --include='**/charts/direct-apex-wrapper-import.spec.ts'` | 6 files, 52 tests passed; 5.87 s |
| `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found` |
| `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found` |
| `rtk proxy npm run lint` | `All files pass linting.` |
| `node .../entry-component-contract-port-program/check-roadmap.mjs` | `173 rows, 48 ported, 26 pending, 54 done, 8 in spec, 37 excluded`, exit 0 |
| `node .../check-apex-line-pie-contract.mjs` | `rows 20, 21 assigned to entry-component-contract-port-apex-line-pie`, exit 0 |
| `node .../check-apex-line-pie-contract.mjs --contract` | red by design (5 errors: the two wrapper specs, their README listings and the stale entry README sentence) |
| `validate_plan.py` / `validate_checks.py` | 0 errors, 0 warnings each, exit 0 |

## Delivered components and stories (owner list)

| Row | Component | Selector | Story file | Title / id to open |
| --- | --- | --- | --- | --- |
| 20 | `DcfApexLineChartComponent` | `ngx-decaf-apex-line-chart` | `src/stories/charts/apex-chart.stories.ts` | title `Libraries/Charts/Apex`; `libraries-charts-apex--line` (`Line`), `libraries-charts-apex--smooth-area` (`SmoothArea`), `libraries-charts-apex--custom-colors` (`Custom colors`) |
| 21 | `DcfApexPieChartComponent` | `ngx-decaf-apex-pie-chart` | `src/stories/charts/apex-chart.stories.ts` | title `Libraries/Charts/Apex`; `libraries-charts-apex--donut` (`Donut`), `libraries-charts-apex--pie` (`Pie`), and `libraries-charts-apex--dark-mode` (`Dark mode`) |

The story is unchanged by this spec (it imports the barrel, registers all six classes and carries
the `Dark mode` entry); no screenshot is produced (`POLICY.md`, 2026-12-16).

## Roadmap / inventory changes for the orchestrator to fold at close

This run did not edit `roadmap.md` or `evidence/inventory.tsv` (other lanes write the same files).
At close, apply:

- Rows 20 and 21: status stays `in spec entry-component-contract-port-apex-line-pie` during the
  build; move both to `done <commit>` when the reviewer approves, with the two delivered commit shas.
- Rows 20 and 21 gaps: clear (`no spec` closed by the two wrapper specs; `no html; no scss; no
  theme.ts` are the family artifacts the wrappers inherit and the family README documents; `no
  IDecafComponent/base` was an audit false positive — both wrappers extend
  `DcfApexChartComponent`, i.e. `DcfFormDirective`).
- Row 22-23 note: the suite gains the line and pie wrapper specs; a later row can copy any of the
  three delivered wrapper specs (bar, line, pie).

## Complexity

**3** — two new spec files, two one-line documentation edits and one mechanical gate script; no
production file changes, no public API change, no shared-code change, no one-way door.

## Tokens

- planner: input 130941, output 50928, cache read 6301074, cache write 0, cost_usd not available (session-usage.py)
- implementer: input 104737, output 23764, cache read 7258871, cache write 0, cost_usd not available (session-usage.py)

## Frontend note

This lane changes no rendered artifact: no component, template, stylesheet, token or copy change.
The frontend complement `prompt-frontend.md` is included for the implementer and marks the visual
verification as not required (`POLICY.md` 2026-12-16); the Storybook check is optional prose only.

## Implementation (implementer run, 2026-12-17)

Worktree `.claude/worktrees/eccp-wave3`, branch `spec/eccp-wave3`, base `c4170369`.

**What was built.** S1 (`c5e84ea`) adds
`src/charts/components/apex/line/apex-line-chart.component.spec.ts`: the bar wrapper harness
(stubbed `ResizeObserver`, host geometry and canvas, real ApexCharts with animations disabled,
fixture destroyed before the globals are unstubbed) proving `DcfApexLineChartComponent` loaded
through `@decaf-ts/for-angular/charts` — `chart.type === 'line'`, the `#4c25b8` design-token
default colour, the seven `apexChartTheme` slots in their states (READ rows for `root`, `canvas`,
`tableWrapper`, `table`, `caption`; UPDATE for `form`; a completed empty load for `emptyText`), the
writable `data`/`config` models and `handlers`/`events` registries, a `data` write reaching the
live x-axis categories and a `config` write reaching the canvas `aria-label`. S2 adds the same
contract for `DcfApexPieChartComponent` with `chart.type === 'donut'`, slice rows and the
`ApexPieChartConfig` write (`nameField`/`valueField`), lists both specs in the family README Tests
section and replaces the stale bars-only sentence in `src/charts/README.md`.

**Data shape.** No production or stored-data change. The specs read the live instance only:
`w.config.chart.type`, `w.config.colors`, `w.globals.categoryLabels` (line) and `w.config.labels`
(pie) after a `data` model write, plus the canvas `role="img"` `aria-label` after a `config` write.

**Deviation from the plan's spec shape (not from an acceptance criterion).** The line spec asserts
the `data` write through `w.globals.categoryLabels`, not `w.config.xaxis.categories` as the bar spec
does: with `xaxis.type: 'category'` ApexCharts normalizes the rendered categories into
`w.globals.categoryLabels` and leaves `w.config.xaxis.categories` empty. The plan requires "a `data`
write SHALL change the live x-axis categories"; this is that live surface. Probe evidence is in
`evidence/index.md` (`## Implementer findings`). No production change was made or needed.

**Flagged decisions.** None new. The planner's two flagged decisions stand as written and were
implemented as decided (family artifacts inherited; the entry README sentence corrected here).

**Scenario result.** The `checks.md` contract scenario is the scoped apex run: 8 files, 56 tests
passed (52 baseline + 2 line + 2 pie). Contract gate green in both modes, shared roadmap gate exit
0, lint and both typechecks green; full command output in `evidence/index.md`.

**Difficulties.** One: the bar spec's `w.config.xaxis.categories` path does not carry the line
family's categories (see the deviation above); diagnosed with a temporary probe that printed the
live `w` tree and removed before the commit.

**Documented symbols.** New `@module`/`@description`/`@summary` headers on both specs; JSDoc on
`expectSlotRendered` (parameters, return) and the local `chart()` helper in each spec, matching the
bar spec convention. No production JSDoc changed.

**Changed files.** `src/charts/components/apex/line/apex-line-chart.component.spec.ts` (new),
`src/charts/components/apex/pie/apex-pie-chart.component.spec.ts` (new),
`src/charts/components/apex/apex-chart/README.md` (Tests section),
`src/charts/README.md` (stale sentence), this `REPORT.md`, `evidence/index.md`.

**For the orchestrator.** The planner-side files of this spec folder (`plan.md`, `checks.md`,
`check-apex-line-pie-contract.mjs`, `prompt-frontend.md`) were left untracked by the planning run,
as in the sibling lanes; they are unchanged and were not staged, so fold them into the close
commit next to rows 20/21. The lane's own two commits carry the specs, the two documentation
lines, this report and the evidence index.
