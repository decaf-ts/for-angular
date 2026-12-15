# Review head evidence - Wave 10 (commit 885ccc8e), 2026-12-15

Reviewer run at the reviewed head. Branch DECAF-26_newForAngular, tree carries only untracked
artifacts/reports plus graphify-out noise (no code edits by the reviewer).

## Static review

- `git show --stat 885ccc8e`: 24 files, +2118/-1. Scope: 4 page folders under
  `src/app/pages/harness/` (ts/html/scss/spec each, scss empty), `harness-demo-api.ts`,
  `AppRoutes.ts` + `AppRoutes.spec.ts`, feature-flags spec describe rename, `en.json`/`pt.json`
  (+7 keys each, `menu.harness.label` + 4 pages, en/pt structurally in sync), `checks.md`
  status line, `reports/wave-10.md`. No `src/lib` change.
- Routes: `harness` group with 4 lazy `loadComponent` children, menu labels `menu.harness.*`,
  icons `ti-*` (established pattern).
- Hosted selectors verified in source: `ngx-decaf-harness-workflow-canvas`,
  `ngx-decaf-harness-agent-hierarchy`, `ngx-decaf-harness-workspaces-page`,
  `ngx-decaf-harness-board-page` - match the Wave 10 plan table.
- `harness-demo-api.ts` imports builders from `src/harness-ui/testing/harness-fixtures.ts`
  (`createHarnessApi` + fixture builders); no vitest import (only a doc-comment mention), no
  `src/stories` import, no HttpClient/fetch (rxjs `of`/`throwError` only).
- Page specs assert the plan's named states (page shell/title/host, palette 5->6, save
  `Saved`, validate `data-valid=true`, run `succeeded`, localStorage auto-load; hierarchy
  modes/panel/add/reorder/422; workspaces list/switch/files/preview/terminal; board
  columns/drawer graph/progress `1 / 2`/intake). `vi.waitFor` throughout, no fixed sleeps, no
  `toBeDefined` on fields.
- Commit message: title `DECAF-26 feat(app): add wave 10 harness demo pages`, body
  `Spec: new-components-stories-and-pages, slice 10 of 14` + summary + `Status: in review`,
  no co-author/tool attribution.

## Gates run at this head

- `npm run test:app -- --include='app/pages/**/*.spec.ts'` (ONE call): Test Files 59 passed,
  2 failed; Tests 362 passed, 13 failed. The 13 failures are the two pre-existing baseline
  files the implementer flagged: `src/app/models/ngx-providers.spec.ts` (12, owned by
  BUG-15-12-2026-02) and `src/app/models/CategoryModel.spec.ts` (1, "updates a reloaded
  CategoryModel while preserving its Date timestamp", `AssertionError: expected undefined to
  match object { ... }` at src/app/models/CategoryModel.spec.ts:178; no owner ticket existed,
  created BUG-15-12-2026-05 per the CTO governance rule). All 5 wave spec files pass inside
  the same run (their files are in the 59 passed).
- `./node_modules/.bin/tsc -p tsconfig.app.json --noEmit`: exit 0.
- `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit`: exit 0.
- `rtk proxy npm run lint`: 0 errors, 2 pre-existing warnings in
  `src/gen-ui/components/genui-node/genui-node.component.ts` (TICKET-15-12-2026-06).
- `npm run build:prod` not run: no app route imports from `src/stories` (grep over the diff
  and the page sources), the condition the task sets for that gate.

Note on the prompt's gate command: `npm run test:fast -- --include='app/pages/**/*.spec.ts'`
would run the LIB suite (bin/vite-runner.mjs takes `lib|app` as first positional; without it
the target defaults to lib and `test:all` excludes `src/app/**`). The equivalent scoped
app-pages call in the plan's script family is `npm run test:app -- --include=...`, which is
what was run (ONE call).

## Browser verification (npm start, port 8110; started fresh - nothing was listening)

- `/harness/workflow-canvas`: page shell + title "Workflow Canvas" + hosted canvas, 5 nodes;
  palette llm click 5 -> 6, save -> `Saved`, validate -> `data-valid="true"`, run ->
  `data-status="succeeded"`, `decaf.harness.workflow.last=wf-ops-digest` written. Menu shows
  the Harness group with the 4 entries linking to the 4 `/harness/...` routes.
- `/harness/agent-hierarchy`: 3 edit + 3 resolved nodes, 2 hierarchies; selecting
  `ops-overflow` and clicking add-child renders the 422 issues ("Node exceeds the hierarchy
  max node limit.") and the error state.
- `/harness/workspaces`: 2 workspaces, 2 sessions, index tag, terminal pending count `1`
  with item `npm test`.
- `/harness/board`: 4 columns, 8 task cards, progress `1 / 2`, drawer title "Classify inbound
  support tickets" with subtask graph ("Route billing tickets"), Jira intake imports
  `board-card-task-intake-jira` with no alert.
- Dark mode on `/harness/board` (`.dcf-palette-dark` on documentElement): dark surfaces and
  legible cards (screenshot review-board-dark.png).
- `/features/feature-flags` (baseline): `app-feature-flags-page`, title "Feature Flags",
  `ff-panel` present.
- Console across all navigations: 0 errors; 1 warning per load (pre-existing SessionRamAdapter
  cleartext-localStorage warning, app-wide, not introduced here).
- Screenshots under `workdocs/ai/reports/wave-10-shots/` (gitignored; never committed).

## Known gaps observed live (documented deviations, non-blocking)

- Hosted harness screens render raw `harness.*` keys as placeholder text (e.g.
  `harness.board.toolbar.newTask`): the 141 consumer-owned strings are owned by open
  TICKET-13-12-2026-03; the implementer's report declares this. No invented copy added.
