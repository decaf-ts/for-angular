# Story and demo-page coverage — new components from upstream after 2026-11-11

Date: 2026-12-15
Repository: `/home/demerson/development/pdm/decaf/decaf-ts/for-angular`, branch `DECAF-26_newForAngular` (HEAD `d721a281`).
Method: read-only investigation. Components discovered from `git diff --name-status bba76aea..origin/master` (the
upstream range after the 2026-11-11 merge base), cross-checked with `upstream-sync-150`/`upstream-sync-2`/
`upstream-sync-3` reports, `TICKET-15-12-2026-05` coverage map and the D2 inventory (`after 11-11`). Stories searched
under `src/stories/**` and co-located `*.stories.ts`; demo pages searched under `src/app/pages/**`, `src/app/AppRoutes.ts`
and route `menu` metadata. All 79 component files below exist in this checkout.

## Scope

Two provenance groups, both added upstream after 2026-11-11 and present locally:

- **Ported shared surfaces (50)**: new `src/agent` components (6), `src/diagrams` graph editor component (1),
  `src/harness-ui` components/pages (41, excluding the `StubCodeEditorComponent` test stub in
  `src/harness-ui/testing/harness-ui-testing.ts`), the `feature-flags` app page (1), and `add-properties` (1).
- **Kept upstream entry points (29)**: `src/files` (4), `src/gen-ui` (16), `src/primitives` (5), `src/slots` (1),
  `src/terminal` (3). These entries were retained from upstream in the same post-11-11 range (owner decision D1,
  2026-12-08) and are included to show their story coverage too.

Excluded as non-user-facing services/helpers (no selector, not a UI component): `AgentChatLegacyChatTransportAdapter`,
`agentEnvelopeChunks`, `HarnessUiApi`/`harnessErrorMessage`, graph helpers/services (`graph-canvas-control.service`,
`graph-node-pinning.service`, `GraphNodeExecutionService`, `GraphWorkflowTransferService`, `GraphN8nImport`,
`GraphWorkflowTemplates`, `graph-node-picker`, `graph-node-status`, `graph-preview`, `agent-hierarchy-graph`,
`scoping-validation`, `block-mix`, `workflow-live-run`, `workflow-stage`, `graph-design.tokens`, `GraphCanvasAnnotations`,
`GraphCanvasPortIds`, `GraphNodeBackendCatalogueKinds`). Supporting services have specs but no stories, as expected
for non-visual code.

## Summary

| Metric | Count |
| --- | ---: |
| Total components | 79 |
| With story (direct or rendered through a parent story) | 18 |
| Weak story (component only mounted/nested, no state exercised) | 2 |
| Without story | 59 |
| With demo page in the test app | 1 |
| Page recommended (no page yet) | 22 |

Notes:

- No new component has both a story and a demo page. The only demo page is the `feature-flags` page itself
  (`/feature-flags` and `/feature-flags-model` routes, menu entry `menu.features.featureFlags`).
- `src/harness-ui` has no Storybook story and no app route; the harness screens are library components exported by
  `src/harness-ui/public-api.ts` and none of them is referenced from `src/app` or `src/stories`.
- `graph-templates-gallery` is only mounted closed inside `graph-headerbar`, and the headerbar story never opens it.
- New co-located graph stories (`graph-node-status.stories.ts`, `graph-node-pin.stories.ts`,
  `graph-node-run-from-node.stories.ts`, `graph-node-inspection/graph-node-status.stories.ts`), plus
  `graph-design-foundation.stories.ts` and `graph-sticky-note.stories.ts`, cover **pre-existing** graph components and
  new tokens/annotations — they do not cover the new `graph-templates-gallery` component.

## Component coverage table

Legend: `story` = story file path, `none` = no story, `weak` = mounted but state not exercised. `page` = app route or
`none`. `page worth it` = would benefit from a demo page in the test app in addition to a story.

### Agent (`src/agent`)

