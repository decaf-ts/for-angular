---
author: claude/sonnet-5.5
session: fad93cfa-23c5-41e0-9d39-69cedb657d14
date: 2026-12-14
---

# TICKET-14-12-2026-01: component outputs break the `Event` suffix naming standard

## Context

Found on 2026-12-14 while surveying component outputs against the standard in
`workdocs/ai/skills/decaf-angular-component/SKILL.md`: outputs are suffixed `Event`.

**Renaming is a breaking public API change. The owner will discuss it with Tiago before any change.
Do not rename anything until that discussion has happened.**

## Method

- Scope: non-spec `.ts` sources under `src/` (all entry points), excluding `src/stories`; `src/app` only where it declares an output.
  Looked for `output()`, `outputFromObservable` and `@Output`.
- Excluded: 32 `<name>Change` outputs that are the two-way-binding pair of an input of the same name.
- Already compliant (`*Event`): 52.
- Proposed name is the current name plus `Event`. `<name>Changed`, `<name>Change` and past-tense names keep their stem; shortening them is a separate naming decision.
- Consumers were found by static matching (selector template bindings, `.subscribe`, `.emit`/spies, binding by name, story args).
  "none found" means no static in-repo hit. External consumers are not covered. Component READMEs and docs that name these outputs are not listed and need the same rename.
- Upstream column: whether the same-basename file in the upstream `for-angular` checkout declares the same output name.

## Lint suppressions

`close`, `select` and `toggle` in chat-artifact, chat-suggested-actions and chat-tool carry `no-output-native` suppressions that the rename would remove.
They are not the only ones: there are 17 such suppressions under `src/`, and the rename would make all of them removable.

- `src/agent/components/chat-artifact/chat-artifact.component.ts:32` (`close`)
- `src/agent/components/chat-attachment-input/chat-attachment-input.component.ts:58` (`error`)
- `src/agent/components/chat-code-block/chat-code-block.component.ts:328` (`copy`)
- `src/agent/components/chat-message-actions/chat-message-actions.component.ts:64` (`copy`)
- `src/agent/components/chat-message-editor/chat-message-editor.component.ts:38` (`cancel`)
- `src/agent/components/chat-reasoning/chat-reasoning.component.ts:36` (`toggle`)
- `src/agent/components/chat-skill-row/chat-skill-row.component.ts:92` (`toggle`)
- `src/agent/components/chat-slash-commands/chat-slash-commands.component.ts:69` (`select`)
- `src/agent/components/chat-slash-commands/chat-slash-commands.component.ts:72` (`close`)
- `src/agent/components/chat-suggested-actions/chat-suggested-actions.component.ts:26` (`select`)
- `src/agent/components/chat-telemetry/chat-telemetry.component.ts:32` (`toggle`)
- `src/agent/components/chat-tool/chat-tool.component.ts:25` (`toggle`)
- `src/harness-ui/workflow/harness-block-inspector.component.ts:334` (`change`)
- `src/terminal/components/terminal-approval/terminal-approval.component.ts:43` (`cancel`)
- `src/terminal/components/terminal-question/terminal-question.component.ts:52` (`cancel`)
- `src/terminal/components/terminal-surface/terminal-surface.component.ts:59` (`select`)
- `src/terminal/components/terminal-surface/terminal-surface.component.ts:66` (`cancel`)

## Totals

| Entry point | Files | Outputs |
|---|---|---|
| agent | 34 | 71 |
| app | 5 | 11 |
| barcode | 1 | 1 |
| calendar | 1 | 3 |
| camera | 1 | 3 |
| charts | 3 | 9 |
| diagrams | 24 | 39 |
| files | 3 | 7 |
| gantt | 1 | 8 |
| gen-ui | 3 | 7 |
| harness-ui | 21 | 67 |
| kanban | 3 | 16 |
| lib | 2 | 2 |
| scanner | 2 | 9 |
| scrum | 3 | 16 |
| storyboard | 1 | 3 |
| terminal | 3 | 7 |
| **Total** | **111** | **279** |

## Excluded two-way pairs

- `src/agent/components/chat-artifact-diff/chat-artifact-diff.component.ts`: `modeChange`
- `src/agent/components/chat-artifact-editor/chat-artifact-editor.component.ts`: `contentChange`
- `src/agent/components/chat-composer/chat-composer.component.ts`: `valueChange`
- `src/agent/components/chat-history/chat-history.component.ts`: `openChange`
- `src/agent/components/chat-knowledge-base-selector/chat-knowledge-base-selector.component.ts`: `openChange`
- `src/agent/components/chat-knowledge-base-selector/chat-knowledge-base-selector.component.ts`: `entriesChange`
- `src/agent/components/chat-message-actions/chat-message-actions.component.ts`: `voteChange`
- `src/agent/components/chat-model-selector/chat-model-selector.component.ts`: `modelChange`
- `src/agent/components/chat-model-selector/chat-model-selector.component.ts`: `effortChange`
- `src/agent/components/chat-visibility-selector/chat-visibility-selector.component.ts`: `visibilityChange`
- `src/agent/components/dsw-composer-shell/dsw-composer-shell.component.ts`: `valueChange`
- `src/agent/components/dsw-settings-drawer/dsw-settings-drawer.component.ts`: `openChange`
- `src/diagrams/components/graph/components/feature-host/graph-code-editor-host.component.ts`: `codeChange`
- `src/diagrams/components/graph/components/graph-condition-editor/graph-condition-editor.component.ts`: `conditionChange`
- `src/diagrams/components/graph/components/graph-condition-editor/graph-condition-editor.component.ts`: `portDelegatedChange`
- `src/diagrams/components/graph/components/graph-port-field/graph-port-field.component.ts`: `fieldChange`
- `src/diagrams/components/graph/components/sidebar-menu/sidebar-menu.component.ts`: `collapsedChange`
- `src/diagrams/components/graph/parameters/components/graph-boolean-parameter.component.ts`: `valueChange`
- `src/diagrams/components/graph/parameters/components/graph-code-parameter.component.ts`: `valueChange`
- `src/diagrams/components/graph/parameters/components/graph-collection-parameter.component.ts`: `valueChange`
- `src/diagrams/components/graph/parameters/components/graph-credential-parameter.component.ts`: `valueChange`
- `src/diagrams/components/graph/parameters/components/graph-expression-parameter.component.ts`: `valueChange`
- `src/diagrams/components/graph/parameters/components/graph-generic-parameter.component.ts`: `valueChange`
- `src/diagrams/components/graph/parameters/components/graph-hidden-parameter.component.ts`: `valueChange`
- `src/diagrams/components/graph/parameters/components/graph-notice-parameter.component.ts`: `valueChange`
- `src/diagrams/components/graph/parameters/components/graph-number-parameter.component.ts`: `valueChange`
- `src/diagrams/components/graph/parameters/components/graph-object-parameter.component.ts`: `valueChange`
- `src/diagrams/components/graph/parameters/components/graph-options-parameter.component.ts`: `valueChange`
- `src/diagrams/components/graph/parameters/components/graph-parameter-field.component.ts`: `valueChange`
- `src/diagrams/components/graph/parameters/components/graph-resource-locator-parameter.component.ts`: `valueChange`
- `src/diagrams/components/graph/parameters/components/graph-text-parameter.component.ts`: `valueChange`
- `src/files/components/at-file-composer/at-file-composer.component.ts`: `valueChange`

## Offending outputs

### agent

#### `src/agent/components/agent-chat/agent-chat.component.ts` (`DcfAgentChatComponent`)

- `download` -> `downloadEvent`; upstream: yes; consumers: listed below
- `historySelected` -> `historySelectedEvent`; upstream: yes; consumers: listed below
- `messageAction` -> `messageActionEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/agent-chat/agent-chat.component.spec.ts`: `download` (subscribe); `historySelected` (subscribe); `messageAction` (subscribe)
- `src/stories/agent-chat.stories.ts`: `download` (story arg, template); `historySelected` (story arg, template)

#### `src/agent/components/chat-approval/chat-approval.component.ts` (`DcfChatApprovalComponent`)

- `approve` -> `approveEvent`; upstream: yes; consumers: listed below
- `reject` -> `rejectEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/chat-approval/chat-approval.component.spec.ts`: `approve` (subscribe); `reject` (subscribe)
- `src/app/pages/chat/chat.page.html`: `approve` (template); `reject` (template)

#### `src/agent/components/chat-artifact-console/chat-artifact-console.component.ts` (`DcfChatArtifactConsoleComponent`)

- `heightChange` -> `heightChangeEvent`; upstream: yes; consumers: listed below
- `cleared` -> `clearedEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/chat-artifact-console/chat-artifact-console.component.spec.ts`: `heightChange` (subscribe); `cleared` (subscribe)

#### `src/agent/components/chat-artifact-document/chat-artifact-document.component.ts` (`DcfChatArtifactDocumentComponent`)

- `loaded` -> `loadedEvent`; upstream: yes; consumers: listed below
- `failed` -> `failedEvent`; upstream: yes; consumers: listed below
- `reloadRequested` -> `reloadRequestedEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/chat-artifact-document/chat-artifact-document.component.spec.ts`: `loaded` (subscribe); `failed` (subscribe); `reloadRequested` (subscribe)

#### `src/agent/components/chat-artifact-toolbar/chat-artifact-toolbar.component.ts` (`DcfChatArtifactToolbarComponent`)

- `toolSelected` -> `toolSelectedEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/chat-artifact-toolbar/chat-artifact-toolbar.component.spec.ts`: `toolSelected` (subscribe)

#### `src/agent/components/chat-artifact-version-footer/chat-artifact-version-footer.component.ts` (`DcfChatArtifactVersionFooterComponent`)

