
## diagrams

Upstream `5630d6f0`, merge base `bba76aea` (2026-11-10). New files copied and adapted; shared files copied where ours equalled base, 3-way merged elsewhere.

### New files

| Upstream path | Status | Note |
| --- | --- | --- |
| `src/diagrams/components/graph/catalog/GraphNodeBackendCatalogueCoverage.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/catalog/GraphNodeBackendCatalogueKinds.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/catalog/GraphNodeResolution.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/catalog/GraphNodeStoryCatalogueCoverage.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.transfer.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-node-edit-modal/builder-ui-equivalence.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-node-edit-modal/graph-node-edit-modal-disable.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-node-inspection/graph-node-inspection.pin.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-node-inspection/graph-node-inspection-readonly.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-node-inspection/graph-node-inspection.status.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-node-inspection/graph-node-pinning.service.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-node-inspection/graph-node-pinning.service.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-node-inspection/graph-node-pin.stories.ts` | ported | copied; adapted to `@storybook/angular-vite`, `getStoryMeta`, title `Components/Diagrams/...` |
| `src/diagrams/components/graph/components/graph-node-inspection/graph-node-run-from-node.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-node-inspection/graph-node-run-from-node.stories.ts` | ported | copied; adapted to `@storybook/angular-vite`, `getStoryMeta`, title `Components/Diagrams/...` |
| `src/diagrams/components/graph/components/graph-node-inspection/graph-node-status.stories.ts` | ported | copied; adapted to `@storybook/angular-vite`, `getStoryMeta`, title `Components/Diagrams/...` |
| `src/diagrams/components/graph/components/graph-node-template/graph-node-status.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-node-template/graph-node-status.stories.ts` | ported | copied; adapted to `@storybook/angular-vite`, `getStoryMeta`, title `Components/Diagrams/...` |
| `src/diagrams/components/graph/components/graph-node-template/graph-node-status.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-node-template/graph-node-template.disable.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-port-field/graph-preview.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-renderer/graph-canvas-control.service.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-renderer/graph-canvas-control.service.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-renderer/graph-node-picker.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-renderer/graph-node-picker.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-renderer/graph-renderer-annotations.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-renderer/graph-renderer-canvas-controls.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-renderer/graph-renderer-capabilities.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-renderer/graph-renderer-palette-trigger-flow.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-templates-gallery/graph-templates-gallery.component.html` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-templates-gallery/graph-templates-gallery.component.scss` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-templates-gallery/graph-templates-gallery.component.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-templates-gallery/graph-templates-gallery.component.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-toolbar/graph-toolbar-canvas-controls.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/components/graph-toolbar/graph-toolbar-retry.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/declarative-counterpart-gate.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/document/GraphCanvasAnnotations.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/document/GraphCanvasPortIds.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/document/GraphDocumentCommands.annotations.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/document/GraphDocumentCommands.disabled.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/document/GraphDocumentCommands.value-modes.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/document/GraphWorkflowDocumentStore.annotations.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/execution/GraphNodeExecutionService.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/execution/GraphNodeExecutionService.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/n8n/GraphN8nImport.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/n8n/GraphN8nImport.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/services/GraphKeyboardShortcutsService.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/services/GraphWorkflowTransferService.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/services/GraphWorkflowTransferService.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/templates/GraphWorkflowTemplates.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/templates/GraphWorkflowTemplates.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/tokens/graph-design.tokens.scss` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/tokens/graph-design.tokens.spec.ts` | ported | copied; Jest to Vitest where used |
| `src/diagrams/components/graph/tokens/graph-design.tokens.ts` | ported | copied; Jest to Vitest where used |
| `src/stories/graph-design-foundation.stories.ts` | ported | copied; adapted to `@storybook/angular-vite`, `getStoryMeta`, title `Components/Diagrams/...` |
| `src/stories/graph-sticky-note.stories.spec.ts` | ported | copied; title assertion adapted to `Components/Diagrams/Canvas/Sticky note` |
| `src/stories/graph-sticky-note.stories.ts` | ported | copied; adapted to `@storybook/angular-vite`, `getStoryMeta`, title `Components/Diagrams/...` |

### Shared files

| Upstream path | Status | Note |
| --- | --- | --- |
| `src/diagrams/assets/theme/graph-theme.scss` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/capabilities/GraphEngineCapabilityGates.spec.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/capabilities/GraphEngineCapabilityGates.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/capabilities/GraphEngineCapabilityService.spec.ts` | applied | 3-way merge against base `bba76aea`, no conflict |
| `src/diagrams/components/graph/capabilities/GraphEngineCapabilityService.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/catalog/GraphNodeCatalogCompositeSource.spec.ts` | applied | 3-way merge against base `bba76aea`, no conflict |
| `src/diagrams/components/graph/catalog/GraphNodeCatalogCompositeSource.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/catalog/GraphNodeCatalogService.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/catalog/GraphNodeManifestSnapshot.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/catalog/GraphNodeResolution.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/boundary-node-template/boundary-node-template.component.html` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/boundary-node-template/boundary-node-template.component.scss` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/boundary-node-template/boundary-node-template.component.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-condition-editor/graph-condition-editor.component.html` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-condition-editor/graph-condition-editor.component.scss` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-condition-editor/graph-condition-editor.component.spec.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-condition-editor/graph-condition-editor.component.ts` | applied | 3-way merge against base `bba76aea`, no conflict |
| `src/diagrams/components/graph/components/graph-engine-workflow-picker/graph-engine-workflow-picker.component.scss` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.html` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.scss` | applied | 3-way merge against base `bba76aea`, no conflict |
| `src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-io-viewer/graph-io-viewer.component.html` | applied | 3-way merge; kept our `$any(option)` cast on setMode |
| `src/diagrams/components/graph/components/graph-io-viewer/graph-io-viewer.component.scss` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-io-viewer/graph-io-viewer.component.spec.ts` | applied | 3-way merge against base `bba76aea`, no conflict |
| `src/diagrams/components/graph/components/graph-io-viewer/graph-io-viewer.component.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-logs-widget/graph-logs-widget.component.html` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-logs-widget/graph-logs-widget.component.scss` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-node-edit-modal/graph-node-edit-modal.component.html` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-node-edit-modal/graph-node-edit-modal.component.scss` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-node-edit-modal/graph-node-edit-modal.component.ts` | applied | 3-way merge; kept our non-standalone `@ionic/angular` import path, added IonToggle |
| `src/diagrams/components/graph/components/graph-node-edit-modal/graph-node-edit-modal-value-modes.spec.ts` | applied | 3-way merge against base `bba76aea`, no conflict |
| `src/diagrams/components/graph/components/graph-node-inspection/graph-node-inline-editor.component.scss` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-node-inspection/graph-node-inline-editor.component.ts` | applied | 3-way merge against base `bba76aea`, no conflict |
| `src/diagrams/components/graph/components/graph-node-inspection/graph-node-inspection.component.html` | applied | 3-way merge; upstream tabbed dock taken, kept our `$any(node.data)` cast |
| `src/diagrams/components/graph/components/graph-node-inspection/graph-node-inspection.component.scss` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-node-inspection/graph-node-inspection.component.spec.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-node-inspection/graph-node-inspection.component.ts` | applied | 3-way merge against base `bba76aea`, no conflict |
| `src/diagrams/components/graph/components/graph-node-template/graph-node-document-round-trip.spec.ts` | applied | 3-way merge against base `bba76aea`, no conflict |
| `src/diagrams/components/graph/components/graph-node-template/graph-node-template.component.html` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-node-template/graph-node-template.component.scss` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-node-template/graph-node-template.component.ts` | applied | 3-way merge against base `bba76aea`, no conflict |
| `src/diagrams/components/graph/components/graph-node-template/graph-port-visibility.spec.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-port-field/graph-port-field.component.html` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-port-field/graph-port-field.component.scss` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-port-field/graph-port-field.component.spec.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-port-field/graph-port-field.component.ts` | applied | 3-way merge against base `bba76aea`, no conflict |
| `src/diagrams/components/graph/components/graph-port-field/graph-port-value.spec.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-port-field/graph-port-value.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.html` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.scss` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.ts` | applied | 3-way merge; upstream side-panel removal and capability service taken, prettier formatting kept |
| `src/diagrams/components/graph/components/graph-renderer/graph-renderer-side-panels.spec.ts` | applied | 3-way merge; kept Vitest `vi` import, added upstream Angular imports, jest.* converted to vi.* |
| `src/diagrams/components/graph/components/graph-switch-edit-modal/graph-switch-edit-modal.component.html` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-switch-edit-modal/graph-switch-edit-modal.component.scss` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-switch-edit-modal/graph-switch-edit-modal.component.ts` | applied | 3-way merge against base `bba76aea`, no conflict |
| `src/diagrams/components/graph/components/graph-toolbar/graph-toolbar.component.html` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-toolbar/graph-toolbar.component.scss` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-toolbar/graph-toolbar.component.spec.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/graph-toolbar/graph-toolbar.component.ts` | applied | 3-way merge against base `bba76aea`, no conflict |
| `src/diagrams/components/graph/components/home/home.component.scss` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/index.ts` | applied | 3-way merge against base `bba76aea`, no conflict |
| `src/diagrams/components/graph/components/sidebar-menu/sidebar-menu.component.html` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/components/sidebar-menu/sidebar-menu.component.scss` | applied | 3-way merge against base `bba76aea`, no conflict |
| `src/diagrams/components/graph/components/sidebar-menu/sidebar-menu.component.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/document/graph-boundary-projection.spec.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/document/GraphDiagramAdapter.ts` | applied | 3-way merge; upstream loop-kind, canvas port id and ghost body changes taken |
| `src/diagrams/components/graph/document/GraphDiagramMutationTranslator.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/document/GraphDocumentCommands.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/document/GraphWorkflowDocumentStore.ts` | applied | 3-way merge; upstream loop draw and isGraphLoopKind taken |
| `src/diagrams/components/graph/document/LoopChainRepair.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/execution/GraphExecutionService.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/execution/index.ts` | applied | 3-way merge against base `bba76aea`, no conflict |
| `src/diagrams/components/graph/index.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/parameters/GraphParameterFormBuilder.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/parameters/GraphParameterFormControls.spec.ts` | applied | 3-way merge against base `bba76aea`, no conflict |
| `src/diagrams/components/graph/port-zones.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/runs/GraphRunClient.ts` | applied | 3-way merge; kept our stricter isSameOriginRelativePath (src/diagrams/components/graph/runs/GraphRunClient.ts:98) and added the upstream docblock |
| `src/diagrams/components/graph/runs/GraphRunEventClient.ts` | applied | 3-way merge; upstream R2-4 comment and error message taken |
| `src/diagrams/components/graph/services/GraphKeyboardShortcutsService.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/services/index.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/types.ts` | applied | ours equalled the merge base, upstream file taken whole |
| `src/diagrams/components/graph/utils.ts` | applied | 3-way merge; upstream repeat ghost port preview taken |
| `src/stories/cron-builder.stories.ts` | superseded | our rewritten story already covers Default, MultipleExpressions and LimitedPresets (src/stories/cron-builder.stories.ts:57-65) |
| `src/stories/cron-selector-field.stories.ts` | applied | applied by patch (collapsable arg, alwaysOpen story); upstream import hunks superseded by our Dcf cron imports (src/stories/cron-selector-field.stories.ts:3). NEEDS src/cron `collapsable` input (agent batch) |
| `src/stories/graph-node-configs.stories.ts` | applied | applied by patch; imports adapted to the diagrams barrel and getStoryMeta (src/stories/graph-node-configs.stories.ts:20); excludeStories added |
| `src/stories/graph-node-template.stories.ts` | applied | applied by patch (hunks 2-4); import hunk superseded by our barrel imports (src/stories/graph-node-template.stories.ts:17) |
| `src/stories/graph-node-workflows.stories.ts` | applied | applied by patch plus manual port of rejected hunks (catalogue source, save service, agent kinds, executeSubWorkflow); our getStoryMeta shell kept |
| `src/stories/graph-toolbar.stories.ts` | applied | applied by patch; GraphCanvasControlService provided via getStoryMeta providers and exported from components barrel |

### Extra upstream files brought with the new ones (not in the 98 list)

| Upstream path | Status | Note |
| --- | --- | --- |
| `src/diagrams/components/graph/n8n/index.ts` | ported | barrel/readme of a new folder; `index.ts` re-exports were already merged |
| `src/diagrams/components/graph/n8n/README.md` | ported | barrel/readme of a new folder; `index.ts` re-exports were already merged |
| `src/diagrams/components/graph/templates/index.ts` | ported | barrel/readme of a new folder; `index.ts` re-exports were already merged |
| `src/diagrams/components/graph/.vscode/launch.json` | dropped | editor launch config, not library source |

## lib

Upstream `5630d6f0`, `@decaf-ts/ui-decorators` `1.4.0` contract-v2 visibility (`props.visibility.hidden`), local `INCLUDE-HIDDEN.md` omission/visual-hide semantics preserved.

### New files

| Upstream path | Status | Note |
| --- | --- | --- |
| `src/lib/components/rich-content-channel.contract.spec.ts` | ported | adapted selectors to `Dcf*` and local rich-content channel templates |
| `src/lib/security-probes/barcode-payload.probe.spec.ts` | ported | Jest to Vitest, adapted to async `src/barcode` exports |
| `src/lib/security-probes/fa1-empty-state-xss.probe.spec.ts` | ported | Jest to Vitest, adapted to `DcfEmptyStateComponent` and local `en.json` |
| `src/lib/security-probes/fa2-svg-sanitizer.probe.spec.ts` | ported | Jest to Vitest, `NgxMediaService` import path updated |
| `src/lib/security-probes/fa3-modal-trusted-html.probe.spec.ts` | ported | Jest to Vitest, `DcfModalComponent` / `@ionic/angular` |
| `src/lib/security-probes/tooltip-and-escape.probe.spec.ts` | ported | Jest to Vitest, imports local `escapeHtml` from `shared/helpers` |

### Shared files

| Upstream path | Status | Note |
| --- | --- | --- |
| `src/lib/components/crud-field/crud-field.component.html` | applied | `[class.dcf-hidden]="isHidden"` and `[hidden]="isHidden"` (`crud-field.component.html:3-4`) |
| `src/lib/components/crud-field/crud-field.component.spec.ts` | applied | added contract-v2 `visibility.hidden` / `isHidden` tests (`crud-field.component.spec.ts:521-557`) |
| `src/lib/components/crud-field/crud-field.component.ts` | applied | `isHidden` getter reads `this.visibility()?.hidden === true` (`crud-field.component.ts:276-277`), ignoring authored `props.hidden` |
| `src/lib/components/empty-state/empty-state.component.spec.ts` | superseded | local C10 spec already asserts pre-interpolation `escapeHtml` (`empty-state.component.spec.ts:118`) |
| `src/lib/components/empty-state/empty-state.component.ts` | superseded | already uses coercing 5-char `escapeHtml` from `shared/helpers` (`empty-state.component.ts:11,126`) |
| `src/lib/components/file-upload/file-upload.component.ts` | superseded | already uses shared `escapeHtml` from `shared/helpers` (`file-upload.component.ts:92,806,839-840`) |
| `src/lib/components/layout/layout.component.html` | superseded | local template already binds `[hidden]="child['hidden']"` (`layout.component.html:48`) |
| `src/lib/components/layout/layout.component.spec.ts` | applied | updated visibility test cases to `props.visibility.hidden` while keeping local omission/includeHidden assertions (`layout.component.spec.ts:300-332`) |
| `src/lib/components/layout/layout.component.ts` | applied | `buildRows` and `isHidden` read `props.visibility.hidden` via `resolveDefinitionVisibility`/`isDefinitionVisibilityHidden` (`layout.component.ts:147-180,223,236-237`); dropped upstream always-create hidden hunk per `INCLUDE-HIDDEN.md` |
| `src/lib/components/list/list.component.ts` | superseded | `parseSearchValue` already escaped (`list.component.ts:397`); delete/filter logic resides in `list.directive.ts` |
| `src/lib/components/modal/modal.component.spec.ts` | applied | added/updated R2-9 `HTMLElement` images-only channel proofs (`modal.component.spec.ts`) |
| `src/lib/components/modal/modal.component.ts` | applied | added R2-9 `HTMLElement` images-only channel (`inlineContentHost`, `inlineContentIsElement`, `extractRenderableImages`, dev-mode `SafeHtml` warn at `modal.component.ts:249,386,419`) |
| `src/lib/components/table/table.component.html` | superseded | plain `[innerHTML]="cell?.value"` (`table.component.html:74`) and escaped `parseSearchValue()` (`table.component.html:170`) already match security/rich-content contract |
| `src/lib/components/table/table.component.ts` | applied | `applyChildEvents` reads `resolveDefinitionVisibility`/`isDefinitionVisibilityHidden` (`table.component.ts:520-527`); dropped upstream `Contains`->`Equal` hunk (`table.component.ts:192,259` kept `Contains` per local `table.component.spec.ts:386,400,410`) |
| `src/lib/engine/NgxRenderingEngine.ts` | applied | passes `operation` to `toFieldDefinition`; asserts boolean `props.visibility.hidden`; propagates `visibility: { hidden: true }`; dropped legacy `CREATE`-hidden->`readonly` `Array.isArray(props.hidden)` branch per Door 2 (`NgxRenderingEngine.ts:813-948,1130,1488`) |
| `src/lib/engine/visibility.spec.ts` | applied | updated assertions to `visibility.hidden` and added `C12`, `C13`, `C14` proofs (`visibility.spec.ts:387-585`); legacy `CREATE` array test replaced per Door 2 |
| `src/lib/for-angular-common.module.ts` | applied | added `{ cause: e }` to boot error (`for-angular-common.module.ts:28`) |
| `src/lib/i18n/Loader.ts` | applied | per-resource `catchError(() => of({} as TranslationObject))` (`Loader.ts:25,174`); `recursiveMerge` already superseded (`Loader.ts:207`) |
| `src/lib/public-apis.ts` | superseded | local `public-apis.ts` never exported upstream `primitives`/`slots` barrels |

## tests

Upstream Vitest/unit/functional/security/package ports into `tests/` (the visibility-contract suite was removed with ui-decorators 1.5.0, as upstream did in DECAF-895).

| Upstream path | Status | Note |
| --- | --- | --- |
| `tests/fixtures/graph/text-pipeline.document.json` | superseded | already present identically (`diff` exit 0) |
| `tests/gantt/unit/gantt-mapping.spec.ts` | ported | adapted mapping import path and `@decaf-ts/for-angular/gantt` public types |
| `tests/gantt/functional/gantt-functional.spec.ts` | ported | `DcfGanttComponent`, `ngx-decaf-gantt`, `TranslateModule.forRoot()`, local `dcf-gantt-*` classes |
| `tests/gantt/functional/gantt-task-detail.spec.ts` | ported | `DcfGanttComponent`, `DcfGanttTaskDetailDirective`, local detail classes |
| `tests/kanban/functional/kanban-functional.spec.ts` | ported | `DcfKanbanBoardComponent`, `handleCardDrop`/`handleCardKeydown`, `vi.fn()`, local `dcf-kanban-*` classes |
| `tests/scrum/functional/scrum-functional.spec.ts` | ported | `DcfScrum*`, `ngx-decaf-select` combobox/option interaction, `RealTranslationLoader` |
| `tests/security-poc/*` | ported | 5 specs converted to Vitest, `DcfEmptyStateComponent`, `DcfCardDescriptionComponent`, `NgxMediaService`, local `for-angular-app` `angular.json` check |
| `tests/package/bare-host-install-hygiene.spec.ts` | ported | converted to Vitest; adapted Angular peer anchor (`^21.`), `@angular/cdk`, and `/gantt/README.md` check to local manifest |
| `tests/package/bundle-isolation.spec.ts` | ported | converted to Vitest; updated secondary entry points (`.`, `./agent`, `./barcode`, `./builders`, `./calendar`, `./charts`, `./code-editor`, `./cron`, `./diagrams`, `./gantt`, `./kanban`, `./math`, `./scrum`, `./storyboard`, no `./gen-ui`) and `Dcf*` exclusions |
| `tests/*/jest.*.cjs`, `tests/*/global-setup.cjs`, `tests/*/pack-dist.cjs`, `tests/*/tsconfig.json` | dropped | `@angular/build:unit-test` + root `vitest.config.ts` and `tsconfig.spec.json` replace per-suite Jest configs |
| `tests/package/clean-consumer-builds.cjs`, `tests/gantt/playwright*` | dropped | manual external script / separate playwright config outside C16 Vitest scope |

## agent

Upstream `5630d6f0`. New files ported to Dcf*/ngx-decaf-* with Vitest; shared files merged keeping our local changes (model selection). GenUI (`gen-ui` entry) is absent here, so its hunks are dropped.