| component | path | selector | story | page | needs story | page worth it | reason |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `DcfChatReferenceTextComponent` | `src/agent/components/chat-reference-text/chat-reference-text.component.ts` | `ngx-decaf-chat-reference-text` | none | none | yes — leaf chips (`@path`, `@folder/`, `/skill`, long/truncated text) unexercised; `chat-message` story renders no user reference text | no — presentational leaf; own story covers token parsing and chip states; appears in `/chat` when a user message carries references | leaf reference-chip renderer |
| `DcfChatSkillRowComponent` | `src/agent/components/chat-skill-row/chat-skill-row.component.ts` | `ngx-decaf-chat-skill-row` | none | none | yes — disclosure collapsed/expanded/error states; `chat-message` story tool part is not `skill` | no — leaf disclosure row; story covers keyboard/aria-expanded states | leaf tool row |
| `DcfDswComposerShellComponent` | `src/agent/components/dsw-composer-shell/dsw-composer-shell.component.ts` | `ngx-decaf-dsw-composer-shell` | none | none | yes — draft/running/disabled/permissions/notice/accessory/dock/footer/tools slots | yes — stateful composer (send/stop/permissions/notice/slots) and part of the composed agent workspace shell | stateful interactive input shell |
| `DcfDswSessionHeaderComponent` | `src/agent/components/dsw-session-header/dsw-session-header.component.ts` | `ngx-decaf-dsw-session-header` | none | none | yes — status union idle/running/done/error, menu output, i18n keys | yes — composed agent workspace shell page (shared with sidebar/composer/settings drawer) | shell header with status/menu |
| `DcfDswSettingsDrawerComponent` | `src/agent/components/dsw-settings-drawer/dsw-settings-drawer.component.ts` | `ngx-decaf-dsw-settings-drawer` | none | none | yes — drawer/panel variants, open/close/Escape, renderer-backed setting models, empty state | yes — overlay drawer/panel with focus management and dynamic renderer models; showcase in the composed DSW shell page | stateful overlay + renderer integration |
| `DcfDswSidebarComponent` | `src/agent/components/dsw-sidebar/dsw-sidebar.component.ts` | `ngx-decaf-dsw-sidebar` | none | none | yes — collapsed/collapsible, plugin states active/inactive/error, new-session output, slots | yes — composed agent workspace shell page showing collapse, plugin statuses and slots together | stateful navigation shell |

### Diagrams (`src/diagrams`)

| component | path | selector | story | page | needs story | page worth it | reason |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `GraphTemplatesGalleryComponent` | `src/diagrams/components/graph/components/graph-templates-gallery/graph-templates-gallery.component.ts` | `ngx-decaf-graph-templates-gallery` | weak — mounted closed by `src/stories/graph-headerbar.stories.ts`, never opened | none | yes — open dialog, template list, templateSelected/importRequested/dismissed outputs | no — dialog; a direct story with `open` is enough; `/graph` page does not mount `graph-headerbar` | onboarding dialog (blank/template/import) |

### App demo page (`src/app`)

| component | path | selector | story | page | needs story | page worth it | reason |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `FeatureFlagsPage` | `src/app/pages/feature-flags/feature-flags.page.ts` | `app-feature-flags-page` | none | `/feature-flags` (+ `/feature-flags-model`) | no — app demo page is itself the showcase and has a spec | already has page | demo page for feature flags |

### Library (`src/lib`)

| component | path | selector | story | page | needs story | page worth it | reason |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `DcfAddPropertiesComponent` | `src/lib/components/add-properties/add-properties.component.ts` | `ngx-decaf-add-properties` | `src/stories/add-properties.stories.ts` | none | yes — covered (Default/Readonly/Empty/Add/Discard/Dark) | no — leaf property editor embedded in the model-builder story/page | covered |

### Harness UI (`src/harness-ui`) — 41 components

