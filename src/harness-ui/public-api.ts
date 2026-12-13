export { HarnessShellComponent } from './shell/harness-shell.component';
export { HarnessRailComponent } from './shell/harness-rail.component';
export { HarnessBreadcrumbComponent } from './shell/harness-breadcrumb.component';
export { HarnessCommandPaletteComponent } from './command-palette/harness-command-palette.component';
export type {
  HarnessBreadcrumbItem,
  HarnessCommand,
  HarnessCommandCategory,
  HarnessRailItem,
  HarnessRailItemId,
} from './types';

export { HARNESS_UI_API_BASE, HarnessUiApi, asWorkflowRunEvent } from './api/harness-api.service';
export type { WorkflowRunStreamOptions } from './api/harness-api.service';
export { harnessErrorMessage } from './api/errors';
export type {
  AddAgentHierarchyNodeRequest,
  AgentHierarchyNodeInput,
  AgentHierarchyNodeView,
  AgentHierarchyValidationIssue,
  AgentHierarchyView,
  AgentProfileRequest,
  AgentProfileVersionView,
  AgentProfileView,
  AgentTestBenchResult,
  AgenticCancelResult,
  AgenticRunBudget,
  AgenticRunBudgetInput,
  AgenticRunEventFrame,
  AgenticRunRequest,
  AgenticRunStatus,
  AgenticRunUsage,
  AgenticRunView,
  AgenticSessionEvent,
  AgenticSessionMeta,
  BindingScopeSelector,
  BindingScopeType,
  BlockClass,
  BlockKind,
  BlockMix,
  BlockMixBadge,
  BlockPaletteEntry,
  BoardColumnView,
  BoardIntakeResult,
  BoardSourceDescriptor,
  BoardView,
  CreateAgentHierarchyRequest,
  CreateCredentialBindingRequest,
  CreateIntegrationBindingRequest,
  CreateProjectRequest,
  CreateTaskRequest,
  CreateWorkflowRequest,
  CredentialBindingView,
  CycleReport,
  DecomposeItem,
  DecomposeRequest,
  EffectiveCredentialBinding,
  EffectiveIntegrationBinding,
  IntegrationBindingView,
  ProjectView,
  ProjectVisibility,
  ReorderAgentHierarchyRequest,
  ResolvedAgentHierarchy,
  ResolvedAgentHierarchyNode,
  RunWorkflowRequest,
  SessionSummary,
  TaskEdgeKind,
  TaskGraphEdge,
  TaskGraphNode,
  TaskGraphView,
  TaskPriority,
  TaskSource,
  TaskStatus,
  TaskView,
  UpdateAgentHierarchyNodeRequest,
  UpdateAgentHierarchyRequest,
  UpdateCredentialBindingRequest,
  UpdateIntegrationBindingRequest,
  UpdateProjectRequest,
  UpdateTaskRequest,
  UpdateWorkflowRequest,
  WorkflowBlock,
  WorkflowBlockCost,
  WorkflowBlockResult,
  WorkflowDocument,
  WorkflowEdge,
  WorkflowRunCancelResult,
  WorkflowRunEvent,
  WorkflowRunEventType,
  WorkflowRunStatus,
  WorkflowRunView,
  WorkflowValidationIssue,
  WorkflowVersionView,
  WorkflowView,
  WorkspaceDirectoryEntry,
  WorkspaceDirectoryResult,
  WorkspaceFileEntryType,
  WorkspaceFileText,
  WorkspaceView,
} from './api/types';
export { BLOCK_KINDS, BLOCK_PALETTE, TASK_PRIORITIES, TASK_STATUSES } from './api/types';

export { HarnessProvidersPage } from './providers/harness-providers.page';
export { HarnessRunnersPage } from './runners/harness-runners.page';
export { HarnessUsagePage } from './usage/harness-usage.page';
export { HarnessIntegrationsPage } from './integrations/harness-integrations.page';
export * from './ai/types';
export * from './ai/cost-client';

