# Entry component contract port — roadmap

Ordered **newest to oldest** by the first commit that added each component file in this repository,
with commit order as the tiebreaker (merge baseline 2026-11-11 onward). `ported` was audited on
2026-12-16 with the mechanical rules in `check-roadmap.mjs`; a planner re-verifies the first pending
row against the code before writing the next spec.

Status vocabulary: `ported` (meets the component contract, no work) · `pending` ·
`in spec <name>` · `done <commit>` · `excluded` (out of the port program; graph editor only, not
audited as pending or ported). Gaps name every missing contract artifact found by the audit.
The `saaskit:` note records the counterpart found in the read-only reference checkout
`/home/demerson/development/saaskit/angular` on 2026-12-16 (115 of 173 have one; a counterpart
must be inspected for partial migration before the port, as the owner asked).

This file is the series guide: when a spec is delivered, the orchestrator dispatches the next planner
with this roadmap, and that planner takes the first `pending` row (a very large component gets a spec
of its own; otherwise up to two, provided they share no file). A flat component file is moved into its
own `<area>/<name>/` folder by its spec so the six contract artifacts can live together.

**Program policy (2026-12-16):** every row and every future spec of this program follows
[`POLICY.md`](POLICY.md) — no before/after screenshots; evidence is the mechanical contract gate plus
deterministic specs and the recorded gate commands; a visual check may be noted in `REPORT.md`
without a PNG. `ChangeDetectionStrategy.OnPush` is NOT a gap for an existing component: one that
already declares it keeps it, one that lacks it stays as-is. Rows 1-3 predate the rule and keep
their archived specs as delivered.

**Program scope (2026-12-16):** the program covers the secondary entry points EXCEPT
`src/diagrams/components/graph/**`. The 37 graph editor rows are `excluded`: the editor keeps its
own rules (`workdocs/ai/project/technical-docs/design-specification/08-graph-design.md` and the
graph skills), and no port spec or contract rewrite applies to it. Owner decision (verbatim):
"nao pow, nao inclui graph!".