| component | path | selector | story | page | needs story | page worth it | reason |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `HarnessBoardPage` | `src/harness-ui/board/harness-board-page.component.ts` | `ngx-decaf-harness-board-page` | none | none | yes — board columns, task drawer, intake/decompose states | yes — stateful board + task drawer + intake flow over fake `HarnessUiApi`; e2e target | top 10 #4 |
| `HarnessDecisionsComponent` | `src/harness-ui/chat/harness-decisions.component.ts` | `ngx-decaf-harness-decisions` | none | none | yes — decision card states and choose/discuss outputs | no — transcript leaf; story states plus fake-backed specs cover | leaf |
| `HarnessPlanTableComponent` | `src/harness-ui/chat/harness-plan-table.component.ts` | `ngx-decaf-harness-plan-table` | none | none | yes — plan step lifecycle states | no — leaf table; story states | leaf |
| `HarnessRewindConfirmComponent` | `src/harness-ui/chat/harness-rewind-confirm.component.ts` | `ngx-decaf-harness-rewind-confirm` | none | none | yes — dialog open/busy/running/error, focus/keyboard | no — modal dialog; story + a11y spec enough | dialog leaf |
| `HarnessSessionActivitiesComponent` | `src/harness-ui/chat/session-activities/harness-session-activities.component.ts` | `ngx-decaf-harness-session-activities` | none | none | yes — collapsible sections, empty/running/failed states | no — transcript leaf; exercised inside the workspace session page candidate | leaf |
| `HarnessCommandPaletteComponent` | `src/harness-ui/command-palette/harness-command-palette.component.ts` | `ngx-decaf-harness-command-palette` | none | none | yes — overlay open/close, fuzzy filter, keyboard nav, commandSelected/dismissed | yes (next tier) — global keyboard overlay; a11y/focus showcase page with trigger shortcut | keyboard/a11y flow |
| `HarnessEvalResultsPage` | `src/harness-ui/evals/harness-eval-results.page.ts` | `ngx-decaf-harness-eval-results-page` | none | none | yes — comparison/report/promote/openCase states | yes (next tier) — comparison + promote decision flow with mock data | multi-step eval decision |
| `HarnessEvalRunPage` | `src/harness-ui/evals/harness-eval-run.page.ts` | `ngx-decaf-harness-eval-run-page` | none | none | yes — run progress/stop/rerun-failed/open-results states | yes (next tier) — live run execution with stop/rerun over fake API | stateful run flow |
| `HarnessEvalsPage` | `src/harness-ui/evals/harness-evals.page.ts` | `ngx-decaf-harness-evals-page` | none | none | yes — suites/runs tabs, search, new/duplicate/open run | yes (next tier) — evals management page (suites, runs, entry to run/results) | management screen |
| `HarnessPromptEvalPage` | `src/harness-ui/evals/harness-prompt-eval.page.ts` | `ngx-decaf-harness-prompt-eval-page` | none | none | yes — variants/models/graders/results/case detail | yes — interactive prompt-eval playground: add variant, pick models/graders, inspect case results | top 10 #8 |
| `GraphCanvas` | `src/harness-ui/graph/graph-canvas.component.ts` | `ngx-decaf-graph-canvas` | none | none | yes — task graph canvas states/selection/keyboard | no — sample-graph story covers; appears inside workspace session page candidate | visual canvas |
| `RunGraphMini` | `src/harness-ui/graph/run-graph-mini.component.ts` | `ngx-decaf-run-graph-mini` | none | none | yes — compact summary states | no — leaf summary; story | leaf |
| `HarnessIntegrationsPage` | `src/harness-ui/integrations/harness-integrations.page.ts` | `ngx-decaf-harness-integrations-page` | none | none | yes — integrations + scoped credentials/integrations bindings | yes — scoped integration bindings CRUD flow over fake API; shares panels with projects | top 10 #9 |
| `HarnessMemorySkillsComponent` | `src/harness-ui/memory/harness-memory-skills.component.ts` | `ngx-decaf-harness-memory-skills` | none | none | yes — available/skills/links/settings/history, busy/error, apply/undo | yes (next tier) — plugin lifecycle: discover/apply/history/settings with fake API | stateful plugin flow |
| `HarnessProjectSettings` | `src/harness-ui/projects/harness-project-settings.component.ts` | `ngx-decaf-harness-project-settings` | none | none | yes — settings form states/save | no — embedded panel; story; exercised by projects page candidate | embedded panel |
| `HarnessProjectsPage` | `src/harness-ui/projects/harness-projects-page.component.ts` | `ngx-decaf-harness-projects-page` | none | none | yes — cards, selection, create/edit, scoped panels | yes — project cards/settings + scoped credential/integration panels with fake API | top 10 #5 |
| `HarnessScopedCredentialsComponent` | `src/harness-ui/projects/harness-scoped-credentials.component.ts` | `ngx-decaf-harness-scoped-credentials` | none | none | yes — scope kind/id, bindings list/empty/error | no — embedded binding panel; story; shown by projects/integrations page candidates | embedded |
| `HarnessScopedIntegrationsComponent` | `src/harness-ui/projects/harness-scoped-integrations.component.ts` | `ngx-decaf-harness-scoped-integrations` | none | none | yes — scope kind/id, bindings states | no — embedded binding panel; story; shown by integrations page candidate | embedded |
| `HarnessWorkspacePickerComponent` | `src/harness-ui/projects/harness-workspace-picker.component.ts` | `ngx-decaf-harness-workspace-picker` | none | none | yes — empty/list/selected/long names | no — form control leaf; story | leaf control |
| `HarnessProviderManagerComponent` | `src/harness-ui/providers/harness-provider-manager.component.ts` | `ngx-decaf-harness-provider-manager` | none | none | yes — create/edit/delete, validation errors, credential references, busy/success | yes — stateful CRUD form with validation/credential references; host on the providers demo page | top 10 #6 (with providers page) |
| `HarnessProvidersPage` | `src/harness-ui/providers/harness-providers.page.ts` | `ngx-decaf-harness-providers-page` | none | none | yes — catalog/health/usage/budget/manager states | yes — provider health/usage/settings screen with manager and fake API | top 10 #6 |
| `HarnessRecoveryCardComponent` | `src/harness-ui/recovery/harness-recovery-card.component.ts` | `ngx-decaf-harness-recovery-card` | none | none | yes — resume/dismiss/resumeAll/dismissAll/ack, busy/error | yes (next tier) — recovery flow with partial-failure states over fake API | stateful flow |
| `HarnessRecoverableGroupComponent` | `src/harness-ui/recovery/harness-recoverable-group.component.ts` | `ngx-decaf-harness-recoverable-group` | none | none | yes — empty/list/openSession | no — sidebar list leaf; story | leaf |
| `HarnessRunnersPage` | `src/harness-ui/runners/harness-runners.page.ts` | `ngx-decaf-harness-runners-page` | none | none | yes — catalog/runners/snapshot/loading/error/pending | yes (next tier) — register/assign runner flow | CRUD flow |
| `HarnessBreadcrumbComponent` | `src/harness-ui/shell/harness-breadcrumb.component.ts` | `ngx-decaf-harness-breadcrumb` | none | none | yes — trail items/overflow/navigate | no — nav leaf; story | leaf |
| `HarnessRailComponent` | `src/harness-ui/shell/harness-rail.component.ts` | `ngx-decaf-harness-rail` | none | none | yes — items/active/itemActivated | no — nav leaf; story | leaf |
| `HarnessShellComponent` | `src/harness-ui/shell/harness-shell.component.ts` | `ngx-decaf-harness-shell` | none | none | yes — sidebar/inspector/dock regions, mobile drawer | no — layout shell; story covers responsive regions | layout shell |
| `HarnessAgentEditor` | `src/harness-ui/studio/harness-agent-editor.component.ts` | `ngx-decaf-harness-agent-editor` | none | none | yes — profile form, validation, save/publish states | no — embedded studio editor; story; composed by hierarchy/agentic page candidates | embedded |
| `HarnessAgentHierarchyPage` | `src/harness-ui/studio/harness-agent-hierarchy.page.ts` | `ngx-decaf-harness-agent-hierarchy` | none | none | yes — node/graph modes, side panel, add/reorder/validation | yes — hierarchy editor with node/graph toggle, side panel and CRUD over fake API | top 10 #2 |
| `HarnessAgentLibrary` | `src/harness-ui/studio/harness-agent-library.component.ts` | `ngx-decaf-harness-agent-library` | none | none | yes — list/empty/selection states | no — studio sub-view; story; visible in agentic run candidate | sub-view |
| `HarnessAgentTestBench` | `src/harness-ui/studio/harness-agent-test-bench.component.ts` | `ngx-decaf-harness-agent-test-bench` | none | none | yes — prompt/run/result states | no — small embedded bench; story | embedded |
| `HarnessAgenticRunPage` | `src/harness-ui/studio/harness-agentic-run.page.ts` | `ngx-decaf-harness-agentic-run` | none | none | yes — stream frames, budget/usage, session/hierarchy | yes — streaming team run with SSE frames, budget/usage and cancel over fake API | top 10 #7 |
| `HarnessCostAttributionPage` | `src/harness-ui/usage/harness-cost-attribution.page.ts` | `ngx-decaf-harness-cost-page` | none | none | yes — rows/error/budget/provider limits/guardrails | no — read-only cost dashboard; story states + tests cover | dashboard |
| `HarnessUsagePage` | `src/harness-ui/usage/harness-usage.page.ts` | `ngx-decaf-harness-usage-page` | none | none | yes — rows/catalog/widgets/loading/error | no — read-only usage dashboard; story states + tests cover | dashboard |
| `HarnessBlockInspector` | `src/harness-ui/workflow/harness-block-inspector.component.ts` | `ngx-decaf-harness-block-inspector` | none | none | yes — block fields/agents/change/remove | no — workflow canvas child; story; shown by workflow canvas page candidate | child component |
| `HarnessBlockPalette` | `src/harness-ui/workflow/harness-block-palette.component.ts` | `ngx-decaf-harness-block-palette` | none | none | yes — block list/add output | no — workflow canvas child; story; shown by workflow canvas page candidate | child component |
| `HarnessWorkflowCanvas` | `src/harness-ui/workflow/harness-workflow-canvas.component.ts` | `ngx-decaf-harness-workflow-canvas` | none | none | yes — palette/inspector/canvas, auto-load/localStorage, add/select/scroll, run/validation | yes — multi-step workflow builder: add blocks, inspect, save/validate/run against fake API | top 10 #1 |
| `HarnessFilePreviewComponent` | `src/harness-ui/workspaces/harness-file-preview.component.ts` | `ngx-decaf-harness-file-preview` | none | none | yes — markdown/image/code/text kinds, safe links, empty | no — leaf preview; story per kind; shown by workspaces page candidate | leaf renderer |
| `HarnessWorkspaceFilesTab` | `src/harness-ui/workspaces/harness-workspace-files-tab.component.ts` | `ngx-decaf-harness-workspace-files-tab` | none | none | yes — tree/list, fileSelected, loading/empty/error | no — embedded tab; story; shown by workspaces page candidate | embedded |
| `HarnessWorkspaceSessionPage` | `src/harness-ui/workspaces/harness-workspace-session.page.ts` | `ngx-decaf-harness-workspace-session` | none | none | yes — session activities, run graph, terminal interactions | yes (next tier) — session surface with activities + mini graph + terminal via fake API | stateful screen |
| `HarnessWorkspacesPage` | `src/harness-ui/workspaces/harness-workspaces-page.component.ts` | `ngx-decaf-harness-workspaces-page` | none | none | yes — workspaces, files tab, preview, session/terminal | yes — workspaces + files tab + preview + terminal flow over fake API; e2e target | top 10 #3 |

