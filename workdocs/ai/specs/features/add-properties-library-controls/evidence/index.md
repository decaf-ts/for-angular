# add-properties-library-controls — evidence index

Planner evidence at base commit `4733d7b094e52067ce15ac41f0ef6dbbc92ee4ea` (branch
`DECAF-26_control-size-tokens`):

- `trace.md` — verified current component, caller `DcfModelBuilderComponent`, library control
  contracts (`ngx-decaf-input`, `ngx-decaf-button`), i18n catalogs, skill rule lines and the open
  design forks.
- `PROPOSALS.md` — three fix proposals (P1 minimal and local, P2 at the boundary, P3 structural)
  written by the planner's one proposals subagent; judged in `REPORT.md` `## Decision`.
- `index.md` — this file.

## Baseline gate outputs (planner)

- Scoped unit
  `npm run test:fast -- --include='lib/components/add-properties/add-properties.component.spec.ts' --include='lib/components/builders/model/model-builder.component.spec.ts'`
  → `Test Files 2 passed (2)`, `Tests 47 passed (47)` (add-properties 14, model-builder 33),
  vitest 5.34 s, wall 30 s.
- Typecheck `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` and
  `./node_modules/.bin/tsc -p tsconfig.lib.json --noEmit --sourceMap` → exit 0, 17.3 s (local TS
  6.0.3; `npx tsc` resolves 5.8.3).
- Lint `rtk proxy npm run lint` → `All files pass linting.`, exit 0, 12.5 s.
- Generated CSS freshness `npm run check:lib-css` → `All committed generated CSS matches its
  sources.`, exit 0, 4.2 s.
- `validate_plan.py workdocs/ai/specs/features/add-properties-library-controls/plan.md` →
  0 error(s), 0 warning(s).
- `validate_checks.py workdocs/ai/specs/features/add-properties-library-controls/checks.md --execute`
  → 0 error(s), 0 warning(s) (Build line commands pass at base).
- Full suite: not measured in baseline (testing skill: ~6 min, ~440 spec files); runs once
  detached at the final head per flow "Gates".

Implementer and reviewer evidence files are added next to this index during delivery
(`measurements-after.json`, BEFORE/AFTER table, `review-head-*`).
