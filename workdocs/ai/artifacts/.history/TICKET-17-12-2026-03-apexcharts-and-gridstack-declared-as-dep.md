---
author: claude-code/opus-5.5
session: 9fab4df9-956d-4f39-bde1-924d3cd55303
date: 2026-12-17
---

# apexcharts and gridstack declared as dependencies but only used by secondary entries

## Context

Found on 2026-12-17 while consuming the library from `@decaf-ts/harness` (`src/frontend2`), after
`npm run lib:sync` vendored `dist/lib` (version 1.7.2) into the consumer. The consumer build failed on
`Could not resolve "flatpickr"`; checking which library dependencies the main entry needs showed the
problem below.

## What is wrong

`package.json` lines 256-258 list three packages under `dependencies`:

- `apexcharts` `^8.9.1`
- `flatpickr` `^4.6.13`
- `gridstack` `^14.0.0`

In the built `dist/lib/fesm2022`:

- `apexcharts` is imported only by `decaf-ts-for-angular-charts.mjs` (source `src/components/apex`).
- `gridstack` is imported only by `decaf-ts-for-angular-builders.mjs` (source `src/dashboard`).
- The main entry `decaf-ts-for-angular.mjs` imports neither.
- `flatpickr` is used by `src/lib/components/form-elements/date-picker` and `time-picker`, with a static
  import in the main bundle: it is correctly a dependency.

Every consumer therefore installs `apexcharts` and `gridstack` even when it never imports the
`charts` or `builders` entries. The other secondary-entry packages (`echarts`, `mathlive`, `cronstrue`,
`@worktile/gantt`, ...) are already peer dependencies.

## Suggested fix

- Move `apexcharts` and `gridstack` to `peerDependencies`, marked `optional: true` in
  `peerDependenciesMeta`, matching `echarts`, `mathlive` and `cronstrue`.
- Keep `flatpickr` in `dependencies`.
- Document the peer requirement in the `charts` and `builders` entry docs.

## Acceptance

- A consumer without `apexcharts` and `gridstack` installed builds when it imports only the main
  entry `@decaf-ts/for-angular`.
- Importing `@decaf-ts/for-angular/charts` or `/builders` without the peer gives a clear resolution
  error that names the missing peer.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same
change that completes it; in a team-mode session the orchestrator's closing commit does it, after the
reviewer approves.