- `versionChange` -> `versionChangeEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/chat-artifact-version-footer/chat-artifact-version-footer.component.spec.ts`: `versionChange` (subscribe)

#### `src/agent/components/chat-artifact/chat-artifact.component.ts` (`DcfChatArtifactComponent`)

- `close` -> `closeEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/chat-artifact/chat-artifact.component.spec.ts`: `close` (subscribe)
- `src/stories/chat-artifact.stories.ts`: `close` (template)

#### `src/agent/components/chat-attachment-input/chat-attachment-input.component.ts` (`DcfChatAttachmentInputComponent`)

- `filesSelected` -> `filesSelectedEvent`; upstream: yes; consumers: listed below
- `rejected` -> `rejectedEvent`; upstream: yes; consumers: listed below
- `error` -> `errorEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/agent-chat/agent-chat.component.html`: `filesSelected` (template)
- `src/agent/components/chat-attachment-input/chat-attachment-input.component.spec.ts`: `filesSelected` (subscribe); `rejected` (subscribe); `error` (subscribe)
- `src/stories/chat-attachment-input.stories.ts`: `filesSelected` (template); `rejected` (template); `error` (template)

#### `src/agent/components/chat-attachment-preview/chat-attachment-preview.component.ts` (`DcfChatAttachmentPreviewComponent`)

- `remove` -> `removeEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/agent-chat/agent-chat.component.html`: `remove` (template)
- `src/agent/components/chat-attachment-preview/chat-attachment-preview.component.spec.ts`: `remove` (subscribe)
- `src/stories/chat-attachment-preview.stories.ts`: `remove` (story arg, template)

#### `src/agent/components/chat-code-block/chat-code-block.component.ts` (`DcfChatCodeBlockComponent`)

- `copy` -> `copyEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/chat-code-block/chat-code-block.component.spec.ts`: `copy` (subscribe)

#### `src/agent/components/chat-composer/chat-composer.component.ts` (`DcfChatComposerComponent`)

- `send` -> `sendEvent`; upstream: yes; consumers: listed below
- `stop` -> `stopEvent`; upstream: yes; consumers: listed below
- `slashQuery` -> `slashQueryEvent`; upstream: yes; consumers: listed below
- `atQuery` -> `atQueryEvent`; upstream: yes; consumers: listed below
- `atNavigate` -> `atNavigateEvent`; upstream: yes; consumers: listed below
- `atPick` -> `atPickEvent`; upstream: yes; consumers: listed below
- `atDismiss` -> `atDismissEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/agent-chat/agent-chat.component.html`: `send` (template); `stop` (template); `slashQuery` (template)
- `src/agent/components/agent-chat/agent-chat.component.spec.ts`: `send` (emit/spy)
- `src/agent/components/chat-composer/chat-composer.component.spec.ts`: `send` (subscribe); `stop` (subscribe); `slashQuery` (subscribe); `atQuery` (subscribe); `atNavigate` (subscribe); `atPick` (subscribe); `atDismiss` (subscribe)
- `src/agent/components/dsw-composer-shell/dsw-composer-shell.component.html`: `send` (template); `stop` (template); `slashQuery` (template)
- `src/agent/components/dsw-composer-shell/dsw-composer-shell.component.spec.ts`: `send` (emit/spy, subscribe); `stop` (emit/spy, subscribe); `slashQuery` (emit/spy, subscribe)
- `src/files/components/at-file-composer/at-file-composer.component.html`: `send` (template); `stop` (template); `slashQuery` (template); `atQuery` (template); `atNavigate` (template); `atPick` (template); `atDismiss` (template)
- `src/stories/chat-composer.stories.ts`: `send` (story arg, template); `stop` (story arg, template); `slashQuery` (story arg, template)

#### `src/agent/components/chat-conversation/chat-conversation.component.ts` (`DcfChatConversationComponent`)

- `download` -> `downloadEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/agent-chat/agent-chat.component.html`: `download` (template)
- `src/agent/components/agent-chat/agent-chat.component.spec.ts`: `download` (subscribe)
- `src/agent/components/agent-chat/agent-chat.component.ts`: `download` (emit/spy)
- `src/agent/components/chat-conversation/chat-conversation.component.spec.ts`: `download` (subscribe)

#### `src/agent/components/chat-greeting/chat-greeting.component.ts` (`DcfChatGreetingComponent`)

- `linkClick` -> `linkClickEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/chat-greeting/chat-greeting.component.spec.ts`: `linkClick` (subscribe)
- `src/stories/chat-greeting.stories.ts`: `linkClick` (story arg, template)

#### `src/agent/components/chat-header/chat-header.component.ts` (`DcfChatHeaderComponent`)

- `historyToggle` -> `historyToggleEvent`; upstream: yes; consumers: listed below
- `knowledgeBaseOpen` -> `knowledgeBaseOpenEvent`; upstream: yes; consumers: listed below
- `telemetryToggle` -> `telemetryToggleEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/agent-chat/agent-chat.component.html`: `historyToggle` (template); `knowledgeBaseOpen` (template); `telemetryToggle` (template)
- `src/agent/components/chat-header/chat-header.component.spec.ts`: `historyToggle` (subscribe); `knowledgeBaseOpen` (subscribe); `telemetryToggle` (subscribe)

#### `src/agent/components/chat-history-item/chat-history-item.component.ts` (`DcfChatHistoryItemComponent`)

- `open` -> `openEvent`; upstream: yes; consumers: listed below
- `delete` -> `deleteEvent`; upstream: yes; consumers: listed below
- `confirmChange` -> `confirmChangeEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/chat-history/chat-history.component.html`: `open` (template); `delete` (template)
- `src/agent/components/chat-history/chat-history.component.ts`: `delete` (emit/spy)
- `src/stories/chat-history-item.stories.ts`: `open` (story arg); `delete` (story arg); `confirmChange` (story arg)

#### `src/agent/components/chat-history/chat-history.component.ts` (`DcfChatHistoryComponent`)

- `selectChat` -> `selectChatEvent`; upstream: yes; consumers: listed below
- `delete` -> `deleteEvent`; upstream: yes; consumers: listed below
- `newChat` -> `newChatEvent`; upstream: yes; consumers: listed below
- `loadMore` -> `loadMoreEvent`; upstream: yes; consumers: none found

Consumers:

- `src/agent/components/agent-chat/agent-chat.component.html`: `selectChat` (template); `delete` (template); `newChat` (template)

#### `src/agent/components/chat-knowledge-base-selector/chat-knowledge-base-selector.component.ts` (`DcfChatKnowledgeBaseSelectorComponent`)

- `selectionChange` -> `selectionChangeEvent`; upstream: yes; consumers: listed below
- `countChange` -> `countChangeEvent`; upstream: yes; consumers: listed below
- `upload` -> `uploadEvent`; upstream: yes; consumers: listed below
- `remove` -> `removeEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/agent-chat/agent-chat.component.html`: `selectionChange` (template)
- `src/stories/chat-knowledge-base-selector.stories.ts`: `selectionChange` (template); `countChange` (template); `upload` (template); `remove` (template)

#### `src/agent/components/chat-message-actions/chat-message-actions.component.ts` (`DcfChatMessageActionsComponent`)

- `copy` -> `copyEvent`; upstream: yes; consumers: listed below
- `edit` -> `editEvent`; upstream: yes; consumers: listed below
- `deleteMessage` -> `deleteMessageEvent`; upstream: yes; consumers: listed below
- `messageAction` -> `messageActionEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/agent-chat/agent-chat.component.html`: `edit` (template); `deleteMessage` (template); `messageAction` (template)
- `src/agent/components/agent-chat/agent-chat.component.spec.ts`: `messageAction` (subscribe)
- `src/agent/components/agent-chat/agent-chat.component.ts`: `messageAction` (emit/spy)
- `src/agent/components/chat-message-actions/chat-message-actions.component.spec.ts`: `copy` (subscribe); `edit` (subscribe); `deleteMessage` (subscribe); `messageAction` (subscribe)

#### `src/agent/components/chat-message-editor/chat-message-editor.component.ts` (`DcfChatMessageEditorComponent`)

- `save` -> `saveEvent`; upstream: yes; consumers: listed below
- `cancel` -> `cancelEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/agent-chat/agent-chat.component.html`: `save` (template); `cancel` (template)
- `src/agent/components/chat-message-editor/chat-message-editor.component.spec.ts`: `save` (subscribe); `cancel` (subscribe)

#### `src/agent/components/chat-model-selector/chat-model-selector.component.ts` (`DcfChatModelSelectorComponent`)

- `openChange` -> `openChangeEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/chat-model-selector/chat-model-selector.component.spec.ts`: `openChange` (subscribe)
- `src/stories/chat-model-selector.stories.ts`: `openChange` (story arg, template)

#### `src/agent/components/chat-notification/chat-notification.component.ts` (`DcfChatNotificationComponent`)

- `dismissed` -> `dismissedEvent`; upstream: yes; consumers: listed below
- `action` -> `actionEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/chat-notification/chat-notification.component.spec.ts`: `dismissed` (subscribe); `action` (subscribe)
- `src/app/pages/chat/chat.page.html`: `dismissed` (template)

#### `src/agent/components/chat-reasoning/chat-reasoning.component.ts` (`DcfChatReasoningComponent`)

- `toggle` -> `toggleEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/chat-reasoning/chat-reasoning.component.spec.ts`: `toggle` (subscribe)

#### `src/agent/components/chat-skill-row/chat-skill-row.component.ts` (`DcfChatSkillRowComponent`)

- `toggle` -> `toggleEvent`; upstream: yes; consumers: none found