### Kept upstream entry points

#### Files (`src/files`)

| component | path | selector | story | page | needs story | page worth it | reason |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `AtFileComposerComponent` | `src/files/components/at-file-composer/at-file-composer.component.ts` | `ngx-decaf-at-file-composer` | `src/stories/at-file-composer.stories.ts` (Default/Running/Disabled/BackendUnavailable; Settings story covers settings) | none | yes — covered | no — composer requires files-plugin backend; story covers draft/running/error states | covered |
| `AtFileSettingsComponent` | `src/files/components/at-file-settings/at-file-settings.component.ts` | `ngx-decaf-at-file-settings` | `src/stories/at-file-composer.stories.ts` (`Settings`) | none | yes — covered | no — panel leaf; story covers | covered |
| `AtFileDockComponent` | `src/files/components/at-file-dock/at-file-dock.component.ts` | `ngx-decaf-at-file-dock` | weak — mounted inside `at-file-composer.stories.ts`, draft states not exercised | none | yes — draft tokens, remove/open outputs, disabled | no — leaf dock; direct story states enough | weak nested only |
| `AtFilePickerComponent` | `src/files/components/at-file-picker/at-file-picker.component.ts` | `ngx-decaf-at-file-picker` | none — conditional `@if (pickerOpen())` inside composer; no story opens it | none | yes — files/query/loading/truncated/disabled states, pick output | no — leaf picker; story host covers open state without backend | not rendered in stories |

