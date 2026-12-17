# Harness UI

## What it is

`src/harness-ui` is the `@decaf-ts/for-angular/harness-ui` secondary entry point: the harness
workspace screens (board, projects, workspaces, integrations, providers, runners, workflow,
studio, shell, chat, evals, usage, command palette) over the REST/SSE client in `api/`. Ported
from upstream 1.5.0 with `Dcf*`/`ngx-decaf-*` names; `public-api.ts` is the entry surface.

The three newest screens follow the repository component contract like `src/lib` components:
`HarnessFilePreviewComponent` (`workspaces/harness-file-preview/`),
`HarnessRewindConfirmComponent` (`chat/harness-rewind-confirm/`) and
`HarnessSessionActivitiesComponent` (`chat/session-activities/`) carry `theme.ts` Tailwind
slots, external template/styles, `IDecafComponent` + `@Dynamic()` and a component README.
`HarnessProviderManagerComponent` (`providers/harness-provider-manager/`) follows the same
contract. `HarnessMemorySkillsComponent` (`memory/harness-memory-skills/`),
`HarnessRecoverableGroupComponent` (`recovery/harness-recoverable-group/`) and
`HarnessRecoveryCardComponent` (`recovery/harness-recovery-card/`) follow it too.
`HarnessDecisionsComponent` (`chat/harness-decisions/`) and `HarnessPlanTableComponent`
(`chat/harness-plan-table/`) follow the same contract.
`HarnessScopedCredentialsComponent` (`projects/harness-scoped-credentials/`) and
`HarnessScopedIntegrationsComponent` (`projects/harness-scoped-integrations/`) follow the same
contract as well.
`HarnessWorkspacePickerComponent` (`projects/harness-workspace-picker/`) follows the same contract.
`HarnessAgentEditor` (`studio/harness-agent-editor/`) and `HarnessAgentLibrary`
(`studio/harness-agent-library/`) follow the same contract.
`HarnessAgentTestBench` (`studio/harness-agent-test-bench/`) and `HarnessBlockInspector`
(`workflow/harness-block-inspector/`) follow the same contract.
`HarnessBlockPalette` (`workflow/harness-block-palette/`) follows the same contract.
`HarnessWorkflowCanvas` (`workflow/harness-workflow-canvas/`) follows the same contract.
`HarnessBoardPage` (`board/harness-board-page/`) follows the same contract.
`RunGraphMini` (`graph/run-graph-mini/`) and `HarnessProjectSettings`
(`projects/harness-project-settings/`) follow the same contract.
`GraphCanvas` (`graph/graph-canvas/`) follows the same contract.
`HarnessProjectsPage` (`projects/harness-projects-page/`) follows the same contract.
`HarnessWorkspaceFilesTab` (`workspaces/harness-workspace-files-tab/`) follows the same contract.
`HarnessWorkspacesPage` (`workspaces/harness-workspaces-page/`) follows the same contract.
`HarnessCommandPaletteComponent` (`command-palette/`) and `HarnessBreadcrumbComponent`
(`shell/harness-breadcrumb/`) follow the same contract.
`HarnessRailComponent` (`shell/harness-rail/`) and `HarnessShellComponent`
(`shell/harness-shell/`) follow the same contract.
The remaining screens keep **inline component styles** (deliberate, upstream
parity — upstream styling is not ported beyond the shared `_tokens.scss`) until their own
specs convert them.

## Catalog contract (consumer-supplied strings)