### New files

| Upstream path | Status | Note |
| --- | --- | --- |
| `src/agent/components/chat-reference-text/chat-reference-text.component.html` | ported | ported; renamed to Dcf*, selector ngx-decaf-*, Jest to Vitest where a spec |
| `src/agent/components/chat-reference-text/chat-reference-text.component.scss` | ported | ported; SCSS kept with a minimal theme.ts (no per-component README or story, deviation) |
| `src/agent/components/chat-reference-text/chat-reference-text.component.ts` | ported | ported; renamed to Dcf*, selector ngx-decaf-*, Jest to Vitest where a spec |
| `src/agent/components/chat-reference-text/reference-tokens.ts` | ported | ported; renamed to Dcf*, selector ngx-decaf-*, Jest to Vitest where a spec |
| `src/agent/components/chat-skill-row/chat-skill-row.component.html` | ported | ported; renamed to Dcf*, selector ngx-decaf-*, Jest to Vitest where a spec |
| `src/agent/components/chat-skill-row/chat-skill-row.component.scss` | ported | ported; SCSS kept with a minimal theme.ts (no per-component README or story, deviation) |
| `src/agent/components/chat-skill-row/chat-skill-row.component.ts` | ported | ported; renamed to Dcf*, selector ngx-decaf-*, Jest to Vitest where a spec |
| `src/agent/components/chat-skill-row/skill-row.model.ts` | ported | ported; renamed to Dcf*, selector ngx-decaf-*, Jest to Vitest where a spec |
| `src/agent/components/dsw-composer-shell/dsw-composer-shell.component.html` | ported | ported; renamed to Dcf*, selector ngx-decaf-*, Jest to Vitest where a spec |
| `src/agent/components/dsw-composer-shell/dsw-composer-shell.component.scss` | ported | ported; SCSS kept with a minimal theme.ts (no per-component README or story, deviation) |
| `src/agent/components/dsw-composer-shell/dsw-composer-shell.component.spec.ts` | ported | ported; renamed to Dcf*, selector ngx-decaf-*, Jest to Vitest where a spec |
| `src/agent/components/dsw-composer-shell/dsw-composer-shell.component.ts` | ported | ported; renamed to Dcf*, selector ngx-decaf-*, Jest to Vitest where a spec |
| `src/agent/components/dsw-session-header/dsw-session-header.component.html` | ported | ported; renamed to Dcf*, selector ngx-decaf-*, Jest to Vitest where a spec |
| `src/agent/components/dsw-session-header/dsw-session-header.component.scss` | ported | ported; SCSS kept with a minimal theme.ts (no per-component README or story, deviation) |
| `src/agent/components/dsw-session-header/dsw-session-header.component.spec.ts` | ported | ported; renamed to Dcf*, selector ngx-decaf-*, Jest to Vitest where a spec |
| `src/agent/components/dsw-session-header/dsw-session-header.component.ts` | ported | ported; renamed to Dcf*, selector ngx-decaf-*, Jest to Vitest where a spec |
| `src/agent/components/dsw-settings-drawer/dsw-settings-drawer.component.html` | ported | ported; renamed to Dcf*, selector ngx-decaf-*, Jest to Vitest where a spec |
| `src/agent/components/dsw-settings-drawer/dsw-settings-drawer.component.scss` | ported | ported; SCSS kept with a minimal theme.ts (no per-component README or story, deviation) |
| `src/agent/components/dsw-settings-drawer/dsw-settings-drawer.component.spec.ts` | ported | ported; renamed to Dcf*, selector ngx-decaf-*, Jest to Vitest where a spec |
| `src/agent/components/dsw-settings-drawer/dsw-settings-drawer.component.ts` | ported | ported; renamed to Dcf*, selector ngx-decaf-*, Jest to Vitest where a spec |
| `src/agent/components/dsw-sidebar/dsw-sidebar.component.html` | ported | ported; renamed to Dcf*, selector ngx-decaf-*, Jest to Vitest where a spec |
| `src/agent/components/dsw-sidebar/dsw-sidebar.component.scss` | ported | ported; SCSS kept with a minimal theme.ts (no per-component README or story, deviation) |
| `src/agent/components/dsw-sidebar/dsw-sidebar.component.spec.ts` | ported | ported; renamed to Dcf*, selector ngx-decaf-*, Jest to Vitest where a spec |
| `src/agent/components/dsw-sidebar/dsw-sidebar.component.ts` | ported | ported; renamed to Dcf*, selector ngx-decaf-*, Jest to Vitest where a spec |
| `src/agent/services/AgentChatLegacyChatTransportAdapter.spec.ts` | ported | ported; renamed to Dcf*, selector ngx-decaf-*, Jest to Vitest where a spec |
| `src/agent/services/AgentChatLegacyChatTransportAdapter.ts` | ported | ported; renamed to Dcf*, selector ngx-decaf-*, Jest to Vitest where a spec |
| `src/agent/services/agentEnvelopeChunks.spec.ts` | ported | ported; renamed to Dcf*, selector ngx-decaf-*, Jest to Vitest where a spec |
| `src/agent/services/agentEnvelopeChunks.ts` | ported | ported; renamed to Dcf*, selector ngx-decaf-*, Jest to Vitest where a spec |