#### Gen UI (`src/gen-ui`)

| component | path | selector | story | page | needs story | page worth it | reason |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `GenuiBlockComponent` | `src/gen-ui/components/genui-block/genui-block.component.ts` | `ngx-decaf-genui-block` | `src/stories/genui-renderers.stories.ts` | none | yes — covered (additive renderers + dark) | no — rendering host; stories cover block specs | covered |
| `GenuiNodeComponent` | `src/gen-ui/components/genui-node/genui-node.component.ts` | `ngx-decaf-genui-node` | `src/stories/genui-renderers.stories.ts` (rendered through `GenuiBlock`) | none | yes — only schedule/gantt/social blocks exercised; needs node-level story for table/chart/map/etc. | no — internal node renderer; story via block specs | indirect coverage only |
| `GenuiActionProvenanceComponent` | `src/gen-ui/components/genui-action-provenance/genui-action-provenance.component.ts` | `ngx-decaf-genui-action-provenance` | `src/stories/genui-renderers.stories.ts` (rendered through `GenuiBlock`) | none | yes — mounted empty; provenance action states unexercised | no — leaf; story with provenance data | minimal render |
| `GenuiGanttComponent` | `src/gen-ui/components/renderers/genui-gantt.component.ts` | `ngx-decaf-genui-gantt` | `src/stories/genui-renderers.stories.ts` (`Gantt`) | none | yes — covered | no — covered by block story | covered |
| `GenuiScheduleComponent` | `src/gen-ui/components/renderers/genui-schedule.component.ts` | `ngx-decaf-genui-schedule` | `src/stories/genui-renderers.stories.ts` (`ScheduleWeek`/`ScheduleTimeline`) | none | yes — covered | no — covered by block story | covered |
| `GenuiSocialPostComponent` | `src/gen-ui/components/renderers/genui-social-post.component.ts` | `ngx-decaf-genui-social-post` | `src/stories/genui-renderers.stories.ts` (`XPost`/`LinkedInPost`) | none | yes — covered | no — covered by block story | covered |
| `GenuiDiagramComponent` | `src/gen-ui/components/engines/genui-diagram.component.ts` | `ngx-decaf-genui-diagram` | none | none | yes — engine states (render/error/loading) | no — engine leaf; host story through `GenuiBlock` spec | no story |
| `GenuiEchartComponent` | `src/gen-ui/components/engines/genui-echart.component.ts` | `ngx-decaf-genui-echart` | none | none | yes — presets/options/dispose | no — engine leaf; story through block spec | no story |
| `GenuiMapComponent` | `src/gen-ui/components/engines/genui-map.component.ts` | `ngx-decaf-genui-map` | none | none | yes — markers/empty/error | no — engine leaf; story through block spec | no story |
| `GenuiMermaidComponent` | `src/gen-ui/components/engines/genui-mermaid.component.ts` | `ngx-decaf-genui-mermaid` | none | none | yes — render/error/loading | no — engine leaf; story through block spec | no story |
| `GenuiPlotComponent` | `src/gen-ui/components/engines/genui-plot.component.ts` | `ngx-decaf-genui-plot` | none | none | yes — datasets/axes | no — engine leaf; story through block spec | no story |
| `GenuiScene3dComponent` | `src/gen-ui/components/engines/genui-scene3d.component.ts` | `ngx-decaf-genui-scene3d` | none | none | yes — scene states/error | no — engine leaf; story through block spec | no story |
| `GenuiSvgComponent` | `src/gen-ui/components/engines/genui-svg.component.ts` | `ngx-decaf-genui-svg` | none | none | yes — sanitize/error states | no — engine leaf; story through block spec | no story |
| `GenuiVisualComponent` | `src/gen-ui/components/engines/genui-visual.component.ts` | `ngx-decaf-genui-visual` | none | none | yes — visual document states | no — engine leaf; story through block spec | no story |
| `GenuiFenceComponent` | `src/gen-ui/components/genui-fence/genui-fence.component.ts` | `ngx-decaf-genui-fence` | none | none | yes — plain/genui fence splitting states | no — inline chat fence leaf; story host | no story |
| `GenuiPanelDockComponent` | `src/gen-ui/components/genui-panel-dock/genui-panel-dock.component.ts` | `ngx-decaf-genui-panel-dock` | none | none | yes — dock panel open/close/tabs | no — dock shell leaf; story | no story |

