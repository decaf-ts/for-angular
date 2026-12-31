# Rendering benchmarks (`for-angular`)

Opt-in benchmark harness for the Angular rendering engine
(`NgxRenderingEngine.getDecorators` field-definition build and
`renderRequest` component-tree materialization), SAA-5403 / plan P1-9b.
Benchmark scaffolding only: no harness page/component changes, no runtime
imports, and no default test-run change.

## Commands

Run from this package root:

```sh
npm run bench:rendering          # measure, self-check and print (no writes)
npm run bench:rendering:check    # measure + ratio-based regression check against the fixture
npm run bench:rendering:update   # measure and overwrite the baseline fixture
```

The runner wraps the Angular unit-test builder and runs **only**
`tests/bench/ngx-rendering.bench.ts` via `--include`. That file is named
`.bench.ts` (not `.spec.ts`), so `test:all`/`test:fast`/CI do not pick it up.
`tsconfig.spec.json` includes `tests/bench/**/*.ts` so the opt-in command
type-checks it without adding it to the default include globs.

## Files

- `tests/bench/ngx-rendering.bench.ts` — benchmark spec: generated 10/50/nested
  models, `NgxRenderingEngine.getDecorators`, TestBed `renderRequest` repeat
  renders, memoized reference materializer, self-checks, JSON emit.
- `bench/run-rendering-bench.mjs` — Node wrapper: invokes `ng test` for the
  bench file only, parses `RENDERING_BENCH_RESULT`, records bundle sizes,
  snapshots the fixture (`--update`) and enforces budgets (`--check`).
- `tests/fixtures/bench/rendering-baseline.json` — committed baseline snapshot
  (`rendering-bench@1`, issue SAA-5403).

## What is measured

| Workload | Meaning |
| --- | --- |
| `definitionBuild.{10,50,nested}` | `NgxRenderingEngine.getDecorators` (metadata-derived build + Angular `hideOn` stamping) |
| `repeatRender.{10,50,nested}` | repeated `renderRequest` for the same model (Angular component materialization + teardown) |
| `memoizedBuild.{10,50,nested}` | harness-local reference memoization: cached structure cloned + per-instance value refresh |
| `ratios.uncachedOverMemoized.*` | headroom between uncached build and the memoized reference (P1-4a target evidence) |

Also recorded: `deterministicIds` (`rendererId` stability with `@id` primary
key), bundle size of the built main entry
`dist/lib/fesm2022/decaf-ts-for-angular.mjs` (raw + gzip), and budget ratios.

## Thresholds and budgets

- `latencyRegressionRatio: 1.5` — `p50Ms` may not exceed 1.5x the snapshot
  baseline in `--check` mode.
- `bundleGrowthRatio: 1.05` — built main entry size may not grow more than 5%.
- `memoizationExpectedMinRatio: 1.2` — target reference for P1-4a; actual
  ratios are recorded in the snapshot.

The benchmark is opt-in and ratio-based to avoid CI blowup and machine jitter.
Rebuild the library (`npm run build:lib`) before updating bundle baselines.

## P1-4a consumption

P1-4a (`SAA-5409`) uses `definitionBuild.*`, `repeatRender.*`,
`ratios.uncachedOverMemoized.*` and `deterministicIds` as before/after evidence,
and updates this snapshot through the normal commit gate.
