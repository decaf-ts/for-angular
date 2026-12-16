---
resolved_by: "claude-code/deepseek-v4.1-flash-2"
resolved_session: "03e7ee97-7970-4b28-824e-1011a51dd01d"
resolved_at: "2026-12-15"
resolution: "fixed"
resolution_note: "fixed by 10bfa585: harness-ui README carries the self-contained consumer catalog contract (1066 keys, 145 missing, 19 prefixes), scan-verified; reviewer APPROVED"
---

# TICKET-13-12-2026-03: harness user-visible strings need the consumer catalog

Found while reviewing `upstream-sync-150` (REVIEW.md H1), 2026-12-13.

## Missing

The harness-ui screens resolve 141 user-visible string keys that neither upstream's own library
catalog nor ours ships. Upstream's harness app owns those strings; the library screens read them
through `DcfTranslatePipe` / `translate.instant` and render the raw key when the consumer has not
supplied them (exactly what the first evidence walk showed).

## Contract (what stands, deliberately)

- The library ships only the 895 upstream `harness.*` catalog keys (`src/lib/i18n/data/en.json` /
  `pt.json`, spec slice 1). No copy is invented here.
- A consuming harness app must provide the keys listed below in its own resources, merged on top
  of the library catalog (same `provideDecafI18nLoader` resources shape the running app uses).
- Documented in the harness-ui component README(s); temporary Storybook stories supply the
  strings only for evidence walks and are never committed.
- Keys ending in `.` are dynamic prefixes: the consumer supplies every suffix the app can
  produce (e.g. `harness.board.status.<status>`).

## Keys the consumer must supply (141, screens of 2026-12-13)

`harness.ai.providers.health.`, `harness.ai.usage.scope.`, `harness.ai.usage.view.`,
`harness.board.drawer.activity`, `.agent`, `.assignee`, `.budget`, `.chat`, `.chooseAgent`,
`.chooseWorkflow`, `.clearRoute`, `.conversation`, `.description`, `.noDescription`,
`.openSession`, `.route.`, `.runAgent`, `.runWorkflow`, `.unassigned`, `.workflow`,
`harness.board.route.agentDone`, `.chatDone`, `.cleared`, `.noSession`, `.workflowDone`,
`harness.board.source.`, `harness.board.status.`, `harness.board.toolbar.newTask`, `.project`,
`harness.chat.plan.state.`, `harness.credentials.level.`,
`harness.evals.tab.`, `harness.evals.tabHint.`, `harness.graph.priority.`, `harness.graph.status.`,
`harness.integrations.action.archive`, `.none`, `.pause`, `.run`, `.stop`,
`harness.integrations.column.blocked`, `.done`, `.inProgress`, `.intake`, `.review`,
`harness.integrations.connected`, `harness.integrations.connection.account`, `.replace`,
`.scope`, `.scopeProject`, `.scopeUser`, `.siteUrl`, `.token`, `.tokenHelp`, `.title`,
`harness.integrations.field.description`, `.externalId`, `.labels`, `.priority`, `.title`,
`harness.integrations.fieldMap.externalField`, `.subtitle`, `.taskField`, `.title`,
`harness.integrations.group.code`, `.notify`, `.ticketing`,
`harness.integrations.health.healthy`, `harness.integrations.lastSync`,
`harness.integrations.listLabel`, `harness.integrations.notConnected`,
`harness.integrations.provider.github`, `.githubRepo`, `.gitlab`, `.jira`, `.jiraSite`,
`.linear`, `.notConnected`, `.slack`, `.slackChannel`, `.zendesk`,
`harness.integrations.recent.openLog`, `.title`,
`harness.integrations.rule.createTasks`, `.createTasksDesc`, `.pushEvidence`,
`.pushEvidenceDesc`, `.writeStatus`, `.writeStatusDesc`,
`harness.integrations.save`, `harness.integrations.search`,
`harness.integrations.state.off`, `.on`,
`harness.integrations.status.blocked`, `.done`, `.inProgress`, `.inReview`, `.toDo`,
`harness.integrations.statusMap.action`, `.column`, `.external`, `.subtitle`, `.title`,
`harness.integrations.sync.direction`, `.jql`, `.minutes18`, `.minutes2`, `.minutes6`,
`.projectKeys`, `.pull`, `.pullOnly`, `.pullRow`, `.push`, `.pushOnly`, `.pushRow`, `.skip`,
`.skipRow`, `.title`, `.twoWay`,
`harness.integrations.testConnection`, `harness.integrations.title`,
`harness.nav.audit`, `.board`, `.evals`, `.extensions`, `.graph`, `.inbox`, `.projects`,
`.sessions`, `.studio`, `.terminal`, `.usage`, `.workspaces`,
`harness.projects.visibility.`, `harness.sessions.earlier`, `.today`, `.yesterday`,
`harness.workflow.badge.`, `harness.workflow.class.`,
`harness.workspaces.session.tab.`, `harness.workspaces.session.tool.`

(Reproduce the exact list any time with: every `harness.*` literal under `src/harness-ui/**`
minus the keys of `src/lib/i18n/data/en.json`.)

## Out of scope here

`harness.board.time.unknown` appeared in an earlier takeover draft and is NOT part of the
contract: it was invented and is rejected; the `relativeTime` guard falls back to the `—`
placeholder, like `formatTime`.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the
same change that completes it — i.e. when the consuming harness app ships the keys or the
screens stop needing them.
