import { HttpClient, HttpParams } from "@angular/common/http";
import { Injectable, InjectionToken, inject } from "@angular/core";
import { Observable } from "rxjs";
import type {
  AgentProfileRequest,
  AgentProfileVersionView,
  AgentProfileView,
  AgentTestBenchResult,
  BoardIntakeResult,
  BoardSourceDescriptor,
  BoardView,
  CreateProjectRequest,
  CreateTaskRequest,
  CreateWorkflowRequest,
  CycleReport,
  ProjectView,
  RunWorkflowRequest,
  TaskGraphEdge,
  TaskGraphView,
  TaskStatus,
  TaskView,
  UpdateProjectRequest,
  UpdateTaskRequest,
  UpdateWorkflowRequest,
  WorkflowDocument,
  WorkflowRunView,
  WorkflowValidationIssue,
  WorkflowVersionView,
  WorkflowView,
  WorkspaceDirectoryResult,
  WorkspaceFileText,
  WorkspaceView,
} from "./types";

/**
 * @description Result of validating an unsaved workflow document.
 * @summary `valid` is `true` only when `issues` is empty; `order` is the
 * topological execution order and `badge` summarises the block mix.
 * @interface WorkflowValidationResponse
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface WorkflowValidationResponse {
  valid: boolean;
  issues: WorkflowValidationIssue[];
  order: string[];
  badge: "deterministic" | "llm" | "mixed";
}

/**
 * @description Injection token for the harness API base URL.
 * @summary Resolves to the `globalThis.HARNESS_API_BASE_URL` override (trailing
 * slashes trimmed) or an empty string, so a host can prepend its own origin when
 * the UI is served from a different host than the backend.
 * @const HARNESS_UI_API_BASE
 * @memberOf module:for-angular/harness-ui/api
 */
export const HARNESS_UI_API_BASE = new InjectionToken<string>(
  "HARNESS_UI_API_BASE",
  {
    providedIn: "root",
    factory: () => {
      const configured = (globalThis as Record<string, unknown>)[
        "HARNESS_API_BASE_URL"
      ];
      return typeof configured === "string"
        ? configured.replace(/\/+$/, "")
        : "";
    },
  }
);

function withParam(params: HttpParams, key: string, value?: string | null): HttpParams {
  return value === undefined || value === null || value === ""
    ? params
    : params.set(key, value);
}

/**
 * @description Typed HTTP client for the harness REST surface.
 * @summary Wraps the board, task, graph, project, workspace, agent Studio, and
 * workflow endpoints exposed by the harness server, returning typed RxJS
 * observables. Grouped accessors: `board*` for the kanban and source intake, `tasks*`/`transitionTask`
 * / `decomposeTask` / `*TaskDependencies` for the task engine, `graph` /
 * `validateGraph` for the DAG projection, `projects*` for project CRUD,
 * `workspaces`/`workspaceFiles`/`workspaceFile` for read-only workspace
 * browsing, `agents*`/`testAgent` for the Agent Studio, and `workflows*`/
 * `runWorkflow`/`resumeWorkflowRun` for the workflow editor and engine. The
 * base URL comes from {@link HARNESS_UI_API_BASE}.
 * @class HarnessUiApi
 * @category Harness UI
 */