### Shared files

| Upstream path | Status | Note |
| --- | --- | --- |
| `src/agent/components/agent-chat/agent-chat.component.spec.ts` | applied | upstream hunks merged, Jest to Vitest, Dcf* names |
| `src/agent/components/chat-composer/chat-composer.component.spec.ts` | applied | upstream hunks merged, Jest to Vitest, Dcf* names |
| `src/agent/components/chat-composer/chat-composer.component.ts` | applied | upstream hunks merged, Jest to Vitest, Dcf* names |
| `src/agent/components/chat-message/chat-message.component.html` | applied | reference chips and skill row added; GenUI hunks dropped (no gen-ui entry here) |
| `src/agent/components/chat-message/chat-message.component.spec.ts` | applied | upstream added no gen-ui-free hunks; ours kept |
| `src/agent/components/chat-message/chat-message.component.ts` | applied | reference chips and skill row added; GenUI hunks dropped (no gen-ui entry here) |
| `src/agent/components/chat-message-editor/chat-message-editor.component.spec.ts` | applied | upstream hunks merged, Jest to Vitest, Dcf* names |
| `src/agent/index.ts` | applied | upstream hunks merged, Jest to Vitest, Dcf* names |
| `src/agent/README.md` | applied | upstream merged; gen-ui sentences adapted or dropped (gen-ui not in this repo) |
| `src/agent/services/AgentChatService.spec.ts` | applied | upstream hunks merged, Jest to Vitest, Dcf* names |
| `src/agent/services/AgentChatService.ts` | applied | upstream @ai-sdk/angular Chat rewrite taken; local modelSelection re-applied on top |
| `src/agent/services/GraphRunAgentChatTransport.spec.ts` | applied | upstream hunks merged, Jest to Vitest, Dcf* names |
| `src/agent/services/GraphRunAgentChatTransport.ts` | applied | upstream @ai-sdk/angular Chat rewrite taken; local modelSelection re-applied on top |
| `src/agent/types.ts` | applied | upstream merged; gen-ui sentences adapted or dropped (gen-ui not in this repo) |