export { HarnessBoardPage } from './board/harness-board-page.component';
export { HarnessProjectsPage } from './projects/harness-projects-page.component';
export { HarnessProjectSettings } from './projects/harness-project-settings.component';
export { HarnessWorkspacePickerComponent } from './projects/harness-workspace-picker.component';
export { HarnessScopedCredentialsComponent } from './projects/harness-scoped-credentials.component';
export { HarnessScopedIntegrationsComponent } from './projects/harness-scoped-integrations.component';
export { HarnessWorkspacesPage } from './workspaces/harness-workspaces-page.component';
export { HarnessWorkspaceFilesTab } from './workspaces/harness-workspace-files-tab.component';
export { HarnessWorkspaceSessionPage } from './workspaces/harness-workspace-session.page';
export { GraphCanvas } from './graph/graph-canvas.component';
export { RunGraphMini } from './graph/run-graph-mini.component';
export { GRAPH_NODE_HEIGHT, GRAPH_NODE_WIDTH, computeLayers, layoutGraph } from './graph/graph-layout';
export type { GraphLayout, GraphLayoutEdge, GraphLayoutNode } from './graph/graph-layout';

export { HarnessAgentLibrary } from './studio/harness-agent-library.component';
export { HarnessAgentEditor } from './studio/harness-agent-editor.component';
export { HarnessAgentTestBench } from './studio/harness-agent-test-bench.component';

export { HarnessWorkflowCanvas } from './workflow/harness-workflow-canvas.component';
export { HarnessBlockPalette } from './workflow/harness-block-palette.component';
export { HarnessBlockInspector } from './workflow/harness-block-inspector.component';
export { blockClassOf, defaultDocument, deriveBlockMix, isLlmKind, newBlock } from './workflow/block-mix';

export type {
  EvalCaseResultView,
  EvalCaseView,
  EvalComparisonRow,
  EvalGatePolicy,
  EvalGraderKind,
  EvalGraderScore,
  EvalGraderSpec,
  EvalPromptCompareRequest,
  EvalRunRequest,
  EvalRunStatus,
  EvalRunView,
  EvalSuiteView,
  EvalTargetKind,
  EvalVariantInput,
  EvalVariantRegression,
  EvalVariantResult,
  PromptEvalCaseDetail,
} from './evals/types';

export {
  HIGH_ENTROPY_SECRET,
  MAX_CREDENTIAL_KEY_LENGTH,
  MAX_PROVIDER_LENGTH,
  RAW_SECRET_VALUE,
  extractSecretReferenceName,
  isSecretReference,
  isValidCredentialKey,
  isValidProvider,
  looksLikeRawSecret,
} from './projects/scoping-validation';
export { parsePatchFiles, projectWorkspaceSession } from './workspaces/workspace-session-model';
export type {
  WorkspaceChangedFile,
  WorkspaceCheckResult,
  WorkspaceDiffRow,
  WorkspaceSessionProjection,
  WorkspaceTranscriptBlock,
  WorkspaceTranscriptMessage,
} from './workspaces/workspace-session-model';
export {
  buildDelegationTree,
  contentText,
  entryForEvent,
  entryFromFrame,
  entryFromSessionEvent,
  flattenDelegations,
} from './studio/harness-agentic-model';
export type {
  AgenticDelegationNode,
  AgenticFlatDelegation,
  AgenticTranscriptEntry,
  AgenticTranscriptKind,
} from './studio/harness-agentic-model';
export { parseAgenticSseChunk, readAgenticSseStream } from './studio/harness-agentic-sse';
export type { AgenticSseFrame, ReadAgenticSseOptions } from './studio/harness-agentic-sse';
export {
  applyWorkflowRunEvent,
  isWorkflowRunTerminal,
  liveRunFromView,
  mergeWorkflowRunView,
  replayWorkflowRunEvents,
} from './workflow/workflow-live-run';
export type { WorkflowLiveBlock, WorkflowLiveLogEntry, WorkflowLiveRun } from './workflow/workflow-live-run';
export {
  HARNESS_DESTINATIONS,
  activeDestinationId,
  buildHarnessRailItems,
  isHarnessDestinationEnabled,
} from './shell/harness-destinations';
export type { HarnessDestination } from './shell/harness-destinations';
export { groupSessionsByRecency } from './shell/session-grouping';
export type { HarnessSessionGroup, HarnessSessionTimestamps } from './shell/session-grouping';
