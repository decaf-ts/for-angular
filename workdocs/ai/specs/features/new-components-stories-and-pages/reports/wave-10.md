# Wave 10 completion report - demo pages top 10 #1-#4 and FeatureFlags baseline

## Delivered

4 demo pages + 4 page specs under `src/app/pages/harness/`, their routes/menu entries in `src/app/AppRoutes.ts`, both app catalogs (`src/assets/i18n/en.json`, `pt.json`), the deterministic demo API helper, and the FeatureFlags baseline kept green:

| Route | Page | Hosted component | Menu key |
| --- | --- | --- | --- |
| `/harness/workflow-canvas` | `WorkflowCanvasPage` (`app-workflow-canvas-page`) | `HarnessWorkflowCanvas` (`ngx-decaf-harness-workflow-canvas`) | `menu.harness.workflowCanvas` |
| `/harness/agent-hierarchy` | `AgentHierarchyPage` (`app-agent-hierarchy-page`) | `HarnessAgentHierarchyPage` (`ngx-decaf-harness-agent-hierarchy`) | `menu.harness.agentHierarchy` |
| `/harness/workspaces` | `WorkspacesPage` (`app-workspaces-page`) | `HarnessWorkspacesPage` (`ngx-decaf-harness-workspaces-page`) | `menu.harness.workspaces` |
| `/harness/board` | `BoardPage` (`app-board-page`) | `HarnessBoardPage` (`ngx-decaf-harness-board-page`) | `menu.harness.board` |

- `src/app/pages/harness/harness-demo-api.ts`: deterministic in-memory `HarnessUiApi` built from `createHarnessApi()` plus fixture builders from `src/harness-ui/testing/harness-fixtures.ts` (no vitest/test adapter and no `src/stories` import, per the `## Interface` contract). Stateful fake actions make intake import a card, add/reorder hierarchy nodes, and accept the 422 overflow agent (`ops-overflow`) so validation issues are demonstrable in the running app without provider swaps.
- `menu.harness.label`, `menu.harness.workflowCanvas`, `menu.harness.agentHierarchy`, `menu.harness.workspaces`, `menu.harness.board` added to both app catalogs (EN + PT).
- `src/app/AppRoutes.spec.ts`: added the harness group contract (menu label/icon, lazy `loadComponent` returning the page classes, menu keys).
- `src/app/pages/feature-flags/feature-flags.page.spec.ts`: top-level `describe` renamed to `FeatureFlagsPage — Page contract` so the S10 proof filter actually runs the existing baseline spec; test bodies unchanged.

## Coverage per page

- **WorkflowCanvasPage:** page shell/title/host, palette add block (5 -> 6 nodes), node selection and inspector, scrollable stage region and node selector, save/validate/run (`Saved`, `data-valid=true`, run status `succeeded`), localStorage last-used auto-load.
- **AgentHierarchyPage:** page shell/title/host, editable graph + resolved graph modes, hierarchy switching, node side panel, add child, sibling reorder, 422 validation issues/error from the overflow agent.
- **WorkspacesPage:** page shell/title/host, workspace list + switch, sessions/index tag activity, files pane, file preview (README and docs/runbook), terminal surface with the pending interaction and session open/archive actions.
- **BoardPage:** page shell/title/host, kanban columns/cards, task drawer with the decomposed subtask graph and card progress (`1 / 2`), Jira source intake importing a card onto the board.
- **FeatureFlags baseline:** existing `/features/feature-flags` route renders (`feature-flags-page`, title, `ff-panel`); existing spec green under the S10 proof filter.

## Documented symbols

- Module headers added on `harness-demo-api.ts` and the four `<name>.page.ts` files.
- `HARNESS_DEMO_OVERFLOW_AGENT` const and `createHarnessDemoApi(overrides)` JSDoc.
- `WorkflowCanvasPage`, `AgentHierarchyPage`, `WorkspacesPage`, `BoardPage` class JSDoc.
- No library component, directive or public API was changed, so no library JSDoc needed updating.

## Deviations / flagged decisions

