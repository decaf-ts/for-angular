# Evidence — code editor and math input contract port

Policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` (2026-12-16).
No screenshot is produced, stored or indexed. Evidence is the mechanical contract gate, the
deterministic specs and the gate commands recorded here with their real output.

## Planner baseline (2026-12-17, base `c7868d45`)

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| Scoped lane run | `npm run test:fast -- --include='**/code-editor.component.spec.ts' --include='**/math-input.component.spec.ts'` | `2 passed` files, `47 passed` tests, 4.74s (`code-editor` 34, `math-input` 13) | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | no output | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | no output | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Program roadmap gate | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 10 pending, 70 done, 8 in spec, 37 excluded` | 0 |
| Lane gate, default | `node workdocs/ai/specs/features/entry-component-contract-port-code-editor-math/check-code-editor-math-contract.mjs` | `check-code-editor-math-contract: rows 136,161 reserved for this spec` | 0 |
| Lane gate, `--contract` | same, `--contract` | `check-code-editor-math-contract: 30 error(s)` — red before implementation by design | 1 |
| Plan validator | `python3 validate_plan.py entry-component-contract-port-code-editor-math --root <repo>` | `validate_plan: 0 error(s), 0 warning(s)` | 0 |
| Checks validator | `python3 validate_checks.py entry-component-contract-port-code-editor-math --root <repo>` | `validate_checks: 0 error(s), 0 warning(s)` | 0 |

The baseline scoped run covers the two component specs that exist in the touched area; neither
entry has a story spec yet, which is one of the gaps this spec closes.

## Implementation gates (HEAD of the delivery, real output, one heavy job at a time)

Filled by the implementer on 2026-12-17 (worktree `.claude/worktrees/wave6`, branch `spec/wave6`);
to be re-confirmed by the reviewer.

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| Scoped lane run | `npm run test:fast -- --include='**/code-editor.component.spec.ts' --include='**/math-input.component.spec.ts' --include='**/code-editor.stories.spec.ts' --include='**/math-input.stories.spec.ts'` | `4 passed` files, `55 passed` tests (`code-editor` 36, `math-input` 13, story specs 3 + 3), 6.64s | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found` | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found` | 0 |
| Lane gate, default | `node .../check-code-editor-math-contract.mjs` | `check-code-editor-math-contract: rows 136,161 reserved for this spec` | 0 |
| Lane gate, `--contract` | same, `--contract` | `check-code-editor-math-contract: rows 136,161 reserved for this spec, contract green` | 0 |
| Program roadmap gate | `node .../entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 18 pending, 70 done, 0 in spec, 37 excluded` | 0 |
| Storybook build | `npm run storybook:build` | `Storybook build completed successfully` | 0 |

Slice checkpoints (same commands, scoped to one slice) were green before each commit:
S1 `2 passed` files / `39 passed` tests (`code-editor` 36, story spec 3); S2 `2 passed` files /
`16 passed` tests (`math-input` 13, story spec 3). The S1 contract run reported 11 errors, all
math-input rows, which S2 closed.

## Visual check (prose only, per POLICY 2026-12-16)

Not performed by the planner. The implementer may visit `Libraries/Code Editor` and
`Libraries/Math/Math Input` in a running Storybook dev server and note it in `REPORT.md`; no
screenshot is produced, stored or indexed.
