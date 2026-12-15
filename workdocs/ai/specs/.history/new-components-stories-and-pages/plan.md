# New components stories and pages roadmap

**Approved**: 2026-12-15 - user: "isso precisamos criar uma spec, para conter um roadmap com a ordem dos componentes em ordem" (team mode: plan review waived; verification is the team's reviewer's)

## Problem

The upstream components added after 2026-11-11 are present locally, but their showcase coverage is uneven: 79 user-facing components exist, 18 have a direct or rendered story, 2 have only a weak appearance (`GraphTemplatesGalleryComponent` mounts closed inside `graph-headerbar`; `AtFileDockComponent` is only nested inside `at-file-composer`), 59 have no story, and 22 of those have no demo page. Only `FeatureFlagsPage` has a demo page. The numbers were re-verified against the current tree at base `b35cdfe9` after the story move: all 79 source paths exist, every report selector matches its source, stories now live under `src/stories/<package>/` and the 18 covered + 2 weak + 59 storyless split is unchanged. The report's old story paths (`src/stories/at-file-composer.stories.ts`, `src/stories/genui-renderers.stories.ts`, `src/stories/primitives.stories.ts`, `src/stories/slot-outlet.stories.ts`, `src/stories/terminal.stories.ts`, `src/stories/graph-headerbar.stories.ts`) were resolved to their moved package locations.

Without an ordered roadmap, work lands ad hoc: harness pages have no story and no shared rich fake-API dataset, weak stories remain indirect, and the highest-value demo pages wait behind low-value ones. When this ships, every one of the 58 storyless components that need a story (the 59 storyless entries minus `FeatureFlagsPage`, which stays a demo-page showcase with no story by design) and both weak components has a current flat story and companion spec in its package folder, the harness page stories share deterministic rich fake-API data, and 18 demo pages under `/harness/...` expose the 22 page-candidate components through routes, menu entries and page specs.

## Shape

The roadmap reuses existing Storybook helpers (`getStoryMeta`, `darkModeTemplate`), the flat `src/stories/<package>/` layout, the agent story + companion-spec pattern, the framework-agnostic harness fake in `src/harness-ui/testing/harness-fixtures.ts`, and the demo-app page/route/i18n conventions; it adds only stories, companion specs, one story-data helper, demo pages, routes/menu entries and app catalog keys. Outcome rules live in the committed story files, companion specs, page specs and route table, reached by `npm run test:fast`, `npm run test:app`, `npm run storybook:build` and the typecheck/lint gates.

1. `src/stories` (exists) and `src/stories/utils` (exists) receive the story-side rich harness fake-API data helper and shared story helpers; hands deterministic data and providers to the harness page stories.
2. `src/stories/agent` (exists), `src/stories/harness-ui` (exists), `src/stories/diagrams` (exists), `src/stories/files` (exists) and `src/stories/gen-ui` (exists) hold flat stories and companion `*.stories.spec.ts`; hand story IDs to `npm run storybook:build`.
3. `src/app/pages` (exists), `src/app/AppRoutes.ts` (exists) and `src/assets/i18n` (exists) receive 18 demo pages under `src/app/pages/harness/<slug>/`, one `/harness/...` route each under the new `harness` menu group, and `en.json`/`pt.json` menu labels; hand rendered routes to `npm run test:app`.
4. out: `dist/storybook/for-angular/index.json` entries and passing scoped specs, read by the reviewer's gates.

