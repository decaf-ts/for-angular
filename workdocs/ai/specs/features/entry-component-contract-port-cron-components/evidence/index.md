# Evidence — entry component contract port, cron builder and cron selector field

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16). No screenshots are produced, stored or indexed; evidence is the contract gate, the
deterministic specs and the gate commands recorded here with their real output. A visual check is
prose in `REPORT.md`.

## Planning — 2026-12-17 (planner run, base `c7868d45`)

| Step | Command | Real output | Exit |
| --- | --- | --- | --- |
| Plan validator | `python3 <spec-lean>/scripts/validate_plan.py workdocs/ai/specs/features/entry-component-contract-port-cron-components` | `validate_plan: 0 error(s), 0 warning(s)` | 0 |
| Checks validator | `python3 <spec-lean>/scripts/validate_checks.py workdocs/ai/specs/features/entry-component-contract-port-cron-components` | `validate_checks: 0 error(s), 1 warning(s)` (the lone `npm run storybook:build` proof has no test selector; expected) | 0 |
| Scoped baseline run | `npm run test:fast -- --include='**/cron-builder.component.spec.ts' --include='**/cron-builder.lazy.spec.ts' --include='**/cron-selector-field.component.spec.ts'` | `Test Files 3 passed (3)`, `Tests 79 passed (79)` (builder 47, lazy 4, selector 28), 3.37s | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `spec exit 0` (no errors printed) | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `lib exit 0` (no errors printed) | 0 |
| Lint | `rtk proxy npm run lint` | `Linting "for-angular"...` / `All files pass linting.` | 0 |
| Roadmap gate | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 10 pending, 70 done, 8 in spec, 37 excluded` | 0 |
| Contract gate, default | `node workdocs/ai/specs/features/entry-component-contract-port-cron-components/check-cron-components-contract.mjs` | `check-cron-components-contract: rows 154,159 reserved for this spec` | 0 |
| Contract gate, `--contract` | same, `--contract` | `19 error(s)` — red before implementation by design (the gap list the delivery closes) | 1 |

The `--contract` pre-implementation gap list, verbatim:

```text
ERROR contract: DcfCronBuilderComponent README has no Consumer API section
ERROR contract: DcfCronBuilderComponent README has no Gotchas section
ERROR contract: DcfCronBuilderComponent README has no Testing section
ERROR contract: DcfCronBuilderComponent README Testing section lacks the scoped spec include
ERROR contract: DcfCronBuilderComponent lacks IDecafComponent
ERROR contract: DcfCronBuilderComponent lacks the 'locale = model' member
ERROR contract: DcfCronBuilderComponent lacks the 'refreshing = model' member
ERROR contract: DcfCronBuilderComponent spec lacks 'NgxMediaService'
ERROR contract: DcfCronBuilderComponent spec lacks 'dcf-palette-dark'
ERROR contract: DcfCronBuilderComponent spec lacks 'isSignal'
ERROR contract: DcfCronBuilderComponent story lacks 'enterDarkMode'
ERROR contract: src/stories/cron/cron-builder.stories.spec.ts is missing
ERROR contract: DcfCronSelectorFieldComponent lacks IDecafComponent
ERROR contract: DcfCronSelectorFieldComponent template does not bind elementClass
ERROR contract: DcfCronSelectorFieldComponent lost 'elementClass' in its template
ERROR contract: DcfCronSelectorFieldComponent spec lacks 'isSignal'
ERROR contract: DcfCronSelectorFieldComponent story lacks 'enterDarkMode'
ERROR contract: DcfCronSelectorFieldComponent story still carries 'export const alwaysOpen'
ERROR contract: src/stories/cron/cron-selector-field.stories.spec.ts is missing
```

## Implementation gates (implementer fills at HEAD with the real output)

| Step | Command | Real output | Exit |
| --- | --- | --- | --- |
| Scoped run | `npm run test:fast -- --include='**/cron-builder.component.spec.ts' --include='**/cron-builder.lazy.spec.ts' --include='**/cron-selector-field.component.spec.ts' --include='**/cron-builder.stories.spec.ts' --include='**/cron-selector-field.stories.spec.ts'` | `Test Files 5 passed (5)`, `Tests 89 passed (89)` (builder 50, lazy 4, selector 29, builder story 3, selector story 3), 3.98s | 0 |
| Lint | `rtk proxy npm run lint` | `Linting "for-angular"...` / `All files pass linting.` | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found` (`spec exit 0`) | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found` (`lib exit 0`) | 0 |
| Contract gate, default | `node .../check-cron-components-contract.mjs` | `check-cron-components-contract: rows 154,159 reserved for this spec` | 0 |
| Contract gate, `--contract` | `node .../check-cron-components-contract.mjs --contract` | `check-cron-components-contract: rows 154,159 reserved for this spec, contract green` | 0 |
| Roadmap gate | `node .../check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 18 pending, 70 done, 0 in spec, 37 excluded` (rows 154/159 `pending` in this worktree; the contract gate accepts `pending`) | 0 |
| Storybook build | `npm run storybook:build` | `Storybook build completed successfully` | 0 |

Slices: S1 commit `889f109`; S2 commit recorded in `REPORT.md`. Deviations and the flagged
`elementClass` decision are in `REPORT.md` (`## Implementation report`).