#### Primitives, slots, terminal (`src/primitives`, `src/slots`, `src/terminal`)

| component | path | selector | story | page | needs story | page worth it | reason |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `PrimitiveModelComponent` | `src/primitives/primitive-model.component.ts` | `ngx-decaf-primitive-model` | `src/stories/primitives.stories.ts` | none | yes — covered | no — primitives showcase covered by story gallery | covered |
| `PrimitiveStackComponent` | `src/primitives/primitive-stack.component.ts` | `ngx-decaf-primitive-stack` | `src/stories/primitives.stories.ts` | none | yes — covered | no — covered | covered |
| `PrimitiveTextComponent` | `src/primitives/primitive-text.component.ts` | `ngx-decaf-primitive-text` | `src/stories/primitives.stories.ts` | none | yes — covered | no — covered | covered |
| `PrimitiveBadgeComponent` | `src/primitives/primitive-badge.component.ts` | `ngx-decaf-primitive-badge` | `src/stories/primitives.stories.ts` | none | yes — covered | no — covered | covered |
| `PrimitiveSurfaceComponent` | `src/primitives/primitive-surface.component.ts` | `ngx-decaf-primitive-surface` | `src/stories/primitives.stories.ts` | none | yes — covered | no — covered | covered |
| `SlotOutletComponent` | `src/slots/slot-outlet.component.ts` | `ngx-decaf-slot-outlet` | `src/stories/slot-outlet.stories.ts` | none | yes — covered | no — covered | covered |
| `TerminalSurfaceComponent` | `src/terminal/components/terminal-surface/terminal-surface.component.ts` | `ngx-decaf-terminal-surface` | `src/stories/terminal.stories.ts` | none | yes — covered | no — presentation-only surface; stories cover all interactions | covered |
| `TerminalApprovalComponent` | `src/terminal/components/terminal-approval/terminal-approval.component.ts` | `ngx-decaf-terminal-approval` | `src/stories/terminal.stories.ts` (rendered through surface, `Approval`/`QueueSelection`) | none | yes — covered | no — covered by surface story | covered |
| `TerminalQuestionComponent` | `src/terminal/components/terminal-question/terminal-question.component.ts` | `ngx-decaf-terminal-question` | `src/stories/terminal.stories.ts` (rendered through surface, `Question`/`MultiAndSecret`) | none | yes — covered | no — covered by surface story | covered |