```mermaid
flowchart TD
    S["src/stories (exists)"] --> A["src/stories/agent (exists)"]
    S --> U["src/stories/utils (exists)"]
    S --> H["src/stories/harness-ui (exists)"]
    S --> G["src/stories/diagrams (exists)"]
    S --> F["src/stories/files (exists)"]
    S --> E["src/stories/gen-ui (exists)"]
    P["src/app/pages (exists)"] --> R["src/app/AppRoutes.ts (exists)"]
    R --> I["src/assets/i18n (exists)"]
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| stories | 60 new story files + 60 companion specs (the 59 storyless components except the baseline-only FeatureFlagsPage, plus the 2 weak-story upgrades) under `src/stories/<package>/`; existing story paths already moved |
| harness story data | new `src/stories/utils/harness-story-data.ts` and spec with deterministic rich `HarnessUiApi` and input presets; no vitest or test-only imports |
| demo app | 18 new pages under `src/app/pages/harness/<slug>/`; a `harness` route group and 19 menu keys (group + 18 pages) in `src/app/AppRoutes.ts`, `src/assets/i18n/en.json` and `src/assets/i18n/pt.json` |
| stored data | nothing to migrate |

Data: none - stories, companion specs, story fixtures and demo pages are source files; no persisted entity is read or written.

## Surface

None - no external API or consumed package contract changes; demo pages are local app routes inside `src/app` and are listed in the roadmap and interface below.

## Landing

None - story files, companion specs, demo pages, route/menu entries and catalog labels are additive and reversible; no persisted schema, dependency, public export contract or one-way door changes.

## Interface

Story files are flat in their package folder as `src/stories/<package>/<slug>.stories.ts` with a sibling `<slug>.stories.spec.ts`; library stories stay loose in `src/stories/`. Story imports use the secondary entry alias (`@decaf-ts/for-angular/agent`, `/harness-ui`, `/diagrams`, `/files`, `/gen-ui`), and companion specs assert meta, component, exported stories and args.

Demo pages live under `src/app/pages/harness/<slug>/<slug>.page.ts|html|scss|spec.ts`, class `<Name>Page`, selector `app-<slug>-page`, routed lazily under the `harness` group in `src/app/AppRoutes.ts`; each page imports hosted components by relative path into `imports`, provides deterministic `HarnessUiApi` via `createHarnessApi()` from `src/harness-ui/testing/harness-fixtures.ts` (never the vitest adapter or `src/stories`), and adds `menu.harness.<key>` labels to both `src/assets/i18n/en.json` and `pt.json`.

| Page route | Page class / selector | Hosted page-candidate components (selectors) | Menu key |
| --- | --- | --- | --- |
| `/harness/workflow-canvas` | `WorkflowCanvasPage` / `app-workflow-canvas-page` | `HarnessWorkflowCanvas` (`ngx-decaf-harness-workflow-canvas`) | `menu.harness.workflowCanvas` |
| `/harness/agent-hierarchy` | `AgentHierarchyPage` / `app-agent-hierarchy-page` | `HarnessAgentHierarchyPage` (`ngx-decaf-harness-agent-hierarchy`) | `menu.harness.agentHierarchy` |
| `/harness/workspaces` | `WorkspacesPage` / `app-workspaces-page` | `HarnessWorkspacesPage` (`ngx-decaf-harness-workspaces-page`) | `menu.harness.workspaces` |
| `/harness/board` | `BoardPage` / `app-board-page` | `HarnessBoardPage` (`ngx-decaf-harness-board-page`) | `menu.harness.board` |
| `/harness/projects` | `ProjectsPage` / `app-projects-page` | `HarnessProjectsPage` (`ngx-decaf-harness-projects-page`), `HarnessProjectSettings` (`ngx-decaf-harness-project-settings`), `HarnessScopedCredentialsComponent` (`ngx-decaf-harness-scoped-credentials`), `HarnessScopedIntegrationsComponent` (`ngx-decaf-harness-scoped-integrations`) | `menu.harness.projects` |
| `/harness/providers` | `ProvidersPage` / `app-providers-page` | `HarnessProvidersPage` (`ngx-decaf-harness-providers-page`), `HarnessProviderManagerComponent` (`ngx-decaf-harness-provider-manager`) | `menu.harness.providers` |
| `/harness/agentic-run` | `AgenticRunPage` / `app-agentic-run-page` | `HarnessAgenticRunPage` (`ngx-decaf-harness-agentic-run`) | `menu.harness.agenticRun` |
| `/harness/prompt-eval` | `PromptEvalPage` / `app-prompt-eval-page` | `HarnessPromptEvalPage` (`ngx-decaf-harness-prompt-eval-page`) | `menu.harness.promptEval` |
| `/harness/integrations` | `IntegrationsPage` / `app-integrations-page` | `HarnessIntegrationsPage` (`ngx-decaf-harness-integrations-page`) | `menu.harness.integrations` |
| `/harness/dsw-workspace` | `DswWorkspacePage` / `app-dsw-workspace-page` | `DcfDswSidebarComponent` (`ngx-decaf-dsw-sidebar`), `DcfDswSessionHeaderComponent` (`ngx-decaf-dsw-session-header`), `DcfDswComposerShellComponent` (`ngx-decaf-dsw-composer-shell`), `DcfDswSettingsDrawerComponent` (`ngx-decaf-dsw-settings-drawer`) | `menu.harness.dswWorkspace` |
| `/harness/command-palette` | `CommandPalettePage` / `app-command-palette-page` | `HarnessCommandPaletteComponent` (`ngx-decaf-harness-command-palette`) | `menu.harness.commandPalette` |
| `/harness/memory-skills` | `MemorySkillsPage` / `app-memory-skills-page` | `HarnessMemorySkillsComponent` (`ngx-decaf-harness-memory-skills`) | `menu.harness.memorySkills` |
| `/harness/workspace-session` | `WorkspaceSessionPage` / `app-workspace-session-page` | `HarnessWorkspaceSessionPage` (`ngx-decaf-harness-workspace-session-page`) | `menu.harness.workspaceSession` |
| `/harness/recovery` | `RecoveryPage` / `app-recovery-page` | `HarnessRecoveryCardComponent` (`ngx-decaf-harness-recovery-card`) | `menu.harness.recovery` |
| `/harness/runners` | `RunnersPage` / `app-runners-page` | `HarnessRunnersPage` (`ngx-decaf-harness-runners-page`) | `menu.harness.runners` |
| `/harness/evals` | `EvalsPage` / `app-evals-page` | `HarnessEvalsPage` (`ngx-decaf-harness-evals-page`) | `menu.harness.evals` |
| `/harness/eval-run` | `EvalRunPage` / `app-eval-run-page` | `HarnessEvalRunPage` (`ngx-decaf-harness-eval-run-page`) | `menu.harness.evalRun` |
| `/harness/eval-results` | `EvalResultsPage` / `app-eval-results-page` | `HarnessEvalResultsPage` (`ngx-decaf-harness-eval-results-page`) | `menu.harness.evalResults` |

## Roadmap

Waves 1-9 deliver stories and story data; Waves 10-14 deliver demo pages in the report ranking (top 10 first, then next tier). Every wave is one slice and one implementer + reviewer round. Parallelism is file-level: disjoint story waves may run in parallel, but `npm run test:fast`, `npm run test:app` and `npm run storybook:build` share generated caches/output and serialize. Waves 10-14 edit the shared `src/app/AppRoutes.ts` and `src/assets/i18n/{en,pt}.json`, so they are strictly sequential.

### Wave 1 - S1: Agent leaf and DSW shell stories (P1)

- **Depends on:** none (disjoint files from Waves 2, 3, 8 and 9; gate calls serialize).
- **Artifact:** 6 story files + 6 companion specs under the package folders listed below; each story uses `getStoryMeta`/`darkModeTemplate`, the canonical story set and every component input/output/state noted below.
- **Size:** 6 stories + 6 companion specs (12 new files), one implementer review round.
- **Done check:** `npm run test:fast -- --include='stories/agent/chat-reference-text.stories.spec.ts' --include='stories/agent/chat-skill-row.stories.spec.ts' --include='stories/agent/dsw-composer-shell.stories.spec.ts' --include='stories/agent/dsw-session-header.stories.spec.ts' --include='stories/agent/dsw-settings-drawer.stories.spec.ts' --include='stories/agent/dsw-sidebar.stories.spec.ts' --filter='Storybook contract'` exits 0; `npm run storybook:build` exits 0 and `dist/storybook/for-angular/index.json` has one entry per new story file; typecheck and lint gates exit 0.

| Component | Source file | Selector | Deliverable |
| --- | --- | --- | --- |
| `DcfChatReferenceTextComponent` | `src/agent/components/chat-reference-text/chat-reference-text.component.ts` | `ngx-decaf-chat-reference-text` | story + companion spec: `src/stories/agent/chat-reference-text.stories.ts`, `src/stories/agent/chat-reference-text.stories.spec.ts`; states: leaf chips (`@path`, `@folder/`, `/skill`, long/truncated text) unexercised; `chat-message` story renders no user reference text |
| `DcfChatSkillRowComponent` | `src/agent/components/chat-skill-row/chat-skill-row.component.ts` | `ngx-decaf-chat-skill-row` | story + companion spec: `src/stories/agent/chat-skill-row.stories.ts`, `src/stories/agent/chat-skill-row.stories.spec.ts`; states: disclosure collapsed/expanded/error states; `chat-message` story tool part is not `skill` |
| `DcfDswComposerShellComponent` | `src/agent/components/dsw-composer-shell/dsw-composer-shell.component.ts` | `ngx-decaf-dsw-composer-shell` | story + companion spec: `src/stories/agent/dsw-composer-shell.stories.ts`, `src/stories/agent/dsw-composer-shell.stories.spec.ts`; states: draft/running/disabled/permissions/notice/accessory/dock/footer/tools slots |
| `DcfDswSessionHeaderComponent` | `src/agent/components/dsw-session-header/dsw-session-header.component.ts` | `ngx-decaf-dsw-session-header` | story + companion spec: `src/stories/agent/dsw-session-header.stories.ts`, `src/stories/agent/dsw-session-header.stories.spec.ts`; states: status union idle/running/done/error, menu output, i18n keys |
| `DcfDswSettingsDrawerComponent` | `src/agent/components/dsw-settings-drawer/dsw-settings-drawer.component.ts` | `ngx-decaf-dsw-settings-drawer` | story + companion spec: `src/stories/agent/dsw-settings-drawer.stories.ts`, `src/stories/agent/dsw-settings-drawer.stories.spec.ts`; states: drawer/panel variants, open/close/Escape, renderer-backed setting models, empty state |
| `DcfDswSidebarComponent` | `src/agent/components/dsw-sidebar/dsw-sidebar.component.ts` | `ngx-decaf-dsw-sidebar` | story + companion spec: `src/stories/agent/dsw-sidebar.stories.ts`, `src/stories/agent/dsw-sidebar.stories.spec.ts`; states: collapsed/collapsible, plugin states active/inactive/error, new-session output, slots |

### Wave 2 - S2: Harness pure leaf and control stories (P1)

- **Depends on:** none (disjoint files from Waves 1, 3, 8 and 9; gate calls serialize).
- **Artifact:** 12 story files + 12 companion specs under the package folders listed below; each story uses `getStoryMeta`/`darkModeTemplate`, the canonical story set and every component input/output/state noted below.
- **Size:** 12 stories + 12 companion specs (24 new files), one implementer review round.
- **Done check:** `npm run test:fast -- --include='stories/harness-ui/harness-file-preview.stories.spec.ts' --include='stories/harness-ui/harness-decisions.stories.spec.ts' --include='stories/harness-ui/harness-plan-table.stories.spec.ts' --include='stories/harness-ui/harness-rewind-confirm.stories.spec.ts' --include='stories/harness-ui/harness-session-activities.stories.spec.ts' --include='stories/harness-ui/harness-recoverable-group.stories.spec.ts' --include='stories/harness-ui/harness-breadcrumb.stories.spec.ts' --include='stories/harness-ui/harness-rail.stories.spec.ts' --include='stories/harness-ui/harness-workspace-picker.stories.spec.ts' --include='stories/harness-ui/harness-block-palette.stories.spec.ts' --include='stories/harness-ui/harness-block-inspector.stories.spec.ts' --include='stories/harness-ui/harness-recovery-card.stories.spec.ts' --filter='Storybook contract'` exits 0; `npm run storybook:build` exits 0 and `dist/storybook/for-angular/index.json` has one entry per new story file; typecheck and lint gates exit 0.

| Component | Source file | Selector | Deliverable |
| --- | --- | --- | --- |
| `HarnessFilePreviewComponent` | `src/harness-ui/workspaces/harness-file-preview.component.ts` | `ngx-decaf-harness-file-preview` | story + companion spec: `src/stories/harness-ui/harness-file-preview.stories.ts`, `src/stories/harness-ui/harness-file-preview.stories.spec.ts`; states: markdown/image/code/text kinds, safe links, empty |
| `HarnessDecisionsComponent` | `src/harness-ui/chat/harness-decisions.component.ts` | `ngx-decaf-harness-decisions` | story + companion spec: `src/stories/harness-ui/harness-decisions.stories.ts`, `src/stories/harness-ui/harness-decisions.stories.spec.ts`; states: decision card states and choose/discuss outputs |
| `HarnessPlanTableComponent` | `src/harness-ui/chat/harness-plan-table.component.ts` | `ngx-decaf-harness-plan-table` | story + companion spec: `src/stories/harness-ui/harness-plan-table.stories.ts`, `src/stories/harness-ui/harness-plan-table.stories.spec.ts`; states: plan step lifecycle states |
| `HarnessRewindConfirmComponent` | `src/harness-ui/chat/harness-rewind-confirm.component.ts` | `ngx-decaf-harness-rewind-confirm` | story + companion spec: `src/stories/harness-ui/harness-rewind-confirm.stories.ts`, `src/stories/harness-ui/harness-rewind-confirm.stories.spec.ts`; states: dialog open/busy/running/error, focus/keyboard |
| `HarnessSessionActivitiesComponent` | `src/harness-ui/chat/session-activities/harness-session-activities.component.ts` | `ngx-decaf-harness-session-activities` | story + companion spec: `src/stories/harness-ui/harness-session-activities.stories.ts`, `src/stories/harness-ui/harness-session-activities.stories.spec.ts`; states: collapsible sections, empty/running/failed states |
| `HarnessRecoverableGroupComponent` | `src/harness-ui/recovery/harness-recoverable-group.component.ts` | `ngx-decaf-harness-recoverable-group` | story + companion spec: `src/stories/harness-ui/harness-recoverable-group.stories.ts`, `src/stories/harness-ui/harness-recoverable-group.stories.spec.ts`; states: empty/list/openSession |
| `HarnessBreadcrumbComponent` | `src/harness-ui/shell/harness-breadcrumb.component.ts` | `ngx-decaf-harness-breadcrumb` | story + companion spec: `src/stories/harness-ui/harness-breadcrumb.stories.ts`, `src/stories/harness-ui/harness-breadcrumb.stories.spec.ts`; states: trail items/overflow/navigate |
| `HarnessRailComponent` | `src/harness-ui/shell/harness-rail.component.ts` | `ngx-decaf-harness-rail` | story + companion spec: `src/stories/harness-ui/harness-rail.stories.ts`, `src/stories/harness-ui/harness-rail.stories.spec.ts`; states: items/active/itemActivated |
| `HarnessWorkspacePickerComponent` | `src/harness-ui/projects/harness-workspace-picker.component.ts` | `ngx-decaf-harness-workspace-picker` | story + companion spec: `src/stories/harness-ui/harness-workspace-picker.stories.ts`, `src/stories/harness-ui/harness-workspace-picker.stories.spec.ts`; states: empty/list/selected/long names |
| `HarnessBlockPalette` | `src/harness-ui/workflow/harness-block-palette.component.ts` | `ngx-decaf-harness-block-palette` | story + companion spec: `src/stories/harness-ui/harness-block-palette.stories.ts`, `src/stories/harness-ui/harness-block-palette.stories.spec.ts`; states: block list/add output |
| `HarnessBlockInspector` | `src/harness-ui/workflow/harness-block-inspector.component.ts` | `ngx-decaf-harness-block-inspector` | story + companion spec: `src/stories/harness-ui/harness-block-inspector.stories.ts`, `src/stories/harness-ui/harness-block-inspector.stories.spec.ts`; states: block fields/agents/change/remove |
| `HarnessRecoveryCardComponent` | `src/harness-ui/recovery/harness-recovery-card.component.ts` | `ngx-decaf-harness-recovery-card` | story + companion spec: `src/stories/harness-ui/harness-recovery-card.stories.ts`, `src/stories/harness-ui/harness-recovery-card.stories.spec.ts`; states: resume/dismiss/resumeAll/dismissAll/ack, busy/error |

### Wave 3 - S3: Story-side harness fake-API data (P1)

- **Depends on:** none; must complete before Waves 4-7 (harness page stories read the helper).
- **Artifact:** `src/stories/utils/harness-story-data.ts` and `src/stories/utils/harness-story-data.spec.ts`: deterministic rich `HarnessUiApi` factory built from `createHarnessApi` and the data builders in `src/harness-ui/testing/harness-fixtures.ts`; exports `createHarnessStoryApi` with rich board/tasks/projects/workspaces/files/workflows/hierarchies/agents/credentials/integrations/usage data plus reusable `Agents`, `ops`/`hr`-style input presets for eval, provider, usage, cost, recovery, runner, memory-skill and command-palette stories; exports `harnessStoryProviders(api)` with `HarnessUiApi` and an `ActivatedRoute` stub for Storybook; imports no vitest or test-only module.
- **Size:** 1 story-data helper + 1 spec (2 new files), one implementer review round.
- **Done check:** `npm run test:fast -- --include='stories/utils/harness-story-data.spec.ts' --filter='Harness story data'` exits 0; helper imports no vitest/test-only module.

| File | Purpose |
| --- | --- |
| `src/stories/utils/harness-story-data.ts` | Framework-agnostic story fake API and input presets |
| `src/stories/utils/harness-story-data.spec.ts` | Contract spec for rich fixtures, providers and no-vitest guard |

### Wave 4 - S4: Harness pure page stories I (P1)

- **Depends on:** Wave 3 (story-side harness fake API data); disjoint files, may run parallel with Waves 5-7 after Wave 3.
- **Artifact:** 7 story files + 7 companion specs under the package folders listed below; each story uses `getStoryMeta`/`darkModeTemplate`, the canonical story set and every component input/output/state noted below.
- **Size:** 7 stories + 7 companion specs (14 new files), one implementer review round.
- **Done check:** `npm run test:fast -- --include='stories/harness-ui/harness-prompt-eval-page.stories.spec.ts' --include='stories/harness-ui/harness-evals-page.stories.spec.ts' --include='stories/harness-ui/harness-eval-run-page.stories.spec.ts' --include='stories/harness-ui/harness-eval-results-page.stories.spec.ts' --include='stories/harness-ui/harness-providers-page.stories.spec.ts' --include='stories/harness-ui/harness-provider-manager.stories.spec.ts' --include='stories/harness-ui/harness-runners-page.stories.spec.ts' --filter='Storybook contract'` exits 0; `npm run storybook:build` exits 0 and `dist/storybook/for-angular/index.json` has one entry per new story file; typecheck and lint gates exit 0.

| Component | Source file | Selector | Deliverable |
| --- | --- | --- | --- |
| `HarnessPromptEvalPage` | `src/harness-ui/evals/harness-prompt-eval.page.ts` | `ngx-decaf-harness-prompt-eval-page` | story + companion spec: `src/stories/harness-ui/harness-prompt-eval-page.stories.ts`, `src/stories/harness-ui/harness-prompt-eval-page.stories.spec.ts`; states: variants/models/graders/results/case detail |
| `HarnessEvalsPage` | `src/harness-ui/evals/harness-evals.page.ts` | `ngx-decaf-harness-evals-page` | story + companion spec: `src/stories/harness-ui/harness-evals-page.stories.ts`, `src/stories/harness-ui/harness-evals-page.stories.spec.ts`; states: suites/runs tabs, search, new/duplicate/open run |
| `HarnessEvalRunPage` | `src/harness-ui/evals/harness-eval-run.page.ts` | `ngx-decaf-harness-eval-run-page` | story + companion spec: `src/stories/harness-ui/harness-eval-run-page.stories.ts`, `src/stories/harness-ui/harness-eval-run-page.stories.spec.ts`; states: run progress/stop/rerun-failed/open-results states |
| `HarnessEvalResultsPage` | `src/harness-ui/evals/harness-eval-results.page.ts` | `ngx-decaf-harness-eval-results-page` | story + companion spec: `src/stories/harness-ui/harness-eval-results-page.stories.ts`, `src/stories/harness-ui/harness-eval-results-page.stories.spec.ts`; states: comparison/report/promote/openCase states |
| `HarnessProvidersPage` | `src/harness-ui/providers/harness-providers.page.ts` | `ngx-decaf-harness-providers-page` | story + companion spec: `src/stories/harness-ui/harness-providers-page.stories.ts`, `src/stories/harness-ui/harness-providers-page.stories.spec.ts`; states: catalog/health/usage/budget/manager states |
| `HarnessProviderManagerComponent` | `src/harness-ui/providers/harness-provider-manager.component.ts` | `ngx-decaf-harness-provider-manager` | story + companion spec: `src/stories/harness-ui/harness-provider-manager.stories.ts`, `src/stories/harness-ui/harness-provider-manager.stories.spec.ts`; states: create/edit/delete, validation errors, credential references, busy/success |
| `HarnessRunnersPage` | `src/harness-ui/runners/harness-runners.page.ts` | `ngx-decaf-harness-runners-page` | story + companion spec: `src/stories/harness-ui/harness-runners-page.stories.ts`, `src/stories/harness-ui/harness-runners-page.stories.spec.ts`; states: catalog/runners/snapshot/loading/error/pending |

### Wave 5 - S5: Harness shell and remaining pure stories II (P1)

- **Depends on:** Wave 3; disjoint files, may run parallel with Waves 4, 6 and 7 after Wave 3.
- **Artifact:** 6 story files + 6 companion specs under the package folders listed below; each story uses `getStoryMeta`/`darkModeTemplate`, the canonical story set and every component input/output/state noted below.
- **Size:** 6 stories + 6 companion specs (12 new files), one implementer review round.
- **Done check:** `npm run test:fast -- --include='stories/harness-ui/harness-command-palette.stories.spec.ts' --include='stories/harness-ui/harness-memory-skills.stories.spec.ts' --include='stories/harness-ui/harness-shell.stories.spec.ts' --include='stories/harness-ui/harness-agent-editor.stories.spec.ts' --include='stories/harness-ui/harness-cost-attribution-page.stories.spec.ts' --include='stories/harness-ui/harness-usage-page.stories.spec.ts' --filter='Storybook contract'` exits 0; `npm run storybook:build` exits 0 and `dist/storybook/for-angular/index.json` has one entry per new story file; typecheck and lint gates exit 0.

| Component | Source file | Selector | Deliverable |
| --- | --- | --- | --- |
| `HarnessCommandPaletteComponent` | `src/harness-ui/command-palette/harness-command-palette.component.ts` | `ngx-decaf-harness-command-palette` | story + companion spec: `src/stories/harness-ui/harness-command-palette.stories.ts`, `src/stories/harness-ui/harness-command-palette.stories.spec.ts`; states: overlay open/close, fuzzy filter, keyboard nav, commandSelected/dismissed |
| `HarnessMemorySkillsComponent` | `src/harness-ui/memory/harness-memory-skills.component.ts` | `ngx-decaf-harness-memory-skills` | story + companion spec: `src/stories/harness-ui/harness-memory-skills.stories.ts`, `src/stories/harness-ui/harness-memory-skills.stories.spec.ts`; states: available/skills/links/settings/history, busy/error, apply/undo |
| `HarnessShellComponent` | `src/harness-ui/shell/harness-shell.component.ts` | `ngx-decaf-harness-shell` | story + companion spec: `src/stories/harness-ui/harness-shell.stories.ts`, `src/stories/harness-ui/harness-shell.stories.spec.ts`; states: sidebar/inspector/dock regions, mobile drawer |
| `HarnessAgentEditor` | `src/harness-ui/studio/harness-agent-editor.component.ts` | `ngx-decaf-harness-agent-editor` | story + companion spec: `src/stories/harness-ui/harness-agent-editor.stories.ts`, `src/stories/harness-ui/harness-agent-editor.stories.spec.ts`; states: profile form, validation, save/publish states |
| `HarnessCostAttributionPage` | `src/harness-ui/usage/harness-cost-attribution.page.ts` | `ngx-decaf-harness-cost-page` | story + companion spec: `src/stories/harness-ui/harness-cost-attribution-page.stories.ts`, `src/stories/harness-ui/harness-cost-attribution-page.stories.spec.ts`; states: rows/error/budget/provider limits/guardrails |
| `HarnessUsagePage` | `src/harness-ui/usage/harness-usage.page.ts` | `ngx-decaf-harness-usage-page` | story + companion spec: `src/stories/harness-ui/harness-usage-page.stories.ts`, `src/stories/harness-ui/harness-usage-page.stories.spec.ts`; states: rows/catalog/widgets/loading/error |

### Wave 6 - S6: Harness API-backed page stories I (P1)

- **Depends on:** Wave 3; disjoint files, may run parallel with Waves 4, 5 and 7 after Wave 3.
- **Artifact:** 8 story files + 8 companion specs under the package folders listed below; each story uses `getStoryMeta`/`darkModeTemplate`, the canonical story set and every component input/output/state noted below.
- **Size:** 8 stories + 8 companion specs (16 new files), one implementer review round.
- **Done check:** `npm run test:fast -- --include='stories/harness-ui/harness-board-page.stories.spec.ts' --include='stories/harness-ui/harness-graph-canvas.stories.spec.ts' --include='stories/harness-ui/harness-run-graph-mini.stories.spec.ts' --include='stories/harness-ui/harness-projects-page.stories.spec.ts' --include='stories/harness-ui/harness-project-settings.stories.spec.ts' --include='stories/harness-ui/harness-scoped-credentials.stories.spec.ts' --include='stories/harness-ui/harness-scoped-integrations.stories.spec.ts' --include='stories/harness-ui/harness-integrations-page.stories.spec.ts' --filter='Storybook contract'` exits 0; `npm run storybook:build` exits 0 and `dist/storybook/for-angular/index.json` has one entry per new story file; typecheck and lint gates exit 0.

| Component | Source file | Selector | Deliverable |
| --- | --- | --- | --- |
| `HarnessBoardPage` | `src/harness-ui/board/harness-board-page.component.ts` | `ngx-decaf-harness-board-page` | story + companion spec: `src/stories/harness-ui/harness-board-page.stories.ts`, `src/stories/harness-ui/harness-board-page.stories.spec.ts`; states: board columns, task drawer, intake/decompose states |
| `GraphCanvas` | `src/harness-ui/graph/graph-canvas.component.ts` | `ngx-decaf-graph-canvas` | story + companion spec: `src/stories/harness-ui/harness-graph-canvas.stories.ts`, `src/stories/harness-ui/harness-graph-canvas.stories.spec.ts`; states: task graph canvas states/selection/keyboard |
| `RunGraphMini` | `src/harness-ui/graph/run-graph-mini.component.ts` | `ngx-decaf-run-graph-mini` | story + companion spec: `src/stories/harness-ui/harness-run-graph-mini.stories.ts`, `src/stories/harness-ui/harness-run-graph-mini.stories.spec.ts`; states: compact summary states |
| `HarnessProjectsPage` | `src/harness-ui/projects/harness-projects-page.component.ts` | `ngx-decaf-harness-projects-page` | story + companion spec: `src/stories/harness-ui/harness-projects-page.stories.ts`, `src/stories/harness-ui/harness-projects-page.stories.spec.ts`; states: cards, selection, create/edit, scoped panels |
| `HarnessProjectSettings` | `src/harness-ui/projects/harness-project-settings.component.ts` | `ngx-decaf-harness-project-settings` | story + companion spec: `src/stories/harness-ui/harness-project-settings.stories.ts`, `src/stories/harness-ui/harness-project-settings.stories.spec.ts`; states: settings form states/save |
| `HarnessScopedCredentialsComponent` | `src/harness-ui/projects/harness-scoped-credentials.component.ts` | `ngx-decaf-harness-scoped-credentials` | story + companion spec: `src/stories/harness-ui/harness-scoped-credentials.stories.ts`, `src/stories/harness-ui/harness-scoped-credentials.stories.spec.ts`; states: scope kind/id, bindings list/empty/error |
| `HarnessScopedIntegrationsComponent` | `src/harness-ui/projects/harness-scoped-integrations.component.ts` | `ngx-decaf-harness-scoped-integrations` | story + companion spec: `src/stories/harness-ui/harness-scoped-integrations.stories.ts`, `src/stories/harness-ui/harness-scoped-integrations.stories.spec.ts`; states: scope kind/id, bindings states |
| `HarnessIntegrationsPage` | `src/harness-ui/integrations/harness-integrations.page.ts` | `ngx-decaf-harness-integrations-page` | story + companion spec: `src/stories/harness-ui/harness-integrations-page.stories.ts`, `src/stories/harness-ui/harness-integrations-page.stories.spec.ts`; states: integrations + scoped credentials/integrations bindings |

### Wave 7 - S7: Harness API-backed page stories II (P1)

- **Depends on:** Wave 3; disjoint files, may run parallel with Waves 4, 5 and 6 after Wave 3.
- **Artifact:** 8 story files + 8 companion specs under the package folders listed below; each story uses `getStoryMeta`/`darkModeTemplate`, the canonical story set and every component input/output/state noted below.
- **Size:** 8 stories + 8 companion specs (16 new files), one implementer review round.
- **Done check:** `npm run test:fast -- --include='stories/harness-ui/harness-workflow-canvas.stories.spec.ts' --include='stories/harness-ui/harness-workspaces-page.stories.spec.ts' --include='stories/harness-ui/harness-workspace-files-tab.stories.spec.ts' --include='stories/harness-ui/harness-workspace-session-page.stories.spec.ts' --include='stories/harness-ui/harness-agent-hierarchy-page.stories.spec.ts' --include='stories/harness-ui/harness-agent-library.stories.spec.ts' --include='stories/harness-ui/harness-agent-test-bench.stories.spec.ts' --include='stories/harness-ui/harness-agentic-run-page.stories.spec.ts' --filter='Storybook contract'` exits 0; `npm run storybook:build` exits 0 and `dist/storybook/for-angular/index.json` has one entry per new story file; typecheck and lint gates exit 0.

| Component | Source file | Selector | Deliverable |
| --- | --- | --- | --- |
| `HarnessWorkflowCanvas` | `src/harness-ui/workflow/harness-workflow-canvas.component.ts` | `ngx-decaf-harness-workflow-canvas` | story + companion spec: `src/stories/harness-ui/harness-workflow-canvas.stories.ts`, `src/stories/harness-ui/harness-workflow-canvas.stories.spec.ts`; states: palette/inspector/canvas, auto-load/localStorage, add/select/scroll, run/validation |
| `HarnessWorkspacesPage` | `src/harness-ui/workspaces/harness-workspaces-page.component.ts` | `ngx-decaf-harness-workspaces-page` | story + companion spec: `src/stories/harness-ui/harness-workspaces-page.stories.ts`, `src/stories/harness-ui/harness-workspaces-page.stories.spec.ts`; states: workspaces, files tab, preview, session/terminal |
| `HarnessWorkspaceFilesTab` | `src/harness-ui/workspaces/harness-workspace-files-tab.component.ts` | `ngx-decaf-harness-workspace-files-tab` | story + companion spec: `src/stories/harness-ui/harness-workspace-files-tab.stories.ts`, `src/stories/harness-ui/harness-workspace-files-tab.stories.spec.ts`; states: tree/list, fileSelected, loading/empty/error |
| `HarnessWorkspaceSessionPage` | `src/harness-ui/workspaces/harness-workspace-session.page.ts` | `ngx-decaf-harness-workspace-session` | story + companion spec: `src/stories/harness-ui/harness-workspace-session-page.stories.ts`, `src/stories/harness-ui/harness-workspace-session-page.stories.spec.ts`; states: session activities, run graph, terminal interactions |
| `HarnessAgentHierarchyPage` | `src/harness-ui/studio/harness-agent-hierarchy.page.ts` | `ngx-decaf-harness-agent-hierarchy` | story + companion spec: `src/stories/harness-ui/harness-agent-hierarchy-page.stories.ts`, `src/stories/harness-ui/harness-agent-hierarchy-page.stories.spec.ts`; states: node/graph modes, side panel, add/reorder/validation |
| `HarnessAgentLibrary` | `src/harness-ui/studio/harness-agent-library.component.ts` | `ngx-decaf-harness-agent-library` | story + companion spec: `src/stories/harness-ui/harness-agent-library.stories.ts`, `src/stories/harness-ui/harness-agent-library.stories.spec.ts`; states: list/empty/selection states |
| `HarnessAgentTestBench` | `src/harness-ui/studio/harness-agent-test-bench.component.ts` | `ngx-decaf-harness-agent-test-bench` | story + companion spec: `src/stories/harness-ui/harness-agent-test-bench.stories.ts`, `src/stories/harness-ui/harness-agent-test-bench.stories.spec.ts`; states: prompt/run/result states |
| `HarnessAgenticRunPage` | `src/harness-ui/studio/harness-agentic-run.page.ts` | `ngx-decaf-harness-agentic-run` | story + companion spec: `src/stories/harness-ui/harness-agentic-run-page.stories.ts`, `src/stories/harness-ui/harness-agentic-run-page.stories.spec.ts`; states: stream frames, budget/usage, session/hierarchy |

### Wave 8 - S8: Graph weak upgrade, files leftovers and gen-ui engine stories I (P1)

- **Depends on:** none; disjoint files from Waves 1-9, may run parallel with them (gate calls serialize).
- **Artifact:** 7 story files + 7 companion specs under the package folders listed below; each story uses `getStoryMeta`/`darkModeTemplate`, the canonical story set and every component input/output/state noted below.
- **Size:** 7 stories + 7 companion specs (14 new files), one implementer review round.
- **Done check:** `npm run test:fast -- --include='stories/diagrams/graph-templates-gallery.stories.spec.ts' --include='stories/files/at-file-dock.stories.spec.ts' --include='stories/files/at-file-picker.stories.spec.ts' --include='stories/gen-ui/genui-diagram.stories.spec.ts' --include='stories/gen-ui/genui-echart.stories.spec.ts' --include='stories/gen-ui/genui-map.stories.spec.ts' --include='stories/gen-ui/genui-mermaid.stories.spec.ts' --filter='Storybook contract'` exits 0; `npm run storybook:build` exits 0 and `dist/storybook/for-angular/index.json` has one entry per new story file; typecheck and lint gates exit 0.

| Component | Source file | Selector | Deliverable |
| --- | --- | --- | --- |
| `GraphTemplatesGalleryComponent` | `src/diagrams/components/graph/components/graph-templates-gallery/graph-templates-gallery.component.ts` | `ngx-decaf-graph-templates-gallery` | upgrade weak story → direct story + companion spec: `src/stories/diagrams/graph-templates-gallery.stories.ts`, `src/stories/diagrams/graph-templates-gallery.stories.spec.ts`; states: open dialog, template list, templateSelected/importRequested/dismissed outputs |
| `AtFileDockComponent` | `src/files/components/at-file-dock/at-file-dock.component.ts` | `ngx-decaf-at-file-dock` | upgrade weak story → direct story + companion spec: `src/stories/files/at-file-dock.stories.ts`, `src/stories/files/at-file-dock.stories.spec.ts`; states: draft tokens, remove/open outputs, disabled |
| `AtFilePickerComponent` | `src/files/components/at-file-picker/at-file-picker.component.ts` | `ngx-decaf-at-file-picker` | story + companion spec: `src/stories/files/at-file-picker.stories.ts`, `src/stories/files/at-file-picker.stories.spec.ts`; states: files/query/loading/truncated/disabled states, pick output |
| `GenuiDiagramComponent` | `src/gen-ui/components/engines/genui-diagram.component.ts` | `ngx-decaf-genui-diagram` | story + companion spec: `src/stories/gen-ui/genui-diagram.stories.ts`, `src/stories/gen-ui/genui-diagram.stories.spec.ts`; states: engine states (render/error/loading) |
| `GenuiEchartComponent` | `src/gen-ui/components/engines/genui-echart.component.ts` | `ngx-decaf-genui-echart` | story + companion spec: `src/stories/gen-ui/genui-echart.stories.ts`, `src/stories/gen-ui/genui-echart.stories.spec.ts`; states: presets/options/dispose |
| `GenuiMapComponent` | `src/gen-ui/components/engines/genui-map.component.ts` | `ngx-decaf-genui-map` | story + companion spec: `src/stories/gen-ui/genui-map.stories.ts`, `src/stories/gen-ui/genui-map.stories.spec.ts`; states: markers/empty/error |
| `GenuiMermaidComponent` | `src/gen-ui/components/engines/genui-mermaid.component.ts` | `ngx-decaf-genui-mermaid` | story + companion spec: `src/stories/gen-ui/genui-mermaid.stories.ts`, `src/stories/gen-ui/genui-mermaid.stories.spec.ts`; states: render/error/loading |

### Wave 9 - S9: Gen-ui engine, fence and panel-dock stories II (P1)

- **Depends on:** none; disjoint files from Waves 1-8, may run parallel with them (gate calls serialize).
- **Artifact:** 6 story files + 6 companion specs under the package folders listed below; each story uses `getStoryMeta`/`darkModeTemplate`, the canonical story set and every component input/output/state noted below.
- **Size:** 6 stories + 6 companion specs (12 new files), one implementer review round.
- **Done check:** `npm run test:fast -- --include='stories/gen-ui/genui-plot.stories.spec.ts' --include='stories/gen-ui/genui-scene3d.stories.spec.ts' --include='stories/gen-ui/genui-svg.stories.spec.ts' --include='stories/gen-ui/genui-visual.stories.spec.ts' --include='stories/gen-ui/genui-fence.stories.spec.ts' --include='stories/gen-ui/genui-panel-dock.stories.spec.ts' --filter='Storybook contract'` exits 0; `npm run storybook:build` exits 0 and `dist/storybook/for-angular/index.json` has one entry per new story file; typecheck and lint gates exit 0.

| Component | Source file | Selector | Deliverable |
| --- | --- | --- | --- |
| `GenuiPlotComponent` | `src/gen-ui/components/engines/genui-plot.component.ts` | `ngx-decaf-genui-plot` | story + companion spec: `src/stories/gen-ui/genui-plot.stories.ts`, `src/stories/gen-ui/genui-plot.stories.spec.ts`; states: datasets/axes |
| `GenuiScene3dComponent` | `src/gen-ui/components/engines/genui-scene3d.component.ts` | `ngx-decaf-genui-scene3d` | story + companion spec: `src/stories/gen-ui/genui-scene3d.stories.ts`, `src/stories/gen-ui/genui-scene3d.stories.spec.ts`; states: scene states/error |
| `GenuiSvgComponent` | `src/gen-ui/components/engines/genui-svg.component.ts` | `ngx-decaf-genui-svg` | story + companion spec: `src/stories/gen-ui/genui-svg.stories.ts`, `src/stories/gen-ui/genui-svg.stories.spec.ts`; states: sanitize/error states |
| `GenuiVisualComponent` | `src/gen-ui/components/engines/genui-visual.component.ts` | `ngx-decaf-genui-visual` | story + companion spec: `src/stories/gen-ui/genui-visual.stories.ts`, `src/stories/gen-ui/genui-visual.stories.spec.ts`; states: visual document states |
| `GenuiFenceComponent` | `src/gen-ui/components/genui-fence/genui-fence.component.ts` | `ngx-decaf-genui-fence` | story + companion spec: `src/stories/gen-ui/genui-fence.stories.ts`, `src/stories/gen-ui/genui-fence.stories.spec.ts`; states: plain/genui fence splitting states |
| `GenuiPanelDockComponent` | `src/gen-ui/components/genui-panel-dock/genui-panel-dock.component.ts` | `ngx-decaf-genui-panel-dock` | story + companion spec: `src/stories/gen-ui/genui-panel-dock.stories.ts`, `src/stories/gen-ui/genui-panel-dock.stories.spec.ts`; states: dock panel open/close/tabs |

### Wave 10 - S10: Demo pages: top 10 #1-#4 plus FeatureFlags baseline (P1)

- **Depends on:** Waves 2, 6 and 7 (host-component stories); shared AppRoutes/i18n files: page Waves 10-14 run sequentially.
- **Artifact:** 4 demo pages + 4 page specs + route/menu/i18n entries, plus baseline verification of existing `/feature-flags`; `src/app/AppRoutes.ts` adds the `harness` group with the first 4 children, `en.json`/`pt.json` add `menu.harness.label` and the 4 page keys.
- **Size:** 4 demo pages + 4 page specs + route/menu/i18n entries + existing FeatureFlags baseline spec, one implementer review round.
- **Done check:** `npm run test:app -- --include='app/pages/harness/workflow-canvas/workflow-canvas.page.spec.ts' --include='app/pages/harness/agent-hierarchy/agent-hierarchy.page.spec.ts' --include='app/pages/harness/workspaces/workspaces.page.spec.ts' --include='app/pages/harness/board/board.page.spec.ts' --include='app/pages/feature-flags/feature-flags.page.spec.ts' --filter='Page contract'` exits 0; `/harness/workflow-canvas, /harness/agent-hierarchy, /harness/workspaces, /harness/board` route specs render and FeatureFlags baseline stays green; typecheck and lint gates exit 0.

| Full route | Page files | Page class / selector | Hosted components (selectors) | Menu / i18n key | States covered | Depends on |
| --- | --- | --- | --- | --- | --- | --- |
| `/harness/workflow-canvas` | `src/app/pages/harness/workflow-canvas/workflow-canvas.page.ts`, `src/app/pages/harness/workflow-canvas/workflow-canvas.page.html`, `src/app/pages/harness/workflow-canvas/workflow-canvas.page.scss`, `src/app/pages/harness/workflow-canvas/workflow-canvas.page.spec.ts` | `WorkflowCanvasPage` / `app-workflow-canvas-page` | `HarnessWorkflowCanvas` (`ngx-decaf-harness-workflow-canvas`) | `menu.harness.workflowCanvas` | workflow builder: add blocks from the palette, inspect, select/scroll, save/validate/run, localStorage auto-load | Wave 7 |
| `/harness/agent-hierarchy` | `src/app/pages/harness/agent-hierarchy/agent-hierarchy.page.ts`, `src/app/pages/harness/agent-hierarchy/agent-hierarchy.page.html`, `src/app/pages/harness/agent-hierarchy/agent-hierarchy.page.scss`, `src/app/pages/harness/agent-hierarchy/agent-hierarchy.page.spec.ts` | `AgentHierarchyPage` / `app-agent-hierarchy-page` | `HarnessAgentHierarchyPage` (`ngx-decaf-harness-agent-hierarchy`) | `menu.harness.agentHierarchy` | node/graph modes, side panel, add/reorder, validation issues | Wave 7 |
| `/harness/workspaces` | `src/app/pages/harness/workspaces/workspaces.page.ts`, `src/app/pages/harness/workspaces/workspaces.page.html`, `src/app/pages/harness/workspaces/workspaces.page.scss`, `src/app/pages/harness/workspaces/workspaces.page.spec.ts` | `WorkspacesPage` / `app-workspaces-page` | `HarnessWorkspacesPage` (`ngx-decaf-harness-workspaces-page`) | `menu.harness.workspaces` | workspaces list, files tab, file preview, session/terminal flow | Wave 2, Wave 7 |
| `/harness/board` | `src/app/pages/harness/board/board.page.ts`, `src/app/pages/harness/board/board.page.html`, `src/app/pages/harness/board/board.page.scss`, `src/app/pages/harness/board/board.page.spec.ts` | `BoardPage` / `app-board-page` | `HarnessBoardPage` (`ngx-decaf-harness-board-page`) | `menu.harness.board` | board columns, task drawer, intake/decompose | Wave 6 |
| `/feature-flags` (existing baseline) | `src/app/pages/feature-flags/feature-flags.page.ts` (existing) | `FeatureFlagsPage` / `app-feature-flags-page` | none new | `menu.features.featureFlags` (existing) | existing demo page + existing page spec; no story by design | none |

### Wave 11 - S11: Demo pages: top 10 #5-#7 (P1)

- **Depends on:** Waves 4, 6 and 7; shared AppRoutes/i18n files: sequential after Wave 10.
- **Artifact:** 3 demo pages + 3 page specs + route/menu/i18n entries in the `harness` group; hosted components listed below; fake API data is deterministic per page.
- **Size:** 3 demo pages + 3 page specs + route/menu/i18n entries; 7 page-candidate components hosted, one implementer review round.
- **Done check:** `npm run test:app -- --include='app/pages/harness/projects/projects.page.spec.ts' --include='app/pages/harness/providers/providers.page.spec.ts' --include='app/pages/harness/agentic-run/agentic-run.page.spec.ts' --filter='Page contract'` exits 0; each added route renders its page selector from the harness menu; typecheck and lint gates exit 0.

| Full route | Page files | Page class / selector | Hosted components (selectors) | Menu / i18n key | States covered | Depends on |
| --- | --- | --- | --- | --- | --- | --- |
| `/harness/projects` | `src/app/pages/harness/projects/projects.page.ts`, `src/app/pages/harness/projects/projects.page.html`, `src/app/pages/harness/projects/projects.page.scss`, `src/app/pages/harness/projects/projects.page.spec.ts` | `ProjectsPage` / `app-projects-page` | `HarnessProjectsPage` (`ngx-decaf-harness-projects-page`); `HarnessProjectSettings` (`ngx-decaf-harness-project-settings`); `HarnessScopedCredentialsComponent` (`ngx-decaf-harness-scoped-credentials`); `HarnessScopedIntegrationsComponent` (`ngx-decaf-harness-scoped-integrations`) | `menu.harness.projects` | project cards, settings, scoped credential/integration panels | Wave 6 |
| `/harness/providers` | `src/app/pages/harness/providers/providers.page.ts`, `src/app/pages/harness/providers/providers.page.html`, `src/app/pages/harness/providers/providers.page.scss`, `src/app/pages/harness/providers/providers.page.spec.ts` | `ProvidersPage` / `app-providers-page` | `HarnessProvidersPage` (`ngx-decaf-harness-providers-page`); `HarnessProviderManagerComponent` (`ngx-decaf-harness-provider-manager`) | `menu.harness.providers` | catalog/health/usage/budget, manager create/edit/delete, validation, credential references | Wave 4 |
| `/harness/agentic-run` | `src/app/pages/harness/agentic-run/agentic-run.page.ts`, `src/app/pages/harness/agentic-run/agentic-run.page.html`, `src/app/pages/harness/agentic-run/agentic-run.page.scss`, `src/app/pages/harness/agentic-run/agentic-run.page.spec.ts` | `AgenticRunPage` / `app-agentic-run-page` | `HarnessAgenticRunPage` (`ngx-decaf-harness-agentic-run`) | `menu.harness.agenticRun` | streaming run frames, budget/usage meters, cancel, session/hierarchy wiring | Wave 7 |

### Wave 12 - S12: Demo pages: top 10 #8-#10 (P1)

- **Depends on:** Waves 1, 4 and 6; shared AppRoutes/i18n files: sequential after Wave 11.
- **Artifact:** 3 demo pages + 3 page specs + route/menu/i18n entries in the `harness` group; hosted components listed below; fake API data is deterministic per page.
- **Size:** 3 demo pages + 3 page specs + route/menu/i18n entries; 6 page-candidate components hosted, one implementer review round.
- **Done check:** `npm run test:app -- --include='app/pages/harness/prompt-eval/prompt-eval.page.spec.ts' --include='app/pages/harness/integrations/integrations.page.spec.ts' --include='app/pages/harness/dsw-workspace/dsw-workspace.page.spec.ts' --filter='Page contract'` exits 0; each added route renders its page selector from the harness menu; typecheck and lint gates exit 0.

| Full route | Page files | Page class / selector | Hosted components (selectors) | Menu / i18n key | States covered | Depends on |
| --- | --- | --- | --- | --- | --- | --- |
| `/harness/prompt-eval` | `src/app/pages/harness/prompt-eval/prompt-eval.page.ts`, `src/app/pages/harness/prompt-eval/prompt-eval.page.html`, `src/app/pages/harness/prompt-eval/prompt-eval.page.scss`, `src/app/pages/harness/prompt-eval/prompt-eval.page.spec.ts` | `PromptEvalPage` / `app-prompt-eval-page` | `HarnessPromptEvalPage` (`ngx-decaf-harness-prompt-eval-page`) | `menu.harness.promptEval` | prompt variants, models/graders, run comparison, per-case detail | Wave 4 |
| `/harness/integrations` | `src/app/pages/harness/integrations/integrations.page.ts`, `src/app/pages/harness/integrations/integrations.page.html`, `src/app/pages/harness/integrations/integrations.page.scss`, `src/app/pages/harness/integrations/integrations.page.spec.ts` | `IntegrationsPage` / `app-integrations-page` | `HarnessIntegrationsPage` (`ngx-decaf-harness-integrations-page`) | `menu.harness.integrations` | scoped credential and integration bindings CRUD | Wave 6 |
| `/harness/dsw-workspace` | `src/app/pages/harness/dsw-workspace/dsw-workspace.page.ts`, `src/app/pages/harness/dsw-workspace/dsw-workspace.page.html`, `src/app/pages/harness/dsw-workspace/dsw-workspace.page.scss`, `src/app/pages/harness/dsw-workspace/dsw-workspace.page.spec.ts` | `DswWorkspacePage` / `app-dsw-workspace-page` | `DcfDswSidebarComponent` (`ngx-decaf-dsw-sidebar`); `DcfDswSessionHeaderComponent` (`ngx-decaf-dsw-session-header`); `DcfDswComposerShellComponent` (`ngx-decaf-dsw-composer-shell`); `DcfDswSettingsDrawerComponent` (`ngx-decaf-dsw-settings-drawer`) | `menu.harness.dswWorkspace` | composed agent workspace shell: sidebar collapse/plugins, session header status/menu, composer draft/running/permissions/notice/slots, settings drawer open/close/Escape/renderer models/empty | Wave 1 |

### Wave 13 - S13: Demo pages: next tier #1-#4 (P1)

- **Depends on:** Waves 2, 5 and 7; shared AppRoutes/i18n files: sequential after Wave 12.
- **Artifact:** 4 demo pages + 4 page specs + route/menu/i18n entries in the `harness` group; hosted components listed below; fake API data is deterministic per page.
- **Size:** 4 demo pages + 4 page specs + route/menu/i18n entries; 4 page-candidate components hosted, one implementer review round.
- **Done check:** `npm run test:app -- --include='app/pages/harness/command-palette/command-palette.page.spec.ts' --include='app/pages/harness/memory-skills/memory-skills.page.spec.ts' --include='app/pages/harness/workspace-session/workspace-session.page.spec.ts' --include='app/pages/harness/recovery/recovery.page.spec.ts' --filter='Page contract'` exits 0; each added route renders its page selector from the harness menu; typecheck and lint gates exit 0.

| Full route | Page files | Page class / selector | Hosted components (selectors) | Menu / i18n key | States covered | Depends on |
| --- | --- | --- | --- | --- | --- | --- |
| `/harness/command-palette` | `src/app/pages/harness/command-palette/command-palette.page.ts`, `src/app/pages/harness/command-palette/command-palette.page.html`, `src/app/pages/harness/command-palette/command-palette.page.scss`, `src/app/pages/harness/command-palette/command-palette.page.spec.ts` | `CommandPalettePage` / `app-command-palette-page` | `HarnessCommandPaletteComponent` (`ngx-decaf-harness-command-palette`) | `menu.harness.commandPalette` | trigger shortcut opens overlay, fuzzy filter, keyboard navigation, commandSelected/dismissed | Wave 5 |
| `/harness/memory-skills` | `src/app/pages/harness/memory-skills/memory-skills.page.ts`, `src/app/pages/harness/memory-skills/memory-skills.page.html`, `src/app/pages/harness/memory-skills/memory-skills.page.scss`, `src/app/pages/harness/memory-skills/memory-skills.page.spec.ts` | `MemorySkillsPage` / `app-memory-skills-page` | `HarnessMemorySkillsComponent` (`ngx-decaf-harness-memory-skills`) | `menu.harness.memorySkills` | available/skills/links/settings/history, busy/error, apply/undo | Wave 5 |
| `/harness/workspace-session` | `src/app/pages/harness/workspace-session/workspace-session.page.ts`, `src/app/pages/harness/workspace-session/workspace-session.page.html`, `src/app/pages/harness/workspace-session/workspace-session.page.scss`, `src/app/pages/harness/workspace-session/workspace-session.page.spec.ts` | `WorkspaceSessionPage` / `app-workspace-session-page` | `HarnessWorkspaceSessionPage` (`ngx-decaf-harness-workspace-session-page`) | `menu.harness.workspaceSession` | session activities, mini run graph, terminal interactions through fake API | Wave 7 |
| `/harness/recovery` | `src/app/pages/harness/recovery/recovery.page.ts`, `src/app/pages/harness/recovery/recovery.page.html`, `src/app/pages/harness/recovery/recovery.page.scss`, `src/app/pages/harness/recovery/recovery.page.spec.ts` | `RecoveryPage` / `app-recovery-page` | `HarnessRecoveryCardComponent` (`ngx-decaf-harness-recovery-card`) | `menu.harness.recovery` | resume/dismiss/resumeAll/dismissAll/ack, busy/error and partial-failure states | Wave 2 |

### Wave 14 - S14: Demo pages: next tier #5-#8 (P1)

- **Depends on:** Waves 4 and 5; shared AppRoutes/i18n files: sequential after Wave 13.
- **Artifact:** 4 demo pages + 4 page specs + route/menu/i18n entries in the `harness` group; hosted components listed below; fake API data is deterministic per page.
- **Size:** 4 demo pages + 4 page specs + route/menu/i18n entries; 4 page-candidate components hosted, one implementer review round.
- **Done check:** `npm run test:app -- --include='app/pages/harness/runners/runners.page.spec.ts' --include='app/pages/harness/evals/evals.page.spec.ts' --include='app/pages/harness/eval-run/eval-run.page.spec.ts' --include='app/pages/harness/eval-results/eval-results.page.spec.ts' --filter='Page contract'` exits 0; each added route renders its page selector from the harness menu; typecheck and lint gates exit 0.

| Full route | Page files | Page class / selector | Hosted components (selectors) | Menu / i18n key | States covered | Depends on |
| --- | --- | --- | --- | --- | --- | --- |
| `/harness/runners` | `src/app/pages/harness/runners/runners.page.ts`, `src/app/pages/harness/runners/runners.page.html`, `src/app/pages/harness/runners/runners.page.scss`, `src/app/pages/harness/runners/runners.page.spec.ts` | `RunnersPage` / `app-runners-page` | `HarnessRunnersPage` (`ngx-decaf-harness-runners-page`) | `menu.harness.runners` | catalog/runners/snapshot/loading/error/pending, register/assign runner | Wave 4 |
| `/harness/evals` | `src/app/pages/harness/evals/evals.page.ts`, `src/app/pages/harness/evals/evals.page.html`, `src/app/pages/harness/evals/evals.page.scss`, `src/app/pages/harness/evals/evals.page.spec.ts` | `EvalsPage` / `app-evals-page` | `HarnessEvalsPage` (`ngx-decaf-harness-evals-page`) | `menu.harness.evals` | suites/runs tabs, search, new/duplicate suite, open run | Wave 4 |
| `/harness/eval-run` | `src/app/pages/harness/eval-run/eval-run.page.ts`, `src/app/pages/harness/eval-run/eval-run.page.html`, `src/app/pages/harness/eval-run/eval-run.page.scss`, `src/app/pages/harness/eval-run/eval-run.page.spec.ts` | `EvalRunPage` / `app-eval-run-page` | `HarnessEvalRunPage` (`ngx-decaf-harness-eval-run-page`) | `menu.harness.evalRun` | run progress, stop, rerun failed, open results | Wave 4 |
| `/harness/eval-results` | `src/app/pages/harness/eval-results/eval-results.page.ts`, `src/app/pages/harness/eval-results/eval-results.page.html`, `src/app/pages/harness/eval-results/eval-results.page.scss`, `src/app/pages/harness/eval-results/eval-results.page.spec.ts` | `EvalResultsPage` / `app-eval-results-page` | `HarnessEvalResultsPage` (`ngx-decaf-harness-eval-results-page`) | `menu.harness.evalResults` | comparison/report/promote/openCase | Wave 4 |

## Criteria

### S1: Roadmap invariants and Wave 1 - agent leaf and DSW shell stories (P1)

The roadmap orders delivery by dependency and value and keeps every coverage obligation in exactly one wave.

**Acceptance Criteria**

1. The system SHALL deliver Waves 1 through 14 in the order and dependency graph of `## Roadmap`, with Wave 3 before any harness page story and Waves 10-14 after their host-component story waves.
2. The system SHALL map each of the 59 storyless components, 2 weak components and 22 page-candidate components to exactly one wave in the `## Coverage` table of `checks.md`, with no unproven cell.
3. The system SHALL add the six Wave 1 stories under `src/stories/agent/` (one per component listed in Wave 1) and one companion `src/stories/agent/<slug>.stories.spec.ts` per story, using the component selectors in the Wave 1 table.
4. WHEN Wave 1 ends THEN `npm run storybook:build` SHALL exit 0 and `dist/storybook/for-angular/index.json` SHALL contain one story entry per Wave 1 story file.
5. WHEN the Wave 1 companion specs run THEN they SHALL exit 0, asserting meta, component, exported stories and args, and the typecheck and lint gates SHALL exit 0.

