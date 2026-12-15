# New components stories and pages checks

Build: `./node_modules/.bin/tsc -p tsconfig.app.json --noEmit`; `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit`; `rtk proxy npm run lint`
Plan: `workdocs/ai/specs/features/new-components-stories-and-pages/plan.md`

14 checks in 14 slices · 0 one-way doors · 0 open, of which 0 block

## Checks

### S1 - Agent leaf and DSW shell stories

**C1** - Wave 1 delivers all 6 stories and companion specs, each companion spec asserts meta/component/stories/args, and Storybook builds one index entry per new story file (AC 3-5)
Proof: `npm run test:fast -- --include='stories/agent/chat-reference-text.stories.spec.ts' --include='stories/agent/chat-skill-row.stories.spec.ts' --include='stories/agent/dsw-composer-shell.stories.spec.ts' --include='stories/agent/dsw-session-header.stories.spec.ts' --include='stories/agent/dsw-settings-drawer.stories.spec.ts' --include='stories/agent/dsw-sidebar.stories.spec.ts' --filter='Storybook contract'`
Proof: `npm run storybook:build`
Status: in review — Wave 1 delivered (6 stories + 6 companion specs); gates green, see `reports/wave-01.md`

### S2 - Harness pure leaf and control stories

**C2** - Wave 2 delivers all 12 stories and companion specs, each companion spec asserts meta/component/stories/args, and Storybook builds one index entry per new story file (AC 6-7)
Proof: `npm run test:fast -- --include='stories/harness-ui/harness-file-preview.stories.spec.ts' --include='stories/harness-ui/harness-decisions.stories.spec.ts' --include='stories/harness-ui/harness-plan-table.stories.spec.ts' --include='stories/harness-ui/harness-rewind-confirm.stories.spec.ts' --include='stories/harness-ui/harness-session-activities.stories.spec.ts' --include='stories/harness-ui/harness-recoverable-group.stories.spec.ts' --include='stories/harness-ui/harness-breadcrumb.stories.spec.ts' --include='stories/harness-ui/harness-rail.stories.spec.ts' --include='stories/harness-ui/harness-workspace-picker.stories.spec.ts' --include='stories/harness-ui/harness-block-palette.stories.spec.ts' --include='stories/harness-ui/harness-block-inspector.stories.spec.ts' --include='stories/harness-ui/harness-recovery-card.stories.spec.ts' --filter='Storybook contract'`
Proof: `npm run storybook:build`

### S3 - Story-side harness fake-API data

**C3** - The story-side harness data helper exists, exports deterministic rich `HarnessUiApi`/presets/providers, and imports no vitest or test-only module (AC 8-9)
Proof: `npm run test:fast -- --include='stories/utils/harness-story-data.spec.ts' --filter='Harness story data'`

### S4 - Harness pure page stories I

**C4** - Wave 4 delivers all 7 stories and companion specs, each companion spec asserts meta/component/stories/args, and Storybook builds one index entry per new story file (AC 10-11)
Proof: `npm run test:fast -- --include='stories/harness-ui/harness-prompt-eval-page.stories.spec.ts' --include='stories/harness-ui/harness-evals-page.stories.spec.ts' --include='stories/harness-ui/harness-eval-run-page.stories.spec.ts' --include='stories/harness-ui/harness-eval-results-page.stories.spec.ts' --include='stories/harness-ui/harness-providers-page.stories.spec.ts' --include='stories/harness-ui/harness-provider-manager.stories.spec.ts' --include='stories/harness-ui/harness-runners-page.stories.spec.ts' --filter='Storybook contract'`
Proof: `npm run storybook:build`

### S5 - Harness shell and remaining pure stories II

**C5** - Wave 5 delivers all 6 stories and companion specs, each companion spec asserts meta/component/stories/args, and Storybook builds one index entry per new story file (AC 12-13)
Proof: `npm run test:fast -- --include='stories/harness-ui/harness-command-palette.stories.spec.ts' --include='stories/harness-ui/harness-memory-skills.stories.spec.ts' --include='stories/harness-ui/harness-shell.stories.spec.ts' --include='stories/harness-ui/harness-agent-editor.stories.spec.ts' --include='stories/harness-ui/harness-cost-attribution-page.stories.spec.ts' --include='stories/harness-ui/harness-usage-page.stories.spec.ts' --filter='Storybook contract'`
Proof: `npm run storybook:build`

### S6 - Harness API-backed page stories I

