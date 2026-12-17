# Verification — entry component contract port, charts slice: apex charts (lane A)

Reviewed HEAD `3c19ab6a0cb05fb31fb6c93bd8804438950c66d2` on `spec/entry-component-contract-port-program`
(the later `99b0fd7f`, `84c99cc3`, `3c19ab6a` belong to other lanes and are outside this review;
`src/assets/core.css` is modified by other lanes and untouched here).
Base `dee91418`. Lane A commits: `e329bf4f` (S1), `ac45a540` (S2).
Reviewer wrote only this file and the `## Tokens` line of `REPORT.md`. No code edited, no commit.

A prior reviewer run died before writing a verdict; it left nothing in this folder or in the lane's
paths (`git status` shows no lane-A change; this folder has no other review artifact). This
verification was produced from scratch.

## Checks at HEAD

Each row names the `checks.md` proof command as run at the reviewed HEAD.

| Check | Proof run | Result |
| --- | --- | --- |
| C1 base moved, flat file gone, importers updated | `node .../check-apex-charts-contract.mjs --contract`; `ls` of the flat paths; rename-aware `git diff -M dee91418..HEAD` | pass — contract green, exit 0; `src/charts/components/apex/apex-chart.component.ts` and `.spec.ts` print "No such file or directory"; `public-api.ts` and the five wrappers import `../apex-chart/apex-chart.component` / `./components/apex/apex-chart/apex-chart.component` |
| C2 byte-identical template/stylesheet, own `templateUrl`/`styleUrl` | `git diff --no-index src/charts/components/echarts/chart.component.html src/charts/components/apex/apex-chart/apex-chart.component.html` (and `.scss`) | pass — both print no hunk, exit 0; the ECharts pair is unchanged since the base (`git diff dee91418..HEAD -- src/charts/components/echarts/` empty); component declares `./apex-chart.component.html` / `.scss` |
| C3 theme.ts seven slots, same class strings, contract members intact | `git show dee91418:src/charts/components/echarts/theme.ts` compared by hand; scoped unit run | pass — `apexChartTheme` carries the seven slots with the byte-identical strings of `chartTheme`, `as const satisfies IChartTheme`; selector, `@Dynamic()`, `OnPush`, `DcfFormDirective` base, `elementClass` and every public member unchanged in the rename diff; spec 4 tests green |
| C4 palette fallback constants replace the hexes | contract gate (`FALLBACKS` + `hexes` checks) | pass — `palette()` reads `APEX_TEXT_FALLBACK_LIGHT`/`_DARK`/`APEX_GRID_FALLBACK`; `#111827`, `#374151`, `#e5e7eb` gone |
| C5 zero off-palette hex / `color-mix` / `src/lib` import | contract gate | pass — green |
| C6 every slot through the DOM, container-width tests unweakened | scoped unit run; read of the moved spec | pass — the rename diff has no hunk inside the three container-width tests; the new walk reads every class string from `apexChartTheme`, reaches `form` in UPDATE and `emptyText` after a completed empty load; a missing slot fails `expectSlotRendered` |
| C7 family README sections, six classes, scoped command | read of `apex-chart/README.md` and `src/charts/README.md:219`; contract gate | pass — all required sections, the six classes, and the exact `test:fast` include pair the `checks.md` Run lines name; entry README points at the new path |
| C8 wrappers keep their contract, point at the family artifacts | contract gate; `apex-families.spec.ts` 15 tests | pass with the flagged deviation below — only the import plus `templateUrl`/`styleUrl` changed in each of the five wrappers |
| C9 bar spec proves family, slots, models, registries | scoped unit run; read of `bar/apex-bar-chart.component.spec.ts` | pass — family read from the live Apex instance (`chart().w.config.chart.type`), first colour equals the light token fallback, `data`/`config` writes reach the canvas and the aria-label, `handlers`/`events` writable |
| C10 bar `.ts` clean, barrel exports resolve | contract gate; `npx tsc -p tsconfig.lib.json` | pass — green, exit 0 |
| C11 all gates | every command below | pass |

## Gates at HEAD (command → real output)

| Gate | Command | Output |
| --- | --- | --- |
| unit-lib | `npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts' --include='**/charts/direct-apex-wrapper-import.spec.ts'` | `Test Files 6 passed (6)` / `Tests 52 passed (52)` / `Duration 5.61s`, exit 0 (49 baseline + the slot walk + the two bar tests) |
| lint | `rtk proxy npm run lint` | `Linting "for-angular"...` / `All files pass linting.`, exit 0 |
| spec-types | `npx tsc -p tsconfig.spec.json --noEmit` | no diagnostics printed, exit 0 |
| lib-types | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | no diagnostics printed, exit 0 |
| contract | `node .../check-apex-charts-contract.mjs --contract` | `check-apex-charts-contract: rows 18, 19 assigned to entry-component-contract-port-apex-charts, contract green`, exit 0 |
| contract-state | `node .../check-apex-charts-contract.mjs` | `check-apex-charts-contract: rows 18, 19 assigned to entry-component-contract-port-apex-charts`, exit 0 |
| roadmap | `node .../entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 34 pending, 46 done, 8 in spec, 37 excluded`, exit 0 |