### S2: Wave 2 - harness pure leaf and control stories (P1)

Twelve harness leaf/control stories land flat in `src/stories/harness-ui/` without backend dependency.

**Acceptance Criteria**

6. The system SHALL add the twelve Wave 2 story files and twelve companion specs under `src/stories/harness-ui/` for the components, files and selectors in the Wave 2 table.
7. WHEN Wave 2 ends THEN the Wave 2 scoped tests and `npm run storybook:build` SHALL exit 0 with one index entry per new story file.

### S3: Wave 3 - story-side harness fake API data (P1)

Rich deterministic harness fake data exists before any harness page story.

**Acceptance Criteria**

8. The system SHALL add `src/stories/utils/harness-story-data.ts` and `src/stories/utils/harness-story-data.spec.ts`; the helper SHALL export deterministic rich `HarnessUiApi` data, input presets and `harnessStoryProviders` and SHALL import no vitest or test-only module.
9. WHEN the Wave 3 spec runs THEN it SHALL exit 0 and the typecheck and lint gates SHALL exit 0.

### S4: Wave 4 - harness pure page stories I (P1)

Seven pure-input harness page stories land after the story-data wave.

**Acceptance Criteria**

10. The system SHALL add the seven Wave 4 story files and seven companion specs under `src/stories/harness-ui/` for the components, files and selectors in the Wave 4 table.
11. WHEN Wave 4 ends THEN the Wave 4 scoped tests and `npm run storybook:build` SHALL exit 0 with one index entry per new story file.