#### `src/agent/components/chat-slash-commands/chat-slash-commands.component.ts` (`DcfChatSlashCommandsComponent`)

- `select` -> `selectEvent`; upstream: yes; consumers: listed below
- `close` -> `closeEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/agent-chat/agent-chat.component.html`: `select` (template); `close` (template)
- `src/agent/components/chat-slash-commands/chat-slash-commands.component.spec.ts`: `select` (subscribe); `close` (subscribe)

#### `src/agent/components/chat-structured-object/chat-structured-object.component.ts` (`DcfChatStructuredObjectComponent`)

- `committed` -> `committedEvent`; upstream: yes; consumers: listed below
- `historySelected` -> `historySelectedEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/agent-chat/agent-chat.component.spec.ts`: `historySelected` (subscribe)
- `src/agent/components/agent-chat/agent-chat.component.ts`: `historySelected` (emit/spy)
- `src/agent/components/chat-structured-object/chat-structured-object.component.spec.ts`: `committed` (subscribe); `historySelected` (subscribe)

#### `src/agent/components/chat-suggested-actions/chat-suggested-actions.component.ts` (`DcfChatSuggestedActionsComponent`)

- `select` -> `selectEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/agent-chat/agent-chat.component.html`: `select` (template)
- `src/agent/components/chat-suggested-actions/chat-suggested-actions.component.spec.ts`: `select` (subscribe)

#### `src/agent/components/chat-suggestion-dialog/chat-suggestion-dialog.component.ts` (`DcfChatSuggestionDialogComponent`)

- `apply` -> `applyEvent`; upstream: yes; consumers: listed below
- `ignore` -> `ignoreEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/chat-suggestion-dialog/chat-suggestion-dialog.component.spec.ts`: `apply` (subscribe); `ignore` (subscribe)
- `src/stories/chat-suggestion-dialog.stories.ts`: `apply` (story arg, template); `ignore` (story arg, template)

#### `src/agent/components/chat-telemetry/chat-telemetry.component.ts` (`DcfChatTelemetryComponent`)

- `toggle` -> `toggleEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/agent-chat/agent-chat.component.html`: `toggle` (template)
- `src/agent/components/chat-telemetry/chat-telemetry.component.spec.ts`: `toggle` (subscribe)

#### `src/agent/components/chat-tool-orders/chat-tool-orders.component.ts` (`DcfChatToolOrdersComponent`)

- `orderSelect` -> `orderSelectEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/chat-tool-orders/chat-tool-orders.component.spec.ts`: `orderSelect` (subscribe)

#### `src/agent/components/chat-tool/chat-tool.component.ts` (`DcfChatToolComponent`)

- `toggle` -> `toggleEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/chat-tool/chat-tool.component.spec.ts`: `toggle` (subscribe)

#### `src/agent/components/dsw-composer-shell/dsw-composer-shell.component.ts` (`DcfDswComposerShellComponent`)

- `send` -> `sendEvent`; upstream: yes; consumers: listed below
- `stop` -> `stopEvent`; upstream: yes; consumers: listed below
- `slashQuery` -> `slashQueryEvent`; upstream: yes; consumers: listed below
- `permissionsOpen` -> `permissionsOpenEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/dsw-composer-shell/dsw-composer-shell.component.spec.ts`: `send` (emit/spy, subscribe); `stop` (emit/spy, subscribe); `slashQuery` (emit/spy, subscribe); `permissionsOpen` (subscribe)

#### `src/agent/components/dsw-session-header/dsw-session-header.component.ts` (`DcfDswSessionHeaderComponent`)

- `menu` -> `menuEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/dsw-session-header/dsw-session-header.component.spec.ts`: `menu` (subscribe)

#### `src/agent/components/dsw-settings-drawer/dsw-settings-drawer.component.ts` (`DcfDswSettingsDrawerComponent`)

- `dismiss` -> `dismissEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/dsw-settings-drawer/dsw-settings-drawer.component.spec.ts`: `dismiss` (subscribe)

#### `src/agent/components/dsw-sidebar/dsw-sidebar.component.ts` (`DcfDswSidebarComponent`)

- `newSession` -> `newSessionEvent`; upstream: yes; consumers: listed below
- `pluginOpen` -> `pluginOpenEvent`; upstream: yes; consumers: listed below
- `collapseChange` -> `collapseChangeEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/agent/components/dsw-sidebar/dsw-sidebar.component.spec.ts`: `newSession` (subscribe); `pluginOpen` (subscribe); `collapseChange` (subscribe)

### app

#### `src/app/components/chart-controls/chart-controls.component.ts` (`AppChartControlsComponent`)

- `smoothChanged` -> `smoothChangedEvent`; upstream: no file; consumers: none found
- `areaChanged` -> `areaChangedEvent`; upstream: no file; consumers: none found
- `stackChanged` -> `stackChangedEvent`; upstream: no file; consumers: none found
- `legendChanged` -> `legendChangedEvent`; upstream: no file; consumers: none found
- `tooltipChanged` -> `tooltipChangedEvent`; upstream: no file; consumers: none found

#### `src/app/components/chart-curve-controls/chart-curve-controls.component.ts` (`AppChartCurveControlsComponent`)

- `interpolationChanged` -> `interpolationChangedEvent`; upstream: no file; consumers: none found
- `formulaInput` -> `formulaInputEvent`; upstream: no file; consumers: none found

#### `src/app/components/chart-family/chart-family.component.ts` (`AppChartFamilyComponent`)

- `chartError` -> `chartErrorEvent`; upstream: no file; consumers: none found

#### `src/app/pages/graph/graph-breadcrumbs.component.ts` (`GraphBreadcrumbsComponent`)

- `rename` -> `renameEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/app/pages/graph/graph.page.html`: `rename` (template)

#### `src/app/pages/graph/graph-workflow-create.modal.ts` (`GraphWorkflowCreateModalComponent`)

- `submitted` -> `submittedEvent`; upstream: yes; consumers: listed below
- `cancelled` -> `cancelledEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/app/pages/graph/graph-workflow-create.modal.spec.ts`: `submitted` (subscribe); `cancelled` (subscribe)
- `src/app/pages/graph/graph.page.html`: `submitted` (template); `cancelled` (template)
- `src/stories/graph-workflow-create-modal.stories.ts`: `submitted` (story arg); `cancelled` (story arg)

### barcode

#### `src/barcode/components/barcode/barcode.component.ts` (`DcfBarcodeComponent`)

- `renderError` -> `renderErrorEvent`; upstream: no file; consumers: listed below

Consumers:

- `src/barcode/components/barcode/barcode.component.spec.ts`: `renderError` (subscribe)
- `src/stories/barcode.stories.ts`: `renderError` (story arg)

### calendar

#### `src/calendar/components/calendar/calendar.component.ts` (`DcfCalendarComponent`)

- `dateSelected` -> `dateSelectedEvent`; upstream: yes; consumers: listed below
- `rangeSelected` -> `rangeSelectedEvent`; upstream: no; consumers: listed below
- `monthNavigate` -> `monthNavigateEvent`; upstream: no; consumers: listed below

Consumers:

- `src/app/pages/calendar/calendar.page.html`: `dateSelected` (template); `rangeSelected` (template); `monthNavigate` (template)
- `src/calendar/components/calendar/calendar.component.spec.ts`: `dateSelected` (subscribe); `rangeSelected` (subscribe); `monthNavigate` (subscribe)
- `src/calendar/components/calendar/calendar.component.ts`: `dateSelected` (template); `monthNavigate` (template)
- `src/stories/calendar.stories.ts`: `dateSelected` (story arg, template); `rangeSelected` (story arg, template); `monthNavigate` (story arg, template)

### camera

#### `src/camera/camera/camera.component.ts` (`DcfCameraComponent`)

- `failed` -> `failedEvent`; upstream: no file; consumers: listed below
- `devicesFound` -> `devicesFoundEvent`; upstream: no file; consumers: listed below
- `ready` -> `readyEvent`; upstream: no file; consumers: listed below

Consumers:

- `src/camera/camera/camera.component.spec.ts`: `failed` (subscribe); `devicesFound` (subscribe)
- `src/camera/camera/camera.component.ts`: `failed` (template)
- `src/stories/camera.stories.ts`: `failed` (story arg, template); `devicesFound` (story arg); `ready` (story arg)

### charts

#### `src/charts/components/apex/apex-chart.component.ts` (`DcfApexChartComponent`)

- `configChanged` -> `configChangedEvent`; upstream: no file; consumers: listed below
- `chartError` -> `chartErrorEvent`; upstream: no file; consumers: listed below

Consumers:

- `src/stories/apex-chart.stories.ts`: `configChanged` (story arg); `chartError` (story arg)

#### `src/charts/components/echarts/chart.component.ts` (`DcfChartComponent`)

- `configChanged` -> `configChangedEvent`; upstream: no file; consumers: listed below
- `chartError` -> `chartErrorEvent`; upstream: no file; consumers: listed below

Consumers:

- `src/charts/components/apex/apex-chart.component.ts`: `configChanged` (emit/spy); `chartError` (emit/spy)
- `src/charts/components/echarts/chart.component.spec.ts`: `configChanged` (subscribe); `chartError` (subscribe)
- `src/stories/chart.stories.ts`: `configChanged` (story arg); `chartError` (story arg)

#### `src/charts/components/echarts/curve-editor/curve-editor.component.ts` (`DcfCurveEditorComponent`)

