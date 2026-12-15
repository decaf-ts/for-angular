> **Header note (2026-12-15):** Copied unchanged from saaskit/angular `workdocs/ai/analisys/upstream-handover-d2-2026-12-08.md`. How to read it:
> - Groups **after 11-11, absent** (new upstream work) were ALREADY PORTED by the owner's confirmation (2026-12-15); do not re-port them blindly.
> - Groups **after 11-11, same name here** are mapping hints: locate the local equivalent before comparing.
> - Groups **before 11-11** are mostly the old upstream architecture that we replaced; use them as a name-map reference, not as a port list.

# D2: upstream-only files inside shared folders

Upstream `DECAF-26_newForAngular` @ `5630d6f0` versus ours `main` @ `384c9b52`. Excludes the kept entry points
(`files`, `gen-ui`, `primitives`, `slots`, `terminal`). Source analysis: `upstream-handover-2026-12-08.md`.

- **After 11-11**: file added upstream after our merge of 2026-11-11.
- **Same name here**: a file with the same name exists somewhere in our tree (likely renamed or moved in the port).

| Group | Files |
| --- | ---: |
| after-11-11, absent | 98 |
| after-11-11, same-name-elsewhere | 3 |
| before, absent | 149 |
| before, same-name-elsewhere | 92 |

## After 11-11, no equivalent here (new upstream work)

### `src/agent`

- `src/agent/components/chat-reference-text/chat-reference-text.component.html`
- `src/agent/components/chat-reference-text/chat-reference-text.component.scss`
- `src/agent/components/chat-reference-text/chat-reference-text.component.ts`
- `src/agent/components/chat-reference-text/reference-tokens.ts`
- `src/agent/components/chat-skill-row/chat-skill-row.component.html`
- `src/agent/components/chat-skill-row/chat-skill-row.component.scss`
- `src/agent/components/chat-skill-row/chat-skill-row.component.ts`
- `src/agent/components/chat-skill-row/skill-row.model.ts`
- `src/agent/components/dsw-composer-shell/dsw-composer-shell.component.html`
- `src/agent/components/dsw-composer-shell/dsw-composer-shell.component.scss`
- `src/agent/components/dsw-composer-shell/dsw-composer-shell.component.spec.ts`
- `src/agent/components/dsw-composer-shell/dsw-composer-shell.component.ts`
- `src/agent/components/dsw-session-header/dsw-session-header.component.html`
- `src/agent/components/dsw-session-header/dsw-session-header.component.scss`
- `src/agent/components/dsw-session-header/dsw-session-header.component.spec.ts`
- `src/agent/components/dsw-session-header/dsw-session-header.component.ts`
- `src/agent/components/dsw-settings-drawer/dsw-settings-drawer.component.html`
- `src/agent/components/dsw-settings-drawer/dsw-settings-drawer.component.scss`
- `src/agent/components/dsw-settings-drawer/dsw-settings-drawer.component.spec.ts`
- `src/agent/components/dsw-settings-drawer/dsw-settings-drawer.component.ts`
- `src/agent/components/dsw-sidebar/dsw-sidebar.component.html`
- `src/agent/components/dsw-sidebar/dsw-sidebar.component.scss`
- `src/agent/components/dsw-sidebar/dsw-sidebar.component.spec.ts`
- `src/agent/components/dsw-sidebar/dsw-sidebar.component.ts`
- `src/agent/services/AgentChatLegacyChatTransportAdapter.spec.ts`
- `src/agent/services/AgentChatLegacyChatTransportAdapter.ts`
- `src/agent/services/agentEnvelopeChunks.spec.ts`
- `src/agent/services/agentEnvelopeChunks.ts`

### `src/app`

- `src/app/pages/feature-flags/feature-flags.models.ts`
- `src/app/pages/feature-flags/feature-flags.page.html`
- `src/app/pages/feature-flags/feature-flags.page.scss`
- `src/app/pages/feature-flags/feature-flags.page.spec.ts`
- `src/app/pages/feature-flags/feature-flags.page.ts`
- `src/app/services/feature-flag-demo.service.ts`