**C6** - Wave 6 delivers all 8 stories and companion specs, each companion spec asserts meta/component/stories/args, and Storybook builds one index entry per new story file (AC 14-15)
Proof: `npm run test:fast -- --include='stories/harness-ui/harness-board-page.stories.spec.ts' --include='stories/harness-ui/harness-graph-canvas.stories.spec.ts' --include='stories/harness-ui/harness-run-graph-mini.stories.spec.ts' --include='stories/harness-ui/harness-projects-page.stories.spec.ts' --include='stories/harness-ui/harness-project-settings.stories.spec.ts' --include='stories/harness-ui/harness-scoped-credentials.stories.spec.ts' --include='stories/harness-ui/harness-scoped-integrations.stories.spec.ts' --include='stories/harness-ui/harness-integrations-page.stories.spec.ts' --filter='Storybook contract'`
Proof: `npm run storybook:build`
Status: in review — Wave 6 delivered (8 stories + 8 companion specs); gates green, see `reports/wave-06.md`

### S7 - Harness API-backed page stories II

**C7** - Wave 7 delivers all 8 stories and companion specs, each companion spec asserts meta/component/stories/args, and Storybook builds one index entry per new story file (AC 16-17)
Proof: `npm run test:fast -- --include='stories/harness-ui/harness-workflow-canvas.stories.spec.ts' --include='stories/harness-ui/harness-workspaces-page.stories.spec.ts' --include='stories/harness-ui/harness-workspace-files-tab.stories.spec.ts' --include='stories/harness-ui/harness-workspace-session-page.stories.spec.ts' --include='stories/harness-ui/harness-agent-hierarchy-page.stories.spec.ts' --include='stories/harness-ui/harness-agent-library.stories.spec.ts' --include='stories/harness-ui/harness-agent-test-bench.stories.spec.ts' --include='stories/harness-ui/harness-agentic-run-page.stories.spec.ts' --filter='Storybook contract'`
Proof: `npm run storybook:build`
Status: in review — Wave 7 delivered (8 stories + 8 companion specs); gates green, see `reports/wave-07.md`

### S8 - Graph weak upgrade, files leftovers and gen-ui engine stories I

**C8** - Wave 8 delivers all 7 stories and companion specs (including the GraphTemplatesGallery open-dialog and AtFileDock direct-draft weak-story upgrades), each companion spec asserts meta/component/stories/args, and Storybook builds one index entry per new story file (AC 18-19)
Proof: `npm run test:fast -- --include='stories/diagrams/graph-templates-gallery.stories.spec.ts' --include='stories/files/at-file-dock.stories.spec.ts' --include='stories/files/at-file-picker.stories.spec.ts' --include='stories/gen-ui/genui-diagram.stories.spec.ts' --include='stories/gen-ui/genui-echart.stories.spec.ts' --include='stories/gen-ui/genui-map.stories.spec.ts' --include='stories/gen-ui/genui-mermaid.stories.spec.ts' --filter='Storybook contract'`
Proof: `npm run storybook:build`
Status: in review — Wave 8 delivered (7 stories + 7 companion specs); gates green, see `reports/wave-08.md`

### S9 - Gen-ui engine, fence and panel-dock stories II

**C9** - Wave 9 delivers all 6 stories and companion specs, each companion spec asserts meta/component/stories/args, and Storybook builds one index entry per new story file (AC 20-21)
Proof: `npm run test:fast -- --include='stories/gen-ui/genui-plot.stories.spec.ts' --include='stories/gen-ui/genui-scene3d.stories.spec.ts' --include='stories/gen-ui/genui-svg.stories.spec.ts' --include='stories/gen-ui/genui-visual.stories.spec.ts' --include='stories/gen-ui/genui-fence.stories.spec.ts' --include='stories/gen-ui/genui-panel-dock.stories.spec.ts' --filter='Storybook contract'`
Proof: `npm run storybook:build`
Status: in review — Wave 9 delivered (6 stories + 6 companion specs); gates green, see `reports/wave-09.md`

### S10 - Demo pages: top 10 #1-#4 plus FeatureFlags baseline

**C10** - Wave 10 delivers the 4 top-ranked demo pages with routes/menu/i18n/page specs, renders each page selector, and keeps the FeatureFlags baseline spec green (AC 22-24)
Proof: `npm run test:app -- --include='app/pages/harness/workflow-canvas/workflow-canvas.page.spec.ts' --include='app/pages/harness/agent-hierarchy/agent-hierarchy.page.spec.ts' --include='app/pages/harness/workspaces/workspaces.page.spec.ts' --include='app/pages/harness/board/board.page.spec.ts' --include='app/pages/feature-flags/feature-flags.page.spec.ts' --filter='Page contract'`
Status: in review — Wave 10 delivered (4 demo pages + page specs + routes/menu/i18n, FeatureFlags baseline); gates green, see `reports/wave-10.md`

