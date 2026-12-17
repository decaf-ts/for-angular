# Baseline gates (planner, 2026-12-16, HEAD dccf716b)

- `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` -> exit 0 ("TypeScript: No errors found")
- `npx tsc -p tsconfig.spec.json --noEmit` -> exit 0
- `npm run test:fast -- --include='**/charts/components/echarts/**/*.spec.ts' --include='**/genui-echart*.spec.ts' --include='**/gen-ui/sanitize.spec.ts' --include='**/genui-palette.spec.ts'` -> 11 files, 215 tests passed, 0 failures
- lint: not run by the planner; it runs in the checks Build line at the reviewed HEAD
