# Evidence index — entry component contract port, harness-ui slice (agent studio: editor and library)

Planner run: 2026-12-16, branch `newForAngularMigrations`, base commit
`ba71e815f114934189127f8317771fab340e74a0` (the sibling rows 9-10 closing commit, which landed
during this planning run; the first baseline measurements ran at `0a1938c5` and were re-run green
at this HEAD). The working tree also carries the in-flight rows 11-12 implementation (the
scoped-credentials move, `public-api.ts`, the projects page pair and the panel-contrast spec), which
this planner preserved unchanged.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner decision (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o
roadmap, commita e para, eu reviso e libero pra vc continuar".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots from row 4 onward; evidence is the mechanical contract
gate plus deterministic specs and the recorded gate commands. A visual check may be noted
narratively in `REPORT.md` without a PNG.

## Chosen rows

- Roadmap row 76 of 173, newest-to-oldest order: `HarnessAgentEditor`
  (`ngx-decaf-harness-agent-editor`), added 2026-12-09 in `f5e824eb`, entry `harness-ui`, the first
  `pending` row of the big harness-ui block. Source:
  `src/harness-ui/studio/harness-agent-editor.component.ts` (556 lines; inline template at 18,
  inline styles at 251, class at 483), component spec (4 tests), story
  `src/stories/harness-ui/harness-agent-editor.stories.ts` (meta at 23, seven exports including the
  closing `Dark mode` at 85-103) and its 3-test story spec, export at
  `src/harness-ui/public-api.ts:310`.
- Roadmap row 77: `HarnessAgentLibrary` (`ngx-decaf-harness-agent-library`), added 2026-12-09 in
  `f5e824eb`, same folder. Source: `src/harness-ui/studio/harness-agent-library.component.ts` (521
  lines; `host` metadata at 23, inline template at 24, inline styles at 153, class at 390),
  component spec (9 tests), story `src/stories/harness-ui/harness-agent-library.stories.ts` (meta at
  20, ten exports including the closing `Dark mode` at 153-170) and its 2-test story spec, export at
  `src/harness-ui/public-api.ts:309`.
- Roadmap notes for both rows: no `.html`, `.scss`, `theme.ts`, README, `@Dynamic()` or
  `IDecafComponent`; off-palette hex `#15803d,#2563eb,#6b7280,#9ca3af` with `color-mix` fallbacks;
  `saaskit: none`.
- Not taken: row 78 (`HarnessAgentTestBench`) - the library hosts it and it stays flat untouched;
  it takes its own spec next. Rows 4-13 are already `in spec` under six sibling specs.
- Planner assignment applied to the shared roadmap: rows 76-77 are
  `in spec entry-component-contract-port-harness-agent-studio` in the parent `roadmap.md` (status
  and spec column) and in `evidence/inventory.tsv` (status column). Row 78 stays untouched.

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only), searched on 2026-12-16 for
  `HarnessAgentEditor`, `HarnessAgentLibrary`, `harness-agent-editor` and `harness-agent-library`
  across the checkout: 0 matches.
- Conclusion: no counterpart exists there, so there is no partially migrated version to compare;
  the port is contract alignment in this repository. The roadmap records `saaskit: none` for both
  rows.

## Shared-checkout note

The checkout is shared with the in-flight sibling slices of the series: rows 9-10 were closed by
`ba71e815` during this planning run, and rows 11-12 are being implemented right now (the
scoped-credentials move is mid-flight in the working tree and `public-api.ts` carries their line).
This planner changed only this spec folder, roadmap rows 76-77 and inventory rows 76-77, and
preserved every sibling line in `src/harness-ui/public-api.ts`, `src/harness-ui/README.md`, the
roadmap and the inventory. The scoped unit run and both typechecks were re-run green after the
sibling commit landed, so the recorded baselines match the current tree.

## Baseline gates at the planning tree