### S5: Wave 5 - harness shell and remaining pure stories II (P1)

Six remaining pure harness stories, including the shell layout story, land in the same folder.

**Acceptance Criteria**

12. The system SHALL add the six Wave 5 story files and six companion specs under `src/stories/harness-ui/` for the components, files and selectors in the Wave 5 table.
13. WHEN Wave 5 ends THEN the Wave 5 scoped tests and `npm run storybook:build` SHALL exit 0 with one index entry per new story file.

### S6: Wave 6 - harness API-backed page stories I (P1)

Eight API-backed harness stories consume the Wave 3 helper.

**Acceptance Criteria**

14. The system SHALL add the eight Wave 6 story files and eight companion specs under `src/stories/harness-ui/`, each providing the deterministic rich `HarnessUiApi` data from Wave 3, for the components, files and selectors in the Wave 6 table.
15. WHEN Wave 6 ends THEN the Wave 6 scoped tests and `npm run storybook:build` SHALL exit 0 with one index entry per new story file.

### S7: Wave 7 - harness API-backed page stories II (P1)

Eight remaining API-backed harness stories consume the same Wave 3 helper.

**Acceptance Criteria**

16. The system SHALL add the eight Wave 7 story files and eight companion specs under `src/stories/harness-ui/`, each providing the deterministic rich `HarnessUiApi` data from Wave 3, for the components, files and selectors in the Wave 7 table.
17. WHEN Wave 7 ends THEN the Wave 7 scoped tests and `npm run storybook:build` SHALL exit 0 with one index entry per new story file.