## app

| Upstream path | Status | Note |
| --- | --- | --- |
| `src/app/app.config.ts` | applied | as-graph i18n resource prefix added to provideDecafI18nConfig; build `assets` entry for @decaf-ts/as-graph/assets/i18n is angular.json (build batch) |
| `src/app/components/card-title/card-title.component.ts` | dropped | owner 2026-12-08 (upstream src/app/components not ported) |
| `src/app/models/MedicationScheduleModel.ts` | superseded | src/app/models/MedicationScheduleModel.ts:43 already uses ngx-decaf-cron-selector-field |
| `src/app/pages/feature-flags/feature-flags.models.ts` | ported | our own page on kit components, src/app/pages/feature-flags/feature-flags.models.ts |
| `src/app/pages/feature-flags/feature-flags.page.html` | ported | rebuilt on our kit, src/app/pages/feature-flags/feature-flags.page.html |
| `src/app/pages/feature-flags/feature-flags.page.scss` | ported | our styles, src/app/pages/feature-flags/feature-flags.page.scss |
| `src/app/pages/feature-flags/feature-flags.page.spec.ts` | ported | Vitest; Variant-B hunks (props.visibility.hidden) applied to feature-flags.page.spec.ts:246-315 |
| `src/app/pages/feature-flags/feature-flags.page.ts` | ported | Variant-B isHidden hunk superseded by resolveDefinitionVisibility, feature-flags.page.ts:252 |
| `src/app/pages/graph/executions/graph-run-item.component.html` | applied | delete button, deletable() |
| `src/app/pages/graph/executions/graph-run-item.component.spec.ts` | applied | delete spec in Vitest |
| `src/app/pages/graph/executions/graph-run-item.component.ts` | applied | deletable computed + remove(); signals instead of getters |
| `src/app/pages/graph/executions/workflow-execution-list.page.html` | applied | deleteError alert |
| `src/app/pages/graph/executions/workflow-execution-list.page.spec.ts` | applied | delete specs in Vitest |
| `src/app/pages/graph/executions/workflow-execution-list.page.ts` | applied | deleteError + deleteRun |
| `src/app/pages/graph/graph.page.spec.ts` | applied | canTestStep mock |
| `src/app/pages/graph/graph.page.ts` | applied | workflowId setter restoring demo id |
| `src/app/services/feature-flag-demo.service.ts` | ported | our service src/app/services/feature-flag-demo.service.ts uses resolveDefinitionVisibility |
| `src/app/services/graph-list/graph-list.service.ts` | applied | deleteRun + request method param |
| `src/app/user-requests/handlers/user-data-handler.ts` | superseded | user-data-handler.ts:48-62 already logs shape only |
| `src/assets/i18n/en.json` | applied | keys in src/assets/i18n/pending/app.json (graph.executions.delete, component.cron_selector.clear_schedule); featureFlags hints/menu.featureflags superseded by our wording and menu.features.featureFlags |
| `src/assets/i18n/pt.json` | applied | same, pending/app.json |