@Injectable({ providedIn: "root" })
export class HarnessUiApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(HARNESS_UI_API_BASE);

  private url(path: string): string {
    const root = this.base.replace(/\/+$/, "");
    return `${root}${path}`;
  }

  board(projectId?: string | null): Observable<BoardView> {
    return this.http.get<BoardView>(this.url("/board"), {
      params: withParam(new HttpParams(), "projectId", projectId),
    });
  }

  boardSources(): Observable<BoardSourceDescriptor[]> {
    return this.http.get<BoardSourceDescriptor[]>(this.url("/board/sources"));
  }

  boardIntake(sourceId: string): Observable<BoardIntakeResult> {
    return this.http.post<BoardIntakeResult>(
      this.url(`/board/intake/${encodeURIComponent(sourceId)}`),
      {}
    );
  }

  tasks(query: { status?: string; projectId?: string; parentId?: string; source?: string } = {}): Observable<TaskView[]> {
    let params = new HttpParams();
    params = withParam(params, "status", query.status);
    params = withParam(params, "projectId", query.projectId);
    params = withParam(params, "parentId", query.parentId);
    params = withParam(params, "source", query.source);
    return this.http.get<TaskView[]>(this.url("/tasks"), { params });
  }

  createTask(body: CreateTaskRequest): Observable<TaskView> {
    return this.http.post<TaskView>(this.url("/tasks"), body);
  }

  updateTask(id: string, body: UpdateTaskRequest): Observable<TaskView> {
    return this.http.patch<TaskView>(this.url(`/tasks/${encodeURIComponent(id)}`), body);
  }

  transitionTask(id: string, status: TaskStatus): Observable<TaskView> {
    return this.http.post<TaskView>(
      this.url(`/tasks/${encodeURIComponent(id)}/transition`),
      { status }
    );
  }

  decomposeTask(
    id: string,
    items: { title: string; description?: string; priority?: CreateTaskRequest["priority"]; assignee?: string }[]
  ): Observable<TaskView[]> {
    return this.http.post<TaskView[]>(
      this.url(`/tasks/${encodeURIComponent(id)}/decompose`),
      { items }
    );
  }

  taskDependencies(id: string): Observable<TaskView[]> {
    return this.http.get<TaskView[]>(
      this.url(`/tasks/${encodeURIComponent(id)}/dependencies`)
    );
  }

  setTaskDependencies(id: string, dependsOnTaskIds: string[]): Observable<TaskView[]> {
    return this.http.post<TaskView[]>(
      this.url(`/tasks/${encodeURIComponent(id)}/dependencies`),
      { dependsOnTaskIds }
    );
  }

  graph(projectId?: string | null): Observable<TaskGraphView> {
    return this.http.get<TaskGraphView>(this.url("/graph"), {
      params: withParam(new HttpParams(), "projectId", projectId),
    });
  }

  validateGraph(edges: Pick<TaskGraphEdge, "from" | "to">[]): Observable<CycleReport> {
    return this.http.post<CycleReport>(this.url("/graph/validate"), {
      edges: edges.map((edge) => ({ from: edge.from, to: edge.to })),
    });
  }

  projects(): Observable<ProjectView[]> {
    return this.http.get<ProjectView[]>(this.url("/projects"));
  }

  project(id: string): Observable<ProjectView> {
    return this.http.get<ProjectView>(this.url(`/projects/${encodeURIComponent(id)}`));
  }

  createProject(body: CreateProjectRequest): Observable<ProjectView> {
    return this.http.post<ProjectView>(this.url("/projects"), body);
  }

  updateProject(id: string, body: UpdateProjectRequest): Observable<ProjectView> {
    return this.http.patch<ProjectView>(
      this.url(`/projects/${encodeURIComponent(id)}`),
      body
    );
  }

  workspaces(): Observable<WorkspaceView[]> {
    return this.http.get<WorkspaceView[]>(this.url("/workspaces"));
  }

  workspaceFiles(
    workspaceId: string,
    query: { path?: string; depth?: number } = {}
  ): Observable<WorkspaceDirectoryResult> {
    let params = new HttpParams();
    params = withParam(params, "path", query.path);
    if (query.depth !== undefined) {
      params = params.set("depth", String(query.depth));
    }
    return this.http.get<WorkspaceDirectoryResult>(
      this.url(`/workspaces/${encodeURIComponent(workspaceId)}/files/list`),
      { params }
    );
  }

  workspaceFile(
    workspaceId: string,
    query: { path?: string; offset?: number; limit?: number } = {}
  ): Observable<WorkspaceFileText> {
    let params = new HttpParams();
    params = withParam(params, "path", query.path);
    if (query.offset !== undefined) {
      params = params.set("offset", String(query.offset));
    }
    if (query.limit !== undefined) {
      params = params.set("limit", String(query.limit));
    }
    return this.http.get<WorkspaceFileText>(
      this.url(`/workspaces/${encodeURIComponent(workspaceId)}/files/read`),
      { params }
    );
  }

  /**
   * @description List every agent profile.
   * @return {Observable<AgentProfileView[]>}
   * @method
   * @memberOf HarnessUiApi
   */
  agents(): Observable<AgentProfileView[]> {
    return this.http.get<AgentProfileView[]>(this.url("/agents"));
  }

  /**
   * @description Fetch an agent profile by id.
   * @return {Observable<AgentProfileView>}
   * @method
   * @memberOf HarnessUiApi
   */
  agent(id: string): Observable<AgentProfileView> {
    return this.http.get<AgentProfileView>(
      this.url(`/agents/${encodeURIComponent(id)}`)
    );
  }

  /**
   * @description Create an agent profile.
   * @return {Observable<AgentProfileView>}
   * @method
   * @memberOf HarnessUiApi
   */
  createAgent(body: AgentProfileRequest): Observable<AgentProfileView> {
    return this.http.post<AgentProfileView>(this.url("/agents"), body);
  }

  /**
   * @description Patch an agent profile.
   * @return {Observable<AgentProfileView>}
   * @method
   * @memberOf HarnessUiApi
   */
  updateAgent(id: string, body: AgentProfileRequest): Observable<AgentProfileView> {
    return this.http.patch<AgentProfileView>(
      this.url(`/agents/${encodeURIComponent(id)}`),
      body
    );
  }

  /**
   * @description Publish the current agent profile as a new version.
   * @return {Observable<AgentProfileVersionView>}
   * @method
   * @memberOf HarnessUiApi
   */
  publishAgent(id: string): Observable<AgentProfileVersionView> {
    return this.http.post<AgentProfileVersionView>(
      this.url(`/agents/${encodeURIComponent(id)}/publish`),
      {}
    );
  }

  /**
   * @description List published versions of an agent profile.
   * @return {Observable<AgentProfileVersionView[]>}
   * @method
   * @memberOf HarnessUiApi
   */
  agentVersions(id: string): Observable<AgentProfileVersionView[]> {
    return this.http.get<AgentProfileVersionView[]>(
      this.url(`/agents/${encodeURIComponent(id)}/versions`)
    );
  }

  /**
   * @description Run the test bench against an agent profile.
   * @summary The body carries the prompt and optional model/provider overrides.
   * @return {Observable<AgentTestBenchResult>}
   * @method
   * @memberOf HarnessUiApi
   */
  testAgent(
    id: string,
    body: { input: string; model?: string; provider?: string }
  ): Observable<AgentTestBenchResult> {
    return this.http.post<AgentTestBenchResult>(
      this.url(`/agents/${encodeURIComponent(id)}/test`),
      body
    );
  }

  /**
   * @description List workflows, optionally scoped to a project.
   * @return {Observable<WorkflowView[]>}
   * @method
   * @memberOf HarnessUiApi
   */
  workflows(projectId?: string | null): Observable<WorkflowView[]> {
    return this.http.get<WorkflowView[]>(this.url("/workflows"), {
      params: withParam(new HttpParams(), "projectId", projectId),
    });
  }

  /**
   * @description Fetch a workflow by id.
   * @return {Observable<WorkflowView>}
   * @method
   * @memberOf HarnessUiApi
   */
  workflow(id: string): Observable<WorkflowView> {
    return this.http.get<WorkflowView>(
      this.url(`/workflows/${encodeURIComponent(id)}`)
    );
  }

  /**
   * @description Create a workflow.
   * @return {Observable<WorkflowView>}
   * @method
   * @memberOf HarnessUiApi
   */
  createWorkflow(body: CreateWorkflowRequest): Observable<WorkflowView> {
    return this.http.post<WorkflowView>(this.url("/workflows"), body);
  }

  /**
   * @description Patch a workflow.
   * @return {Observable<WorkflowView>}
   * @method
   * @memberOf HarnessUiApi
   */
  updateWorkflow(id: string, body: UpdateWorkflowRequest): Observable<WorkflowView> {
    return this.http.patch<WorkflowView>(
      this.url(`/workflows/${encodeURIComponent(id)}`),
      body
    );
  }

  /**
   * @description Delete a workflow.
   * @return {Observable<object>}
   * @method
   * @memberOf HarnessUiApi
   */
  deleteWorkflow(id: string): Observable<{ removed: boolean }> {
    return this.http.delete<{ removed: boolean }>(
      this.url(`/workflows/${encodeURIComponent(id)}`)
    );
  }

  /**
   * @description Validate an unsaved workflow document.
   * @return {Observable<WorkflowValidationResponse>}
   * @method
   * @memberOf HarnessUiApi
   */
  validateWorkflowDocument(
    document: WorkflowDocument
  ): Observable<WorkflowValidationResponse> {
    return this.http.post<WorkflowValidationResponse>(
      this.url("/workflows/validate"),
      { document }
    );
  }

  /**
   * @description Publish the current workflow document as a new version.
   * @return {Observable<WorkflowVersionView>}
   * @method
   * @memberOf HarnessUiApi
   */
  publishWorkflow(id: string): Observable<WorkflowVersionView> {
    return this.http.post<WorkflowVersionView>(
      this.url(`/workflows/${encodeURIComponent(id)}/publish`),
      {}
    );
  }

  /**
   * @description List published versions of a workflow.
   * @return {Observable<WorkflowVersionView[]>}
   * @method
   * @memberOf HarnessUiApi
   */
  workflowVersions(id: string): Observable<WorkflowVersionView[]> {
    return this.http.get<WorkflowVersionView[]>(
      this.url(`/workflows/${encodeURIComponent(id)}/versions`)
    );
  }

  /**
   * @description Start a run of a workflow.
   * @return {Observable<WorkflowRunView>}
   * @method
   * @memberOf HarnessUiApi
   */
  runWorkflow(id: string, body: RunWorkflowRequest): Observable<WorkflowRunView> {
    return this.http.post<WorkflowRunView>(
      this.url(`/workflows/${encodeURIComponent(id)}/run`),
      body
    );
  }

  /**
   * @description List runs of a workflow.
   * @return {Observable<WorkflowRunView[]>}
   * @method
   * @memberOf HarnessUiApi
   */
  workflowRuns(id: string): Observable<WorkflowRunView[]> {
    return this.http.get<WorkflowRunView[]>(
      this.url(`/workflows/${encodeURIComponent(id)}/runs`)
    );
  }

  /**
   * @description Fetch a workflow run by id.
   * @return {Observable<WorkflowRunView>}
   * @method
   * @memberOf HarnessUiApi
   */
  workflowRun(runId: string): Observable<WorkflowRunView> {
    return this.http.get<WorkflowRunView>(
      this.url(`/workflows/runs/${encodeURIComponent(runId)}`)
    );
  }

  /**
   * @description Resume a run paused at a human gate with a decision.
   * @return {Observable<WorkflowRunView>}
   * @method
   * @memberOf HarnessUiApi
   */
  resumeWorkflowRun(
    runId: string,
    decision: string
  ): Observable<WorkflowRunView> {
    return this.http.post<WorkflowRunView>(
      this.url(`/workflows/runs/${encodeURIComponent(runId)}/resume`),
      { decision }
    );
  }
}