## Lists

### No story (59) + weak (2)

**Ported shared (48 without + 1 weak):**

- weak: `GraphTemplatesGalleryComponent` (`ngx-decaf-graph-templates-gallery`) — closed inside headerbar story.
- Agent (6): `DcfChatReferenceTextComponent`, `DcfChatSkillRowComponent`, `DcfDswComposerShellComponent`,
  `DcfDswSessionHeaderComponent`, `DcfDswSettingsDrawerComponent`, `DcfDswSidebarComponent`.
- App (1): `FeatureFlagsPage` (demo page covers it; no story by design).
- Harness UI (41): `HarnessBoardPage`, `HarnessDecisionsComponent`, `HarnessPlanTableComponent`,
  `HarnessRewindConfirmComponent`, `HarnessSessionActivitiesComponent`, `HarnessCommandPaletteComponent`,
  `HarnessEvalResultsPage`, `HarnessEvalRunPage`, `HarnessEvalsPage`, `HarnessPromptEvalPage`, `GraphCanvas`,
  `RunGraphMini`, `HarnessIntegrationsPage`, `HarnessMemorySkillsComponent`, `HarnessProjectSettings`,
  `HarnessProjectsPage`, `HarnessScopedCredentialsComponent`, `HarnessScopedIntegrationsComponent`,
  `HarnessWorkspacePickerComponent`, `HarnessProviderManagerComponent`, `HarnessProvidersPage`,
  `HarnessRecoveryCardComponent`, `HarnessRecoverableGroupComponent`, `HarnessRunnersPage`,
  `HarnessBreadcrumbComponent`, `HarnessRailComponent`, `HarnessShellComponent`, `HarnessAgentEditor`,
  `HarnessAgentHierarchyPage`, `HarnessAgentLibrary`, `HarnessAgentTestBench`, `HarnessAgenticRunPage`,
  `HarnessCostAttributionPage`, `HarnessUsagePage`, `HarnessBlockInspector`, `HarnessBlockPalette`,
  `HarnessWorkflowCanvas`, `HarnessFilePreviewComponent`, `HarnessWorkspaceFilesTab`,
  `HarnessWorkspaceSessionPage`, `HarnessWorkspacesPage`.

**Kept entry points (11 without + 1 weak):**

- weak: `AtFileDockComponent` (only mounted inside `at-file-composer` story).
- Files: `AtFilePickerComponent` (conditional picker never opened in stories).
- Gen UI: `GenuiDiagramComponent`, `GenuiEchartComponent`, `GenuiMapComponent`, `GenuiMermaidComponent`,
  `GenuiPlotComponent`, `GenuiScene3dComponent`, `GenuiSvgComponent`, `GenuiVisualComponent`, `GenuiFenceComponent`,
  `GenuiPanelDockComponent`.

### Story (existing or to add) but no page — page recommended

Ranked by value (top 10). None of these components currently has a demo page; only the DSW group has no story yet
either, the rest need both the story and the page. All harness candidates can run on the existing fake in
`src/harness-ui/testing/harness-ui-testing.ts`, so no real backend is required.

1. **`HarnessWorkflowCanvas`** (`ngx-decaf-harness-workflow-canvas`) — standalone workflow builder page: add blocks
   from the palette, edit them in the inspector, reorder/select/scroll, save/validate and run against the fake API, plus
   the local-storage auto-load behavior.
