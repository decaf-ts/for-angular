# Baseline gates — apex-tailadmin-visual-parity

Base commit: `014ef1d1bb8cd68d10e7da14cc10c117e0b3bf11` (`spec/eccp-wave3`, clean tree).
Measured by the planner on 2026-12-17, before any change.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped unit suite | `npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts'` | exit 0 — 7 files, 55 tests passed, 6.83 s (transform 13.43 s, import 15.31 s, tests 9.85 s), 8 workers |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no diagnostics |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no diagnostics |
| Lint | `rtk proxy npm run lint` | exit 0 — `All files pass linting.` |
| Storybook build | `npm run storybook:build` | exit 0 — `Storybook build completed successfully`, 37.05 s wall |

The scoped run with an include that matches nothing would print `No tests found` and still exit 0;
the checks name the `✓ <test title>` lines the run prints, so a vanished test reads `no test ran`
instead of a green exit code.

The full suite was not run: the change is local to `src/charts/components/apex/**` and its spec
(flow gate rule 1/3).