### S8: Wave 8 - graph weak upgrade, files leftovers and gen-ui engine stories I (P1)

The two weak stories become direct stories and the first gen-ui engines gain stories.

**Acceptance Criteria**

18. The system SHALL upgrade `GraphTemplatesGalleryComponent` to a direct open-dialog story and `AtFileDockComponent` to a direct draft-state story, add `AtFilePickerComponent`, and add the four Wave 8 gen-ui stories, each with its companion spec, under the package folders in the Wave 8 table.
19. WHEN Wave 8 ends THEN the Wave 8 scoped tests and `npm run storybook:build` SHALL exit 0 with one index entry per new story file.

### S9: Wave 9 - gen-ui engine, fence and panel-dock stories II (P1)

The remaining six gen-ui components gain direct stories.

**Acceptance Criteria**

20. The system SHALL add the six Wave 9 story files and six companion specs under `src/stories/gen-ui/` for the components, files and selectors in the Wave 9 table.
21. WHEN Wave 9 ends THEN the Wave 9 scoped tests and `npm run storybook:build` SHALL exit 0 with one index entry per new story file.

### S10: Wave 10 - demo pages top 10 #1-#4 and FeatureFlags baseline (P1)

The highest-value harness demo pages open under `/harness`, with the existing FeatureFlags page kept as baseline.