### S11 - Demo pages: top 10 #5-#7

**C11** - Wave 11 delivers the 3 demo pages with routes/menu/i18n/page specs and renders each page selector (AC 25-26)
Proof: `npm run test:app -- --include='app/pages/harness/projects/projects.page.spec.ts' --include='app/pages/harness/providers/providers.page.spec.ts' --include='app/pages/harness/agentic-run/agentic-run.page.spec.ts' --filter='Page contract'`
Status: in review — Wave 11 delivered (3 demo pages + page specs + routes/menu/i18n); gates green, see `reports/wave-11.md`

### S12 - Demo pages: top 10 #8-#10

**C12** - Wave 12 delivers the 3 demo pages with routes/menu/i18n/page specs and renders each page selector (AC 27-28)
Proof: `npm run test:app -- --include='app/pages/harness/prompt-eval/prompt-eval.page.spec.ts' --include='app/pages/harness/integrations/integrations.page.spec.ts' --include='app/pages/harness/dsw-workspace/dsw-workspace.page.spec.ts' --filter='Page contract'`
Status: in review — Wave 12 delivered (3 demo pages + page specs + routes/menu/i18n); gates green, see `reports/wave-12.md`

### S13 - Demo pages: next tier #1-#4

**C13** - Wave 13 delivers the 4 demo pages with routes/menu/i18n/page specs and renders each page selector (AC 29-30)
Proof: `npm run test:app -- --include='app/pages/harness/command-palette/command-palette.page.spec.ts' --include='app/pages/harness/memory-skills/memory-skills.page.spec.ts' --include='app/pages/harness/workspace-session/workspace-session.page.spec.ts' --include='app/pages/harness/recovery/recovery.page.spec.ts' --filter='Page contract'`
Status: in review — Wave 13 delivered (4 demo pages + page specs + routes/menu/i18n); gates green, see `reports/wave-13-14.md`

### S14 - Demo pages: next tier #5-#8

**C14** - Wave 14 delivers the 4 demo pages with routes/menu/i18n/page specs and renders each page selector (AC 31-32)
Proof: `npm run test:app -- --include='app/pages/harness/runners/runners.page.spec.ts' --include='app/pages/harness/evals/evals.page.spec.ts' --include='app/pages/harness/eval-run/eval-run.page.spec.ts' --include='app/pages/harness/eval-results/eval-results.page.spec.ts' --filter='Page contract'`
Status: in review — Wave 14 delivered (4 demo pages + page specs + routes/menu/i18n); gates green, see `reports/wave-13-14.md`

## Coverage

