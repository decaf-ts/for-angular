# Wave 3 completion report - story-side harness fake-API data

## Delivered

- `src/stories/utils/harness-story-data.ts` — framework-agnostic story fake API and input presets built on `createHarnessApi` and the builders in `src/harness-ui/testing/harness-fixtures.ts`. Imports no `vitest`, `@angular/core/testing` or `harness-ui-testing` module.
- `src/stories/utils/harness-story-data.spec.ts` — contract spec covering rich fixtures, determinism, presets, providers and the no-vitest guard.

## Exports and documented symbols

- `createHarnessStoryApi(): HarnessUiApi` — deterministic rich fake API with board, tasks, graph, projects, workspaces, files, workflows, versions, runs, run events, hierarchies, resolved hierarchies, agents, credentials, integrations, cost/usage rows, sessions, session events and agentic runs, plus eval, provider and memory reads where the API exposes them.
- `Agents: readonly AgentProfileView[]` — shared ops/hr agent profiles used by hierarchies, workflows and agent stories.
- `HarnessStoryPreset` and `HarnessStoryCostBudget` — exported interfaces typing the presets.
- `ops` and `hr` — full input presets for eval (`promptEval`, `evals`, `evalRun`, `evalResults`), provider (`page`, `manager`), usage, cost, recovery, runner, memorySkills and commandPalette stories.
- `harnessStoryPresets` — `{ ops, hr }` map of the same preset objects.
- `harnessStoryProviders(api)` — Storybook providers supplying `HarnessUiApi` and a routeless `ActivatedRoute` stub (param/query maps), with no translation or global providers.

## Data shape

- All timestamps derive from the fixed `STORY_NOW` epoch and every call returns synchronous `of(...)` values, so repeated `createHarnessStoryApi()` calls are structurally identical.
- Ops and hr presets share the same shape but differ in suites, prompts, provider records, recovery sessions, memory skills, command labels and cost rows.
- Seeded files live under a deterministic in-memory workspace tree (`.` / `docs` / `docs/policies` / `src`); no external URLs and no network access.

## Deviations / flagged decisions

- ScopeQuery filtering added to `tasks`, `workspaceFiles`, `workspaceFile`, `credentials`, `integrations`, `aiCostRows` and related reads so stories can exercise both scenarios from one API instance.
- The helper also implements eval/provider/memory reads (`evalSuites`, `evalRuns`, `providerRecords`, `memorySkills`, …) on the richer fake even though `HarnessApiMethod` does not list them, so future stories can call those methods if an injected page asks for them.
- No `storybook:build`, full suite or library build run: this wave only adds a story-side data helper and its spec; the wave done check and scoped gates are green.

## Gates

- `npm run test:fast -- --include='stories/utils/harness-story-data.spec.ts' --filter='Harness story data'` → 1 file, 8 tests passed.
- `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` → exit 0.
- `./node_modules/.bin/tsc -p tsconfig.app.json --noEmit` → exit 0.
- `rtk proxy npm run lint` → 0 errors; 2 pre-existing warnings in `src/gen-ui/components/genui-node/genui-node.component.ts` (owned by `TICKET-15-12-2026-06`, unrelated to this wave).

## Tokens

- implementer: not available