## cron

| Upstream path | Status | Note |
| --- | --- | --- |
| `src/cron/components/cron-builder/cron-builder.component.html` | applied | blank state: "-" placeholders, describeValue in read-only, copy disabled when empty |
| `src/cron/components/cron-builder/cron-builder.component.scss` | superseded | Tailwind theme, cron-builder/theme.ts; upstream commit 5630d6f0 did not touch scss |
| `src/cron/components/cron-builder/cron-builder.component.spec.ts` | applied | Vitest blank/describeValue specs added |
| `src/cron/components/cron-builder/cron-builder.component.ts` | applied | blank state, leaveBlankState, describeValue, empty currentCron |
| `src/cron/components/cron-selector-field/cron-selector-field.component.html` | applied | collapsable, clear button, builderKey recreate |
| `src/cron/components/cron-selector-field/cron-selector-field.component.scss` | superseded | theme.ts slots (labelFixed); scss only :host |
| `src/cron/components/cron-selector-field/cron-selector-field.component.spec.ts` | applied | Vitest: blank on create, read/delete no default, update no seed, clear |
| `src/cron/components/cron-selector-field/cron-selector-field.component.ts` | applied | collapsable, clearValue, usesDefault, blank cronValue |
| `src/cron/public-api.ts` | superseded | src/cron/public-api.ts:5-8 already exports the builder |
| `src/cron/README.md` | applied | collapsable and blank-default notes; builder naming already present |
| `src/ng-package.json` | superseded | allowedNonPeerDependencies hunk: our @decaf-ts packages are peers, ng-package.json:84; gen-ui README asset and twitter-text skipped: no src/gen-ui here (flagged) |

