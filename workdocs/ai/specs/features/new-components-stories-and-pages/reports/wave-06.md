# Wave 6 completion report - harness API-backed page stories I

## Delivered

8 story files and 8 companion specs under `src/stories/harness-ui/`, flat in the package folder per the Interface contract:

| Component | Story | Companion spec |
| --- | --- | --- |
| `HarnessBoardPage` | `harness-board-page.stories.ts` | `harness-board-page.stories.spec.ts` |
| `GraphCanvas` | `harness-graph-canvas.stories.ts` | `harness-graph-canvas.stories.spec.ts` |
| `RunGraphMini` | `harness-run-graph-mini.stories.ts` | `harness-run-graph-mini.stories.spec.ts` |
| `HarnessProjectsPage` | `harness-projects-page.stories.ts` | `harness-projects-page.stories.spec.ts` |
| `HarnessProjectSettings` | `harness-project-settings.stories.ts` | `harness-project-settings.stories.spec.ts` |
| `HarnessScopedCredentialsComponent` | `harness-scoped-credentials.stories.ts` | `harness-scoped-credentials.stories.spec.ts` |
| `HarnessScopedIntegrationsComponent` | `harness-scoped-integrations.stories.ts` | `harness-scoped-integrations.stories.spec.ts` |
| `HarnessIntegrationsPage` | `harness-integrations-page.stories.ts` | `harness-integrations-page.stories.spec.ts` |

Every story imports its component and types from `@decaf-ts/for-angular/harness-ui`, uses `getStoryMeta` and `darkModeTemplate`, covers every component input/state named in the Wave 6 table, and closes with a `Dark mode` story that enters in dark and carries the in-canvas theme toggle. Data comes from the Wave 3 `src/stories/utils/harness-story-data.ts` fake API (`createHarnessStoryApi` / `harnessStoryProviders`); no story imports `vitest` or copies the fake API. None of the eight components exposes outputs, so no `fn()` wiring applies.

## Coverage per component

- **Board Page:** API-loaded board columns and sources, project scope input, task drawer opened from a card, source intake and intake-failure alert, loading, error and empty states, dark mode.
- **Graph Canvas:** API-loaded graph, supplied `graph` input, `rootTaskId` subtree, `height` and `autoSelect` inputs, node selection opening the inspector, keyboard pick/move/drop, keyboard help toggle, cycle banner, loading/error/empty states, dark mode.
- **Run Graph Mini:** API-loaded compact graph, supplied `graph` input, `rootTaskId` subtree, `label` override, loading/error/empty states, dark mode.
- **Projects Page:** project cards, summary and inspector, project selection, create and edit dialogs, loading/error/empty states, dark mode.
- **Project Settings:** project settings summary with embedded scoped credentials and integrations panels, edit panel toggle, save through `updateProject`, loading/error/empty states, dark mode.
- **Scoped Credentials:** project scope with direct/inherited bindings and workspace inheritance, workspace scope, no-scope state, add form, validation error, loading/error/empty states, dark mode.
- **Scoped Integrations:** project scope with direct/inherited bindings and credential labels, workspace scope, no-scope state, add form, validation error, loading/error/empty states, dark mode.
- **Integrations Page:** provider list and detail, provider selection, project bindings panel with scoped credential/integration sections, workspace bindings toggle, no-scopes and empty-bindings states, dark mode.

## Data shape

- All eight stories mount the fake `HarnessUiApi` provided through `harnessStoryProviders(createHarnessStoryApi())`; no per-story mock file and no network or external URL are used.
- Story-specific API states override one or more fake methods through the extended `createHarnessStoryApi(overrides)` argument (`NEVER` for loading, `throwError` for errors, `of([])` / empty views for empty states) and install the variant with a story-level `applicationConfig` provider decorator.
- `harnessStoryValue` reads the synchronous story observables when a story needs a concrete graph value for the `graph` input.
- Helper changes are backward compatible: `createHarnessStoryApi()` with no arguments returns the same rich fake as before. Also fixed the argument order of the helper's `createCredential` and `createIntegration` overrides to match the real `HarnessUiApi` signatures (`scope` first, body second). `harness-story-data.spec.ts` gained one test covering the override argument, value reader and credential scope order.

## Deviations / flagged decisions

- `HarnessBoardPage` has no decompose UI or decompose state; its drawer exposes child tasks from the board graph, so the story covers board columns, drawer, intake and intake error instead.
- `HarnessIntegrationsPage` has no error or loading surface for its scope selectors (errors fall back to empty selectors), so its stories cover default, provider selection, workspace bindings, no scopes and empty bindings.
- Pre-existing lint warnings in `src/gen-ui/components/genui-node/genui-node.component.ts` remain (owned by `TICKET-15-12-2026-06`, unrelated to this wave).
- No missing locale keys found; `src/lib/i18n/data/en.json` and `pt.json` were not touched.

## Documented symbols

- Each story file carries an `@module`/`@description`/`@summary` header listing what it covers.
- `createHarnessStoryApi` JSDoc gained the `overrides` parameter.
- New exported helper `harnessStoryValue` has JSDoc.
- `createCredential`/`createIntegration` inline overrides in the story helper updated to the real API parameter order.
- No library component or public API was changed.

## Gates

- `npm run test:fast -- --include='stories/harness-ui/harness-board-page.stories.spec.ts' --include='stories/harness-ui/harness-graph-canvas.stories.spec.ts' --include='stories/harness-ui/harness-run-graph-mini.stories.spec.ts' --include='stories/harness-ui/harness-projects-page.stories.spec.ts' --include='stories/harness-ui/harness-project-settings.stories.spec.ts' --include='stories/harness-ui/harness-scoped-credentials.stories.spec.ts' --include='stories/harness-ui/harness-scoped-integrations.stories.spec.ts' --include='stories/harness-ui/harness-integrations-page.stories.spec.ts' --filter='Storybook contract'` → 8 files, 21 tests passed.
- `npm run test:fast -- --include='stories/utils/harness-story-data.spec.ts' --filter='Harness story data'` → 1 file, 9 tests passed.
- `npm run storybook:build` → exit 0; `dist/storybook/for-angular/index.json` has entries for all eight new `Components/Harness/*` story files.
- `./node_modules/.bin/tsc -p tsconfig.app.json --noEmit` → exit 0.
- `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` → exit 0.
- `rtk proxy npm run lint` → 0 errors; 2 pre-existing warnings in `src/gen-ui/components/genui-node/genui-node.component.ts`.

## Tokens

- implementer: not available
