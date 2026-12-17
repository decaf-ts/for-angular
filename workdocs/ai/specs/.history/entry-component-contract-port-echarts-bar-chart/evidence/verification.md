# Verification — entry component contract port, charts slice (echarts bar and chart)

Reviewer run, 2026-12-17. Worktree `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/.claude/worktrees/wave6`,
branch `spec/wave6`. Base `c7868d45`; reviewed HEAD `1482c069` (lane 1 commits `f9e1d457` S1,
`1482c069` S2; other lanes' commits interleave and are out of this review). Read-only on code:
nothing changed, nothing committed. File placed under `evidence/` per the dispatch instruction
(the playbook names `verification.md` "in the spec folder"; same content, evidence location).

## Pin at HEAD

| Command | Result |
| --- | --- |
| `npm run test:fast -- --include='**/charts/**/*.spec.ts'` | 22 files, 257 tests passed, exit 0 (8 s). 254 baseline + 3 bar tests |
| `node .../check-echarts-bar-chart-contract.mjs` | `rows 24, 25 assigned to entry-component-contract-port-echarts-bar-chart`, exit 0 |
| `node .../check-echarts-bar-chart-contract.mjs --contract` | same line + `, contract green`, exit 0 |
| `node .../check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 10 pending, 70 done, 8 in spec, 37 excluded`, exit 0 |
| `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |

Base evidence: the planner's base run is recorded in `evidence/index.md` (21 files / 254 tests,
same typechecks/lint/roadmap green). Per the playbook's evidence-policy override, the base is not
re-run in a second worktree; the diff proves the 254 existing assertions are intact (see C7).

The contract gate reads the roadmap/inventory rows 24/25 from the worktree's working tree, where
the orchestrator folded `in spec entry-component-contract-port-echarts-bar-chart` (uncommitted;
this lane never edited those files). Rows 23 (`done`) and 26-28 (`pending`) stay outside the spec.

## Checks

| Check | Verdict | Proof at HEAD |
| --- | --- | --- |
| C1 folder holds the six artifacts; five flat files gone | pass | `git diff --name-status` shows R066/R100/R098/R090/R062 renames into `echarts/chart/`; `ls src/charts/components/echarts/` lists no flat component/theme/README; contract gate exit 0 |
| C2 folder `templateUrl`/`styleUrl`, byte identity, `:host`-only, surface kept | pass | `git diff --no-index <(git show c7868d45:...chart.component.html) .../chart/chart.component.html` → exit 0; same for `.scss`; contract gate checks selector/`@Dynamic`/`OnPush`/base/members |
| C3 `theme.ts` exports and seven class strings byte-identical | pass | `diff` of the `IChartTheme`+`chartTheme` tail between base and head prints nothing; contract gate compares each slot against `git show c7868d45:...theme.ts` |
| C4 series tables are `--dcf-color-*` chains; chrome chains end in gray-9/1/2 | pass | theme diff shows two-element chains; `--dcf-color-warning-shade` exists in `src/assets/theme/variables.scss:41,160`; gate exit 0 |
| C5 unresolved chain renders the terminal `var(--dcf-color-…)`; forced-colors keeps system keywords; `enableDarkMode` keeps class + dark table, no literal gate | pass | `paletteOption` diff: one chain walker, `terminal()` fallback, `enabled` only feeds `dark`; `Canvas`/`CanvasText`/`GrayText` intact; base spec asserts all three paths |
| C6 zero off-palette hex / `color-mix` / relative `src/lib` import | pass | independent grep over component `.ts`/html/scss/theme: no hex at all, no `color-mix`, no `src/lib`; contract gate exit 0 |
| C7 moved spec asserts the new contract; other base assertions unweakened | pass | spec diff = import re-rooting + the three authorized expectations only (`var(--dcf-color-gray-9)` / `var(--dcf-color-gray-2)` terminal expressions; inline `--dcf-text-color: #222222` token value). Dark-series table use is still proven by the 3:1 and neighbour tests (they set base tokens only, so a light-table regression would yield `var(...)` and fail the contrast assertions) |
| C8 importers resolve the new paths | pass | contract gate checks `public-api.ts`, four wrappers, five apex modules, helper modules/specs, both app components; `tsc` spec+lib green would also catch a stale specifier |
| C9 READMEs | pass | `chart/README.md` keeps Usage, Components, Inputs and outputs, Data and query behavior, Accessible data and palette, Canvas layout, Theme, Do not regress, Preset option layer, and adds Tests with the scoped `test:fast` include; states wrapper inheritance; `src/charts/README.md` points at `components/echarts/chart/README.md` |
| C10 bar wrapper unchanged except import/template/style | pass | wrapper diff = 4 changed lines; selector/`@Dynamic`/`OnPush`/base/`bar` intact; contract gate exit 0; `chart-wrappers.spec.ts` green (15 tests) |
| C11 bar spec proves live family, slots, token colours, inherited surfaces | pass | `bar-chart.component.spec.ts` asserts the live option (`series[0].type === 'bar'`, `color[0] === var(--dcf-color-primary)` then `#4c25b8` after setting the token on the host and re-rendering), the seven `chartTheme` slots through the DOM in READ/UPDATE/completed-empty states, and settable `data`/`config`/`handlers`/`events`; 3 tests green |
| C12 gates at HEAD | pass | table above; no screenshots in the spec folder (contract gate `assertNoScreenshots`) |

## Code-reviewer checklist (universal + typescript)

Security: no secret, no SQL/shell/path-building, no `innerHTML`/`eval` added. Async: no new
promise; render error path unchanged (`chartError` catch). Resources: no new listeners/timers;
disposal unchanged. Exceptions: none added. Performance: fixed-size chain walks per render, as
before. Types: no `any`/`!`/`@ts-ignore` added; additions are `readonly string[]` and `as const`.
Decaf rules: no model/repository/persistence touched. Verdict: no findings.

## Implementer's flagged call — apex spec fallback constants

Judged: **gate-forced, proofs intact**. The shared series tables now carry token names as the second
element; the apex `token(name, fallback)` would otherwise build the malformed
`var(--dcf-color-primary-shade, --dcf-color-primary)`. Passing `var(${terminal})` keeps the fallback
a palette expression, which in turn forced the six constants from `'#4c25b8'` to
`'var(--dcf-color-primary)'` (jsdom has no 2D canvas, so `resolveColor` returns its fallback). Keeping
the old hex expectation would require keeping a hex production fallback, which AC5 forbids. The
apex specs still prove "the first series colour is the palette fallback when `colors` is unset", and
the apex suite is green in the pin.

## Planner's three calls

1. P2 token chains with terminal palette expression — sound; matches `resolveEChartThemeColors`;
   verified in code and specs.
2. No TailAdmin parity for the ECharts family — verified: template and stylesheet byte-identical,
   `chartTheme` strings byte-identical, `chart-options.ts` changed by import only.
3. Slice order S1 (base) then S2 (bar) — visible in the commits; the bar spec consumes the base
   folder.

Apex family behaviour with the shipped theme and `enableDarkMode` default true is unchanged
(probe/canvas resolution returns the same `rgb(...)` values; import path is the only other change).

## Findings

Blocking: **none**.

Notes (no run proof, not blocking; owner may decide):

- Apex `enableDarkMode: false` path now returns the `var(--dcf-color-…)` fallback to ApexCharts
  where the base returned `'#4c25b8'`-style hex. It is the same fallback expression the approved P2
  decision names for the apex palette line; with `enableDarkMode` true and the shipped theme the
  resolved colours are identical. No apex spec covers the disabled path, so no run proof either
  way; the owner may want a follow-up spec that either resolves the expression or documents it.
  No artifact filed (owner direction for this spec: no tickets/bugs).
- `1482c069` also carries a Prettier-only collapse of the `ECHART_PRESET_NAMES` export block in
  `src/charts/public-api.ts` (1 insertion / 5 deletions, no semantic change; lint green).

## Policy and boundaries

- No screenshot produced, stored or indexed (`POLICY.md`, 2026-12-16); visual check of the
  Storybook was not performed (optional; nothing changed in the story).
- Lane boundary respected: lane 1 touched only `echarts/**`, the forced wrapper/apex import lines
  and the apex palette line the decision names, its two app importers, `public-api.ts`,
  `src/charts/README.md` and its spec folder. Other entries' changes in the branch belong to their
  lanes.
- `roadmap.md` / `evidence/inventory.tsv` are orchestrator state; this lane did not edit them
  (row 25 inventory path update remains for the close).

## Verdict

APPROVED.

## Tokens

- reviewer: not available (the harness exposes no token counts to this role)