### `src/diagrams`

- `src/diagrams/components/graph/catalog/GraphNodeBackendCatalogueCoverage.spec.ts`
- `src/diagrams/components/graph/catalog/GraphNodeBackendCatalogueKinds.ts`
- `src/diagrams/components/graph/catalog/GraphNodeResolution.spec.ts`
- `src/diagrams/components/graph/catalog/GraphNodeStoryCatalogueCoverage.spec.ts`
- `src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.spec.ts`
- `src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.transfer.spec.ts`
- `src/diagrams/components/graph/components/graph-node-edit-modal/builder-ui-equivalence.spec.ts`
- `src/diagrams/components/graph/components/graph-node-edit-modal/graph-node-edit-modal-disable.spec.ts`
- `src/diagrams/components/graph/components/graph-node-inspection/graph-node-inspection.pin.spec.ts`
- `src/diagrams/components/graph/components/graph-node-inspection/graph-node-inspection-readonly.spec.ts`
- `src/diagrams/components/graph/components/graph-node-inspection/graph-node-inspection.status.spec.ts`
- `src/diagrams/components/graph/components/graph-node-inspection/graph-node-pinning.service.spec.ts`
- `src/diagrams/components/graph/components/graph-node-inspection/graph-node-pinning.service.ts`
- `src/diagrams/components/graph/components/graph-node-inspection/graph-node-pin.stories.ts`
- `src/diagrams/components/graph/components/graph-node-inspection/graph-node-run-from-node.spec.ts`
- `src/diagrams/components/graph/components/graph-node-inspection/graph-node-run-from-node.stories.ts`
- `src/diagrams/components/graph/components/graph-node-inspection/graph-node-status.stories.ts`
- `src/diagrams/components/graph/components/graph-node-template/graph-node-status.spec.ts`
- `src/diagrams/components/graph/components/graph-node-template/graph-node-status.stories.ts`
- `src/diagrams/components/graph/components/graph-node-template/graph-node-status.ts`
- `src/diagrams/components/graph/components/graph-node-template/graph-node-template.disable.spec.ts`
- `src/diagrams/components/graph/components/graph-port-field/graph-preview.ts`
- `src/diagrams/components/graph/components/graph-renderer/graph-canvas-control.service.spec.ts`
- `src/diagrams/components/graph/components/graph-renderer/graph-canvas-control.service.ts`
- `src/diagrams/components/graph/components/graph-renderer/graph-node-picker.spec.ts`
- `src/diagrams/components/graph/components/graph-renderer/graph-node-picker.ts`
- `src/diagrams/components/graph/components/graph-renderer/graph-renderer-annotations.spec.ts`
- `src/diagrams/components/graph/components/graph-renderer/graph-renderer-canvas-controls.spec.ts`
- `src/diagrams/components/graph/components/graph-renderer/graph-renderer-capabilities.spec.ts`
- `src/diagrams/components/graph/components/graph-renderer/graph-renderer-palette-trigger-flow.spec.ts`
- `src/diagrams/components/graph/components/graph-templates-gallery/graph-templates-gallery.component.html`
- `src/diagrams/components/graph/components/graph-templates-gallery/graph-templates-gallery.component.scss`
- `src/diagrams/components/graph/components/graph-templates-gallery/graph-templates-gallery.component.spec.ts`
- `src/diagrams/components/graph/components/graph-templates-gallery/graph-templates-gallery.component.ts`
- `src/diagrams/components/graph/components/graph-toolbar/graph-toolbar-canvas-controls.spec.ts`
- `src/diagrams/components/graph/components/graph-toolbar/graph-toolbar-retry.spec.ts`
- `src/diagrams/components/graph/declarative-counterpart-gate.spec.ts`
- `src/diagrams/components/graph/document/GraphCanvasAnnotations.ts`
- `src/diagrams/components/graph/document/GraphCanvasPortIds.ts`
- `src/diagrams/components/graph/document/GraphDocumentCommands.annotations.spec.ts`
- `src/diagrams/components/graph/document/GraphDocumentCommands.disabled.spec.ts`
- `src/diagrams/components/graph/document/GraphDocumentCommands.value-modes.spec.ts`
- `src/diagrams/components/graph/document/GraphWorkflowDocumentStore.annotations.spec.ts`
- `src/diagrams/components/graph/execution/GraphNodeExecutionService.spec.ts`
- `src/diagrams/components/graph/execution/GraphNodeExecutionService.ts`
- `src/diagrams/components/graph/n8n/GraphN8nImport.spec.ts`
- `src/diagrams/components/graph/n8n/GraphN8nImport.ts`
- `src/diagrams/components/graph/services/GraphKeyboardShortcutsService.spec.ts`
- `src/diagrams/components/graph/services/GraphWorkflowTransferService.spec.ts`
- `src/diagrams/components/graph/services/GraphWorkflowTransferService.ts`
- `src/diagrams/components/graph/templates/GraphWorkflowTemplates.spec.ts`
- `src/diagrams/components/graph/templates/GraphWorkflowTemplates.ts`
- `src/diagrams/components/graph/tokens/graph-design.tokens.scss`
- `src/diagrams/components/graph/tokens/graph-design.tokens.spec.ts`
- `src/diagrams/components/graph/tokens/graph-design.tokens.ts`