## e2e

| Upstream path | Status | Note |
| --- | --- | --- |
| `tests/playwright/dashboard-builder.i18n-screenshots.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/dashboard-builder.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/feature-flags.i18n-screenshots.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/feature-flags.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/features/calendar.browser.spec.ts` | ported | routes remapped under /features, dashboard-builder -> /builders/dashboard; selectors unverified (not run) |
| `tests/playwright/features/helpers.ts` | ported | routes remapped under /features, dashboard-builder -> /builders/dashboard; selectors unverified (not run) |
| `tests/playwright/features/new-pages.a11y.spec.ts` | ported | routes remapped under /features, dashboard-builder -> /builders/dashboard; selectors unverified (not run) |
| `tests/playwright/features/new-pages.browser.spec.ts` | ported | routes remapped under /features, dashboard-builder -> /builders/dashboard; selectors unverified (not run) |
| `tests/playwright/features/routes.smoke.spec.ts` | ported | routes remapped under /features, dashboard-builder -> /builders/dashboard; selectors unverified (not run) |
| `tests/playwright/graph/a11y.spec.ts` | ported | routes remapped; 'workflow executions page' test.skip (real backend) |
| `tests/playwright/graph/add-node-empty-canvas.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/graph/base-node.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/graph/boundary-drag.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/graph/canvas-run.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/graph/console-dock-layout.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/graph/dock-layout.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/graph/edges.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/graph/graph-boot-no-env.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/graph/graph.i18n-screenshots.spec.ts` | ported | routes remapped; scenario graph-executions-list skipped (real backend) |
| `tests/playwright/graph/graph-node-inspection.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/graph/graph-reported-harness.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/graph/graph-run-lifecycle.reported.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/graph/graph-run.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/graph/graph-storybook-play.spec.ts` | ported | needs static Storybook at dist/storybook/for-angular (npm run storybook:build first) |
| `tests/playwright/graph/helpers.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/graph/mobile-responsive.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/graph/node-boundary-input.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/graph/node-face.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/graph/node-foreach.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/graph/node-geometry.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/graph/node-log.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/graph/node-split-code.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/graph/node-switch.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/graph/node-until.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/graph/node-while.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/graph/palette-search.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/graph/per-engine/fixtures-ui.spec.ts` | ported | describe.skip: needs real graph backend :3000 (none here); per-engine lane excluded via testIgnore |
| `tests/playwright/graph/per-engine/playwright.per-engine.config.ts` | ported | describe.skip: needs real graph backend :3000 (none here); per-engine lane excluded via testIgnore |
| `tests/playwright/graph/per-engine/run-per-engine-ui.sh` | ported | describe.skip: needs real graph backend :3000 (none here); per-engine lane excluded via testIgnore |
| `tests/playwright/graph/per-engine/summarize.py` | ported | describe.skip: needs real graph backend :3000 (none here); per-engine lane excluded via testIgnore |
| `tests/playwright/graph/port-visibility.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/graph/text-pipeline-backend.spec.ts` | ported | describe.skip: needs real graph backend :3000 (none here); per-engine lane excluded via testIgnore |
| `tests/playwright/kanban/helpers.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/kanban/kanban.a11y.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/kanban/kanban.board.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/kanban/kanban.keyboard.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/login.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/scrum/helpers.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/scrum/scrum.axe.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/scrum/scrum.browser.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/scrum/scrum.responsive-a11y.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/scrum/scrum.storybook.spec.ts` | ported | needs static Storybook at dist/storybook/for-angular (npm run storybook:build first) |
| `tests/playwright/user-requests/user-request.spec.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `tests/playwright/utils/video-fixture.ts` | ported | port 8110 kept, routes remapped (see e2e routes) |
| `playwright.config.ts` | ported | baseURL 8110, webServer npm start reuseExistingServer true, backend webServer removed, per-engine ignored |

## e2e routes

| Upstream route | Our route | Used by |
| --- | --- | --- |
| /graph | /features/graph | graph/*, features/routes.smoke |
| /graph/create, /graph/read/:id | /features/graph/create, /features/graph/read/:id | graph/a11y |
| /workflows, /workflows/:id, /workflows/:id/runs | /features/workflows... | graph/* |
| /model-builder | /builders/model | graph/a11y |
| /dashboard-builder | /builders/dashboard | dashboard-builder*, routes.smoke |
| /feature-flags | /features/feature-flags | feature-flags* |
| /kanban /scrum /gantt /calendar | /features/kanban etc. | kanban/*, scrum/*, features/* |
| /barcode /charts /code-editor /math /storyboard /diagrams | /features/<same> | features/* |
| /user-request | /features/user-request | user-requests/user-request.spec.ts |
| /login, /dashboard | same | login.spec.ts, helpers |
| (no route) real graph backend :3000 | none | text-pipeline-backend, per-engine, executions scenarios: skipped |

## e2e skips (C17)

Playwright specs adapted to our DOM where possible (testids on host elements need the inner control, kanban column found by heading id, menu leaf links, `[data-testid="<x>-page"]` ready selectors, video only when Playwright's ffmpeg exists). The tests below are `test.skip` with a `SKIP(port-map e2e)` comment because our demo pages differ from the upstream test pages.

| Spec group | Reason | Possible app bug |
| --- | --- | --- |
| `graph/*` | `/features/graph` has no upstream editor DOM (palette items, run button) and no real backend on :3000 | no |
| `scrum/scrum.storybook` | needs `dist/storybook` static build | no |
| `kanban/*` (seed/add/clear/handles) | our page seeds ids `1..7`, no `kanban-add`/`kanban-clear` controls (the column now exposes `data-column-id`, BUG-08-12-2026-09; the helper still finds it by heading id) | no |
| `scrum/*`, `features/new-pages.*`, `features/calendar`, `dashboard-builder*`, `user-requests`, `login` | different page DOM/seed/controls (custom selects, class names, i18n text) | scrum axe `#99a1af` on white (2.6:1) was the select placeholder: fixed by BUG-08-12-2026-08, `scrum.axe` default and mobile now run; no kanban axe violation reproduces |
| `feature-flags.spec` (2 tests: baseline hide, `@hideOn` operation) | upstream keeps a boolean-hidden host DOM-hidden (Variant B); our contract omits it unless `includeHidden` (AD-024). The other 5 gate tests were fixed by BUG-08-12-2026-07 (dev-server prebundle) and run | no, deliberate divergence |