Run one at a time; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/harness-agent-editor*.spec.ts' --include='**/harness-agent-library*.spec.ts' --include='**/workflow/i18n.spec.ts'` | 5 files, 22 tests passed; 6.77 s at `ba71e815` (5.06 s at `0a1938c5` before the sibling commit; both green) |
| App unit | not run | no app page or demo route hosts either component; the slice does not reach `src/app` |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no diagnostics printed |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no diagnostics printed |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 73 pending, 3 done, 12 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-harness-agent-studio/check-harness-agent-studio-contract.mjs` | `check-harness-agent-studio-contract: rows 76-77 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-harness-agent-studio-contract.mjs --contract` | expected RED before the implementation - 6 errors: both flat files still present, both folders missing, the entry README does not name `HarnessAgentEditor` or `HarnessAgentLibrary` |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py workdocs/ai/specs/features/entry-component-contract-port-harness-agent-studio --root .` | 0 error(s), 0 warning(s), exit 0 |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py workdocs/ai/specs/features/entry-component-contract-port-harness-agent-studio --root .` | 0 error(s), 0 warning(s), exit 0 |

Scoped lib unit files: `harness-agent-editor.component.spec.ts` (4 tests),
`harness-agent-editor.stories.spec.ts` (3), `harness-agent-library.component.spec.ts` (9),
`harness-agent-library.stories.spec.ts` (2) and `harness-ui/workflow/i18n.spec.ts` (4).

## Gate and command index

The implementer and the reviewer run each command at the reviewed HEAD and paste its real output
line in the implementation block below. This table is the evidence contract; no screenshot is
produced, stored or indexed.

| # | Gate | Command | Expected result |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/harness-agent-editor*.spec.ts' --include='**/harness-agent-library*.spec.ts' --include='**/workflow/i18n.spec.ts'` | 5 files, 22+ tests passed |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no diagnostics printed |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no diagnostics printed |
| 5 | Contract (state) | `node .../check-harness-agent-studio-contract.mjs` | `rows 76-77 assigned to this spec`, exit 0 |
| 6 | Contract (gate) | `node .../check-harness-agent-studio-contract.mjs --contract` | exit 0 after the implementation |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows`, exit 0 |

## Implementation evidence (filled by the implementer at delivery)

Implementer run: 2026-12-16, branch `newForAngularMigrations`. Slices: S1 `a895654` (editor),
S2 `1e384eb` (library), S3 this closing commit (stories, entry README, evidence, REPORT). The
scoped specs, both typechecks and the three node gates ran at the S2 tree; lint, both contract-gate
modes and the roadmap gate were re-run green at the S3 HEAD after the story-play edit. The shared
roadmap/inventory rows were not edited by this run (the parent gate numbers moved because sibling
planners assigned more rows while this run was in flight: `70 pending, 15 in spec` at the S2 tree and
`69 pending, 16 in spec` at the S3 HEAD); rows 76-77 still read
`in spec entry-component-contract-port-harness-agent-studio` and row 78 stays outside, which both
contract-gate modes assert.

- Scoped lib unit: `npm run test:fast -- --include='**/harness-agent-editor*.spec.ts' --include='**/harness-agent-library*.spec.ts' --include='**/workflow/i18n.spec.ts'`
  -> `Test Files 5 passed (5)`, `Tests 30 passed (30)`, 5.14 s. Per file: editor component spec
  (8 tests: 4 behavior + theme-slot contract + `IDecafComponent` + dark palette + axe), editor story
  spec (3), library component spec (13: 9 behavior + theme-slot contract + `IDecafComponent` + dark
  palette + axe), library story spec (2), `workflow/i18n.spec.ts` (4).
- Lint: `rtk proxy npm run lint` -> `All files pass linting.` (re-run green at the S3 HEAD, after the
  story-play edit).
- Spec typecheck: `npx tsc -p tsconfig.spec.json --noEmit` -> `TypeScript: No errors found`, exit 0.
- Lib typecheck: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` -> `TypeScript: No errors found`, exit 0.
- Contract gate (state): `node workdocs/ai/specs/features/entry-component-contract-port-harness-agent-studio/check-harness-agent-studio-contract.mjs`
  -> `check-harness-agent-studio-contract: rows 76-77 assigned to this spec`, exit 0 (re-run at the
  S3 HEAD, same output).
- Contract gate (contract): `node workdocs/ai/specs/features/entry-component-contract-port-harness-agent-studio/check-harness-agent-studio-contract.mjs --contract`
  -> `check-harness-agent-studio-contract: rows 76-77 assigned to this spec, contract green`, exit 0
  (re-run at the S3 HEAD, same output; this gate was red with 6 errors before the implementation).
- Parent roadmap gate: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
  -> `check-roadmap: 173 rows, 48 ported, 70 pending, 3 done, 15 in spec, 37 excluded`, exit 0 at the
  S2 tree; re-run at the S3 HEAD -> `check-roadmap: 173 rows, 48 ported, 69 pending, 3 done, 16 in spec, 37 excluded`,
  exit 0 (the difference is sibling planner assignments only).
- Visual check (prose only, no screenshot per `POLICY.md`): the Storybook dev server already up on
  port 6006 rendered the agent editor (Default, Draft, Dark mode) and the agent library (Default,
  Selection, Filter agents, Save, Publish, Dark mode); both dark stories enter dark with the
  in-canvas toggle, the library renders three columns wide and stacks to one at a 390 px viewport,
  the editor stacks its rows below `sm`, the Selection play leaves `aria-pressed="true"` on the
  selected card with the editor populated, and the Save/Publish plays write `Saved` and
  `Published v5` through `studio-agent-status`.