Base run (pin "there too"): settled per `POLICY.md` (2026-12-16) by the planner's recorded base
run in `evidence/index.md` (5 files, 49 tests, green) plus the diff proof that the four sibling
spec files are untouched (`git diff --stat dee91418..HEAD -- src/charts/components/apex/apex-config.spec.ts src/charts/components/apex/apex-families.spec.ts src/charts/components/apex/apex-options.spec.ts src/charts/direct-apex-wrapper-import.spec.ts` empty) and the three
container-width tests carry no hunk. No second worktree was created.

Equivalence: template and stylesheet copies print no diff, the class strings are byte-identical,
the rename diff of the component shows only re-rooted imports, the two artifact paths, the theme
source, the palette constants and doc comments. No behaviour change except the palette fallbacks
deliberately retargeted by the planner decision below.

## Code-reviewer skill

Process and checklists applied (universal + TypeScript). The bundled PR analyzer over the branch
reported one "hardcoded secret or connection string" in `src/charts/components/apex/bar/apex-bar-chart.component.spec.ts`
— false positive: `FIRST_TOKEN = '#4c25b8'`, the light series-token fallback the spec must hardcode.
Its commit-format complaints do not apply (the repository requires `DECAF-26 <type>(scope): summary`;
both lane commits comply). No blocking code finding: no secret, no injection surface, no resource
leak introduced (the chart and observer teardown in `ngOnDestroy` is unchanged), no floating
promise without the existing `void`-marked pattern, doc comments of the changed symbols are updated
(module headers, `theme` getter, `palette()`).

## Flagged decisions judged

1. **Wrapper `templateUrl`/`styleUrl` at `../apex-chart/apex-chart.component.html` / `.scss`, gate
   string checks updated** — SOUND AS DELIVERED; planner-decision correction.
   Proof the plan literal cannot work: `ls src/charts/components/apex/apex-chart.component.html` →
   `No such file or directory`; `realpath -m src/charts/components/apex/bar/../apex-chart.component.html`
   → `.../src/charts/components/apex/apex-chart.component.html` (absent). Plan AC8 contradicts AC2
   (template inside the folder) and cannot compile. The updated gate checks still reject a wrapper
   pointing anywhere else, so the proof is not weakened. `plan.md` AC8 and `checks.md` C8 are now
   textually stale; the planner corrects both at archive (the reviewer does not edit `checks.md`).
2. **Own template/stylesheet/theme copies** — accepted; byte-identical proof above, README declares
   the ownership, and the ECharts files are untouched.
3. **Shared `IChartTheme` reuse** — accepted; only the class map and fallbacks are family-owned.
4. **System-colour palette fallbacks** — accepted; reachable only where the tokens do not resolve or
   `enableDarkMode` is false, `#ffffff` is the allowed hex, no off-palette hex remains.

## Notes (non-blocking)

- `REPORT.md`/`plan.md` prose says the grid fallback "reads slightly darker in those two degenerate
  states"; in the dark palette state `GrayText` is lighter than the previous `#374151` (it is darker
  only in the light/disabled one). Direction accuracy only; the accepted-cost decision stands.
- Pre-existing at the base and carried by the move, not introduced here: a stray
  `/** Current chart configuration ... */` comment sits above `handlers` in the base component and
  `config` has no doc of its own. No signature or behaviour doc is stale; listed for a later touch.
- `evidence/index.md` records both typechecks printing `TypeScript: No errors found`; raw `npx tsc`
  prints no diagnostics and exits 0 — same substance.
- No screenshot produced, stored or indexed (POLICY 2026-12-16). The story is untouched and keeps
  the `Dark mode` entry; a Storybook dev server was already listening on `:6006` and its index
  lists `libraries-charts-apex--bar`, `--stacked-bar` and `--dark-mode` (the running checkout's
  identity was not verified; the story file is unchanged by this lane).
- No uncommitted change exists in the lane's paths; roadmap rows 18/19 stay `in spec`, rows 17/20
  outside (gate green). The inventory row-18 path update is the orchestrator's fold-at-close item
  the plan defers; not a lane finding.

## Verdict

**APPROVED** — 0 blocking findings. 1 planner-decision correction (AC8 / checks C8 wording) for
archive time; the notes above are non-blocking.

## Tokens

- reviewer: not available (this harness exposes no token counts for the run)