The screens resolve user-visible strings through `DcfTranslatePipe` /
`TranslateService.instant` under the `harness.*` namespace. The library ships **1066**
`harness.*` leaf keys in `src/lib/i18n/data/{en,pt}.json` — the **1065** upstream keys plus
one library-owned key, `harness.evals.loading` (the eval screens' loading status line).

The **145** keys below are owned by the consuming harness app, which must merge them into
its translation resources (same `provideDecafI18nLoader` resources shape the running app
uses). The **19** keys ending in `.` are dynamic prefixes: the consumer supplies every
suffix the app can produce (e.g. `harness.board.status.` + the board status value), so no
suffix list is invented here.

Recompute the list any time with the derivation rule: every non-spec `harness.*` string
literal under `src/harness-ui/**` minus the leaf keys of `src/lib/i18n/data/en.json` (en
and pt share the same key set).

```text
harness.ai.providers.health.
harness.ai.usage.scope.
harness.ai.usage.view.
harness.board.drawer.activity
harness.board.drawer.agent
harness.board.drawer.assignee
harness.board.drawer.budget
harness.board.drawer.chat
harness.board.drawer.chooseAgent
harness.board.drawer.chooseWorkflow
harness.board.drawer.clearRoute
harness.board.drawer.conversation
harness.board.drawer.description
harness.board.drawer.noDescription
harness.board.drawer.openSession
harness.board.drawer.route.
harness.board.drawer.runAgent
harness.board.drawer.runWorkflow
harness.board.drawer.unassigned
harness.board.drawer.workflow
harness.board.route.agentDone
harness.board.route.chatDone
harness.board.route.cleared
harness.board.route.noSession
harness.board.route.workflowDone
harness.board.source.
harness.board.status.
harness.board.toolbar.newTask
harness.board.toolbar.project
harness.chat.plan.state.
harness.credentials.level.
harness.evals.tab.
harness.evals.tabHint.
harness.graph.priority.
harness.graph.status.
harness.integrations.action.archive
harness.integrations.action.none
harness.integrations.action.pause
harness.integrations.action.run
harness.integrations.action.stop
harness.integrations.column.blocked
harness.integrations.column.done
harness.integrations.column.inProgress
harness.integrations.column.intake
harness.integrations.column.review
harness.integrations.connected
harness.integrations.connection.account
harness.integrations.connection.replace
harness.integrations.connection.scope
harness.integrations.connection.scopeProject
harness.integrations.connection.scopeUser
harness.integrations.connection.siteUrl
harness.integrations.connection.title
harness.integrations.connection.token
harness.integrations.connection.tokenHelp
harness.integrations.field.description
harness.integrations.field.externalId
harness.integrations.field.labels
harness.integrations.field.priority
harness.integrations.field.title
harness.integrations.fieldMap.externalField
harness.integrations.fieldMap.subtitle
harness.integrations.fieldMap.taskField
harness.integrations.fieldMap.title
harness.integrations.group.code
harness.integrations.group.notify
harness.integrations.group.ticketing
harness.integrations.health.healthy
harness.integrations.lastSync
harness.integrations.listLabel
harness.integrations.notConnected
harness.integrations.provider.github
harness.integrations.provider.githubRepo
harness.integrations.provider.gitlab
harness.integrations.provider.jira
harness.integrations.provider.jiraSite
harness.integrations.provider.linear
harness.integrations.provider.notConnected
harness.integrations.provider.slack
harness.integrations.provider.slackChannel
harness.integrations.provider.zendesk
harness.integrations.recent.openLog
harness.integrations.recent.title
harness.integrations.rule.createTasks
harness.integrations.rule.createTasksDesc
harness.integrations.rule.pushEvidence
harness.integrations.rule.pushEvidenceDesc
harness.integrations.rule.writeStatus
harness.integrations.rule.writeStatusDesc
harness.integrations.save
harness.integrations.search
harness.integrations.state.off
harness.integrations.state.on
harness.integrations.status.blocked
harness.integrations.status.done
harness.integrations.status.inProgress
harness.integrations.status.inReview
harness.integrations.status.toDo
harness.integrations.statusMap.action
harness.integrations.statusMap.column
harness.integrations.statusMap.external
harness.integrations.statusMap.subtitle
harness.integrations.statusMap.title
harness.integrations.sync.direction
harness.integrations.sync.jql
harness.integrations.sync.minutes18
harness.integrations.sync.minutes2
harness.integrations.sync.minutes6
harness.integrations.sync.projectKeys
harness.integrations.sync.pull
harness.integrations.sync.pullOnly
harness.integrations.sync.pullRow
harness.integrations.sync.push
harness.integrations.sync.pushOnly
harness.integrations.sync.pushRow
harness.integrations.sync.skip
harness.integrations.sync.skipRow
harness.integrations.sync.title
harness.integrations.sync.twoWay
harness.integrations.testConnection
harness.integrations.title
harness.memory.skills.blocker.
harness.nav.audit
harness.nav.board
harness.nav.evals
harness.nav.extensions
harness.nav.graph
harness.nav.inbox
harness.nav.projects
harness.nav.sessions
harness.nav.studio
harness.nav.terminal
harness.nav.usage
harness.nav.workspaces
harness.projects.visibility.
harness.sessionPanel.activities
harness.sessions.earlier
harness.sessions.today
harness.sessions.yesterday
harness.workflow.badge.
harness.workflow.class.
harness.workspaces.activity.state.
harness.workspaces.preview
harness.workspaces.session.tab.
harness.workspaces.session.tool.
```

Until the consumer supplies them, missing keys render as the raw key. Never add invented copy
for them to the library catalogs, and never commit a story or page that exists only to supply
the strings: temporary uncommitted stories under `src/stories/` provide them for evidence
walks and are deleted before commit.

No copy is invented for state placeholders either: `relativeTime` falls back to the `—`
placeholder for a non-finite `updatedAt` (the same fallback `formatTime` uses); a render must
never show `NaN`.

## Testing

`testing/harness-ui-testing.ts` carries `createFakeHarnessApi` (a fake per API method),
`harnessTestProviders`, `mountHarness`/`harnessRoot` and typed fixture builders (`taskView`,
`boardView`, `projectView`, `agentProfileView`, …). Specs use them; fixtures must satisfy the
`api/types.ts` view contracts (e.g. `TaskView.updatedAt` is required and finite).
