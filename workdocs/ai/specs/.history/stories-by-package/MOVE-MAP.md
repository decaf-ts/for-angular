# Move map — stories by package (owner decision 2026-12-15)

Every move below is a `git mv` from `src/stories/<name>.stories.ts` (or the co-located path shown) to `src/stories/<package>/<name>.stories.ts`, flat inside the package folder. Companion `*.stories.spec.ts` files moved with their story. Shared helpers (`setup.ts`, `utils/dark-mode.ts`, `utils/story-meta.ts`, `utils/graph-backend-mock.ts`, `ram-seed.ts`) stayed in `src/stories/` / `src/stories/utils/`.

| Old path | New path |
| --- | --- |
| `src/stories/agent-chat-fake.stories.ts` | `src/stories/agent/agent-chat-fake.stories.ts` |
| `src/stories/agent-chat.stories.ts` | `src/stories/agent/agent-chat.stories.ts` |
| `src/stories/chat-agent-step.stories.ts` | `src/stories/agent/chat-agent-step.stories.ts` |
| `src/stories/chat-approval.stories.ts` | `src/stories/agent/chat-approval.stories.ts` |
| `src/stories/chat-artifact-console.stories.ts` | `src/stories/agent/chat-artifact-console.stories.ts` |
| `src/stories/chat-artifact-diff.stories.ts` | `src/stories/agent/chat-artifact-diff.stories.ts` |
| `src/stories/chat-artifact-document.stories.ts` | `src/stories/agent/chat-artifact-document.stories.ts` |
| `src/stories/chat-artifact-editor.stories.ts` | `src/stories/agent/chat-artifact-editor.stories.ts` |
| `src/stories/chat-artifact-skeleton.stories.ts` | `src/stories/agent/chat-artifact-skeleton.stories.ts` |
| `src/stories/chat-artifact-toolbar.stories.ts` | `src/stories/agent/chat-artifact-toolbar.stories.ts` |
| `src/stories/chat-artifact-version-footer.stories.ts` | `src/stories/agent/chat-artifact-version-footer.stories.ts` |
| `src/stories/chat-artifact.stories.ts` | `src/stories/agent/chat-artifact.stories.ts` |
| `src/stories/chat-attachment-input.stories.ts` | `src/stories/agent/chat-attachment-input.stories.ts` |
| `src/stories/chat-attachment-part.stories.ts` | `src/stories/agent/chat-attachment-part.stories.ts` |
| `src/stories/chat-attachment-preview.stories.ts` | `src/stories/agent/chat-attachment-preview.stories.ts` |
| `src/stories/chat-code-block.stories.ts` | `src/stories/agent/chat-code-block.stories.ts` |
| `src/stories/chat-composer.stories.ts` | `src/stories/agent/chat-composer.stories.ts` |
| `src/stories/chat-conversation.stories.ts` | `src/stories/agent/chat-conversation.stories.ts` |
| `src/stories/chat-greeting.stories.ts` | `src/stories/agent/chat-greeting.stories.ts` |
| `src/stories/chat-header.stories.ts` | `src/stories/agent/chat-header.stories.ts` |
| `src/stories/chat-history-item.stories.ts` | `src/stories/agent/chat-history-item.stories.ts` |
| `src/stories/chat-history.stories.ts` | `src/stories/agent/chat-history.stories.ts` |
| `src/stories/chat-icon.stories.ts` | `src/stories/agent/chat-icon.stories.ts` |
| `src/stories/chat-knowledge-base-selector.stories.ts` | `src/stories/agent/chat-knowledge-base-selector.stories.ts` |
| `src/stories/chat-message-actions.stories.ts` | `src/stories/agent/chat-message-actions.stories.ts` |
| `src/stories/chat-message-editor.stories.ts` | `src/stories/agent/chat-message-editor.stories.ts` |
| `src/stories/chat-message.stories.ts` | `src/stories/agent/chat-message.stories.ts` |
| `src/stories/chat-model-selector.stories.ts` | `src/stories/agent/chat-model-selector.stories.ts` |
| `src/stories/chat-nested-agent.stories.ts` | `src/stories/agent/chat-nested-agent.stories.ts` |
| `src/stories/chat-notification.stories.ts` | `src/stories/agent/chat-notification.stories.ts` |
| `src/stories/chat-progress.stories.ts` | `src/stories/agent/chat-progress.stories.ts` |
| `src/stories/chat-reasoning.stories.ts` | `src/stories/agent/chat-reasoning.stories.ts` |
| `src/stories/chat-slash-commands.stories.ts` | `src/stories/agent/chat-slash-commands.stories.ts` |
| `src/stories/chat-structured-object.stories.ts` | `src/stories/agent/chat-structured-object.stories.ts` |
| `src/stories/chat-suggested-actions.stories.ts` | `src/stories/agent/chat-suggested-actions.stories.ts` |
| `src/stories/chat-suggestion-dialog.stories.ts` | `src/stories/agent/chat-suggestion-dialog.stories.ts` |
| `src/stories/chat-telemetry.stories.ts` | `src/stories/agent/chat-telemetry.stories.ts` |
| `src/stories/chat-thinking-message.stories.ts` | `src/stories/agent/chat-thinking-message.stories.ts` |
| `src/stories/chat-tool-orders.stories.ts` | `src/stories/agent/chat-tool-orders.stories.ts` |
| `src/stories/chat-tool-tracker.stories.ts` | `src/stories/agent/chat-tool-tracker.stories.ts` |
| `src/stories/chat-tool-weather.stories.ts` | `src/stories/agent/chat-tool-weather.stories.ts` |
| `src/stories/chat-tool.stories.ts` | `src/stories/agent/chat-tool.stories.ts` |
| `src/stories/chat-visibility-selector.stories.ts` | `src/stories/agent/chat-visibility-selector.stories.ts` |
| `src/stories/chat-workflow-status.stories.ts` | `src/stories/agent/chat-workflow-status.stories.ts` |
| `src/stories/graph-boundary-nodes.stories.ts` | `src/stories/diagrams/graph-boundary-nodes.stories.ts` |
| `src/stories/graph-breadcrumbs.stories.ts` | `src/stories/diagrams/graph-breadcrumbs.stories.ts` |
| `src/stories/graph-chat.stories.ts` | `src/stories/diagrams/graph-chat.stories.ts` |
| `src/stories/graph-condition-editor.stories.ts` | `src/stories/diagrams/graph-condition-editor.stories.ts` |
| `src/stories/graph-design-foundation.stories.ts` | `src/stories/diagrams/graph-design-foundation.stories.ts` |
| `src/stories/graph-edge-template.stories.ts` | `src/stories/diagrams/graph-edge-template.stories.ts` |
| `src/stories/graph-engine-workflow-picker.stories.ts` | `src/stories/diagrams/graph-engine-workflow-picker.stories.ts` |
| `src/stories/graph-ghost-node-template.stories.ts` | `src/stories/diagrams/graph-ghost-node-template.stories.ts` |
| `src/stories/graph-headerbar.stories.ts` | `src/stories/diagrams/graph-headerbar.stories.ts` |
| `src/stories/graph-home.stories.ts` | `src/stories/diagrams/graph-home.stories.ts` |
| `src/stories/graph-io-viewer.stories.ts` | `src/stories/diagrams/graph-io-viewer.stories.ts` |
| `src/stories/graph-logs-widget.stories.ts` | `src/stories/diagrams/graph-logs-widget.stories.ts` |
| `src/stories/graph-node-configs.stories.ts` | `src/stories/diagrams/graph-node-configs.stories.ts` |
| `src/stories/graph-node-edit-modal.stories.ts` | `src/stories/diagrams/graph-node-edit-modal.stories.ts` |
| `src/stories/graph-node-inline-editor.stories.ts` | `src/stories/diagrams/graph-node-inline-editor.stories.ts` |
| `src/stories/graph-node-inspection.stories.ts` | `src/stories/diagrams/graph-node-inspection.stories.ts` |
| `src/stories/graph-node-template.stories.ts` | `src/stories/diagrams/graph-node-template.stories.ts` |
| `src/stories/graph-node-workflows.stories.ts` | `src/stories/diagrams/graph-node-workflows.stories.ts` |
| `src/stories/graph-nodes.stories.ts` | `src/stories/diagrams/graph-nodes.stories.ts` |
| `src/stories/graph-parameter-field.stories.ts` | `src/stories/diagrams/graph-parameter-field.stories.ts` |
| `src/stories/graph-parameter-renderers.stories.ts` | `src/stories/diagrams/graph-parameter-renderers.stories.ts` |
| `src/stories/graph-port-field.stories.ts` | `src/stories/diagrams/graph-port-field.stories.ts` |
| `src/stories/graph-renderer.stories.ts` | `src/stories/diagrams/graph-renderer.stories.ts` |
| `src/stories/graph-run-item.stories.ts` | `src/stories/diagrams/graph-run-item.stories.ts` |
| `src/stories/graph-sidebar-menu.stories.ts` | `src/stories/diagrams/graph-sidebar-menu.stories.ts` |
| `src/stories/graph-sticky-note.stories.ts` | `src/stories/diagrams/graph-sticky-note.stories.ts` |
| `src/stories/graph-switch-edit-modal.stories.ts` | `src/stories/diagrams/graph-switch-edit-modal.stories.ts` |
| `src/stories/graph-toolbar.stories.ts` | `src/stories/diagrams/graph-toolbar.stories.ts` |
| `src/stories/graph-workflow-create-modal.stories.ts` | `src/stories/diagrams/graph-workflow-create-modal.stories.ts` |
| `src/stories/graph-workflow-input-editor.stories.ts` | `src/stories/diagrams/graph-workflow-input-editor.stories.ts` |
| `src/stories/graph-workflow-item.stories.ts` | `src/stories/diagrams/graph-workflow-item.stories.ts` |
| `src/stories/graph.page.stories.ts` | `src/stories/diagrams/graph.page.stories.ts` |
| `src/stories/workflow-execution-list.stories.ts` | `src/stories/diagrams/workflow-execution-list.stories.ts` |
| `src/stories/workflow-list.stories.ts` | `src/stories/diagrams/workflow-list.stories.ts` |
| `src/stories/genui-renderers.stories.ts` | `src/stories/gen-ui/genui-renderers.stories.ts` |
| `src/stories/dashboard-builder.stories.ts` | `src/stories/builders/dashboard-builder.stories.ts` |
| `src/stories/barcode.stories.ts` | `src/stories/barcode/barcode.stories.ts` |
| `src/stories/calendar.stories.ts` | `src/stories/calendar/calendar.stories.ts` |
| `src/stories/camera.stories.ts` | `src/stories/camera/camera.stories.ts` |
| `src/stories/apex-chart.stories.ts` | `src/stories/charts/apex-chart.stories.ts` |
| `src/stories/chart.stories.ts` | `src/stories/charts/chart.stories.ts` |
| `src/stories/curve-editor.stories.ts` | `src/stories/charts/curve-editor.stories.ts` |
| `src/stories/code-editor.stories.ts` | `src/stories/code-editor/code-editor.stories.ts` |
| `src/stories/cron-builder.stories.ts` | `src/stories/cron/cron-builder.stories.ts` |
| `src/stories/cron-selector-field.stories.ts` | `src/stories/cron/cron-selector-field.stories.ts` |
| `src/stories/at-file-composer.stories.ts` | `src/stories/files/at-file-composer.stories.ts` |
| `src/stories/gantt.stories.ts` | `src/stories/gantt/gantt.stories.ts` |
| `src/stories/gantt-verification.stories.ts` | `src/stories/gantt/gantt-verification.stories.ts` |
| `src/stories/kanban.stories.ts` | `src/stories/kanban/kanban.stories.ts` |
| `src/stories/math-input.stories.ts` | `src/stories/math/math-input.stories.ts` |
| `src/stories/primitives.stories.ts` | `src/stories/primitives/primitives.stories.ts` |
| `src/stories/scanner.stories.ts` | `src/stories/scanner/scanner.stories.ts` |
| `src/stories/scrum.stories.ts` | `src/stories/scrum/scrum.stories.ts` |
| `src/stories/slot-outlet.stories.ts` | `src/stories/slots/slot-outlet.stories.ts` |
| `src/stories/storyboard-tutorial.stories.ts` | `src/stories/storyboard/storyboard-tutorial.stories.ts` |
| `src/stories/terminal.stories.ts` | `src/stories/terminal/terminal.stories.ts` |
| `src/diagrams/components/graph/components/graph-node-inspection/graph-node-pin.stories.ts` | `src/stories/diagrams/graph-node-pin.stories.ts` |
| `src/diagrams/components/graph/components/graph-node-inspection/graph-node-run-from-node.stories.ts` | `src/stories/diagrams/graph-node-run-from-node.stories.ts` |
| `src/diagrams/components/graph/components/graph-node-inspection/graph-node-status.stories.ts` | `src/stories/diagrams/graph-node-inspection-status.stories.ts` |
| `src/diagrams/components/graph/components/graph-node-template/graph-node-status.stories.ts` | `src/stories/diagrams/graph-node-status-pill.stories.ts` |