### `src/lib`

- `src/lib/components/rich-content-channel.contract.spec.ts`
- `src/lib/security-probes/barcode-payload.probe.spec.ts`
- `src/lib/security-probes/fa1-empty-state-xss.probe.spec.ts`
- `src/lib/security-probes/fa2-svg-sanitizer.probe.spec.ts`
- `src/lib/security-probes/fa3-modal-trusted-html.probe.spec.ts`
- `src/lib/security-probes/tooltip-and-escape.probe.spec.ts`

### `src/stories`

- `src/stories/graph-design-foundation.stories.ts`
- `src/stories/graph-sticky-note.stories.spec.ts`
- `src/stories/graph-sticky-note.stories.ts`

## After 11-11, same name here

### `src/diagrams`

- `src/diagrams/components/graph/n8n/index.ts`
- `src/diagrams/components/graph/n8n/README.md`
- `src/diagrams/components/graph/templates/index.ts`

## Before 11-11, no equivalent here

### `src/app`

- `src/app/app.routes.ts`
- `src/app/components/back-button/back-button.component.html`
- `src/app/components/back-button/back-button.component.scss`
- `src/app/components/back-button/back-button.component.ts`
- `src/app/components/card-title/card-title.component.spec.ts`
- `src/app/components/expiry-date/expiry-date-field.component.html`
- `src/app/components/expiry-date/expiry-date-field.component.scss`
- `src/app/components/expiry-date/expiry-date-field.component.ts`
- `src/app/components/modal-diffs/modal-diffs.component.html`
- `src/app/components/modal-diffs/modal-diffs.component.scss`
- `src/app/components/modal-diffs/modal-diffs.component.ts`
- `src/app/components/product-item/product-item.component.html`
- `src/app/components/product-item/product-item.component.scss`
- `src/app/components/product-item/product-item.component.spec.ts`
- `src/app/components/product-item/product-item.component.ts`
- `src/app/components/select-field/select-field.component.html`
- `src/app/components/select-field/select-field.component.scss`
- `src/app/components/select-field/select-field.component.spec.ts`
- `src/app/components/select-field/select-field.component.ts`
- `src/app/forms/FieldsetForm.ts`
- `src/app/forms/SteppedForm.ts`
- `src/app/layouts/Dashboard.ts`
- `src/app/models/AIVendorModel.ts`
- `src/app/models/GraphWorkflowFormModel.spec.ts`
- `src/app/forms/UserDataForm.ts`
- `src/app/pages/crud/crud.page.css`
- `src/app/pages/crud/crud.page.html`
- `src/app/pages/crud/crud.page.ts`
- `src/app/pages/dashboard-builder/dashboard-builder.page.html`
- `src/app/pages/dashboard-builder/dashboard-builder.page.scss`
- `src/app/pages/dashboard-builder/dashboard-builder.page.ts`
- `src/app/pages/dashboard-builder/demo/demo-components.ts`
- `src/app/pages/fieldset/fieldset.page.html`
- `src/app/pages/fieldset/fieldset.page.scss`
- `src/app/pages/fieldset/fieldset.page.ts`
- `src/app/pages/list-model/list-model.page.css`
- `src/app/pages/list-model/list-model.page.html`
- `src/app/pages/list-model/list-model.page.ts`
- `src/app/pages/medication-schedule/medication-schedule.page.html`
- `src/app/pages/medication-schedule/medication-schedule.page.scss`
- `src/app/pages/medication-schedule/medication-schedule.page.ts`
- `src/app/pages/model-builder/model-builder.page.html`
- `src/app/pages/model-builder/model-builder.page.scss`
- `src/app/pages/model-builder/model-builder.page.ts`
- `src/app/pages/steps-form/steps-form.page.html`
- `src/app/pages/steps-form/steps-form.page.scss`
- `src/app/pages/steps-form/steps-form.page.ts`
- `src/app/pages/user-request/user-request.page.html`
- `src/app/pages/user-request/user-request.page.scss`
- `src/app/pages/user-request/user-request.page.ts`
- `src/app/user-requests/handlers/user-data-handler.ts`
- `src/app/user-requests/user-request-rendering-context.ts`
- `src/app/utils/FakerRepository.ts`