- **Demo API source:** `## Interface` forbids `src/stories` for pages; used the agnostic `createHarnessApi()` + fixture builders (`taskView`, `boardColumn`, `boardView`, `workflowView`, `workflowBlock`, `workflowRunView`, `workflowRunEvent`, `workflowVersion`, `workflowValidation`, `agentProfileView`, `agentHierarchyView`, `agentHierarchyNodeView`, `resolvedAgentHierarchy`, `resolvedHierarchyNode`, `workspaceView`, `sessionSummary`, `workspaceIndexStatus`, `directoryResult`, `fileText`, `projectView`, `taskRouteView`, `blockMix`, `workflowRunEvent`) in the new app helper `src/app/pages/harness/harness-demo-api.ts`; no vitest or test-only import.
- **Harness consumer copy:** the hosted harness screens' 141 consumer-owned `harness.*` strings remain absent from the app catalogs (owned by open `TICKET-13-12-2026-03`); only the Wave 10 `menu.harness.*` keys were added, so hosted screens render those keys as placeholders in the demo app. No invented copy added.
- **FeatureFlags route:** the existing page lives at `/features/feature-flags` (child of the `features` group), not at a root `/feature-flags`; left unchanged as the baseline.
- **Board decompose:** `HarnessBoardPage` exposes no decompose action; the demo API supplies `decomposeTask` and the board data includes parent/child tasks, so the drawer's decomposed task graph and card subtask progress demonstrate the state.
- **FeatureFlags spec filter:** `describe` title rename (flagged above) was required for `--filter='Page contract'` to execute the existing baseline spec.
- **AppRoutes.spec:** added harness-route assertions outside the Wave 10 proof-filter command; they pass with `--filter='harness demo pages'`.

## Gates

- `npm run test:app -- --include='app/pages/harness/workflow-canvas/workflow-canvas.page.spec.ts' --include='app/pages/harness/agent-hierarchy/agent-hierarchy.page.spec.ts' --include='app/pages/harness/workspaces/workspaces.page.spec.ts' --include='app/pages/harness/board/board.page.spec.ts' --include='app/pages/feature-flags/feature-flags.page.spec.ts' --filter='Page contract'` → 5 files passed, 44 tests passed.
- `npm run test:app -- --filter='harness demo pages'` → 2 tests passed.
- `./node_modules/.bin/tsc -p tsconfig.app.json --noEmit` → 0 errors.
- `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` → 0 errors.
- `rtk proxy npm run lint` → 0 errors, 2 pre-existing warnings in `src/gen-ui/components/genui-node/genui-node.component.ts` (TICKET-15-12-2026-06).
- Full `npm run test:app` run: 59 files passed / 2 failed (13 tests in `src/app/models/CategoryModel.spec.ts` and `src/app/models/ngx-providers.spec.ts`, untouched files, pre-existing baseline failures unrelated to this wave).

## Browser verification

Test server: `npm start` on port 8110. Routes verified live with Playwright (screenshots saved under `workdocs/ai/reports/wave-10-shots/`, ignored by git; no console errors other than the pre-existing `isolatedModules` compiler warning):

- `/harness/workflow-canvas`: page + title + hosted canvas, Harness group and 4 menu entries in sidebar; palette add 5 -> 6 nodes, inspector `llm`, validate `true`, save `Saved`, run `succeeded`, localStorage `decaf.harness.workflow.last=wf-ops-digest`.
- `/harness/agent-hierarchy`: 3 edit + 3 resolved nodes, 2 hierarchies, Analyst side panel, overflow agent 422 issues + error rendered.
- `/harness/workspaces`: 2 workspaces, sessions and index tag, files entries, README preview text, terminal pending count `1` / item `npm test`.
- `/harness/board`: columns, 8 task cards, progress `1 / 2`, drawer title `Classify inbound support tickets`, decomposed task graph (2 subtasks), Jira intake imported card with no alert.
- `/features/feature-flags`: existing baseline renders page selector, `Feature Flags` title and `ff-panel`.

## Tokens

- implementer: not available
