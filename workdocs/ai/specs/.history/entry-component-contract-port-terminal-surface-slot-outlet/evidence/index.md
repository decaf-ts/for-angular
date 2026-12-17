# Evidence — terminal surface and slot outlet port

Policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` (2026-12-16).
No screenshot is produced, stored or indexed. Evidence is the mechanical contract gate, the
deterministic specs and the gate commands recorded here with their real output.

## Planner baseline (2026-12-17, base `abba34bc`)

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| Scoped terminal run | `npm run test:fast -- --include='**/terminal-surface.component.spec.ts'` | `1 passed` file, `4 passed` tests, 3.83s | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found` | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found` | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Program roadmap gate | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 18 pending, 62 done, 8 in spec, 37 excluded` | 0 |
| Contract gate, default | `node workdocs/ai/specs/features/entry-component-contract-port-terminal-surface-slot-outlet/check-terminal-surface-slot-outlet-contract.mjs` | `check-terminal-surface-slot-outlet-contract: rows 100,129 reserved for this spec` | 0 |
| Contract gate, `--contract` | same, `--contract` | `check-terminal-surface-slot-outlet-contract: 32 error(s)` — red before implementation by design | 1 |
| Plan validator | `python3 validate_plan.py entry-component-contract-port-terminal-surface-slot-outlet --root <repo>` | `validate_plan: 0 error(s), 0 warning(s)` | 0 |
| Checks validator | `python3 validate_checks.py entry-component-contract-port-terminal-surface-slot-outlet --root <repo>` | `validate_checks: 0 error(s), 1 warning(s)` (the lone `npm run storybook:build` proof names no test selector, expected) | 0 |

The baseline scoped run intentionally covers only the one spec that exists in the touched area;
`src/slots` has no spec yet, which is the gap this spec closes.

## Implementation gates (HEAD of `spec/wave5`, real output, one heavy job at a time)

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| Scoped lib run | `npm run test:fast -- --include='**/terminal-surface.component.spec.ts' --include='**/terminal.stories.spec.ts' --include='**/slot-outlet.component.spec.ts' --include='**/slot-outlet.stories.spec.ts'` | `4 passed` files, `30 passed` tests, 3.60s | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found` | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found` | 0 |
| Contract gate, default | `node .../check-terminal-surface-slot-outlet-contract.mjs` | `check-terminal-surface-slot-outlet-contract: rows 100,129 reserved for this spec` | 0 |
| Contract gate, `--contract` | same, `--contract` | `check-terminal-surface-slot-outlet-contract: rows 100,129 reserved for this spec, contract green` | 0 |
| Program roadmap gate | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 18 pending, 62 done, 8 in spec, 37 excluded` | 0 |
| Storybook build | `npm run storybook:build` | `Storybook build completed successfully` (Vite built in 26.68s) | 0 |

Every row above was re-run at the deliverer's final head (the slice-2 commit, HEAD of `spec/wave5`
when the implementer closed; sibling lanes commit on the same branch, so earlier rows may have been
measured a few commits back on the same lane files). Per-slice intermediate runs: S1 scoped run
`2 passed` files / `17 passed` tests (14 surface + 3 surface-story), S2 scoped run `2 passed` files
/ `13 passed` tests (10 outlet + 3 outlet-story).

## Visual check (prose only, per POLICY 2026-12-16)

Not performed against a worktree dev server: the only Storybook server up (port 6006) runs from the
main checkout, not from this worktree, and a second server was not started. The `storybook:build`
gate compiled both story files and the story specs assert the story contract; the render check is
recorded as not performed in `REPORT.md`. No screenshot path is written here.