## Counts per package

| Package | Stories moved (including co-located) |
| --- | --- |
| `agent` | 44 |
| `diagrams` | 35 |
| `gen-ui` | 1 |
| `builders` | 1 |
| `barcode` | 1 |
| `calendar` | 1 |
| `camera` | 1 |
| `charts` | 3 |
| `code-editor` | 1 |
| `cron` | 2 |
| `files` | 1 |
| `gantt` | 2 |
| `kanban` | 1 |
| `math` | 1 |
| `primitives` | 1 |
| `scanner` | 1 |
| `scrum` | 1 |
| `slots` | 1 |
| `storyboard` | 1 |
| `terminal` | 1 |

Total story files moved: 104. Companion specs moved: 45 (44 agent + graph-sticky-note in diagrams).

## Helpers decision

- `setup.ts`, `utils/dark-mode.ts`, `utils/story-meta.ts`, `utils/graph-backend-mock.ts`, `ram-seed.ts`, `layout-demo.model.ts`, `utils/contants.ts`, `utils/types.ts` stayed in `src/stories/` / `src/stories/utils/`; moved stories import them as `../setup`, `../utils/<name>`.
- `layout-demo.model.ts` stays because `layout.stories.ts` (lib, unmoved) is its only user.
- The co-located `src/gen-ui/components/renderers/additive-renderers.stories.ts` named in the task is not present in this checkout (deleted in commit `889d71fa`); no gen-ui co-located story had to move.
- Co-located `graph-node-status.stories.ts` existed twice (inspection and template); the flat move gave them distinct file names (`graph-node-inspection-status.stories.ts`, `graph-node-status-pill.stories.ts`). Their explicit meta titles keep the story ids identical (`components-diagrams-nodes-node-inspection-status--*`, `components-diagrams-nodes-node-status-pill--*`).