| # | Entry | Component | Tag | Added | Status | Spec | Gaps / notes |
| ---: | --- | --- | --- | --- | --- | --- | --- |
| 1 | harness-ui | `HarnessFilePreviewComponent` | `ngx-decaf-harness-file-preview` | 2026-12-15 (`fada5a6b`) | done 7c764585 | entry-component-contract-port | folder `src/harness-ui/workspaces/harness-file-preview/`; theme.ts, README, spec, story and palette green; delivered `7c764585`; saaskit: none |
| 2 | harness-ui | `HarnessRewindConfirmComponent` | `ngx-decaf-harness-rewind-confirm` | 2026-12-13 (`d5696a0d`) | done d197ccac | entry-component-contract-port | folder `src/harness-ui/chat/harness-rewind-confirm/`; theme.ts, README, spec, story and palette green; delivered `d197ccac`; saaskit: none |
| 3 | harness-ui | `HarnessSessionActivitiesComponent` | `ngx-decaf-harness-session-activities` | 2026-12-13 (`d5696a0d`) | done f49efa4e | entry-component-contract-port-harness-ui | folder `src/harness-ui/chat/session-activities/`; theme.ts, README, spec, story and palette green; delivered `f49efa4e` + `8de66f55`; saaskit: none |
| 4 | harness-ui | `HarnessProviderManagerComponent` | `ngx-decaf-harness-provider-manager` | 2026-12-13 (`d5696a0d`) | in spec entry-component-contract-port-harness-provider-manager | entry-component-contract-port-harness-provider-manager | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; off-palette hex #15803d,#b91c1c; saaskit: none |
| 5 | harness-ui | `HarnessMemorySkillsComponent` | `ngx-decaf-harness-memory-skills` | 2026-12-13 (`34d57d6e`) | pending |  | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; off-palette hex #15803d,#b91c1c; saaskit: none |
| 6 | harness-ui | `HarnessRecoverableGroupComponent` | `ngx-decaf-harness-recoverable-group` | 2026-12-13 (`34d57d6e`) | pending |  | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; off-palette hex #9a6700,#d4a72c; saaskit: none |
| 7 | harness-ui | `HarnessRecoveryCardComponent` | `ngx-decaf-harness-recovery-card` | 2026-12-13 (`34d57d6e`) | pending |  | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; off-palette hex #9a6700,#cf222e,#d4a72c; saaskit: none |
| 8 | gen-ui | `GenuiVisualComponent` | `ngx-decaf-genui-visual` | 2026-12-13 (`cbde8821`) | pending |  | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; off-palette hex #b42318; saaskit: none |
| 9 | harness-ui | `HarnessDecisionsComponent` | `ngx-decaf-harness-decisions` | 2026-12-13 (`a9bcbf5d`) | pending |  | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; off-palette hex #1a7f37,#cf222e,#dafbe1; saaskit: none |
| 10 | harness-ui | `HarnessPlanTableComponent` | `ngx-decaf-harness-plan-table` | 2026-12-13 (`a9bcbf5d`) | pending |  | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; off-palette hex #15803d; saaskit: none |
| 11 | harness-ui | `HarnessScopedCredentialsComponent` | `ngx-decaf-harness-scoped-credentials` | 2026-12-13 (`1745882c`) | pending |  | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; saaskit: none |
| 12 | harness-ui | `HarnessScopedIntegrationsComponent` | `ngx-decaf-harness-scoped-integrations` | 2026-12-13 (`1745882c`) | pending |  | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; saaskit: none |
| 13 | harness-ui | `HarnessWorkspacePickerComponent` | `ngx-decaf-harness-workspace-picker` | 2026-12-13 (`1745882c`) | pending |  | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; saaskit: none |
| 14 | barcode | `DcfBarcodeComponent` | `ngx-decaf-barcode` | 2026-12-10 (`946806ba`) | ported |  | saaskit: barcode/components/barcode/barcode.component.ts |
| 15 | builders | `DcfBuilderDashboardComponent` | `ngx-decaf-builder-dashboard` | 2026-12-10 (`946806ba`) | pending |  | no theme.ts; saaskit: builders/dashboard/builder-dashboard.component.ts |
| 16 | calendar | `DcfCalendarComponent` | `ngx-decaf-calendar` | 2026-12-10 (`946806ba`) | ported |  | saaskit: calendar/components/calendar/calendar.component.ts |
| 17 | camera | `DcfCameraComponent` | `ngx-decaf-camera` | 2026-12-10 (`946806ba`) | ported |  | README at entry root documents usage; saaskit: camera/camera/camera.component.ts |
| 18 | charts | `DcfApexChartComponent` | `ngx-decaf-apex-chart` | 2026-12-10 (`946806ba`) | pending |  | no html; no scss; no theme.ts; off-palette hex #111827,#374151,#e5e7eb; saaskit: charts/components/apex/apex-chart.component.ts |
| 19 | charts | `DcfApexBarChartComponent` | `ngx-decaf-apex-bar-chart` | 2026-12-10 (`946806ba`) | pending |  | no html; no scss; no theme.ts; no spec; no IDecafComponent/base; saaskit: charts/components/apex/bar/apex-bar-chart.component.ts |
| 20 | charts | `DcfApexLineChartComponent` | `ngx-decaf-apex-line-chart` | 2026-12-10 (`946806ba`) | pending |  | no html; no scss; no theme.ts; no spec; no IDecafComponent/base; saaskit: charts/components/apex/line/apex-line-chart.component.ts |
| 21 | charts | `DcfApexPieChartComponent` | `ngx-decaf-apex-pie-chart` | 2026-12-10 (`946806ba`) | pending |  | no html; no scss; no theme.ts; no spec; no IDecafComponent/base; saaskit: charts/components/apex/pie/apex-pie-chart.component.ts |
| 22 | charts | `DcfApexRadarChartComponent` | `ngx-decaf-apex-radar-chart` | 2026-12-10 (`946806ba`) | pending |  | no html; no scss; no theme.ts; no spec; no IDecafComponent/base; saaskit: charts/components/apex/radar/apex-radar-chart.component.ts |
| 23 | charts | `DcfApexRadialChartComponent` | `ngx-decaf-apex-radial-chart` | 2026-12-10 (`946806ba`) | pending |  | no html; no scss; no theme.ts; no spec; no IDecafComponent/base; saaskit: charts/components/apex/radial/apex-radial-chart.component.ts |
| 24 | charts | `DcfBarChartComponent` | `ngx-decaf-bar-chart` | 2026-12-10 (`946806ba`) | pending |  | no html; no scss; no theme.ts; no spec; no IDecafComponent/base; saaskit: charts/components/echarts/bar/bar-chart.component.ts |
| 25 | charts | `DcfChartComponent` | `ngx-decaf-chart` | 2026-12-10 (`946806ba`) | pending |  | off-palette hex #0891b2,#0e7490,#111827,#1d4ed8; saaskit: charts/components/echarts/chart.component.ts |
| 26 | charts | `DcfLineChartComponent` | `ngx-decaf-line-chart` | 2026-12-10 (`946806ba`) | pending |  | no html; no scss; no theme.ts; no spec; no IDecafComponent/base; saaskit: charts/components/echarts/line/line-chart.component.ts |
| 27 | charts | `DcfPieChartComponent` | `ngx-decaf-pie-chart` | 2026-12-10 (`946806ba`) | pending |  | no html; no scss; no theme.ts; no spec; no IDecafComponent/base; saaskit: charts/components/echarts/pie/pie-chart.component.ts |
| 28 | charts | `DcfScatterChartComponent` | `ngx-decaf-scatter-chart` | 2026-12-10 (`946806ba`) | pending |  | no html; no scss; no theme.ts; no spec; no IDecafComponent/base; saaskit: charts/components/echarts/scatter/scatter-chart.component.ts |
| 29 | scanner | `DcfScannerComponent` | `ngx-decaf-scanner` | 2026-12-10 (`946806ba`) | ported |  | README at entry root documents usage; saaskit: scanner/scanner/scanner.component.ts |
| 30 | scrum | `DcfScrumBacklogComponent` | `ngx-decaf-scrum-backlog` | 2026-12-10 (`946806ba`) | ported |  | saaskit: scrum/components/scrum-backlog/scrum-backlog.component.ts |
| 31 | scrum | `DcfScrumSprintBoardComponent` | `ngx-decaf-scrum-sprint-board` | 2026-12-10 (`946806ba`) | ported |  | saaskit: scrum/components/scrum-sprint-board/scrum-sprint-board.component.ts |
| 32 | scrum | `DcfSprintSelectorComponent` | `ngx-decaf-sprint-selector` | 2026-12-10 (`946806ba`) | ported |  | saaskit: scrum/components/sprint-selector/sprint-selector.component.ts |
| 33 | agent | `DcfChatAgentStepComponent` | `ngx-decaf-chat-agent-step` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-agent-step/chat-agent-step.component.ts |
| 34 | agent | `DcfChatApprovalComponent` | `ngx-decaf-chat-approval` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-approval/chat-approval.component.ts |
| 35 | agent | `DcfChatArtifactConsoleComponent` | `ngx-decaf-chat-artifact-console` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-artifact-console/chat-artifact-console.component.ts |
| 36 | agent | `DcfChatArtifactDiffComponent` | `ngx-decaf-chat-artifact-diff` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-artifact-diff/chat-artifact-diff.component.ts |
| 37 | agent | `DcfChatArtifactDocumentComponent` | `ngx-decaf-chat-artifact-document` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-artifact-document/chat-artifact-document.component.ts |
| 38 | agent | `DcfChatArtifactEditorComponent` | `ngx-decaf-chat-artifact-editor` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-artifact-editor/chat-artifact-editor.component.ts |
| 39 | agent | `DcfChatArtifactSkeletonComponent` | `ngx-decaf-chat-artifact-skeleton` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-artifact-skeleton/chat-artifact-skeleton.component.ts |
| 40 | agent | `DcfChatArtifactToolbarComponent` | `ngx-decaf-chat-artifact-toolbar` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-artifact-toolbar/chat-artifact-toolbar.component.ts |
| 41 | agent | `DcfChatArtifactVersionFooterComponent` | `ngx-decaf-chat-artifact-version-footer` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-artifact-version-footer/chat-artifact-version-footer.component.ts |
| 42 | agent | `DcfChatArtifactComponent` | `ngx-decaf-chat-artifact` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-artifact/chat-artifact.component.ts |
| 43 | agent | `DcfChatAttachmentInputComponent` | `ngx-decaf-chat-attachment-input` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-attachment-input/chat-attachment-input.component.ts |
| 44 | agent | `DcfChatAttachmentPartComponent` | `ngx-decaf-chat-attachment-part` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-attachment-part/chat-attachment-part.component.ts |
| 45 | agent | `DcfChatAttachmentPreviewComponent` | `ngx-decaf-chat-attachment-preview` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-attachment-preview/chat-attachment-preview.component.ts |
| 46 | agent | `DcfChatCodeBlockComponent` | `ngx-decaf-chat-code-block` | 2026-12-10 (`ae2bd906`) | pending |  | off-palette hex #8b9cb3,#90cdf4,#9ae6b4,#cbd5e0; saaskit: agent/components/chat-code-block/chat-code-block.component.ts |
| 47 | agent | `DcfChatConversationComponent` | `ngx-decaf-chat-conversation` | 2026-12-10 (`ae2bd906`) | pending |  | no IDecafComponent/base; saaskit: agent/components/chat-conversation/chat-conversation.component.ts |
| 48 | agent | `DcfChatGreetingComponent` | `ngx-decaf-chat-greeting` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-greeting/chat-greeting.component.ts |
| 49 | agent | `DcfChatHeaderComponent` | `ngx-decaf-chat-header` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-header/chat-header.component.ts |
| 50 | agent | `DcfChatHistoryItemComponent` | `ngx-decaf-chat-history-item` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-history-item/chat-history-item.component.ts |
| 51 | agent | `DcfChatHistoryComponent` | `ngx-decaf-chat-history` | 2026-12-10 (`ae2bd906`) | pending |  | no IDecafComponent/base; saaskit: agent/components/chat-history/chat-history.component.ts |
| 52 | agent | `DcfChatIconComponent` | `ngx-decaf-chat-icon` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-icon/chat-icon.component.ts |
| 53 | agent | `DcfChatKnowledgeBaseSelectorComponent` | `ngx-decaf-chat-knowledge-base-selector` | 2026-12-10 (`ae2bd906`) | pending |  | no IDecafComponent/base; saaskit: agent/components/chat-knowledge-base-selector/chat-knowledge-base-selector.component.ts |
| 54 | agent | `DcfChatMessageActionsComponent` | `ngx-decaf-chat-message-actions` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-message-actions/chat-message-actions.component.ts |
| 55 | agent | `DcfChatMessageEditorComponent` | `ngx-decaf-chat-message-editor` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-message-editor/chat-message-editor.component.ts |
| 56 | agent | `DcfChatModelSelectorComponent` | `ngx-decaf-chat-model-selector` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-model-selector/chat-model-selector.component.ts |
| 57 | agent | `DcfChatNestedAgentComponent` | `ngx-decaf-chat-nested-agent` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-nested-agent/chat-nested-agent.component.ts |
| 58 | agent | `DcfChatNotificationComponent` | `ngx-decaf-chat-notification` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-notification/chat-notification.component.ts |
| 59 | agent | `DcfChatProgressComponent` | `ngx-decaf-chat-progress` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-progress/chat-progress.component.ts |
| 60 | agent | `DcfChatReasoningComponent` | `ngx-decaf-chat-reasoning` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-reasoning/chat-reasoning.component.ts |
| 61 | agent | `DcfChatSlashCommandsComponent` | `ngx-decaf-chat-slash-commands` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-slash-commands/chat-slash-commands.component.ts |
| 62 | agent | `DcfChatStructuredObjectComponent` | `ngx-decaf-chat-structured-object` | 2026-12-10 (`ae2bd906`) | pending |  | off-palette hex #0f766e; saaskit: agent/components/chat-structured-object/chat-structured-object.component.ts |
| 63 | agent | `DcfChatSuggestedActionsComponent` | `ngx-decaf-chat-suggested-actions` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-suggested-actions/chat-suggested-actions.component.ts |
| 64 | agent | `DcfChatSuggestionDialogComponent` | `ngx-decaf-chat-suggestion-dialog` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-suggestion-dialog/chat-suggestion-dialog.component.ts |
| 65 | agent | `DcfChatTelemetryComponent` | `ngx-decaf-chat-telemetry` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-telemetry/chat-telemetry.component.ts |
| 66 | agent | `DcfChatThinkingMessageComponent` | `ngx-decaf-chat-thinking-message` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-thinking-message/chat-thinking-message.component.ts |
| 67 | agent | `DcfChatToolOrdersComponent` | `ngx-decaf-chat-tool-orders` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-tool-orders/chat-tool-orders.component.ts |
| 68 | agent | `DcfChatToolTrackerComponent` | `ngx-decaf-chat-tool-tracker` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-tool-tracker/chat-tool-tracker.component.ts |
| 69 | agent | `DcfChatToolWeatherComponent` | `ngx-decaf-chat-weather` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-tool-weather/chat-tool-weather.component.ts |
| 70 | agent | `DcfChatToolComponent` | `ngx-decaf-chat-tool` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-tool/chat-tool.component.ts |
| 71 | agent | `DcfChatVisibilitySelectorComponent` | `ngx-decaf-chat-visibility-selector` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-visibility-selector/chat-visibility-selector.component.ts |
| 72 | agent | `DcfChatWorkflowStatusComponent` | `ngx-decaf-chat-workflow-status` | 2026-12-10 (`ae2bd906`) | ported |  | saaskit: agent/components/chat-workflow-status/chat-workflow-status.component.ts |
| 73 | kanban | `DcfKanbanBoardComponent` | `ngx-decaf-kanban-board` | 2026-12-10 (`73499f29`) | ported |  | saaskit: kanban/components/kanban-board/kanban-board.component.ts |
| 74 | kanban | `DcfKanbanCardComponent` | `ngx-decaf-kanban-card` | 2026-12-10 (`73499f29`) | ported |  | saaskit: kanban/components/kanban-card/kanban-card.component.ts |
| 75 | kanban | `DcfKanbanColumnComponent` | `ngx-decaf-kanban-column` | 2026-12-10 (`73499f29`) | ported |  | saaskit: kanban/components/kanban-column/kanban-column.component.ts |
| 76 | harness-ui | `HarnessAgentEditor` | `ngx-decaf-harness-agent-editor` | 2026-12-09 (`f5e824eb`) | pending |  | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; off-palette hex #15803d,#2563eb,#6b7280,#9ca3af; saaskit: none |
| 77 | harness-ui | `HarnessAgentLibrary` | `ngx-decaf-harness-agent-library` | 2026-12-09 (`f5e824eb`) | pending |  | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; off-palette hex #15803d,#2563eb,#6b7280,#9ca3af; saaskit: none |
| 78 | harness-ui | `HarnessAgentTestBench` | `ngx-decaf-harness-agent-test-bench` | 2026-12-09 (`f5e824eb`) | pending |  | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; off-palette hex #2563eb,#6b7280,#b91c1c; saaskit: none |
| 79 | harness-ui | `HarnessBlockInspector` | `ngx-decaf-harness-block-inspector` | 2026-12-09 (`f5e824eb`) | pending |  | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; off-palette hex #6b7280,#b91c1c; saaskit: none |
| 80 | harness-ui | `HarnessBlockPalette` | `ngx-decaf-harness-block-palette` | 2026-12-09 (`f5e824eb`) | pending |  | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; off-palette hex #16a34a,#2563eb,#6b7280; saaskit: none |
| 81 | harness-ui | `HarnessWorkflowCanvas` | `ngx-decaf-harness-workflow-canvas` | 2026-12-09 (`f5e824eb`) | pending |  | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; off-palette hex #06b6d4,#15803d,#166534,#16a34a; saaskit: none |
| 82 | harness-ui | `HarnessBoardPage` | `ngx-decaf-harness-board-page` | 2026-12-09 (`590cdd72`) | pending |  | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; saaskit: none |
| 83 | harness-ui | `GraphCanvas` | `ngx-decaf-graph-canvas` | 2026-12-09 (`590cdd72`) | pending |  | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; off-palette hex #16a34a,#2563eb,#6b7280,#d97706; saaskit: none |
| 84 | harness-ui | `RunGraphMini` | `ngx-decaf-run-graph-mini` | 2026-12-09 (`590cdd72`) | pending |  | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; saaskit: none |
| 85 | harness-ui | `HarnessProjectSettings` | `ngx-decaf-harness-project-settings` | 2026-12-09 (`590cdd72`) | pending |  | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; saaskit: none |
| 86 | harness-ui | `HarnessProjectsPage` | `ngx-decaf-harness-projects-page` | 2026-12-09 (`590cdd72`) | pending |  | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; saaskit: none |
| 87 | harness-ui | `HarnessWorkspaceFilesTab` | `ngx-decaf-harness-workspace-files-tab` | 2026-12-09 (`590cdd72`) | pending |  | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; saaskit: none |
| 88 | harness-ui | `HarnessWorkspacesPage` | `ngx-decaf-harness-workspaces-page` | 2026-12-09 (`590cdd72`) | pending |  | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; off-palette hex #15803d; saaskit: none |
| 89 | harness-ui | `HarnessCommandPaletteComponent` | `ngx-decaf-harness-command-palette` | 2026-12-09 (`38baefae`) | pending |  | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; saaskit: none |
| 90 | harness-ui | `HarnessBreadcrumbComponent` | `ngx-decaf-harness-breadcrumb` | 2026-12-09 (`38baefae`) | pending |  | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; saaskit: none |
| 91 | harness-ui | `HarnessRailComponent` | `ngx-decaf-harness-rail` | 2026-12-09 (`38baefae`) | pending |  | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; saaskit: none |
| 92 | harness-ui | `HarnessShellComponent` | `ngx-decaf-harness-shell` | 2026-12-09 (`38baefae`) | pending |  | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; saaskit: none |
| 93 | agent | `DcfChatReferenceTextComponent` | `ngx-decaf-chat-reference-text` | 2026-12-07 (`d87bfc0a`) | pending |  | no spec; off-palette hex #2f9e9e,#6b5bd2; saaskit: agent/components/chat-reference-text/chat-reference-text.component.ts |
| 94 | agent | `DcfChatSkillRowComponent` | `ngx-decaf-chat-skill-row` | 2026-12-07 (`d87bfc0a`) | pending |  | no spec; off-palette hex #2f9e9e,#3c9a5f,#d9534f; saaskit: agent/components/chat-skill-row/chat-skill-row.component.ts |
| 95 | primitives | `PrimitiveBadgeComponent` | `ngx-decaf-primitive-badge` | 2026-12-07 (`d87bfc0a`) | pending |  | no html; no scss; no theme.ts; no spec; no @Dynamic; no IDecafComponent/base; off-palette hex #15803d,#1d4ed8,#374151,#6b7280; saaskit: none |
| 96 | primitives | `PrimitiveModelComponent` | `ngx-decaf-primitive-model` | 2026-12-07 (`d87bfc0a`) | pending |  | no html; no scss; no theme.ts; no story; no @Dynamic; no IDecafComponent/base; off-palette hex #e5e7eb; saaskit: none |
| 97 | primitives | `PrimitiveStackComponent` | `ngx-decaf-primitive-stack` | 2026-12-07 (`d87bfc0a`) | pending |  | no html; no scss; no theme.ts; no spec; no @Dynamic; no IDecafComponent/base; saaskit: none |
| 98 | primitives | `PrimitiveSurfaceComponent` | `ngx-decaf-primitive-surface` | 2026-12-07 (`d87bfc0a`) | pending |  | no html; no scss; no theme.ts; no spec; no @Dynamic; no IDecafComponent/base; off-palette hex #111827,#6b7280,#bfdbfe,#e5e7eb; saaskit: none |
| 99 | primitives | `PrimitiveTextComponent` | `ngx-decaf-primitive-text` | 2026-12-07 (`d87bfc0a`) | pending |  | no html; no scss; no theme.ts; no spec; no @Dynamic; no IDecafComponent/base; off-palette hex #15803d,#2563eb,#6b7280,#b45309; saaskit: none |
| 100 | slots | `SlotOutletComponent` | `ngx-decaf-slot-outlet` | 2026-12-07 (`d87bfc0a`) | pending |  | no html; no scss; no spec; no @Dynamic; no IDecafComponent/base; saaskit: none |
| 101 | diagrams | `GraphTemplatesGalleryComponent` | `ngx-decaf-graph-templates-gallery` | 2026-12-07 (`5c919cea`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 102 | gen-ui | `GenuiGanttComponent` | `ngx-decaf-genui-gantt` | 2026-12-03 (`7413bafb`) | pending |  | no theme.ts; no README; no story; no @Dynamic; no IDecafComponent/base; off-palette hex #042f14,#0b1630,#0d0d0d,#0f172a; saaskit: none |
| 103 | gen-ui | `GenuiScheduleComponent` | `ngx-decaf-genui-schedule` | 2026-12-03 (`7413bafb`) | pending |  | no theme.ts; no story; no @Dynamic; no IDecafComponent/base; off-palette hex #0002,#101828,#111827,#202124; saaskit: none |
| 104 | gen-ui | `GenuiSocialPostComponent` | `ngx-decaf-genui-social-post` | 2026-12-03 (`7413bafb`) | pending |  | no theme.ts; no README; no story; no @Dynamic; no IDecafComponent/base; off-palette hex #0a66c2,#0f1419,#0f77b8,#1d9bf0; saaskit: none |
| 105 | agent | `DcfChatMessageComponent` | `ngx-decaf-chat-message` | 2026-11-20 (`24097fad`) | pending |  | off-palette hex #0f172a,#92400e,#e2e8f0; saaskit: agent/components/chat-message/chat-message.component.ts |
| 106 | agent | `DcfDswComposerShellComponent` | `ngx-decaf-dsw-composer-shell` | 2026-11-20 (`24097fad`) | pending |  | no README; saaskit: agent/components/dsw-composer-shell/dsw-composer-shell.component.ts |
| 107 | agent | `DcfDswSessionHeaderComponent` | `ngx-decaf-dsw-session-header` | 2026-11-20 (`24097fad`) | pending |  | no README; saaskit: agent/components/dsw-session-header/dsw-session-header.component.ts |
| 108 | agent | `DcfDswSettingsDrawerComponent` | `ngx-decaf-dsw-settings-drawer` | 2026-11-20 (`24097fad`) | pending |  | no README; saaskit: agent/components/dsw-settings-drawer/dsw-settings-drawer.component.ts |
| 109 | agent | `DcfDswSidebarComponent` | `ngx-decaf-dsw-sidebar` | 2026-11-20 (`24097fad`) | ported |  | saaskit: agent/components/dsw-sidebar/dsw-sidebar.component.ts |
| 110 | gen-ui | `GenuiDiagramComponent` | `ngx-decaf-genui-diagram` | 2026-11-20 (`24097fad`) | pending |  | no html; no scss; no theme.ts; no README; no spec; no @Dynamic; no IDecafComponent/base; off-palette hex #0ca678,#1f2430,#1f9ed4,#3b5bdb; saaskit: none |
| 111 | gen-ui | `GenuiEchartComponent` | `ngx-decaf-genui-echart` | 2026-11-20 (`24097fad`) | pending |  | no html; no scss; no theme.ts; no README; no @Dynamic; no IDecafComponent/base; off-palette hex #1f2430,#4b5563,#d9dee8; saaskit: none |
| 112 | gen-ui | `GenuiMapComponent` | `ngx-decaf-genui-map` | 2026-11-20 (`24097fad`) | pending |  | no html; no scss; no theme.ts; no README; no spec; no @Dynamic; no IDecafComponent/base; off-palette hex #3b5bdb,#6b7280,#e8590c,#eef2f8; saaskit: none |
| 113 | gen-ui | `GenuiMermaidComponent` | `ngx-decaf-genui-mermaid` | 2026-11-20 (`24097fad`) | pending |  | no html; no scss; no theme.ts; no README; no spec; no @Dynamic; no IDecafComponent/base; saaskit: none |
| 114 | gen-ui | `GenuiPlotComponent` | `ngx-decaf-genui-plot` | 2026-11-20 (`24097fad`) | pending |  | no html; no scss; no theme.ts; no README; no spec; no @Dynamic; no IDecafComponent/base; off-palette hex #1f9ed4,#22a06b,#3b5bdb,#9c36b5; saaskit: none |
| 115 | gen-ui | `GenuiScene3dComponent` | `ngx-decaf-genui-scene3d` | 2026-11-20 (`24097fad`) | pending |  | no html; no scss; no theme.ts; no README; no spec; no @Dynamic; no IDecafComponent/base; saaskit: none |
| 116 | gen-ui | `GenuiSvgComponent` | `ngx-decaf-genui-svg` | 2026-11-20 (`24097fad`) | pending |  | no html; no scss; no theme.ts; no README; no spec; no @Dynamic; no IDecafComponent/base; saaskit: none |
| 117 | gen-ui | `GenuiActionProvenanceComponent` | `ngx-decaf-genui-action-provenance` | 2026-11-20 (`24097fad`) | pending |  | no theme.ts; no README; no spec; no story; no @Dynamic; no IDecafComponent/base; off-palette hex #16a34a,#4b5563,#9ca3af,#d97706; saaskit: none |
| 118 | gen-ui | `GenuiBlockComponent` | `ngx-decaf-genui-block` | 2026-11-20 (`24097fad`) | pending |  | no theme.ts; no @Dynamic; no IDecafComponent/base; off-palette hex #1f2430,#3b5bdb,#6b7280,#d9dee8; saaskit: none |
| 119 | gen-ui | `GenuiFenceComponent` | `ngx-decaf-genui-fence` | 2026-11-20 (`24097fad`) | pending |  | no theme.ts; no @Dynamic; no IDecafComponent/base; off-palette hex #6b7280,#f7f8fb; saaskit: none |
| 120 | gen-ui | `GenuiNodeComponent` | `ngx-decaf-genui-node` | 2026-11-20 (`24097fad`) | pending |  | no theme.ts; no README; no story; no @Dynamic; no IDecafComponent/base; off-palette hex #111827,#166534,#16a34a,#1f2430; saaskit: none |
| 121 | gen-ui | `GenuiPanelDockComponent` | `ngx-decaf-genui-panel-dock` | 2026-11-20 (`24097fad`) | pending |  | no theme.ts; no README; no @Dynamic; no IDecafComponent/base; off-palette hex #3730a3,#6b7280,#d9dee8,#e5e7eb; saaskit: none |
| 122 | agent | `DcfChatComposerComponent` | `ngx-decaf-chat-composer` | 2026-11-19 (`15175932`) | ported |  | saaskit: agent/components/chat-composer/chat-composer.component.ts |
| 123 | files | `AtFileComposerComponent` | `ngx-decaf-at-file-composer` | 2026-11-19 (`15175932`) | pending |  | no theme.ts; no README; no dark story; no @Dynamic; no IDecafComponent/base; off-palette hex #1a237e,#78909c,#90caf9,#b91c1c; saaskit: none |
| 124 | files | `AtFileDockComponent` | `ngx-decaf-at-file-dock` | 2026-11-19 (`15175932`) | pending |  | no theme.ts; no README; no @Dynamic; no IDecafComponent/base; off-palette hex #0f172a,#0f766e,#b91c1c,#cbd5e1; saaskit: none |
| 125 | files | `AtFilePickerComponent` | `ngx-decaf-at-file-picker` | 2026-11-19 (`15175932`) | pending |  | no theme.ts; no README; no @Dynamic; no IDecafComponent/base; off-palette hex #0f172a,#64748b,#cbd5e1; saaskit: none |
| 126 | files | `AtFileSettingsComponent` | `ngx-decaf-at-file-settings` | 2026-11-19 (`15175932`) | pending |  | no theme.ts; no README; no dark story; no @Dynamic; no IDecafComponent/base; off-palette hex #0f172a,#0f766e,#64748b,#b91c1c; saaskit: none |
| 127 | terminal | `TerminalApprovalComponent` | `ngx-decaf-terminal-approval` | 2026-11-19 (`69282646`) | pending |  | no theme.ts; no README; no spec; no story; no @Dynamic; no IDecafComponent/base; saaskit: none |
| 128 | terminal | `TerminalQuestionComponent` | `ngx-decaf-terminal-question` | 2026-11-19 (`69282646`) | pending |  | no theme.ts; no README; no spec; no story; no @Dynamic; no IDecafComponent/base; saaskit: none |
| 129 | terminal | `TerminalSurfaceComponent` | `ngx-decaf-terminal-surface` | 2026-11-19 (`69282646`) | pending |  | no theme.ts; no README; no @Dynamic; no IDecafComponent/base; saaskit: none |
| 130 | diagrams | `GraphCodeEditorHostComponent` | `app-code-editor` | 2026-10-19 (`1ee98e94`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 131 | diagrams | `GraphModelBuilderHostComponent` | `ngx-decaf-model-builder` | 2026-10-19 (`1ee98e94`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 132 | gantt | `DcfGanttComponent` | `ngx-decaf-gantt` | 2026-10-19 (`1ee98e94`) | ported |  | saaskit: gantt/components/gantt/gantt.component.ts |
| 133 | agent | `DcfAgentChatComponent` | `ngx-decaf-agent-chat` | 2026-10-17 (`e425e280`) | pending |  | no IDecafComponent/base; saaskit: agent/components/agent-chat/agent-chat.component.ts |
| 134 | diagrams | `GraphEngineWorkflowPickerComponent` | `app-graph-engine-workflow-picker` | 2026-10-04 (`52bf2a9d`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 135 | charts | `DcfCurveEditorComponent` | `ngx-decaf-curve-editor` | 2026-10-04 (`d30a9b74`) | pending |  | off-palette hex #1f2937,#3880ff,#5f9cff; saaskit: charts/components/echarts/curve-editor/curve-editor.component.ts |
| 136 | math | `DcfMathInputComponent` | `ngx-decaf-math-input` | 2026-10-04 (`d30a9b74`) | pending |  | no IDecafComponent/base; off-palette hex #4c25b8,#5b2ecc,#6a7282,#6b7280; saaskit: math/components/math-input/math-input.component.ts |
| 137 | storyboard | `DcfStoryboardTutorialComponent` | `ngx-decaf-storyboard-tutorial` | 2026-09-28 (`18d8c137`) | pending |  | no dark story; off-palette hex #030712,#111827,#5b2ecc,#f3f4f6; saaskit: storyboard/components/storyboard-tutorial/storyboard-tutorial.component.ts |
| 138 | diagrams | `GraphNodeInlineEditorComponent` | `app-graph-node-inline-editor` | 2026-09-17 (`09c6cfbb`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 139 | diagrams | `GraphWorkflowInputEditorComponent` | `app-graph-workflow-input-editor` | 2026-09-17 (`09c6cfbb`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 140 | diagrams | `GraphBooleanParameterComponent` | `app-graph-boolean-parameter` | 2026-09-02 (`ac493a7e`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 141 | diagrams | `GraphCodeParameterComponent` | `app-graph-code-parameter` | 2026-09-02 (`ac493a7e`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 142 | diagrams | `GraphCollectionParameterComponent` | `app-graph-collection-parameter` | 2026-09-02 (`ac493a7e`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 143 | diagrams | `GraphCredentialParameterComponent` | `app-graph-credential-parameter` | 2026-09-02 (`ac493a7e`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 144 | diagrams | `GraphExpressionParameterComponent` | `app-graph-expression-parameter` | 2026-09-02 (`ac493a7e`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 145 | diagrams | `GraphGenericParameterComponent` | `app-graph-generic-parameter` | 2026-09-02 (`ac493a7e`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 146 | diagrams | `GraphHiddenParameterComponent` | `app-graph-hidden-parameter` | 2026-09-02 (`ac493a7e`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 147 | diagrams | `GraphNoticeParameterComponent` | `app-graph-notice-parameter` | 2026-09-02 (`ac493a7e`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 148 | diagrams | `GraphNumberParameterComponent` | `app-graph-number-parameter` | 2026-09-02 (`ac493a7e`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 149 | diagrams | `GraphObjectParameterComponent` | `app-graph-object-parameter` | 2026-09-02 (`ac493a7e`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 150 | diagrams | `GraphOptionsParameterComponent` | `app-graph-options-parameter` | 2026-09-02 (`ac493a7e`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 151 | diagrams | `GraphParameterFieldComponent` | `app-graph-parameter-field` | 2026-09-02 (`ac493a7e`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 152 | diagrams | `GraphResourceLocatorParameterComponent` | `app-graph-resource-locator-parameter` | 2026-09-02 (`ac493a7e`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 153 | diagrams | `GraphTextParameterComponent` | `app-graph-text-parameter` | 2026-09-02 (`ac493a7e`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 154 | cron | `DcfCronBuilderComponent` | `ngx-decaf-cron-builder` | 2026-08-21 (`09daaab5`) | pending |  | no IDecafComponent/base; saaskit: cron/components/cron-builder/cron-builder.component.ts |
| 155 | diagrams | `GraphEdgeTemplateComponent` | `ngx-decaf-graph-edge-template` | 2026-08-21 (`ab487423`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 156 | diagrams | `GraphIoViewerComponent` | `app-graph-io-viewer` | 2026-08-21 (`ab487423`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 157 | diagrams | `GraphLogsWidgetComponent` | `app-graph-logs-widget` | 2026-08-21 (`ab487423`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 158 | diagrams | `GraphNodeInspectionComponent` | `app-graph-node-inspection` | 2026-08-21 (`ab487423`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 159 | cron | `DcfCronSelectorFieldComponent` | `ngx-decaf-cron-selector-field` | 2026-08-06 (`b19b22d8`) | pending |  | no IDecafComponent/base; saaskit: cron/components/cron-selector-field/cron-selector-field.component.ts |
| 160 | diagrams | `GraphGhostNodeTemplateComponent` | `app-graph-ghost-node-template` | 2026-07-29 (`fdc56902`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 161 | code-editor | `DcfCodeEditorComponent` | `ngx-decaf-code-editor` | 2026-07-08 (`58a4d0e4`) | pending |  | no IDecafComponent/base; off-palette hex #7d8799,#9aa4b1,#c678dd,#d99bec; saaskit: code-editor/components/code-editor/code-editor.component.ts |
| 162 | diagrams | `GraphToolbarComponent` | `app-graph-toolbar` | 2026-07-08 (`58a4d0e4`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 163 | diagrams | `GraphChatComponent` | `ngx-decaf-graph-chat` | 2026-07-07 (`268dcaf6`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 164 | diagrams | `GraphHomeComponent` | `ngx-decaf-graph-home` | 2026-07-07 (`268dcaf6`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 165 | diagrams | `GraphHeaderbarComponent` | `ngx-decaf-graph-headerbar` | 2026-07-07 (`8537c562`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 166 | diagrams | `GraphSidebarMenuComponent` | `ngx-decaf-graph-sidebar-menu` | 2026-07-07 (`8537c562`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 167 | diagrams | `GraphConditionEditorComponent` | `app-graph-condition-editor` | 2026-07-03 (`b1176f70`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 168 | diagrams | `GraphSwitchEditModalComponent` | `app-graph-switch-edit-modal` | 2026-07-03 (`b1176f70`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 169 | diagrams | `GraphNodeEditModalComponent` | `app-graph-node-edit-modal` | 2026-07-02 (`0bf7abca`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 170 | diagrams | `GraphPortFieldComponent` | `app-graph-port-field` | 2026-07-02 (`0bf7abca`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 171 | diagrams | `GraphBoundaryNodeTemplateComponent` | `app-graph-boundary-node-template` | 2026-06-18 (`89a5e91b`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 172 | diagrams | `GraphNodeTemplateComponent` | `app-graph-node-template` | 2026-06-18 (`89a5e91b`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
| 173 | diagrams | `GraphRendererComponent` | `app-graph-renderer` | 2026-06-18 (`89a5e91b`) | excluded |  | graph editor: out of the port program (owner decision 2026-12-16; governed by the graph design specification) |
