export { HarnessShellComponent } from "./shell/harness-shell.component";
export { HarnessRailComponent } from "./shell/harness-rail.component";
export { HarnessBreadcrumbComponent } from "./shell/harness-breadcrumb.component";
export { HarnessCommandPaletteComponent } from "./command-palette/harness-command-palette.component";
export type {
  HarnessBreadcrumbItem,
  HarnessCommand,
  HarnessCommandCategory,
  HarnessRailItem,
  HarnessRailItemId,
} from "./types";

export {
  HARNESS_UI_API_BASE,
  HarnessUiApi,
} from "./api/harness-api.service";
export { harnessErrorMessage } from "./api/errors";
export type {
  AgentProfileRequest,
  AgentProfileVersionView,
  AgentProfileView,
  AgentTestBenchResult,
  BlockClass,
  BlockKind,
  BlockMix,
  BlockMixBadge,
  BlockPaletteEntry,
  BoardColumnView,
  BoardIntakeResult,
  BoardSourceDescriptor,
  BoardView,
  CreateProjectRequest,
  CreateTaskRequest,
  CreateWorkflowRequest,
  CycleReport,
  DecomposeItem,
  DecomposeRequest,
  ProjectView,
  ProjectVisibility,
  RunWorkflowRequest,
  TaskEdgeKind,
  TaskGraphEdge,
  TaskGraphNode,
  TaskGraphView,
  TaskPriority,
  TaskSource,
  TaskStatus,
  TaskView,
  UpdateProjectRequest,
  UpdateTaskRequest,
  UpdateWorkflowRequest,
  WorkflowBlock,
  WorkflowBlockCost,
  WorkflowBlockResult,
  WorkflowDocument,
  WorkflowEdge,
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
} from "./api/types";
export {
  BLOCK_KINDS,
  BLOCK_PALETTE,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from "./api/types";

export { HarnessProvidersPage } from "./providers/harness-providers.page";
export { HarnessRunnersPage } from "./runners/harness-runners.page";
export { HarnessUsagePage } from "./usage/harness-usage.page";
export * from "./ai/types";
export * from "./ai/cost-client";

export { HarnessBoardPage } from "./board/harness-board-page.component";
export { HarnessProjectsPage } from "./projects/harness-projects-page.component";
export { HarnessProjectSettings } from "./projects/harness-project-settings.component";
export { HarnessWorkspacesPage } from "./workspaces/harness-workspaces-page.component";
export { HarnessWorkspaceFilesTab } from "./workspaces/harness-workspace-files-tab.component";
export { GraphCanvas } from "./graph/graph-canvas.component";
export { RunGraphMini } from "./graph/run-graph-mini.component";
export {
  GRAPH_NODE_HEIGHT,
  GRAPH_NODE_WIDTH,
  computeLayers,
  layoutGraph,
} from "./graph/graph-layout";
export type {
  GraphLayout,
  GraphLayoutEdge,
  GraphLayoutNode,
} from "./graph/graph-layout";

export { HarnessAgentLibrary } from "./studio/harness-agent-library.component";
export { HarnessAgentEditor } from "./studio/harness-agent-editor.component";
export { HarnessAgentTestBench } from "./studio/harness-agent-test-bench.component";

export { HarnessWorkflowCanvas } from "./workflow/harness-workflow-canvas.component";
export { HarnessBlockPalette } from "./workflow/harness-block-palette.component";
export { HarnessBlockInspector } from "./workflow/harness-block-inspector.component";
export {
  blockClassOf,
  defaultDocument,
  deriveBlockMix,
  isLlmKind,
  newBlock,
} from "./workflow/block-mix";
