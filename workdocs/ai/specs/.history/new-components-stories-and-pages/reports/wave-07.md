# Wave 7 completion report - harness API-backed page stories II

## Delivered

8 story files and 8 companion specs under `src/stories/harness-ui/`, flat in the package folder per the Interface contract:

| Component | Story | Companion spec |
| --- | --- | --- |
| `HarnessWorkflowCanvas` | `harness-workflow-canvas.stories.ts` | `harness-workflow-canvas.stories.spec.ts` |
| `HarnessWorkspacesPage` | `harness-workspaces-page.stories.ts` | `harness-workspaces-page.stories.spec.ts` |
| `HarnessWorkspaceFilesTab` | `harness-workspace-files-tab.stories.ts` | `harness-workspace-files-tab.stories.spec.ts` |
| `HarnessWorkspaceSessionPage` | `harness-workspace-session-page.stories.ts` | `harness-workspace-session-page.stories.spec.ts` |
| `HarnessAgentHierarchyPage` | `harness-agent-hierarchy-page.stories.ts` | `harness-agent-hierarchy-page.stories.spec.ts` |
| `HarnessAgentLibrary` | `harness-agent-library.stories.ts` | `harness-agent-library.stories.spec.ts` |
| `HarnessAgentTestBench` | `harness-agent-test-bench.stories.ts` | `harness-agent-test-bench.stories.spec.ts` |
| `HarnessAgenticRunPage` | `harness-agentic-run-page.stories.ts` | `harness-agentic-run-page.stories.spec.ts` |

Every story imports its component and types from `@decaf-ts/for-angular/harness-ui`, uses `getStoryMeta` and `darkModeTemplate`, covers every component input/output/state named in the Wave 7 table, and closes with a `Dark mode` story that enters in dark and carries the in-canvas theme toggle. Data comes from the Wave 3 `src/stories/utils/harness-story-data.ts` fake API (`createHarnessStoryApi` / `harnessStoryProviders`); no story imports `vitest` or copies the fake API.

## Coverage per component

- **Workflow Canvas:** API auto-loaded workflow with palette, stage canvas and block inspector, last-used workflow from localStorage, block add and node selection, scrollable stage region, save and publish, recorded run with event log, started run, valid and invalid document validation with issues, loading/error/empty, dark mode.
- **Workspaces Page:** workspace list, activity sessions and bounded-index tag, project assignments, embedded terminal interactions input, workspace switching, directory navigation and file preview with error state, `sessionOpen` output, archive-session flow, new-workspace dialog with folder browser, workspace creation through `createWorkspace`, loading/error/empty/empty-files, dark mode.
- **Workspace Files Tab:** `workspaceId` input and `fileSelected` output, directory tree and back-stack navigation, inline preview and close, preview error, no-workspace, loading/empty/error states, dark mode.
- **Workspace Session Page:** `workspaceId` input, session list and transcript messages, session switch, run graph tab, changed-files and checks tabs from tool events, usage/cost tab, transcript error, loading/error/empty, dark mode.
- **Agent Hierarchy Page:** listed hierarchies, selection, editable graph tree and resolved graph, node side panel, node instructions editing, add child, sibling reorder, create and delete flows, 422 validation issues, loading/error/empty, dark mode.
- **Agent Library:** agent cards with published/draft states and versions, selection, search filter, new-profile form, save and publish through the API, loading/error/empty, dark mode.
- **Agent Test Bench:** `agent` input, prompt and run flow with result output and metadata, busy state, error alert, no-agent disabled state, dark mode.
- **Agentic Run Page:** `runId`, `session` and `hierarchy` inputs, idle surface, streamed SSE frames with delegation tree, warning, usage and budget exceeded states, durable transcript, starting and stopping a run, no-agents, loading, error, dark mode.

## Data shape

- All eight stories mount the fake `HarnessUiApi` through `harnessStoryProviders(...)`; loading/error/empty states use per-story `applicationConfig` provider decorators with `createHarnessStoryApi(overrides)`.
- Agentic run streamed stories use a deterministic `data:text/event-stream` SSE URL override; no network or external URL is used.
- Helper extensions are backward compatible and additive: `createHarnessStoryApi` now supplies working `createWorkspace`, `createHierarchy`, `updateHierarchy` and `deleteHierarchy` overrides backed by its in-memory lists, and the `sessionEvents` user message payload uses `{ content }` so `projectWorkspaceSession` renders the user turn. Existing exports and default datasets are unchanged; `harness-story-data.spec.ts` gained one test covering the new mutations and session message shape.

## Deviations / flagged decisions

- `HarnessWorkspaceSessionPage` has no terminal surface or terminal input; its wave-table "terminal interactions" state is covered by `HarnessWorkspacesPage` (`terminalInteractions` input forwarded to the embedded `ngx-decaf-terminal-surface`) and the session page covers its actual transcript, run graph, changed-files, checks and usage surfaces.
- `HarnessAgentTestBench` and `HarnessAgentLibrary` expose no outputs; their interaction results are asserted through the rendered result/status states.
- Pre-existing lint warnings in `src/gen-ui/components/genui-node/genui-node.component.ts` remain (owned by `TICKET-15-12-2026-06`, unrelated to this wave).
- No missing locale keys found; `src/lib/i18n/data/en.json` and `pt.json` were not touched.

## Documented symbols

- Each story file carries an `@module`/`@description`/`@summary` header listing what it covers.
- No library component or public API was changed; no new exported symbol was added to the shared story helper.
- `harness-story-data.spec.ts` documents the new helper behavior test.

## Gates

- `npm run test:fast -- --include='stories/harness-ui/harness-workflow-canvas.stories.spec.ts' --include='stories/harness-ui/harness-workspaces-page.stories.spec.ts' --include='stories/harness-ui/harness-workspace-files-tab.stories.spec.ts' --include='stories/harness-ui/harness-workspace-session-page.stories.spec.ts' --include='stories/harness-ui/harness-agent-hierarchy-page.stories.spec.ts' --include='stories/harness-ui/harness-agent-library.stories.spec.ts' --include='stories/harness-ui/harness-agent-test-bench.stories.spec.ts' --include='stories/harness-ui/harness-agentic-run-page.stories.spec.ts' --include='stories/utils/harness-story-data.spec.ts'` → 9 files, 31 tests passed.
- `npm run storybook:build` → exit 0; `dist/storybook/for-angular/index.json` has entries for all eight new `Components/Harness/*` story files.
- `./node_modules/.bin/tsc -p tsconfig.app.json --noEmit` → exit 0.
- `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` → exit 0.
- `rtk proxy npm run lint` → 0 errors; 2 pre-existing warnings in `src/gen-ui/components/genui-node/genui-node.component.ts`.

## Tokens

- implementer: not available