### `src/assets`

- `src/assets/images/ew/product.txt`
- `src/assets/tabler-sprite.svg`

### `src/calendar`

- `src/calendar/components/calendar.types.ts`

### `src/charts`

- `src/charts/components/charts/base-chart.component.html`
- `src/charts/components/charts/base-chart.component.scss`
- `src/charts/components/charts/base-chart.component.spec.ts`
- `src/charts/components/charts/base-chart.component.ts`
- `src/charts/components/charts/chart.types.ts`

### `src/diagrams`

- `src/diagrams/components/graph/.vscode/launch.json`

### `src/favicon.ico`

- `src/favicon.ico`

### `src/gantt`

- `src/gantt/components/gantt.types.ts`

### `src/global.scss`

- `src/global.scss`

### `src/kanban`

- `src/kanban/components/kanban-card.directive.ts`
- `src/kanban/components/kanban.types.ts`

### `src/karma-test.ts`

- `src/karma-test.ts`

### `src/lib`

- `src/lib/components/component-renderer/component-renderer.component.html`
- `src/lib/components/component-renderer/component-renderer.component.scss`
- `src/lib/components/component-renderer/component-renderer.component.spec.ts`
- `src/lib/components/component-renderer/component-renderer.component.ts`
- `src/lib/components/crud-field/Untitled`
- `src/lib/components/dashboard/dashboard.component.html`
- `src/lib/components/dashboard/dashboard.component.scss`
- `src/lib/components/dashboard/dashboard.component.spec.ts`
- `src/lib/components/dashboard/dashboard.component.ts`
- `src/lib/components/dashboard/dashboard.types.ts`
- `src/lib/components/dashboard/dashboard.utils.spec.ts`
- `src/lib/components/dashboard/dashboard.utils.ts`
- `src/lib/components/for-angular-components.module.ts`
- `src/lib/components/icon/icon-only-labels.spec.ts`
- `src/lib/components/list/list.custom-source.spec.ts`
- `src/lib/components/list/list.modal-selection.spec.ts`
- `src/lib/components/list/list.pagination-bookmark.spec.ts`
- `src/lib/components/list/list.pagination-normal.spec.ts`
- `src/lib/components/model-renderer/model-renderer.component.html`
- `src/lib/components/model-renderer/model-renderer.component.scss`
- `src/lib/components/model-renderer/model-renderer.component.spec.ts`
- `src/lib/components/model-renderer/model-renderer.component.ts`
- `src/lib/components/stepped-form/stepped-form.component.html`
- `src/lib/components/stepped-form/stepped-form.component.scss`
- `src/lib/components/stepped-form/stepped-form.component.spec.ts`
- `src/lib/components/stepped-form/stepped-form.component.ts`
- `src/lib/engine/DynamicModule.ts`
- `src/lib/engine/NgxComponentDirective.ts`
- `src/lib/engine/NgxFormDirective.ts`
- `src/lib/engine/NgxFormFieldDirective.ts`
- `src/lib/engine/NgxModelPageDirective.ts`
- `src/lib/engine/NgxPageDirective.ts`
- `src/lib/engine/NgxParentComponentDirective.ts`
- `src/lib/engine/NgxRenderableComponentDirective.ts`
- `src/lib/engine/NgxRepositoryDirective.ts`
- `src/lib/i18n/a11y-keys.spec.ts`
- `src/lib/services/NgxMediaService.spec.ts`
- `src/lib/services/NgxMediaService.ts`
- `src/lib/services/NgxRouterService.ts`
- `src/lib/services/NgxTranslateService.ts`