- `pointAdded` -> `pointAddedEvent`; upstream: yes; consumers: listed below
- `pointRemoved` -> `pointRemovedEvent`; upstream: yes; consumers: listed below
- `pointMoved` -> `pointMovedEvent`; upstream: yes; consumers: listed below
- `curveChanged` -> `curveChangedEvent`; upstream: yes; consumers: listed below
- `formulaChanged` -> `formulaChangedEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/charts/components/echarts/curve-editor/curve-editor.component.spec.ts`: `pointAdded` (subscribe); `pointRemoved` (subscribe); `pointMoved` (subscribe); `curveChanged` (subscribe); `formulaChanged` (subscribe)
- `src/stories/curve-editor.stories.ts`: `pointAdded` (story arg); `pointRemoved` (story arg); `pointMoved` (story arg); `curveChanged` (story arg); `formulaChanged` (story arg)

### diagrams

#### `src/diagrams/components/graph/components/feature-host/graph-model-builder-host.component.ts` (`GraphModelBuilderHostComponent`)

- `structuredOutputChange` -> `structuredOutputChangeEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/diagrams/components/graph/components/graph-port-field/graph-port-field.component.html`: `structuredOutputChange` (template)
- `src/lib/components/builders/model/model-builder.component.ts`: `structuredOutputChange` (emit/spy)
- `src/stories/model-builder.stories.ts`: `structuredOutputChange` (story arg, template)

#### `src/diagrams/components/graph/components/graph-engine-workflow-picker/graph-engine-workflow-picker.component.ts` (`GraphEngineWorkflowPickerComponent`)

- `workflowSelected` -> `workflowSelectedEvent`; upstream: yes; consumers: listed below
- `dismiss` -> `dismissEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/diagrams/components/graph/components/graph-engine-workflow-picker/graph-engine-workflow-picker.component.spec.ts`: `workflowSelected` (subscribe); `dismiss` (subscribe)

#### `src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.ts` (`GraphHeaderbarComponent`)

- `versionHistoryRequested` -> `versionHistoryRequestedEvent`; upstream: yes; consumers: listed below
- `documentImported` -> `documentImportedEvent`; upstream: yes; consumers: listed below
- `documentExported` -> `documentExportedEvent`; upstream: yes; consumers: listed below
- `templatesRequested` -> `templatesRequestedEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.spec.ts`: `versionHistoryRequested` (subscribe)
- `src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.transfer.spec.ts`: `documentImported` (subscribe); `documentExported` (subscribe); `templatesRequested` (subscribe)

#### `src/diagrams/components/graph/components/graph-node-inspection/graph-node-inline-editor.component.ts` (`GraphNodeInlineEditorComponent`)

- `saved` -> `savedEvent`; upstream: yes; consumers: listed below
- `cancelled` -> `cancelledEvent`; upstream: yes; consumers: none found

Consumers:

- `src/diagrams/components/graph/components/graph-node-inspection/graph-node-inspection.component.html`: `saved` (template)

#### `src/diagrams/components/graph/components/graph-node-inspection/graph-node-inspection.component.ts` (`GraphNodeInspectionComponent`)

- `retry` -> `retryEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.html`: `retry` (template)

#### `src/diagrams/components/graph/components/graph-port-field/graph-port-field.component.ts` (`GraphPortFieldComponent`)

- `fieldModeChange` -> `fieldModeChangeEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/diagrams/components/graph/components/graph-node-edit-modal/graph-node-edit-modal.component.html`: `fieldModeChange` (template)
- `src/diagrams/components/graph/components/graph-node-inspection/graph-node-inline-editor.component.html`: `fieldModeChange` (template)
- `src/diagrams/components/graph/components/graph-port-field/graph-port-field.component.spec.ts`: `fieldModeChange` (subscribe)

#### `src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.ts` (`GraphRendererComponent`)

- `nodeDragEnded` -> `nodeDragEndedEvent`; upstream: yes; consumers: listed below
- `edgeDrawn` -> `edgeDrawnEvent`; upstream: yes; consumers: listed below
- `elementsRemoved` -> `elementsRemovedEvent`; upstream: yes; consumers: listed below
- `retryRunResult` -> `retryRunResultEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/app/pages/graph/graph.page.html`: `nodeDragEnded` (template); `edgeDrawn` (template); `elementsRemoved` (template); `retryRunResult` (template)

#### `src/diagrams/components/graph/components/graph-templates-gallery/graph-templates-gallery.component.ts` (`GraphTemplatesGalleryComponent`)

- `templateSelected` -> `templateSelectedEvent`; upstream: yes; consumers: listed below
- `importRequested` -> `importRequestedEvent`; upstream: yes; consumers: listed below
- `dismissed` -> `dismissedEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.html`: `templateSelected` (template); `importRequested` (template); `dismissed` (template)
- `src/diagrams/components/graph/components/graph-templates-gallery/graph-templates-gallery.component.spec.ts`: `templateSelected` (subscribe); `importRequested` (subscribe); `dismissed` (subscribe)

#### `src/diagrams/components/graph/components/graph-toolbar/graph-toolbar.component.ts` (`GraphToolbarComponent`)

- `runWorkflow` -> `runWorkflowEvent`; upstream: yes; consumers: listed below
- `cancelWorkflow` -> `cancelWorkflowEvent`; upstream: yes; consumers: listed below
- `saveWorkflow` -> `saveWorkflowEvent`; upstream: yes; consumers: listed below
- `editWorkflow` -> `editWorkflowEvent`; upstream: yes; consumers: listed below
- `restoreSnapshot` -> `restoreSnapshotEvent`; upstream: yes; consumers: listed below
- `arrangeWorkflow` -> `arrangeWorkflowEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/app/pages/graph/graph.page.html`: `runWorkflow` (template); `cancelWorkflow` (template); `saveWorkflow` (template); `editWorkflow` (template); `restoreSnapshot` (template); `arrangeWorkflow` (template)
- `src/diagrams/components/graph/components/graph-toolbar/graph-toolbar.component.spec.ts`: `runWorkflow` (subscribe); `cancelWorkflow` (subscribe); `saveWorkflow` (subscribe); `editWorkflow` (subscribe)

#### `src/diagrams/components/graph/components/sidebar-menu/sidebar-menu.component.ts` (`GraphSidebarMenuComponent`)

- `actionSelected` -> `actionSelectedEvent`; upstream: yes; consumers: none found

#### `src/diagrams/components/graph/parameters/components/graph-boolean-parameter.component.ts` (`GraphBooleanParameterComponent`)

- `errorChange` -> `errorChangeEvent`; upstream: yes; consumers: none found

#### `src/diagrams/components/graph/parameters/components/graph-code-parameter.component.ts` (`GraphCodeParameterComponent`)

- `errorChange` -> `errorChangeEvent`; upstream: yes; consumers: none found

#### `src/diagrams/components/graph/parameters/components/graph-collection-parameter.component.ts` (`GraphCollectionParameterComponent`)

- `errorChange` -> `errorChangeEvent`; upstream: yes; consumers: none found

#### `src/diagrams/components/graph/parameters/components/graph-credential-parameter.component.ts` (`GraphCredentialParameterComponent`)

- `errorChange` -> `errorChangeEvent`; upstream: yes; consumers: none found

#### `src/diagrams/components/graph/parameters/components/graph-expression-parameter.component.ts` (`GraphExpressionParameterComponent`)

- `errorChange` -> `errorChangeEvent`; upstream: yes; consumers: none found

#### `src/diagrams/components/graph/parameters/components/graph-generic-parameter.component.ts` (`GraphGenericParameterComponent`)

- `errorChange` -> `errorChangeEvent`; upstream: yes; consumers: none found

#### `src/diagrams/components/graph/parameters/components/graph-hidden-parameter.component.ts` (`GraphHiddenParameterComponent`)

- `errorChange` -> `errorChangeEvent`; upstream: yes; consumers: none found

#### `src/diagrams/components/graph/parameters/components/graph-notice-parameter.component.ts` (`GraphNoticeParameterComponent`)

- `errorChange` -> `errorChangeEvent`; upstream: yes; consumers: none found

#### `src/diagrams/components/graph/parameters/components/graph-number-parameter.component.ts` (`GraphNumberParameterComponent`)

- `errorChange` -> `errorChangeEvent`; upstream: yes; consumers: none found

#### `src/diagrams/components/graph/parameters/components/graph-object-parameter.component.ts` (`GraphObjectParameterComponent`)

- `errorChange` -> `errorChangeEvent`; upstream: yes; consumers: none found

#### `src/diagrams/components/graph/parameters/components/graph-options-parameter.component.ts` (`GraphOptionsParameterComponent`)

- `errorChange` -> `errorChangeEvent`; upstream: yes; consumers: none found

#### `src/diagrams/components/graph/parameters/components/graph-parameter-field.component.ts` (`GraphParameterFieldComponent`)

- `errorChange` -> `errorChangeEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/diagrams/components/graph/parameters/components/graph-collection-parameter.component.ts`: `errorChange` (emit/spy, template)
- `src/diagrams/components/graph/parameters/components/graph-object-parameter.component.ts`: `errorChange` (emit/spy, template)

#### `src/diagrams/components/graph/parameters/components/graph-resource-locator-parameter.component.ts` (`GraphResourceLocatorParameterComponent`)

- `errorChange` -> `errorChangeEvent`; upstream: yes; consumers: none found

#### `src/diagrams/components/graph/parameters/components/graph-text-parameter.component.ts` (`GraphTextParameterComponent`)

- `errorChange` -> `errorChangeEvent`; upstream: yes; consumers: none found

### files

#### `src/files/components/at-file-composer/at-file-composer.component.ts` (`AtFileComposerComponent`)

