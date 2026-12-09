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
  BoardColumnView,
  BoardIntakeResult,
  BoardSourceDescriptor,
  BoardView,
  CreateProjectRequest,
  CreateTaskRequest,
  CycleReport,
  DecomposeItem,
  DecomposeRequest,
  ProjectView,
  ProjectVisibility,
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
  WorkspaceDirectoryEntry,
  WorkspaceDirectoryResult,
  WorkspaceFileEntryType,
  WorkspaceFileText,
  WorkspaceView,
} from "./api/types";
export { TASK_PRIORITIES, TASK_STATUSES } from "./api/types";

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
