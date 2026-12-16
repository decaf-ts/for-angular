# Evidence index — entry component contract port, gen-ui schedule and gantt

Planner run: 2026-12-16, branch `newForAngularMigrations`, base commit
`a4bfdd598f19ace13cb2e8500ef20e634f25ceeb`.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner instruction (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza
o roadmap, commita e para, eu reviso e libero pra vc continuar".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) - no before/after screenshots from row 4 onward; evidence is the mechanical contract
gate plus deterministic specs and the recorded gate commands. A visual check may be noted
narratively in `REPORT.md` without a PNG.

## Chosen rows

- Roadmap row 103 of 173: `GenuiScheduleComponent` (`ngx-decaf-genui-schedule`), added 2026-12-03
  in `7413bafb`, entry `gen-ui`. Source:
  `src/gen-ui/components/renderers/genui-schedule.component.ts` (257 lines), template (94 lines),
  stylesheet (344 lines, 32 hex occurrences), component spec (311 lines, 9 tests, stylesheet read
  at 49-51), no `theme.ts`, no folder README, no story naming the class or tag, no `@Dynamic()`,
  no `IDecafComponent`.
- Roadmap row 102 of 173: `GenuiGanttComponent` (`ngx-decaf-genui-gantt`), added 2026-12-03 in
  `7413bafb`, entry `gen-ui`. Source:
  `src/gen-ui/components/renderers/genui-gantt.component.ts` (462 lines, `readableOn` hex at
  127), template (316 lines), stylesheet (933 lines, 81 hex occurrences), component spec (352
  lines, 11 tests, stylesheet read at 54-56), no `theme.ts`, no folder README, no story naming the
  class or tag, no `@Dynamic()`, no `IDecafComponent`.
- Both rows are `pending` in the audit; rows 93-101 belong to other entries and are out of this
  planner's scope; the graph editor rows are `excluded`.
- Planner assignment applied to the shared roadmap: rows 102 and 103 are
  `in spec entry-component-contract-port-genui-gantt-schedule` in the parent `roadmap.md` (status
  and spec column) and in `evidence/inventory.tsv` (status column). Row 101 stays `excluded`; row
  104 stays `pending`.

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only), searched on 2026-12-16 for
  `GenuiGantt`, `GenuiSchedule`, `genui-gantt` and `genui-schedule` across `src/` and `tests/`:
  0 matches.
- Conclusion: no counterpart exists there, so there is no partially migrated version to compare;
  the port is contract alignment in this repository. The roadmap records `saaskit: none` for both
  rows.

## Shared-checkout note