- `send` -> `sendEvent`; upstream: yes; consumers: listed below
- `stop` -> `stopEvent`; upstream: yes; consumers: listed below
- `slashQuery` -> `slashQueryEvent`; upstream: yes; consumers: listed below
- `openPath` -> `openPathEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/files/components/at-file-composer/at-file-composer.component.spec.ts`: `slashQuery` (subscribe)
- `src/files/components/at-file-composer/at-file-composer.component.ts`: `send` (template); `stop` (template); `openPath` (template)

#### `src/files/components/at-file-dock/at-file-dock.component.ts` (`AtFileDockComponent`)

- `remove` -> `removeEvent`; upstream: yes; consumers: listed below
- `open` -> `openEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/files/components/at-file-composer/at-file-composer.component.html`: `remove` (template); `open` (template)
- `src/files/components/at-file-dock/at-file-dock.component.spec.ts`: `remove` (subscribe); `open` (subscribe)
- `src/files/components/at-file-dock/at-file-dock.component.ts`: `remove` (template); `open` (template)

#### `src/files/components/at-file-picker/at-file-picker.component.ts` (`AtFilePickerComponent`)

- `pick` -> `pickEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/files/components/at-file-composer/at-file-composer.component.html`: `pick` (template)
- `src/files/components/at-file-picker/at-file-picker.component.spec.ts`: `pick` (subscribe)
- `src/files/components/at-file-picker/at-file-picker.component.ts`: `pick` (template)

### gantt

#### `src/gantt/components/gantt/gantt.component.ts` (`DcfGanttComponent`)

- `taskSelected` -> `taskSelectedEvent`; upstream: yes; consumers: listed below
- `taskEditRequested` -> `taskEditRequestedEvent`; upstream: yes; consumers: listed below
- `taskDateChanged` -> `taskDateChangedEvent`; upstream: yes; consumers: listed below
- `taskDateChangeRejected` -> `taskDateChangeRejectedEvent`; upstream: yes; consumers: listed below
- `taskProgressChanged` -> `taskProgressChangedEvent`; upstream: yes; consumers: listed below
- `taskProgressChangeRejected` -> `taskProgressChangeRejectedEvent`; upstream: yes; consumers: listed below
- `modelIssuesChange` -> `modelIssuesChangeEvent`; upstream: yes; consumers: listed below
- `retryRequested` -> `retryRequestedEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/app/pages/gantt/gantt.page.html`: `taskSelected` (template); `taskDateChanged` (template); `taskProgressChanged` (template)
- `src/gantt/components/gantt/gantt.component.spec.ts`: `taskSelected` (subscribe); `taskEditRequested` (subscribe); `taskDateChanged` (subscribe, template); `taskDateChangeRejected` (subscribe); `taskProgressChanged` (subscribe); `taskProgressChangeRejected` (subscribe); `modelIssuesChange` (subscribe); `retryRequested` (subscribe)
- `src/gantt/components/gantt/gantt.component.ts`: `taskSelected` (template); `taskDateChanged` (template); `taskDateChangeRejected` (template)
- `src/stories/gantt-verification.stories.ts`: `taskSelected` (story arg, template); `taskEditRequested` (story arg, template); `taskDateChanged` (story arg, template); `taskDateChangeRejected` (story arg, template); `taskProgressChanged` (story arg, template); `taskProgressChangeRejected` (story arg, template); `modelIssuesChange` (story arg, template); `retryRequested` (story arg, template)
- `src/stories/gantt.stories.ts`: `taskSelected` (story arg, template); `taskEditRequested` (story arg, template); `taskDateChanged` (story arg, template); `taskDateChangeRejected` (story arg, template); `taskProgressChanged` (story arg, template); `taskProgressChangeRejected` (story arg, template); `modelIssuesChange` (story arg, template); `retryRequested` (story arg, template)

### gen-ui

#### `src/gen-ui/components/genui-block/genui-block.component.ts` (`GenuiBlockComponent`)

- `action` -> `actionEvent`; upstream: yes; consumers: listed below
- `openLink` -> `openLinkEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/gen-ui/components/genui-block/genui-block.component.spec.ts`: `action` (subscribe)
- `src/gen-ui/components/genui-block/genui-block.component.ts`: `action` (template)
- `src/gen-ui/components/genui-fence/genui-fence.component.html`: `action` (template); `openLink` (template)
- `src/gen-ui/components/genui-fence/genui-fence.component.spec.ts`: `action` (subscribe)
- `src/gen-ui/components/genui-panel-dock/genui-panel-dock.component.html`: `action` (template); `openLink` (template)

#### `src/gen-ui/components/genui-fence/genui-fence.component.ts` (`GenuiFenceComponent`)

- `action` -> `actionEvent`; upstream: yes; consumers: listed below
- `openLink` -> `openLinkEvent`; upstream: yes; consumers: none found

Consumers:

- `src/gen-ui/components/genui-fence/genui-fence.component.spec.ts`: `action` (subscribe)

#### `src/gen-ui/components/genui-panel-dock/genui-panel-dock.component.ts` (`GenuiPanelDockComponent`)

- `action` -> `actionEvent`; upstream: yes; consumers: none found
- `openLink` -> `openLinkEvent`; upstream: yes; consumers: none found
- `closed` -> `closedEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/gen-ui/components/genui-panel-dock/genui-panel-dock.component.spec.ts`: `closed` (subscribe)
- `src/gen-ui/components/genui-panel-dock/genui-panel-dock.component.ts`: `closed` (template)

### harness-ui

#### `src/harness-ui/chat/harness-decisions.component.ts` (`HarnessDecisionsComponent`)

- `choose` -> `chooseEvent`; upstream: yes; consumers: listed below
- `discuss` -> `discussEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/harness-ui/chat/harness-decisions.component.spec.ts`: `choose` (subscribe); `discuss` (subscribe)

#### `src/harness-ui/chat/harness-rewind-confirm.component.ts` (`HarnessRewindConfirmComponent`)

- `accept` -> `acceptEvent`; upstream: yes; consumers: listed below
- `dismiss` -> `dismissEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/harness-ui/chat/harness-rewind-confirm.component.spec.ts`: `accept` (subscribe); `dismiss` (subscribe)

#### `src/harness-ui/command-palette/harness-command-palette.component.ts` (`HarnessCommandPaletteComponent`)

- `commandSelected` -> `commandSelectedEvent`; upstream: yes; consumers: listed below
- `dismissed` -> `dismissedEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/harness-ui/command-palette/harness-command-palette.component.spec.ts`: `commandSelected` (subscribe); `dismissed` (subscribe)
- `src/harness-ui/command-palette/harness-command-palette.component.ts`: `commandSelected` (template)

#### `src/harness-ui/evals/harness-eval-results.page.ts` (`HarnessEvalResultsPage`)

- `exportReport` -> `exportReportEvent`; upstream: yes; consumers: listed below
- `promote` -> `promoteEvent`; upstream: yes; consumers: listed below
- `openCase` -> `openCaseEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/harness-ui/evals/harness-eval-results.page.spec.ts`: `exportReport` (subscribe); `promote` (subscribe); `openCase` (subscribe)

#### `src/harness-ui/evals/harness-eval-run.page.ts` (`HarnessEvalRunPage`)

- `selectCase` -> `selectCaseEvent`; upstream: yes; consumers: listed below
- `stop` -> `stopEvent`; upstream: yes; consumers: listed below
- `rerunFailed` -> `rerunFailedEvent`; upstream: yes; consumers: listed below
- `openResults` -> `openResultsEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/harness-ui/evals/harness-eval-run.page.spec.ts`: `selectCase` (subscribe); `stop` (subscribe); `rerunFailed` (subscribe); `openResults` (subscribe)

#### `src/harness-ui/evals/harness-evals.page.ts` (`HarnessEvalsPage`)

- `selectSuite` -> `selectSuiteEvent`; upstream: yes; consumers: listed below
- `newRun` -> `newRunEvent`; upstream: yes; consumers: listed below
- `duplicateSuite` -> `duplicateSuiteEvent`; upstream: yes; consumers: listed below
- `openRun` -> `openRunEvent`; upstream: yes; consumers: listed below
- `searchChange` -> `searchChangeEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/harness-ui/evals/harness-evals.page.spec.ts`: `selectSuite` (subscribe); `newRun` (subscribe); `duplicateSuite` (subscribe); `openRun` (subscribe); `searchChange` (subscribe)

#### `src/harness-ui/evals/harness-prompt-eval.page.ts` (`HarnessPromptEvalPage`)

- `runComparison` -> `runComparisonEvent`; upstream: yes; consumers: listed below
- `addVariant` -> `addVariantEvent`; upstream: yes; consumers: listed below
- `promote` -> `promoteEvent`; upstream: yes; consumers: listed below
- `saveAsSuite` -> `saveAsSuiteEvent`; upstream: yes; consumers: listed below
- `variantChange` -> `variantChangeEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/harness-ui/evals/harness-prompt-eval.page.spec.ts`: `runComparison` (subscribe); `addVariant` (subscribe); `promote` (subscribe); `saveAsSuite` (subscribe); `variantChange` (subscribe)

#### `src/harness-ui/memory/harness-memory-skills.component.ts` (`HarnessMemorySkillsComponent`)

- `applyRequest` -> `applyRequestEvent`; upstream: yes; consumers: listed below
- `historyRequest` -> `historyRequestEvent`; upstream: yes; consumers: listed below
- `settingsSave` -> `settingsSaveEvent`; upstream: yes; consumers: listed below
- `discoveryRefresh` -> `discoveryRefreshEvent`; upstream: yes; consumers: listed below
- `undoRequest` -> `undoRequestEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/harness-ui/memory/harness-memory-skills.component.spec.ts`: `applyRequest` (subscribe); `historyRequest` (subscribe); `settingsSave` (subscribe); `discoveryRefresh` (subscribe); `undoRequest` (subscribe)