2. **`HarnessAgentHierarchyPage`** (`ngx-decaf-harness-agent-hierarchy`) — agent hierarchy editor page: node vs graph
   modes, side panel, add/reorder nodes and validation issues over the fake API.
3. **`HarnessWorkspacesPage`** (`ngx-decaf-harness-workspaces-page`) — workspace workspace page: workspace list,
   files tab with `HarnessFilePreviewComponent`, session/terminal interaction flow.
4. **`HarnessBoardPage`** (`ngx-decaf-harness-board-page`) — board page: columns from the fake API, task drawer and
   intake/decompose interaction; e2e target.
5. **`HarnessProjectsPage`** (`ngx-decaf-harness-projects-page`) — projects page: project cards, settings and scoped
   credential/integration binding panels.
6. **`HarnessProvidersPage` + `HarnessProviderManagerComponent`** (`ngx-decaf-harness-providers-page` /
   `ngx-decaf-harness-provider-manager`) — provider management page: provider health/catalog, usage/budget and the
   create/edit form with validation and credential-reference checks.
7. **`HarnessAgenticRunPage`** (`ngx-decaf-harness-agentic-run`) — streaming team run page: SSE frames, budget/usage
   meters, cancel and session/hierarchy wiring against the fake API.
8. **`HarnessPromptEvalPage`** (`ngx-decaf-harness-prompt-eval-page`) — prompt-evaluation playground: prompt variants,
   model/graders selection, run comparison and per-case detail.
9. **`HarnessIntegrationsPage`** (`ngx-decaf-harness-integrations-page`) — integrations page: scoped credential and
   integration bindings CRUD, sharing the panels with the projects page.
10. **Agent DSW shell (one composed page for `DcfDswSidebarComponent`, `DcfDswSessionHeaderComponent`,
    `DcfDswComposerShellComponent`, `DcfDswSettingsDrawerComponent`)** (`ngx-decaf-dsw-sidebar`,
    `ngx-decaf-dsw-session-header`, `ngx-decaf-dsw-composer-shell`, `ngx-decaf-dsw-settings-drawer`) — an
    agent-workspace shell page showing sidebar collapse/plugin status, session header states, composer
    draft/running/permissions and the settings drawer over a renderer setting model.

Next tier also worth a page after the top 10: `HarnessCommandPaletteComponent`,
`HarnessMemorySkillsComponent`, `HarnessWorkspaceSessionPage`, `HarnessRecoveryCardComponent`, `HarnessRunnersPage`,
`HarnessEvalsPage`, `HarnessEvalRunPage`, `HarnessEvalResultsPage`.

### Already covered (19)

Story (or demo page) present and no dedicated demo page needed:

- `DcfAddPropertiesComponent` — `src/stories/add-properties.stories.ts` (page not needed; embedded in model-builder
  story).
- `AtFileComposerComponent` — `src/stories/at-file-composer.stories.ts`.
- `AtFileSettingsComponent` — `src/stories/at-file-composer.stories.ts` (Settings story).
- `GenuiBlockComponent` — `src/stories/genui-renderers.stories.ts`.
- `GenuiNodeComponent` — rendered through `GenuiBlock` in `src/stories/genui-renderers.stories.ts` (indirect; a
  node-level story is still listed above for its remaining states).
- `GenuiActionProvenanceComponent` — rendered through `GenuiBlock` in `src/stories/genui-renderers.stories.ts`
  (indirect, empty state only).
- `GenuiGanttComponent`, `GenuiScheduleComponent`, `GenuiSocialPostComponent` —
  `src/stories/genui-renderers.stories.ts`.
- `PrimitiveModelComponent`, `PrimitiveStackComponent`, `PrimitiveTextComponent`, `PrimitiveBadgeComponent`,
  `PrimitiveSurfaceComponent` — `src/stories/primitives.stories.ts`.
- `SlotOutletComponent` — `src/stories/slot-outlet.stories.ts`.
- `TerminalSurfaceComponent`, `TerminalApprovalComponent`, `TerminalQuestionComponent` —
  `src/stories/terminal.stories.ts`.
- `FeatureFlagsPage` — demo page `/feature-flags` (+ `/feature-flags-model` route).

Note: `GenuiNodeComponent` and `GenuiActionProvenanceComponent` are counted as covered only because
`genui-renderers.stories.ts` renders them through `GenuiBlockComponent`; their own variants/states are not exercised
directly (the provenance element mounts empty), so they remain follow-up story work if strict per-state coverage is
required.