**Acceptance Criteria**

22. The system SHALL add the four Wave 10 demo pages, page specs and `/harness/...` routes with `menu.harness.*` keys in both `en.json` and `pt.json`, hosting the components in the Wave 10 page table through the relative imports and page contract in `## Interface`.
23. The system SHALL keep existing `FeatureFlagsPage` at `/feature-flags` with no story by design and SHALL run its existing spec as the Wave 10 baseline.
24. WHEN Wave 10 ends THEN the Wave 10 scoped app specs SHALL exit 0, each page selector SHALL render at its route, and the typecheck and lint gates SHALL exit 0.

### S11: Wave 11 - demo pages top 10 #5-#7 (P1)

Projects, providers and agentic-run demo pages land sequentially.

**Acceptance Criteria**

25. The system SHALL add the three Wave 11 demo pages, page specs and `/harness/...` routes with `menu.harness.*` keys in both catalogs, hosting the components in the Wave 11 page table through the Wave 10 page contract.
26. WHEN Wave 11 ends THEN the Wave 11 scoped app specs SHALL exit 0, each page selector SHALL render at its route, and the typecheck and lint gates SHALL exit 0.

### S12: Wave 12 - demo pages top 10 #8-#10 (P1)

Prompt-eval, integrations and the composed DSW workspace shell land sequentially.