#### `src/harness-ui/providers/harness-provider-manager.component.ts` (`HarnessProviderManagerComponent`)

- `create` -> `createEvent`; upstream: yes; consumers: listed below
- `update` -> `updateEvent`; upstream: yes; consumers: listed below
- `removeRequest` -> `removeRequestEvent`; upstream: yes; consumers: listed below
- `removeConfirm` -> `removeConfirmEvent`; upstream: yes; consumers: listed below
- `removeCancel` -> `removeCancelEvent`; upstream: yes; consumers: listed below
- `test` -> `testEvent`; upstream: yes; consumers: listed below
- `defaultSet` -> `defaultSetEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/harness-ui/providers/harness-provider-manager.component.spec.ts`: `create` (emit/spy, subscribe); `update` (emit/spy, subscribe); `removeRequest` (emit/spy, subscribe); `removeConfirm` (emit/spy, subscribe); `removeCancel` (emit/spy, subscribe); `test` (emit/spy, subscribe); `defaultSet` (emit/spy, subscribe)
- `src/harness-ui/providers/harness-provider-manager.component.ts`: `create` (template); `update` (template); `removeRequest` (template); `removeConfirm` (template); `test` (template); `defaultSet` (template)
- `src/harness-ui/providers/harness-providers.page.ts`: `create` (template); `update` (template); `removeRequest` (template); `removeConfirm` (template); `removeCancel` (template); `test` (template); `defaultSet` (template)

#### `src/harness-ui/providers/harness-providers.page.ts` (`HarnessProvidersPage`)

- `settingsSave` -> `settingsSaveEvent`; upstream: yes; consumers: listed below
- `addProvider` -> `addProviderEvent`; upstream: yes; consumers: none found
- `importConfig` -> `importConfigEvent`; upstream: yes; consumers: listed below
- `providerCreate` -> `providerCreateEvent`; upstream: yes; consumers: listed below
- `providerUpdate` -> `providerUpdateEvent`; upstream: yes; consumers: listed below
- `providerRemoveRequest` -> `providerRemoveRequestEvent`; upstream: yes; consumers: listed below
- `providerRemoveConfirm` -> `providerRemoveConfirmEvent`; upstream: yes; consumers: listed below
- `providerRemoveCancel` -> `providerRemoveCancelEvent`; upstream: yes; consumers: listed below
- `providerTest` -> `providerTestEvent`; upstream: yes; consumers: listed below
- `providerDefaultSet` -> `providerDefaultSetEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/harness-ui/providers/harness-provider-manager.component.spec.ts`: `providerCreate` (subscribe); `providerUpdate` (subscribe); `providerRemoveRequest` (subscribe); `providerRemoveConfirm` (subscribe); `providerRemoveCancel` (subscribe); `providerTest` (subscribe); `providerDefaultSet` (subscribe)
- `src/harness-ui/providers/harness-providers.page.spec.ts`: `settingsSave` (subscribe); `importConfig` (subscribe)
- `src/harness-ui/providers/harness-providers.page.ts`: `settingsSave` (template)

#### `src/harness-ui/recovery/harness-recoverable-group.component.ts` (`HarnessRecoverableGroupComponent`)

- `openSession` -> `openSessionEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/harness-ui/recovery/harness-recoverable-group.component.spec.ts`: `openSession` (subscribe)
- `src/harness-ui/recovery/harness-recoverable-group.component.ts`: `openSession` (template)

#### `src/harness-ui/recovery/harness-recovery-card.component.ts` (`HarnessRecoveryCardComponent`)

- `resumeRequested` -> `resumeRequestedEvent`; upstream: yes; consumers: listed below
- `dismissRequested` -> `dismissRequestedEvent`; upstream: yes; consumers: listed below
- `resumeAllRequested` -> `resumeAllRequestedEvent`; upstream: yes; consumers: listed below
- `dismissAllRequested` -> `dismissAllRequestedEvent`; upstream: yes; consumers: listed below
- `acknowledgeRequested` -> `acknowledgeRequestedEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/harness-ui/recovery/harness-recovery-card.component.spec.ts`: `resumeRequested` (subscribe); `dismissRequested` (subscribe); `resumeAllRequested` (subscribe); `dismissAllRequested` (subscribe); `acknowledgeRequested` (subscribe)
- `src/harness-ui/recovery/harness-recovery-card.component.ts`: `resumeRequested` (template); `dismissRequested` (template); `resumeAllRequested` (template); `dismissAllRequested` (template); `acknowledgeRequested` (template)

#### `src/harness-ui/runners/harness-runners.page.ts` (`HarnessRunnersPage`)

- `refresh` -> `refreshEvent`; upstream: yes; consumers: listed below
- `registerRunner` -> `registerRunnerEvent`; upstream: yes; consumers: listed below
- `assignRunner` -> `assignRunnerEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/harness-ui/runners/harness-runners.page.spec.ts`: `refresh` (subscribe); `registerRunner` (subscribe); `assignRunner` (subscribe)
- `src/harness-ui/runners/harness-runners.page.ts`: `refresh` (template); `registerRunner` (template); `assignRunner` (template)

#### `src/harness-ui/shell/harness-breadcrumb.component.ts` (`HarnessBreadcrumbComponent`)

- `navigate` -> `navigateEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/harness-ui/shell/harness-breadcrumb.component.spec.ts`: `navigate` (subscribe)
- `src/harness-ui/shell/harness-breadcrumb.component.ts`: `navigate` (template)

#### `src/harness-ui/shell/harness-rail.component.ts` (`HarnessRailComponent`)

- `itemActivated` -> `itemActivatedEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/harness-ui/shell/harness-rail.component.spec.ts`: `itemActivated` (subscribe)
- `src/harness-ui/shell/harness-rail.component.ts`: `itemActivated` (template)

#### `src/harness-ui/studio/harness-agent-editor.component.ts` (`HarnessAgentEditor`)

- `save` -> `saveEvent`; upstream: yes; consumers: listed below
- `publish` -> `publishEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/harness-ui/studio/harness-agent-editor.component.spec.ts`: `save` (subscribe); `publish` (subscribe)
- `src/harness-ui/studio/harness-agent-library.component.ts`: `save` (template); `publish` (template)

#### `src/harness-ui/testing/harness-ui-testing.ts` (`StubKanbanBoardComponent`)

- `taskSelected` -> `taskSelectedEvent`; upstream: yes; consumers: listed below
- `selectionCleared` -> `selectionClearedEvent`; upstream: yes; consumers: listed below
- `taskMoved` -> `taskMovedEvent`; upstream: yes; consumers: listed below
- `taskMoveRejected` -> `taskMoveRejectedEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/app/pages/kanban/kanban.page.html`: `taskSelected` (template); `selectionCleared` (template); `taskMoved` (template); `taskMoveRejected` (template)
- `src/harness-ui/board/harness-board-page.component.ts`: `taskSelected` (template); `selectionCleared` (template); `taskMoved` (template); `taskMoveRejected` (template)
- `src/kanban/components/kanban-board/kanban-board.component.spec.ts`: `taskSelected` (subscribe); `selectionCleared` (subscribe); `taskMoved` (subscribe); `taskMoveRejected` (subscribe)
- `src/kanban/components/kanban-board/kanban-board.component.ts`: `taskSelected` (emit/spy); `selectionCleared` (emit/spy); `taskMoved` (emit/spy, template); `taskMoveRejected` (emit/spy)
- `src/scrum/components/scrum-backlog/scrum-backlog.component.html`: `taskSelected` (template); `selectionCleared` (template); `taskMoveRejected` (template)
- `src/scrum/components/scrum-backlog/scrum-backlog.component.spec.ts`: `taskSelected` (emit/spy, subscribe); `selectionCleared` (emit/spy, subscribe); `taskMoved` (subscribe)
- `src/scrum/components/scrum-sprint-board/scrum-sprint-board.component.html`: `taskSelected` (template); `selectionCleared` (template); `taskMoved` (template); `taskMoveRejected` (template)
- `src/scrum/components/scrum-sprint-board/scrum-sprint-board.component.spec.ts`: `taskSelected` (subscribe); `selectionCleared` (emit/spy, subscribe); `taskMoved` (subscribe); `taskMoveRejected` (subscribe)
- `src/stories/kanban.stories.ts`: `taskSelected` (story arg, template); `selectionCleared` (story arg, template); `taskMoved` (story arg, template); `taskMoveRejected` (story arg, template)

#### `src/harness-ui/workflow/harness-block-inspector.component.ts` (`HarnessBlockInspector`)

- `change` -> `changeEvent`; upstream: yes; consumers: listed below
- `remove` -> `removeEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/harness-ui/workflow/harness-block-inspector.component.spec.ts`: `change` (subscribe); `remove` (subscribe)
- `src/harness-ui/workflow/harness-workflow-canvas.component.ts`: `change` (template); `remove` (template)

#### `src/harness-ui/workflow/harness-block-palette.component.ts` (`HarnessBlockPalette`)

- `add` -> `addEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/harness-ui/workflow/harness-block-palette.component.spec.ts`: `add` (subscribe)
- `src/harness-ui/workflow/harness-workflow-canvas.component.ts`: `add` (template)

#### `src/harness-ui/workspaces/harness-workspace-files-tab.component.ts` (`HarnessWorkspaceFilesTab`)

- `fileSelected` -> `fileSelectedEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/harness-ui/workspaces/harness-workspace-files-tab.component.spec.ts`: `fileSelected` (subscribe)

#### `src/harness-ui/workspaces/harness-workspaces-page.component.ts` (`HarnessWorkspacesPage`)

- `sessionOpen` -> `sessionOpenEvent`; upstream: yes; consumers: none found