### `src/scrum`

- `src/scrum/components/backlog.component.html`
- `src/scrum/components/backlog.component.scss`
- `src/scrum/components/backlog.component.ts`
- `src/scrum/components/scrum.types.ts`
- `src/scrum/components/sprint-board.component.html`
- `src/scrum/components/sprint-board.component.scss`
- `src/scrum/components/sprint-board.component.ts`

### `src/stories`

- `src/stories/assets/accessibility.png`
- `src/stories/assets/accessibility.svg`
- `src/stories/assets/addon-library.png`
- `src/stories/assets/assets.png`
- `src/stories/assets/avif-test-image.avif`
- `src/stories/assets/context.png`
- `src/stories/assets/discord.svg`
- `src/stories/assets/docs.png`
- `src/stories/assets/figma-plugin.png`
- `src/stories/assets/github.svg`
- `src/stories/assets/share.png`
- `src/stories/assets/styling.png`
- `src/stories/assets/testing.png`
- `src/stories/assets/theming.png`
- `src/stories/assets/tutorials.svg`
- `src/stories/assets/youtube.svg`
- `src/stories/button.css`
- `src/stories/component-renderer.stories.ts`
- `src/stories/configure.css`
- `src/stories/Configure.stories.ts`
- `src/stories/dashboard.stories.ts`
- `src/stories/.eslintrc.json`
- `src/stories/kanban.stories.spec.ts`
- `src/stories/model-renderer.stories.ts`
- `src/stories/page.css`
- `src/stories/stepped-form.stories.ts`
- `src/stories/storybook-app.config.ts`
- `src/stories/svg.directive.stories.ts`
- `src/stories/table-demo.model.ts`
- `src/stories/tooltip.directive.stories.ts`
- `src/stories/translate.pipe.stories.ts`
- `src/stories/truncate.pipe.stories.ts`
- `src/stories/user.ts`

### `src/theme`

- `src/theme/diagrams.scss`

## Before 11-11, same name here (renamed or moved in the port)

### `src/app`

- `src/app/components/header/header.component.html`
- `src/app/components/header/header.component.scss`
- `src/app/components/header/header.component.ts`
- `src/app/components/logo/logo.component.html`
- `src/app/components/logo/logo.component.scss`
- `src/app/components/logo/logo.component.ts`
- `src/app/services/router.service.ts`
- `src/app/user-requests/index.ts`
- `src/app/utils/contants.ts`
- `src/app/utils.ts`

### `src/barcode`

- `src/barcode/components/barcode-renderer.spec.ts`
- `src/barcode/components/barcode-renderer.ts`
- `src/barcode/components/index.ts`

### `src/calendar`

- `src/calendar/components/calendar.component.html`
- `src/calendar/components/calendar.component.scss`
- `src/calendar/components/calendar.component.spec.ts`
- `src/calendar/components/calendar.component.ts`
- `src/calendar/components/calendar.utils.spec.ts`
- `src/calendar/components/calendar.utils.ts`

### `src/charts`