**Acceptance Criteria**

27. The system SHALL add the three Wave 12 demo pages, page specs and `/harness/...` routes with `menu.harness.*` keys in both catalogs, hosting the components in the Wave 12 page table through the Wave 10 page contract.
28. WHEN Wave 12 ends THEN the Wave 12 scoped app specs SHALL exit 0, each page selector SHALL render at its route, and the typecheck and lint gates SHALL exit 0.

### S13: Wave 13 - demo pages next tier #1-#4 (P1)

Command palette, memory skills, workspace session and recovery demo pages land sequentially.

**Acceptance Criteria**

29. The system SHALL add the four Wave 13 demo pages, page specs and `/harness/...` routes with `menu.harness.*` keys in both catalogs, hosting the components in the Wave 13 page table through the Wave 10 page contract.
30. WHEN Wave 13 ends THEN the Wave 13 scoped app specs SHALL exit 0, each page selector SHALL render at its route, and the typecheck and lint gates SHALL exit 0.

### S14: Wave 14 - demo pages next tier #5-#8 (P1)

Runners and the evals trio demo pages complete the roadmap sequentially.

**Acceptance Criteria**

31. The system SHALL add the four Wave 14 demo pages, page specs and `/harness/...` routes with `menu.harness.*` keys in both catalogs, hosting the components in the Wave 14 page table through the Wave 10 page contract.
32. WHEN Wave 14 ends THEN the Wave 14 scoped app specs SHALL exit 0, each page selector SHALL render at its route, the typecheck and lint gates SHALL exit 0, and the `## Coverage` table of `checks.md` SHALL remain complete.