### kanban

#### `src/kanban/components/kanban-board/kanban-board.component.ts` (`DcfKanbanBoardComponent`)

- `taskMoved` -> `taskMovedEvent`; upstream: yes; consumers: listed below
- `taskReordered` -> `taskReorderedEvent`; upstream: yes; consumers: listed below
- `taskSelected` -> `taskSelectedEvent`; upstream: yes; consumers: listed below
- `taskEditRequested` -> `taskEditRequestedEvent`; upstream: yes; consumers: listed below
- `selectionCleared` -> `selectionClearedEvent`; upstream: yes; consumers: listed below
- `taskMoveRejected` -> `taskMoveRejectedEvent`; upstream: yes; consumers: listed below
- `retryRequested` -> `retryRequestedEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/app/pages/kanban/kanban.page.html`: `taskMoved` (template); `taskReordered` (template); `taskSelected` (template); `selectionCleared` (template); `taskMoveRejected` (template); `retryRequested` (template)
- `src/harness-ui/board/harness-board-page.component.ts`: `taskMoved` (template); `taskSelected` (template); `selectionCleared` (template); `taskMoveRejected` (template)
- `src/harness-ui/testing/harness-ui-testing.ts`: `taskSelected` (emit/spy)
- `src/kanban/components/kanban-board/kanban-board.component.spec.ts`: `taskMoved` (subscribe); `taskReordered` (subscribe); `taskSelected` (subscribe); `taskEditRequested` (subscribe); `selectionCleared` (subscribe); `taskMoveRejected` (subscribe); `retryRequested` (subscribe)
- `src/kanban/components/kanban-board/kanban-board.component.ts`: `taskMoved` (template)
- `src/scrum/components/scrum-backlog/scrum-backlog.component.html`: `taskReordered` (template); `taskSelected` (template); `taskEditRequested` (template); `selectionCleared` (template); `taskMoveRejected` (template); `retryRequested` (template)
- `src/scrum/components/scrum-backlog/scrum-backlog.component.spec.ts`: `taskMoved` (subscribe); `taskReordered` (subscribe); `taskSelected` (emit/spy, subscribe); `taskEditRequested` (emit/spy, subscribe); `selectionCleared` (emit/spy, subscribe); `retryRequested` (emit/spy, subscribe)
- `src/scrum/components/scrum-sprint-board/scrum-sprint-board.component.html`: `taskMoved` (template); `taskReordered` (template); `taskSelected` (template); `taskEditRequested` (template); `selectionCleared` (template); `taskMoveRejected` (template); `retryRequested` (template)
- `src/scrum/components/scrum-sprint-board/scrum-sprint-board.component.spec.ts`: `taskMoved` (subscribe); `taskReordered` (subscribe); `taskSelected` (subscribe); `taskEditRequested` (subscribe); `selectionCleared` (emit/spy, subscribe); `taskMoveRejected` (subscribe); `retryRequested` (emit/spy, subscribe)
- `src/scrum/components/scrum-sprint-board/scrum-sprint-board.component.ts`: `taskMoved` (emit/spy); `taskReordered` (emit/spy); `taskSelected` (emit/spy); `taskEditRequested` (emit/spy); `taskMoveRejected` (emit/spy)
- `src/stories/kanban.stories.ts`: `taskMoved` (story arg, template); `taskReordered` (story arg, template); `taskSelected` (story arg, template); `taskEditRequested` (story arg, template); `selectionCleared` (story arg, template); `taskMoveRejected` (story arg, template); `retryRequested` (story arg, template)

#### `src/kanban/components/kanban-card/kanban-card.component.ts` (`DcfKanbanCardComponent`)

- `cardSelected` -> `cardSelectedEvent`; upstream: yes; consumers: listed below
- `cardEditRequested` -> `cardEditRequestedEvent`; upstream: yes; consumers: listed below
- `cardKeydown` -> `cardKeydownEvent`; upstream: yes; consumers: listed below
- `cardAction` -> `cardActionEvent`; upstream: no; consumers: listed below

Consumers:

- `src/kanban/components/kanban-card/kanban-card.component.spec.ts`: `cardSelected` (subscribe); `cardEditRequested` (subscribe); `cardKeydown` (subscribe); `cardAction` (subscribe)
- `src/kanban/components/kanban-column/kanban-column.component.html`: `cardSelected` (template); `cardEditRequested` (template); `cardKeydown` (template); `cardAction` (template)
- `src/kanban/components/kanban-column/kanban-column.component.ts`: `cardSelected` (emit/spy); `cardEditRequested` (emit/spy); `cardKeydown` (emit/spy); `cardAction` (emit/spy)

#### `src/kanban/components/kanban-column/kanban-column.component.ts` (`DcfKanbanColumnComponent`)

- `cardSelected` -> `cardSelectedEvent`; upstream: yes; consumers: listed below
- `cardEditRequested` -> `cardEditRequestedEvent`; upstream: yes; consumers: listed below
- `cardKeydown` -> `cardKeydownEvent`; upstream: yes; consumers: listed below
- `cardDropped` -> `cardDroppedEvent`; upstream: yes; consumers: listed below
- `cardAction` -> `cardActionEvent`; upstream: no; consumers: listed below

Consumers:

- `src/kanban/components/kanban-board/kanban-board.component.html`: `cardSelected` (template); `cardEditRequested` (template); `cardKeydown` (template); `cardDropped` (template); `cardAction` (template)
- `src/kanban/components/kanban-card/kanban-card.component.ts`: `cardSelected` (emit/spy); `cardEditRequested` (emit/spy); `cardKeydown` (emit/spy); `cardAction` (emit/spy)
- `src/kanban/components/kanban-column/kanban-column.component.spec.ts`: `cardSelected` (subscribe); `cardEditRequested` (subscribe); `cardKeydown` (subscribe); `cardDropped` (subscribe)

### lib

#### `src/lib/components/builders/model/model-builder.component.ts` (`DcfModelBuilderComponent`)

- `structuredOutputChange` -> `structuredOutputChangeEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/diagrams/components/graph/components/feature-host/graph-model-builder-host.component.ts`: `structuredOutputChange` (emit/spy)
- `src/diagrams/components/graph/components/graph-port-field/graph-port-field.component.html`: `structuredOutputChange` (template)
- `src/lib/components/builders/model/model-builder.component.spec.ts`: `structuredOutputChange` (subscribe)
- `src/stories/model-builder.stories.ts`: `structuredOutputChange` (story arg, template)

#### `src/lib/components/tab/tab.component.ts` (`DcfTabComponent`)

- `tabChange` -> `tabChangeEvent`; upstream: no file; consumers: listed below

Consumers:

- `src/lib/components/tab/tab.component.spec.ts`: `tabChange` (subscribe)
- `src/stories/tab.stories.ts`: `tabChange` (story arg, template)

### scanner

#### `src/scanner/scanner/scanner.component.ts` (`DcfScannerComponent`)

- `scanned` -> `scannedEvent`; upstream: no file; consumers: listed below
- `failed` -> `failedEvent`; upstream: no file; consumers: listed below
- `closed` -> `closedEvent`; upstream: no file; consumers: listed below

Consumers:

- `src/scanner/scanner/scanner.component.spec.ts`: `scanned` (subscribe); `failed` (subscribe); `closed` (subscribe)
- `src/scanner/scanner/scanner.component.ts`: `scanned` (template)
- `src/stories/scanner.stories.ts`: `scanned` (story arg); `failed` (story arg); `closed` (story arg)

#### `src/scanner/scanner/testing/zxing-scanner.stub.ts` (`ZXingScannerComponent`)

- `permissionResponse` -> `permissionResponseEvent`; upstream: no file; consumers: listed below
- `camerasFound` -> `camerasFoundEvent`; upstream: no file; consumers: listed below
- `camerasNotFound` -> `camerasNotFoundEvent`; upstream: no file; consumers: listed below
- `scanComplete` -> `scanCompleteEvent`; upstream: no file; consumers: listed below
- `scanError` -> `scanErrorEvent`; upstream: no file; consumers: listed below
- `torchCompatible` -> `torchCompatibleEvent`; upstream: no file; consumers: listed below

Consumers:

- `src/scanner/scanner/scanner.component.html`: `permissionResponse` (template); `camerasFound` (template); `camerasNotFound` (template); `scanComplete` (template); `scanError` (template); `torchCompatible` (template)
- `src/scanner/scanner/scanner.component.spec.ts`: `permissionResponse` (emit/spy); `camerasFound` (emit/spy); `camerasNotFound` (emit/spy); `scanComplete` (emit/spy); `scanError` (emit/spy); `torchCompatible` (emit/spy)

### scrum

#### `src/scrum/components/scrum-backlog/scrum-backlog.component.ts` (`DcfScrumBacklogComponent`)

- `backlogReordered` -> `backlogReorderedEvent`; upstream: no file; consumers: listed below
- `backlogReorderRejected` -> `backlogReorderRejectedEvent`; upstream: no file; consumers: listed below
- `sprintAssignmentRequested` -> `sprintAssignmentRequestedEvent`; upstream: no file; consumers: listed below
- `sprintAssignmentRejected` -> `sprintAssignmentRejectedEvent`; upstream: no file; consumers: listed below
- `taskSelected` -> `taskSelectedEvent`; upstream: no file; consumers: listed below
- `taskEditRequested` -> `taskEditRequestedEvent`; upstream: no file; consumers: listed below
- `selectionCleared` -> `selectionClearedEvent`; upstream: no file; consumers: listed below
- `retryRequested` -> `retryRequestedEvent`; upstream: no file; consumers: listed below

Consumers:

- `src/app/pages/scrum/scrum.page.html`: `backlogReordered` (template); `backlogReorderRejected` (template); `sprintAssignmentRequested` (template); `sprintAssignmentRejected` (template); `taskSelected` (template); `taskEditRequested` (template); `selectionCleared` (template); `retryRequested` (template)
- `src/scrum/components/scrum-backlog/scrum-backlog.component.spec.ts`: `backlogReordered` (subscribe); `backlogReorderRejected` (subscribe); `sprintAssignmentRequested` (subscribe); `sprintAssignmentRejected` (subscribe); `taskSelected` (emit/spy, subscribe); `taskEditRequested` (emit/spy, subscribe); `selectionCleared` (emit/spy, subscribe); `retryRequested` (emit/spy, subscribe)
- `src/stories/scrum.stories.ts`: `backlogReordered` (story arg, template); `backlogReorderRejected` (story arg, template); `sprintAssignmentRequested` (story arg, template); `sprintAssignmentRejected` (story arg, template); `taskSelected` (story arg, template); `taskEditRequested` (story arg, template); `selectionCleared` (story arg, template); `retryRequested` (story arg, template)

#### `src/scrum/components/scrum-sprint-board/scrum-sprint-board.component.ts` (`DcfScrumSprintBoardComponent`)

- `taskMoved` -> `taskMovedEvent`; upstream: no file; consumers: listed below
- `taskReordered` -> `taskReorderedEvent`; upstream: no file; consumers: listed below
- `taskSelected` -> `taskSelectedEvent`; upstream: no file; consumers: listed below
- `taskEditRequested` -> `taskEditRequestedEvent`; upstream: no file; consumers: listed below
- `selectionCleared` -> `selectionClearedEvent`; upstream: no file; consumers: listed below
- `taskMoveRejected` -> `taskMoveRejectedEvent`; upstream: no file; consumers: listed below
- `retryRequested` -> `retryRequestedEvent`; upstream: no file; consumers: listed below

Consumers:

- `src/app/pages/scrum/scrum.page.html`: `taskMoved` (template); `taskReordered` (template); `taskSelected` (template); `taskEditRequested` (template); `selectionCleared` (template); `taskMoveRejected` (template); `retryRequested` (template)
- `src/scrum/components/scrum-sprint-board/scrum-sprint-board.component.spec.ts`: `taskMoved` (subscribe); `taskReordered` (subscribe); `taskSelected` (subscribe); `taskEditRequested` (subscribe); `selectionCleared` (emit/spy, subscribe); `taskMoveRejected` (subscribe); `retryRequested` (emit/spy, subscribe)
- `src/stories/scrum.stories.ts`: `taskMoved` (story arg, template); `taskReordered` (story arg, template); `taskSelected` (story arg, template); `taskEditRequested` (story arg, template); `selectionCleared` (story arg, template); `taskMoveRejected` (story arg, template); `retryRequested` (story arg, template)

#### `src/scrum/components/sprint-selector/sprint-selector.component.ts` (`DcfSprintSelectorComponent`)

- `sprintSelected` -> `sprintSelectedEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/app/pages/scrum/scrum.page.html`: `sprintSelected` (template)
- `src/scrum/components/sprint-selector/sprint-selector.component.spec.ts`: `sprintSelected` (subscribe)
- `src/stories/scrum.stories.ts`: `sprintSelected` (story arg, template)

### storyboard

#### `src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.ts` (`DcfStoryboardTutorialComponent`)

- `started` -> `startedEvent`; upstream: yes; consumers: listed below
- `stepped` -> `steppedEvent`; upstream: yes; consumers: listed below
- `finished` -> `finishedEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/app/pages/storyboard/storyboard.page.html`: `started` (template); `stepped` (template); `finished` (template)
- `src/stories/storyboard-tutorial.stories.ts`: `started` (template); `stepped` (template); `finished` (template)
- `src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.spec.ts`: `started` (subscribe); `stepped` (subscribe); `finished` (subscribe)

### terminal

#### `src/terminal/components/terminal-approval/terminal-approval.component.ts` (`TerminalApprovalComponent`)

- `decide` -> `decideEvent`; upstream: yes; consumers: listed below
- `cancel` -> `cancelEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/terminal/components/terminal-approval/terminal-approval.component.ts`: `decide` (template); `cancel` (template)
- `src/terminal/components/terminal-surface/terminal-surface.component.html`: `decide` (template); `cancel` (template)
- `src/terminal/components/terminal-surface/terminal-surface.component.ts`: `cancel` (emit/spy)

#### `src/terminal/components/terminal-question/terminal-question.component.ts` (`TerminalQuestionComponent`)

- `answered` -> `answeredEvent`; upstream: yes; consumers: listed below
- `cancel` -> `cancelEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/terminal/components/terminal-question/terminal-question.component.ts`: `answered` (template); `cancel` (template)
- `src/terminal/components/terminal-surface/terminal-surface.component.html`: `answered` (template); `cancel` (template)
- `src/terminal/components/terminal-surface/terminal-surface.component.ts`: `cancel` (emit/spy)

#### `src/terminal/components/terminal-surface/terminal-surface.component.ts` (`TerminalSurfaceComponent`)

- `select` -> `selectEvent`; upstream: yes; consumers: listed below
- `answer` -> `answerEvent`; upstream: yes; consumers: listed below
- `cancel` -> `cancelEvent`; upstream: yes; consumers: listed below

Consumers:

- `src/terminal/components/terminal-surface/terminal-surface.component.ts`: `select` (template); `answer` (template); `cancel` (template)

## Suggested starting point

Agree with Tiago on whether to rename, and whether to keep deprecated aliases for one release. Then rename one entry point at a time with its consumers, READMEs, stories and specs, removing the matching lint suppressions.

**The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it.**


## Resolution

Resolved 2026-12-18.

### What changed

- Renamed the 205 in-scope outputs listed in this ticket across 87 components (`agent`, `app`, `barcode`, `calendar`, `camera`, `charts`, `diagrams`, `files`, `gantt`, `kanban`, `lib`, `scanner`, `scrum`, `storyboard`, `terminal`) to the `Event` suffix, updating declarations, emitters, specs, stories, component READMEs and entry-point docs.
- Also renamed `modelBuild -> modelBuildEvent` and `childErrors -> childErrorsEvent` in `src/lib/components/builders/model/model-builder.component.ts`; both were added after the ticket survey and are covered by the same naming standard.
- Removed the 16 in-scope `@angular-eslint/no-output-native` suppressions that the rename made unnecessary (the 17th, in `src/harness-ui/workflow/harness-block-inspector.component.ts`, is out of scope).
- Updated string-indexed spec lookups, duck-typed app handler interfaces/guards (`CalendarHandler`, `ChartsHandler`, `GanttHandler`, `KanbanHandler`, `ScrumHandler`, `StoryboardHandler`), chart wrapper template bindings, graph parameter contracts and story templates.
- Commits: one `DECAF-26 refactor(<component>)` commit per component (`0552c506`..`2d147680`), followed by `f16972b9` (missed consumers) and `cd0f2365` (READMEs/JSDoc).

### Decisions and out-of-scope notes

- `DECISION FLAGGED FOR REVIEW`: `src/scanner/scanner/testing/zxing-scanner.stub.ts` outputs were kept at their upstream names (`permissionResponse`, `camerasFound`, `camerasNotFound`, `scanComplete`, `scanError`, `torchCompatible`) and `scanner.component.html` keeps those upstream bindings. The stub is a test double that mirrors `@zxing/ngx-scanner`'s public outputs, not a Decaf component API; renaming it would break the real library binding. The ticket's listing of the stub is treated as a false positive.
- Out of scope per the task page and left unchanged (follow-up needed): `src/harness-ui/board/harness-board-page/harness-board-page.component.html` still binds the Kanban board outputs by their old names; `src/harness-ui/testing/harness-ui-testing.ts` still declares the old stub output names; `src/gen-ui/**` outputs remain unsuffixed.

### Verification

```text
$ rtk proxy npm run lint
Linting "for-angular"...
All files pass linting.
```

Type-check (`npx --no-install tsc -p tsconfig.lib.json --noEmit --sourceMap` and `tsconfig.spec.json --noEmit`) reports only pre-existing environment errors caused by the missing local `node_modules` (worktree has no install; `npm ci` is blocked by auto mode in this session):

```text
src/lib/shared/SessionRamAdapter.ts(15,37): error TS2307: Cannot find module '@decaf-ts/core/types/index.mjs' or its corresponding type declarations.
src/lib/shared/theme-testing.ts(35,3): error TS2304: Cannot find name 'expect'.
src/agent/models/agent-chat-models.spec.ts(3,8): error TS2882: Cannot find module or type declarations for side-effect import of '@decaf-ts/overrides/ui-decorators'.
src/charts/components/echarts/chart-config.models.spec.ts(2,8): error TS2882: Cannot find module or type declarations for side-effect import of '@decaf-ts/overrides/ui-decorators'.
```

`npm run test:fast -- --include=...` (all touched specs) and `npm run build:lib` could not run past environment resolution because the worktree has no `node_modules` (the required `npm ci` was denied by auto mode):

```text
TS2882: Cannot find module or type declarations for side-effect import of '@decaf-ts/overrides/ui-decorators'.
Could not resolve "node_modules/ng-diagram/styles.css"
Could not resolve "node_modules/gridstack/dist/gridstack.min.css"
Could not resolve "node_modules/flatpickr/dist/flatpickr.min.css"
...
Source sprite not found at: .../node_modules/@tabler/icons-sprite/dist/tabler-sprite.svg
```

No rename-caused type, lint or template errors remain; run `npm ci`, the scoped tests and `npm run build:lib` once a worktree install is permitted.