Story/upgrade coverage: every one of the 59 storyless components and 2 weak components is assigned to exactly one wave (61 component assignments below, each component once; the Wave 3 helper row is the data prerequisite). Page coverage: every one of the 22 page-candidate components is assigned to exactly one demo-page wave (22 members below, each once). Page-candidate components also appear in a story wave because they are among the 59 storyless components; their story obligation and page obligation are separate joins and neither is duplicated.

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| Story Wave 1 - 6 components (6) | `DcfChatReferenceTextComponent` C1 · `DcfChatSkillRowComponent` C1 · `DcfDswComposerShellComponent` C1 · `DcfDswSessionHeaderComponent` C1 · `DcfDswSettingsDrawerComponent` C1 · `DcfDswSidebarComponent` C1 | - |
| Story Wave 2 - 12 components (12) | `HarnessFilePreviewComponent` C2 · `HarnessDecisionsComponent` C2 · `HarnessPlanTableComponent` C2 · `HarnessRewindConfirmComponent` C2 · `HarnessSessionActivitiesComponent` C2 · `HarnessRecoverableGroupComponent` C2 · `HarnessBreadcrumbComponent` C2 · `HarnessRailComponent` C2 · `HarnessWorkspacePickerComponent` C2 · `HarnessBlockPalette` C2 · `HarnessBlockInspector` C2 · `HarnessRecoveryCardComponent` C2 | - |
| Story Wave 4 - 7 components (7) | `HarnessPromptEvalPage` C4 · `HarnessEvalsPage` C4 · `HarnessEvalRunPage` C4 · `HarnessEvalResultsPage` C4 · `HarnessProvidersPage` C4 · `HarnessProviderManagerComponent` C4 · `HarnessRunnersPage` C4 | - |
| Story Wave 5 - 6 components (6) | `HarnessCommandPaletteComponent` C5 · `HarnessMemorySkillsComponent` C5 · `HarnessShellComponent` C5 · `HarnessAgentEditor` C5 · `HarnessCostAttributionPage` C5 · `HarnessUsagePage` C5 | - |
| Story Wave 6 - 8 components (8) | `HarnessBoardPage` C6 · `GraphCanvas` C6 · `RunGraphMini` C6 · `HarnessProjectsPage` C6 · `HarnessProjectSettings` C6 · `HarnessScopedCredentialsComponent` C6 · `HarnessScopedIntegrationsComponent` C6 · `HarnessIntegrationsPage` C6 | - |
| Story Wave 7 - 8 components (8) | `HarnessWorkflowCanvas` C7 · `HarnessWorkspacesPage` C7 · `HarnessWorkspaceFilesTab` C7 · `HarnessWorkspaceSessionPage` C7 · `HarnessAgentHierarchyPage` C7 · `HarnessAgentLibrary` C7 · `HarnessAgentTestBench` C7 · `HarnessAgenticRunPage` C7 | - |
| Story Wave 8 - 7 components (7) | `GraphTemplatesGalleryComponent` C8 · `AtFileDockComponent` C8 · `AtFilePickerComponent` C8 · `GenuiDiagramComponent` C8 · `GenuiEchartComponent` C8 · `GenuiMapComponent` C8 · `GenuiMermaidComponent` C8 | - |
| Story Wave 9 - 6 components (6) | `GenuiPlotComponent` C9 · `GenuiScene3dComponent` C9 · `GenuiSvgComponent` C9 · `GenuiVisualComponent` C9 · `GenuiFenceComponent` C9 · `GenuiPanelDockComponent` C9 | - |
| Story Wave 10 - FeatureFlagsPage baseline (1) | `FeatureFlagsPage` C10 | - |
| Story Wave 3 - story data helper (1) | `harness-story-data.ts` C3 | - |
| Page Wave 10 - 4 page-candidate components (4) | `HarnessWorkflowCanvas` C10 · `HarnessAgentHierarchyPage` C10 · `HarnessWorkspacesPage` C10 · `HarnessBoardPage` C10 | - |
| Page Wave 11 - 4 page-candidate components (4) | `HarnessProjectsPage` C11 · `HarnessProvidersPage` C11 · `HarnessProviderManagerComponent` C11 · `HarnessAgenticRunPage` C11 | - |
| Page Wave 12 - 6 page-candidate components (6) | `HarnessPromptEvalPage` C12 · `HarnessIntegrationsPage` C12 · `DcfDswSidebarComponent` C12 · `DcfDswSessionHeaderComponent` C12 · `DcfDswComposerShellComponent` C12 · `DcfDswSettingsDrawerComponent` C12 | - |
| Page Wave 13 - 4 page-candidate components (4) | `HarnessCommandPaletteComponent` C13 · `HarnessMemorySkillsComponent` C13 · `HarnessWorkspaceSessionPage` C13 · `HarnessRecoveryCardComponent` C13 | - |
| Page Wave 14 - 4 page-candidate components (4) | `HarnessRunnersPage` C14 · `HarnessEvalsPage` C14 · `HarnessEvalRunPage` C14 · `HarnessEvalResultsPage` C14 | - |

## Swept

- validation: C1, C2, C3, C4, C5, C6, C7, C8, C9, C10, C11, C12, C13, C14
- failure modes: C2, C4, C5, C6, C7, C10, C11, C12, C13, C14
- idempotency: n/a - stories and demo pages render deterministic fixtures; no write, retry or duplicate operation
- authorization: n/a - no access rules or auth surface added
- concurrency: n/a - no shared mutable runtime state; story data is per-module deterministic and page waves serialize shared route files
- data lifecycle: n/a - no persisted user data; fixtures are in-memory
- dependency failure: n/a - stories and demo pages use deterministic in-memory fakes with no network or external service dependency
- state transitions: C1, C2, C4, C5, C6, C7, C8, C9, C10, C11, C12, C13, C14
- observability: n/a - no logging, metric or tracing requirement; Storybook Actions cover output events

## Handoff

- **Settled mid-build:** none
- **Dispatched:** none
- **Boundary:** none
- **Abandoned:** none
- **Walked:** n/a