The planning run happened while the shared checkout was mid-move for harness-ui row 86
(`src/harness-ui/projects/harness-projects-page/` untracked next to the flat files). The baseline
gates below were measured in a detached worktree at HEAD `a4bfdd59`
(`/tmp/decaf-genui-baseline`, clean HEAD checkout with the checkout's `node_modules` linked), and
the planner changed nothing outside the spec folder and the two roadmap rows. The shared-tree
spec typecheck was re-confirmed green after the edit.

## Baseline gates at the planning tree (detached worktree at HEAD `a4bfdd59`)

Run one at a time; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/genui-gantt.component.spec.ts' --include='**/genui-schedule.component.spec.ts' --include='**/genui-palette.spec.ts'` | 3 files, 31 tests passed; 2.97 s (gantt 11, schedule 9, palette 11) |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Parent roadmap (before assignment) | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 70 pending, 3 done, 15 in spec, 37 excluded`, exit 0 |
| Parent roadmap (after rows 102-103 assignment) | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 56 pending, 3 done, 29 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-genui-gantt-schedule/check-genui-gantt-schedule-contract.mjs` | `check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-genui-gantt-schedule-contract.mjs --contract` | expected RED before the implementation - 30 errors (flat files in place, no folders, no theme/README/story/wiring/entry-README updates) |
| Plan validator | `python3 <spec-lean>/scripts/validate_plan.py .../plan.md` | `0 error(s), 0 warning(s)` |
| Checks validator | `python3 <spec-lean>/scripts/validate_checks.py .../checks.md --execute` | `0 error(s), 0 warning(s)`, exit 0 (Build line green at the planning tree) |
| Neighbour gate scan | `grep -rln "genui-gantt\|genui-schedule\|GenuiGantt\|GenuiSchedule" workdocs/ai/specs/features/*/check-*.mjs` | no match; no neighbour gate pins rows 102-103 or the renderer paths |

Scoped lib unit files: `genui-gantt.component.spec.ts` (11 tests), `genui-schedule.component.spec.ts`
(9 tests) and `genui-palette.spec.ts` (11 tests, one row per gen-ui component with a stylesheet,
both components already listed). No `src/app` spec is affected, so the app suite is not a baseline
gate of this spec.

## Gate and command index

The implementer and the reviewer run each command at the reviewed HEAD and paste its real output
line in the implementation block below. This table is the evidence contract; no screenshot is
produced, stored or indexed.

| # | Gate | Command | Expected result |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/genui-gantt*.spec.ts' --include='**/genui-schedule*.spec.ts' --include='**/genui-palette.spec.ts'` | 5 files green (schedule, gantt, two story specs, palette) |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| 5 | Contract (state) | `node .../check-genui-gantt-schedule-contract.mjs` | `rows 102-103 assigned to this spec`, exit 0 |
| 6 | Contract (gate) | `node .../check-genui-gantt-schedule-contract.mjs --contract` | exit 0 after the implementation |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows`, exit 0 |

## Implementation evidence (filled by the implementer at delivery)

Delivered on 2026-12-16 by the implementer run; slice commits `afc908f2` (S1) and `954e255b` (S2);
the S3 commit carries this evidence block. Gates run one at a time in the order below.

| # | Gate | Command | Result at the delivered HEAD |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/genui-gantt*.spec.ts' --include='**/genui-schedule*.spec.ts' --include='**/genui-palette.spec.ts'` | `Test Files 5 passed (5)` / `Tests 41 passed (41)` (gantt 13, schedule 11, palette 11, gantt story 3, schedule story 3), exit 0 |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| 5 | Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-gantt-schedule/check-genui-gantt-schedule-contract.mjs` | `check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec`, exit 0 |
| 6 | Contract (gate) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-gantt-schedule/check-genui-gantt-schedule-contract.mjs --contract` | `check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec, contract green`, exit 0 |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 64 pending, 3 done, 21 in spec, 37 excluded`, exit 0 |

The backlog counts differ from the planning baseline (`56 pending`, `29 in spec`) because other
slices advanced in the shared checkout while this spec was built; the row-102/103 assertions this
spec owns are green in both contract modes. The planning assignment of rows 102-103 had been
overwritten in the shared `roadmap.md`/`inventory.tsv` by a concurrent planner's whole-file write
(both rows read `pending` at the implementer HEAD); the implementer restored only those two rows
(status and spec columns; inventory status column) per AC 21 and touched no other row.

Visual check (prose only, per `POLICY.md` 2026-12-16; no PNG produced, stored or indexed): the
Storybook dev server already running in this checkout (`:6006`) rendered
`Components/Gen UI/Schedule` (`Default`, `Timeline`, `Dark mode`) and `Components/Gen UI/Gantt`
(`Default`, `Grouped axis`, `Dark mode`). The schedule week board shows the axis ticks, the grouped
Monday column with packed overlapping events and the bare Review row; the `Default` play clicked the
action event and fired the `open-lab` payload; the timeline story renders `data-view="timeline"`
with one shared clock lane; the tooltip opens on the focused event. The gantt `Default` play fired
the `publish-notes` payload from the bare action bar and collapsed the Core group, revealing the
summary bracket (`aria-expanded="false"`); the date axis renders 8 inclusive day columns with the
weekend band and today highlight, the milestone diamond and the now lines; `Grouped axis` renders
the per-group ruler and its now marker with no summary bracket. Both `Dark mode` stories enter dark
(`dcf-palette-dark` on `<html>`) and the compiled palette resolves `--decaf-surface-color` to the
dark gray step in the rendered figure. Console stayed clean on the four stories checked after the
play assertion was corrected (see `REPORT.md` flagged decisions).
