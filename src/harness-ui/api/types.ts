export const TASK_STATUSES = [
  "backlog",
  "todo",
  "in_progress",
  "in_review",
  "done",
  "blocked",
  "cancelled",
] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_PRIORITIES = ["low", "medium", "high", "critical"] as const;

export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export type TaskSource = "local" | "jira" | "github";

export type TaskEdgeKind = "decomposes" | "depends";

export type ProjectVisibility = "private" | "team" | "public";

export interface TaskView {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  projectId?: string;
  parentId?: string;
  assignee?: string;
  source: TaskSource;
  externalId?: string;
  externalUrl?: string;
  branch?: string;
  order: number;
  createdAt: number;
  updatedAt: number;
}

export interface CreateTaskRequest {
  title: string;
  description?: string;
  projectId?: string;
  parentId?: string;
  priority?: TaskPriority;
  assignee?: string;
  status?: TaskStatus;
  source?: TaskSource;
  externalId?: string;
  externalUrl?: string;
  branch?: string;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  priority?: TaskPriority;
  assignee?: string;
  status?: TaskStatus;
  branch?: string;
}

export interface DecomposeItem {
  title: string;
  description?: string;
  priority?: TaskPriority;
  assignee?: string;
}

export interface DecomposeRequest {
  items: DecomposeItem[];
}

export interface TaskGraphNode {
  id: string;
  title: string;
  status: TaskStatus;
  parentId?: string;
}

export interface TaskGraphEdge {
  id: string;
  from: string;
  to: string;
  kind: TaskEdgeKind;
}

export interface TaskGraphView {
  nodes: TaskGraphNode[];
  edges: TaskGraphEdge[];
  order: string[];
}

export interface CycleReport {
  hasCycle: boolean;
  cycle: string[];
}

export interface BoardColumnView {
  id: string;
  title: string;
  statuses: TaskStatus[];
  tasks: TaskView[];
}

export interface BoardSourceDescriptor {
  id: string;
  title: string;
  provider: string;
  pluginId?: string;
}

export interface BoardView {
  columns: BoardColumnView[];
  sources: BoardSourceDescriptor[];
}

export interface BoardIntakeResult {
  sourceId: string;
  imported: TaskView[];
  skipped: number;
}

export interface ProjectView {
  id: string;
  name: string;
  key: string;
  description?: string;
  workspaceId?: string;
  defaultBranch?: string;
  visibility: ProjectVisibility;
  createdAt: number;
  updatedAt: number;
}

export interface CreateProjectRequest {
  name: string;
  key: string;
  description?: string;
  workspaceId?: string;
  defaultBranch?: string;
  visibility?: ProjectVisibility;
}

export interface UpdateProjectRequest {
  name?: string;
  key?: string;
  description?: string;
  workspaceId?: string;
  defaultBranch?: string;
  visibility?: ProjectVisibility;
}

export interface WorkspaceView {
  workspaceId: string;
  path: string;
  title: string;
  sessionIds: string[];
  createdAt: string;
  updatedAt: string;
}

export type WorkspaceFileEntryType = "file" | "directory" | "symlink" | "other";

export interface WorkspaceDirectoryEntry {
  name: string;
  path: string;
  type: WorkspaceFileEntryType;
}

export interface WorkspaceDirectoryResult {
  path: string;
  depth: number;
  entries: WorkspaceDirectoryEntry[];
  truncated: boolean;
}

export interface WorkspaceFileText {
  path: string;
  offset: number;
  limit: number;
  lines: number;
  text: string;
  eof: boolean;
  truncated: boolean;
  totalLines: number;
  totalBytes: number;
}
