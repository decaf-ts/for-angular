# Evidence index — entry component contract port, terminal slice (approval and question)

Planner run: 2026-12-17, base commit `c4170369`, branch `newForAngularMigrations`, Lane I of four
parallel lanes. The checkout carries the orchestrator's uncommitted edits to
`workdocs/ai/specs/features/entry-component-contract-port-program/roadmap.md` and
`evidence/inventory.tsv` (rows 127/128 assignments); this delivery never edits those two files,
and the contract gate accepts rows 127/128 as `pending` (clean worktree) or as
`in spec entry-component-contract-port-terminal-approval-question` (checkout).

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner decision (verbatim, as relayed with this planning task): "eh pra seguir com a spec, só saia
se eu pedir explicitamente ... 4 lanes por vez".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the mechanical contract gate plus
deterministic specs and the recorded gate commands. A visual check may be noted narratively in
`REPORT.md` without a PNG.

## Chosen rows

- Roadmap row 127 of 173, Lane I (`terminal` entry): `TerminalApprovalComponent`
  (`ngx-decaf-terminal-approval`), added 2026-11-19 in `69282646`. Source:
  `src/terminal/components/terminal-approval/terminal-approval.component.ts` (110 lines; selector
  23, `styleUrls` 25, `imports` 26, inputs 31/34/37, outputs 40/44, computeds 47/50/53/59/62/68,
  methods 75/88/97/106), template 113 lines, stylesheet 213 lines (28 BEM rules over
  `--dsw-alias-*`/`--ds-*`, one `color-mix`, one 480px media block). Audited gaps: no theme.ts; no
  README; no spec; no story; no `@Dynamic`; no `IDecafComponent`/base; `styleUrls` instead of
  `styleUrl`; `saaskit: none`.
- Roadmap row 128 of 173, same entry: `TerminalQuestionComponent`
  (`ngx-decaf-terminal-question`), added 2026-11-19 in `69282646`. Source:
  `src/terminal/components/terminal-question/terminal-question.component.ts` (172 lines; selector
  25, `styleUrls` 27, `imports` 28, inputs 33/36, outputs 39/43, `invalid` 49, reset effect 51-57,
  methods 65/74/84/93/106/128/145/168), template 119 lines (static per-index ids and radio names at
  71-84 and 108-115), stylesheet 238 lines (24 BEM rules). Audited gaps: the same as row 127 plus
  static repeatable ids; `saaskit: none`.
- Both rows are assigned to this spec by the orchestrator as two slices of one spec (the folders
  share no editable file); row 129 (`TerminalSurfaceComponent`) stays pending and outside this
  spec.
- The only in-repo consumer is `TerminalSurfaceComponent` (`terminal-surface.component.ts:3-4`,
  `terminal-surface.component.html:73-88`), whose bindings and spec (selecting only
  `.terminal-surface__*`) do not change.

## Planner gates (real output at the base commit)

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| Scoped terminal run | `npm run test:fast -- --include='**/terminal-surface.component.spec.ts'` | 1 spec file, 4 tests passed, 4.14s (approval/question have no specs yet; the surface spec is the touched area's existing test) | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found` | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found` | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Program roadmap gate | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 26 pending, 54 done, 8 in spec, 37 excluded` | 0 |
| Contract gate, default | `node workdocs/ai/specs/features/entry-component-contract-port-terminal-approval-question/check-terminal-approval-question-contract.mjs` | `check-terminal-approval-question-contract: rows 127,128 reserved for this spec` | 0 |
| Contract gate, `--contract` | same, `--contract` | 54 errors — red before implementation by design (no theme.ts/README/spec/story exist; `styleUrls` and the static question ids are still present) | 1 |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py workdocs/ai/specs/features/entry-component-contract-port-terminal-approval-question --root .` | `0 error(s), 0 warning(s)` | 0 |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py workdocs/ai/specs/features/entry-component-contract-port-terminal-approval-question --root . --execute` | `0 error(s), 1 warning(s)` (the warning is the lone `npm run storybook:build` proof, judged by exit code; Build line green at base) | 0 |

## Implementation gates (to fill with the real output at the reviewed HEAD)

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| Scoped lib run | `npm run test:fast -- --include='**/terminal-approval.component.spec.ts' --include='**/terminal-question.component.spec.ts' --include='**/terminal-approval.stories.spec.ts' --include='**/terminal-question.stories.spec.ts'` | `Test Files 4 passed (4)` / `Tests 28 passed (28)`, 4.28s | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | no output (`TypeScript: No errors found` in the run log) | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | no output | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Contract gate, default | `node workdocs/ai/specs/features/entry-component-contract-port-terminal-approval-question/check-terminal-approval-question-contract.mjs` | `check-terminal-approval-question-contract: rows 127,128 reserved for this spec` | 0 |
| Contract gate, `--contract` | same, `--contract` | `check-terminal-approval-question-contract: rows 127,128 reserved for this spec, contract green` | 0 |
| Program roadmap gate | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 30 pending, 54 done, 4 in spec, 37 excluded` (counts reflect the other lanes' concurrent checkout rows) | 0 |
| Storybook build | `npm run storybook:build` | `Storybook build completed successfully` | 0 |

Implementation run 2026-12-17, implementer, branch `spec/eccp-wave3` in
`.claude/worktrees/eccp-wave3`: S1 commit `3352804e`, S2 commit the lane's last commit. The scoped
run covers the two component specs (approval 10 tests, question 12 tests) and the two story specs
(3 tests each). No screenshot is produced, stored or indexed (`POLICY.md`, 2026-12-16); a Storybook
dev-server visual pass was not possible (port 6006 serves the main checkout, one-server rule) and is
recorded as prose in `REPORT.md`.