## Out of scope

| Excluded | Why |
| --- | --- |
| Writing the stories, companion specs and demo pages in this planning change | This is the roadmap spec only; Waves 1-14 implement them |
| Changing library components under `src/lib`, `src/agent`, `src/harness-ui`, `src/diagrams`, `src/gen-ui`, `src/files`, `src/primitives`, `src/slots` or `src/terminal` | Components are consumed as-is; no product behavior changes |
| Syncing with upstream `for-angular` or adding upstream stories | Local coverage after 2026-11-11 only; upstream sync is separate |
| New demo pages for already-covered components or new stories for `FeatureFlagsPage` | Report's 22 page candidates only; FeatureFlagsPage is a demo-page showcase with no story by design |
| Playwright e2e specs, dependency installs, new budget/test-runner config | Wave gates are scoped package scripts and Storybook build; existing server rule unchanged |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Story location after the story move | Flat in `src/stories/<package>/<slug>.stories.ts` with sibling `*.stories.spec.ts`; lib stories stay loose in `src/stories/` | Repo story skill and Decisions row (2026-12-15); current tree confirms moved files | y |
| Coverage mapping for page candidates | Each component maps to one story/upgrade wave and each page candidate maps to one demo-page wave; the two tables in `checks.md` are separate joins | Owner prompt orders stories before demo pages; a page candidate necessarily has both artifacts and each obligation appears once | n |
| FeatureFlagsPage in the report's 59 storyless list | Map to Wave 10 as baseline verification only; no story created | Report notes demo page is its showcase; prompt requires all 59 mapped | n |
| Page location and route group | 18 pages under `src/app/pages/harness/<slug>/`, lazy routes in a new `/harness` parent group, `menu.harness.*` labels | Existing `AppRoutes.ts` has no harness route; follows decaf-angular-pages conventions | n |
| Demo-page fake API source | Pages use pure `createHarnessApi()` and builders from `src/harness-ui/testing/harness-fixtures.ts` with page-local rich overrides | `harness-ui-testing.ts` imports vitest/axe and cannot ship in app runtime; framework-agnostic fake already exists | n |
| Rich story data helper location | `src/stories/utils/harness-story-data.ts` with a spec in the same folder | Repo story skill keeps shared helpers in `src/stories/` and `src/stories/utils/`; no vitest import | n |
| Wave prompts | Only first-wave implementer and reviewer prompts are written now | Owner prompt: later-wave prompts are written when each wave starts | y |

**Open questions:** none - all resolved or logged above.

## Sources

- `workdocs/ai/reports/new-components-story-page-coverage-2026-12-15.md` - reference - component inventory, counts, weak stories and page ranking; re-verified against the current tree at `b35cdfe9` after the `src/stories/<package>/` move.
- `workdocs/ai/project/instructions.md` Decisions row 2026-12-15 - reference - stories of independent packages live flat in `src/stories/<package>/`, lib stories loose in `src/stories/`.
- `workdocs/ai/skills/decaf-angular-storybook/SKILL.md` - reference - story layout, canonical story set, companion pattern and Storybook build gate.
- `workdocs/ai/skills/decaf-angular-pages/SKILL.md` - reference - page template, route/menu/i18n conventions, relative imports and registration rules.
- `workdocs/ai/skills/decaf-angular-testing/SKILL.md` - reference - scoped test commands, typecheck/lint chain and test rules.
- `workdocs/ai/skills/decaf-angular-component/SKILL.md` - reference - component contracts and story coverage expectations.
- `src/stories/agent/chat-message.stories.ts` and `src/stories/agent/chat-message.stories.spec.ts` - reference - story meta and companion-spec pattern.
- `src/harness-ui/testing/harness-fixtures.ts` - reference - framework-agnostic harness fake API and data builders.