- `src/charts/components/charts/bar-chart.component.ts`
- `src/charts/components/charts/chart-config.models.spec.ts`
- `src/charts/components/charts/chart-config.models.ts`
- `src/charts/components/charts/chart-options.spec.ts`
- `src/charts/components/charts/chart-options.ts`
- `src/charts/components/charts/chart-wrappers.spec.ts`
- `src/charts/components/charts/line-chart.component.ts`
- `src/charts/components/charts/pie-chart.component.ts`
- `src/charts/components/charts/scatter-chart.component.ts`
- `src/charts/components/charts/virtual-dataset.spec.ts`
- `src/charts/components/charts/virtual-dataset.ts`
- `src/charts/components/curve-editor/curve-editor.component.html`
- `src/charts/components/curve-editor/curve-editor.component.scss`
- `src/charts/components/curve-editor/curve-editor.component.spec.ts`
- `src/charts/components/curve-editor/curve-editor.component.ts`
- `src/charts/components/curve-editor/curve-interpolation.spec.ts`
- `src/charts/components/curve-editor/curve-interpolation.ts`

### `src/cli-module.ts`

- `src/cli-module.ts`

### `src/environments`

- `src/environments/types.ts`

### `src/gantt`

- `src/gantt/components/gantt.component.html`
- `src/gantt/components/gantt.component.scss`
- `src/gantt/components/gantt.component.ts`
- `src/gantt/components/gantt-mapping.ts`
- `src/gantt/components/gantt-template.directives.ts`
- `src/gantt/components/gantt-theme.scss`

### `src/kanban`

- `src/kanban/components/kanban-board.component.html`
- `src/kanban/components/kanban-board.component.scss`
- `src/kanban/components/kanban-board.component.ts`
- `src/kanban/components/kanban-board.utils.ts`
- `src/kanban/components/kanban-card.component.html`
- `src/kanban/components/kanban-card.component.scss`
- `src/kanban/components/kanban-card.component.ts`
- `src/kanban/components/kanban-column.component.html`
- `src/kanban/components/kanban-column.component.scss`
- `src/kanban/components/kanban-column.component.ts`

### `src/lib`

- `src/lib/components/crud-form/types.ts`
- `src/lib/components/dashboard/dashboard-catalog.service.ts`
- `src/lib/components/dashboard/index.ts`
- `src/lib/components/list-item/list-item.component.html`
- `src/lib/components/list-item/list-item.component.scss`
- `src/lib/components/list-item/list-item.component.spec.ts`
- `src/lib/components/list-item/list-item.component.ts`
- `src/lib/components/modal/index.ts`
- `src/lib/components/model-builder/model-builder.component.html`
- `src/lib/components/model-builder/model-builder.component.scss`
- `src/lib/components/model-builder/model-builder.component.ts`
- `src/lib/directives/svg.directive.spec.ts`
- `src/lib/directives/svg.directive.ts`
- `src/lib/directives/tooltip.directive.spec.ts`
- `src/lib/directives/tooltip.directive.ts`
- `src/lib/engine/constants.ts`
- `src/lib/engine/NgxEventHandler.ts`
- `src/lib/engine/providers.ts`
- `src/lib/engine/SessionRamAdapter.ts`
- `src/lib/engine/ValidatorFactory.ts`
- `src/lib/pipes/safe-html.pipe.spec.ts`
- `src/lib/pipes/safe-html.pipe.ts`
- `src/lib/pipes/translate.pipe.ts`
- `src/lib/pipes/truncate.pipe.ts`
- `src/lib/services/NgxFormService.spec.ts`
- `src/lib/services/NgxFormService.ts`
- `src/lib/utils/helpers.ts`
- `src/lib/utils/structured-output.ts`

### `src/scrum`

- `src/scrum/components/sprint-selector.component.html`
- `src/scrum/components/sprint-selector.component.scss`
- `src/scrum/components/sprint-selector.component.ts`

### `src/stories`

- `src/stories/button.component.ts`
- `src/stories/page.component.ts`
- `src/stories/seed.ts`
- `src/stories/utils.ts`

### `src/theme`

- `src/theme/tokens.spec.ts`
- `src/theme/variables.scss`

### `src/typings.d.ts`

- `src/typings.d.ts`

