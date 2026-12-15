import { HttpClient, HttpParams } from "@angular/common/http";
import { Injectable, InjectionToken, inject } from "@angular/core";
import { Observable } from "rxjs";
import type {
  AddAgentHierarchyNodeRequest,
  AgentHierarchyView,
  AgentProfileRequest,
  AgentProfileVersionView,
  AgentProfileView,
  AgentTestBenchResult,
  AgenticCancelResult,
  AgenticRunRequest,
  AgenticRunView,
  AgenticSessionEvent,
  BindingScopeSelector,
  BoardIntakeResult,
  BoardSourceDescriptor,
  BoardView,
  CommandDescriptor,
  CommandDispatchRequest,
  CommandDispatchResult,
  CreateAgentHierarchyRequest,
  CreateCredentialBindingRequest,
  CreateIntegrationBindingRequest,
  CreateProjectRequest,
  CreateTaskRequest,
  CreateWorkflowRequest,
  CreateWorkspaceRequest,
  CredentialBindingView,
  CycleReport,
  EffectiveCredentialBinding,
  EffectiveIntegrationBinding,
  IntegrationBindingView,
  ProjectView,
  ReorderAgentHierarchyRequest,
  ResolvedAgentHierarchy,
  RouteTaskRequest,
  RunWorkflowRequest,
  SessionSummary,
  TaskGraphEdge,
  TaskGraphView,
  TaskRouteCurrentView,
  TaskRouteView,
  TaskStatus,
  TaskView,
  UpdateAgentHierarchyNodeRequest,
  UpdateAgentHierarchyRequest,
  UpdateCredentialBindingRequest,
  UpdateIntegrationBindingRequest,
  UpdateProjectRequest,
  UpdateTaskRequest,
  UpdateWorkflowRequest,
  WorkflowDocument,
  WorkflowRunCancelResult,
  WorkflowRunEvent,
  WorkflowRunView,
  WorkflowValidationIssue,
  WorkflowVersionView,
  WorkflowView,
  WorkspaceArchiveValue,
  WorkspaceCreateValue,
  WorkspaceDirectoryResult,
  WorkspaceFileMeta,
  WorkspaceFileText,
  WorkspacePickerListing,
  WorkspaceView,
} from "./types";
import type {
  HarnessCostRow,
  HarnessProviderConnectionTestResult,
  HarnessProviderDefault,
  HarnessProviderRemovalResult,
  HarnessProviderUpdateRequest,
  HarnessProviderView,
  HarnessProviderWriteRequest,
} from "../ai/types";
import type {
  HarnessMemoryApplyRequest,
  HarnessMemoryDiscoveryLink,
  HarnessMemoryHistoryEntry,
  HarnessMemoryPreview,
  HarnessMemoryRenameDraft,
  HarnessMemoryMergeDraft,
  HarnessMemorySkillSettings,
  HarnessMemorySkillSettingsUpdate,
  HarnessMemorySkillView,
} from "../memory/harness-memory.types";
import type {
  EvalCaseResultView,
  EvalCaseView,
  EvalPromptCompareRequest,
  EvalRunRequest,
  EvalRunView,
  EvalSuiteView,
  EvalVariantResult,
} from "../evals/types";
import { readSseStream } from "./sse";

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
 * @description Handlers for {@link HarnessUiApi.streamWorkflowRun}.
 * @summary The stream replays a run's persisted events and then follows live
 * frames until a terminal `workflow/run-end` or until `signal` aborts.
 * @interface WorkflowRunStreamOptions
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface WorkflowRunStreamOptions {
  signal: AbortSignal;
  onEvent: (event: WorkflowRunEvent) => void;
  onOpen?: () => void;
  onError?: (error: unknown) => void;
  onClose?: () => void;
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

  /**
   * @description Trigger a board source intake, optionally scoped to a project.
   * @summary POSTs to `/board/intake/{sourceId}` with an empty body and, when a
   * non-empty `projectId` is supplied, appends it as the `projectId` query
   * parameter via `withParam`. Omitting the scope (or passing `null`/`""`)
   * leaves the request unscoped, so the server imports the source items without
   * a project binding.
   * @param {string} sourceId - identifier of the board source to import from.
   * @param {string} [projectId] - optional project scope; when set, the imported
   * tasks are bound to this project.
   * @return {Observable<BoardIntakeResult>} the imported tasks and skipped count.
   * @method
   * @memberOf HarnessUiApi
   */
  boardIntake(sourceId: string, projectId?: string | null): Observable<BoardIntakeResult> {
    return this.http.post<BoardIntakeResult>(
      this.url(`/board/intake/${encodeURIComponent(sourceId)}`),
      {},
      { params: withParam(new HttpParams(), "projectId", projectId) }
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

  /**
   * @description Read the current route of a task.
   * @param {string} id - the task id.
   * @return {Observable<TaskRouteCurrentView>} the task and its route target.
   * @method
   * @memberOf HarnessUiApi
   */
  taskRoute(id: string): Observable<TaskRouteCurrentView> {
    return this.http.get<TaskRouteCurrentView>(
      this.url(`/tasks/${encodeURIComponent(id)}/route`)
    );
  }

  /**
   * @description Route a task to an agent, workflow, or chat.
   * @param {string} id - the task id.
   * @param {RouteTaskRequest} body - the route target and options.
   * @return {Observable<TaskRouteView>} the persisted link and started run or session.
   * @method
   * @memberOf HarnessUiApi
   */
  routeTask(id: string, body: RouteTaskRequest): Observable<TaskRouteView> {
    return this.http.post<TaskRouteView>(
      this.url(`/tasks/${encodeURIComponent(id)}/route`),
      body
    );
  }

  /**
   * @description Clear every routing link on a task.
   * @param {string} id - the task id.
   * @return {Observable<TaskView>} the updated task with routing refs cleared.
   * @method
   * @memberOf HarnessUiApi
   */
  unrouteTask(id: string): Observable<TaskView> {
    return this.http.delete<TaskView>(
      this.url(`/tasks/${encodeURIComponent(id)}/route`)
    );
  }

  /**
   * @description List every runnable plugin slash command.
   * @return {Observable<CommandDescriptor[]>} the command descriptors.
   * @method
   * @memberOf HarnessUiApi
   */
  commands(): Observable<CommandDescriptor[]> {
    return this.http.get<CommandDescriptor[]>(this.url("/commands"));
  }

  /**
   * @description Dispatch one plugin slash command.
   * @param {string} id - the command id.
   * @param {CommandDispatchRequest} body - optional session/task context and args.
   * @return {Observable<CommandDispatchResult>} the redacted result.
   * @method
   * @memberOf HarnessUiApi
   */
  dispatchCommand(
    id: string,
    body: CommandDispatchRequest = {}
  ): Observable<CommandDispatchResult> {
    return this.http.post<CommandDispatchResult>(
      this.url(`/commands/${encodeURIComponent(id)}/dispatch`),
      body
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

  /**
   * @description Register a workspace pointing at a folder on disk.
   * @summary POSTs `{ path, title? }` to `/workspaces`; the server validates
   * the folder and returns the persisted workspace together with a `created`
   * flag that is `false` when the path was already registered.
   * @param {CreateWorkspaceRequest} body - the folder path and optional title.
   * @return {Observable<WorkspaceCreateValue>} the workspace and creation flag.
   * @method
   * @memberOf HarnessUiApi
   */
  createWorkspace(body: CreateWorkspaceRequest): Observable<WorkspaceCreateValue> {
    return this.http.post<WorkspaceCreateValue>(this.url("/workspaces"), body);
  }

  /**
   * @description List directories through the server-side folder picker.
   * @summary Calls `GET /workspaces/picker/list` with an optional absolute
   * `path`; omitting it lets the server choose its configured root.
   * @param {string} [path] - absolute directory to list.
   * @return {Observable<WorkspacePickerListing>} the directory entries and caps.
   * @method
   * @memberOf HarnessUiApi
   */
  workspacePickerList(path?: string): Observable<WorkspacePickerListing> {
    const params = withParam(new HttpParams(), "path", path);
    return this.http.get<WorkspacePickerListing>(
      this.url("/workspaces/picker/list"),
      { params }
    );
  }

  /**
   * @description Create a folder inside an allowed picker directory.
   * @summary POSTs `{ path, name }` to `/workspaces/picker/create` and reads
   * the created absolute path as plain text.
   * @param {string} path - parent directory chosen in the picker.
   * @param {string} name - new folder name within `path`.
   * @return {Observable<string>} the absolute path of the created folder.
   * @method
   * @memberOf HarnessUiApi
   */
  workspacePickerCreate(path: string, name: string): Observable<string> {
    return this.http.post(this.url("/workspaces/picker/create"), { path, name }, {
      responseType: "text",
    });
  }

  /**
   * @description Read metadata for one workspace path.
   * @summary Calls `GET /workspaces/:workspaceId/files/meta` with the
   * workspace-relative `path`.
   * @param {string} workspaceId - the workspace id.
   * @param {Object} [query={}] - optional `path` query.
   * @param {string} [query.path] - workspace-relative path to inspect.
   * @return {Observable<WorkspaceFileMeta>} the file type, size, and mtime.
   * @method
   * @memberOf HarnessUiApi
   */
  workspaceFileMeta(
    workspaceId: string,
    query: { path?: string } = {}
  ): Observable<WorkspaceFileMeta> {
    const params = withParam(new HttpParams(), "path", query.path);
    return this.http.get<WorkspaceFileMeta>(
      this.url(`/workspaces/${encodeURIComponent(workspaceId)}/files/meta`),
      { params }
    );
  }

  /**
   * @description Read raw file bytes for an in-harness image preview.
   * @summary Calls `GET /workspaces/:workspaceId/files/raw` with the
   * workspace-relative `path` and a `blob` response type; callers wrap the
   * result in an object URL and revoke it when the preview closes.
   * @param {string} workspaceId - the workspace id.
   * @param {string} path - workspace-relative path of the file.
   * @return {Observable<Blob>} the raw response body.
   * @method
   * @memberOf HarnessUiApi
   */
  workspaceFileBlob(workspaceId: string, path: string): Observable<Blob> {
    const params = withParam(new HttpParams(), "path", path);
    return this.http.get(
      this.url(`/workspaces/${encodeURIComponent(workspaceId)}/files/raw`),
      { params, responseType: "blob" }
    );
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
   * @description Archive one session in the workspace registry.
   * @summary Posts to the existing `/workspaces/sessions/:sessionId/archive`
   * route. The response carries the registry-global `archivedSessionIds` set so
   * the workspace page can render the archive follow-up state without a second
   * read. When the B9 activity seam reports the session as active, `stopActivity`
   * asks the composed providers to stop its running work before archival.
   * @param {string} sessionId - the session to archive.
   * @param {object} [options] - archive options.
   * @param {boolean} [options.stopActivity] - stop running activity first.
   * @return {Observable<WorkspaceArchiveValue>}
   * @method
   * @memberOf HarnessUiApi
   */
  archiveWorkspaceSession(
    sessionId: string,
    options: { stopActivity?: boolean } = {}
  ): Observable<WorkspaceArchiveValue> {
    return this.http.post<WorkspaceArchiveValue>(
      this.url(`/workspaces/sessions/${encodeURIComponent(sessionId)}/archive`),
      { stopActivity: options.stopActivity === true }
    );
  }

  /**
   * @description Restore one archived session in the workspace registry.
   * @summary Posts to `/workspaces/sessions/:sessionId/unarchive`.
   * @param {string} sessionId - the session to restore.
   * @return {Observable<WorkspaceArchiveValue>}
   * @method
   * @memberOf HarnessUiApi
   */
  unarchiveWorkspaceSession(
    sessionId: string
  ): Observable<WorkspaceArchiveValue> {
    return this.http.post<WorkspaceArchiveValue>(
      this.url(`/workspaces/sessions/${encodeURIComponent(sessionId)}/unarchive`),
      {}
    );
  }

  /**
   * @description Assign or reassign a project's workspace through the P9-N
   * scoping API.
   * @summary The backend validates that the workspace exists and rejects a
   * silent move of an already-assigned project with a 409 unless `reassign` is
   * true.
   * @param {string} projectId - project id.
   * @param {string} workspaceId - workspace to assign.
   * @param {boolean} [reassign] - allow moving an already-assigned project.
   * @return {Observable<ProjectView>}
   * @method
   * @memberOf HarnessUiApi
   */
  assignProjectWorkspace(
    projectId: string,
    workspaceId: string,
    reassign = false
  ): Observable<ProjectView> {
    return this.http.put<ProjectView>(
      this.url(`/projects/${encodeURIComponent(projectId)}/workspaces`),
      { workspaceId, reassign }
    );
  }

  /**
   * @description Clear a project's workspace assignment.
   * @param {string} projectId - project id.
   * @return {Observable<ProjectView>}
   * @method
   * @memberOf HarnessUiApi
   */
  clearProjectWorkspace(projectId: string): Observable<ProjectView> {
    return this.http.delete<ProjectView>(
      this.url(`/projects/${encodeURIComponent(projectId)}/workspaces`)
    );
  }

  /**
   * @description Reverse lookup: projects assigned to a workspace.
   * @param {string} workspaceId - workspace id.
   * @return {Observable<ProjectView[]>}
   * @method
   * @memberOf HarnessUiApi
   */
  workspaceProjects(workspaceId: string): Observable<ProjectView[]> {
    return this.http.get<ProjectView[]>(
      this.url(`/workspaces/${encodeURIComponent(workspaceId)}/projects`)
    );
  }

  /**
   * @description Assign a project to a workspace from the workspace side.
   * @param {string} workspaceId - workspace id.
   * @param {string} projectId - project id.
   * @param {boolean} [reassign] - allow moving an already-assigned project.
   * @return {Observable<ProjectView>}
   * @method
   * @memberOf HarnessUiApi
   */
  assignWorkspaceProject(
    workspaceId: string,
    projectId: string,
    reassign = false
  ): Observable<ProjectView> {
    return this.http.post<ProjectView>(
      this.url(`/workspaces/${encodeURIComponent(workspaceId)}/projects`),
      { projectId, reassign }
    );
  }

  /**
   * @description Remove a project from a workspace.
   * @param {string} workspaceId - workspace id.
   * @param {string} projectId - project id.
   * @return {Observable<ProjectView>}
   * @method
   * @memberOf HarnessUiApi
   */
  unassignWorkspaceProject(
    workspaceId: string,
    projectId: string
  ): Observable<ProjectView> {
    return this.http.delete<ProjectView>(
      this.url(
        `/workspaces/${encodeURIComponent(workspaceId)}/projects/${encodeURIComponent(projectId)}`
      )
    );
  }

  private bindingPath(
    resource: "credentials" | "integrations",
    scope: BindingScopeSelector
  ): string {
    if (scope.projectId) {
      return `/projects/${encodeURIComponent(scope.projectId)}/${resource}`;
    }
    if (scope.workspaceId) {
      return `/workspaces/${encodeURIComponent(scope.workspaceId)}/${resource}`;
    }
    return `/${resource}`;
  }

  /**
   * @description List credential bindings at the requested scope.
   * @param {BindingScopeSelector} scope - project, workspace, or organization.
   * @return {Observable<CredentialBindingView[]>}
   * @method
   * @memberOf HarnessUiApi
   */
  credentials(scope: BindingScopeSelector = {}): Observable<CredentialBindingView[]> {
    return this.http.get<CredentialBindingView[]>(this.url(this.bindingPath("credentials", scope)), {
      params: withParam(new HttpParams(), "organizationId", scope.organizationId),
    });
  }

  /**
   * @description Create a credential binding at the requested scope.
   * @param {BindingScopeSelector} scope - project, workspace, or organization.
   * @param {CreateCredentialBindingRequest} body - key and secret reference.
   * @return {Observable<CredentialBindingView>}
   * @method
   * @memberOf HarnessUiApi
   */
  createCredential(
    scope: BindingScopeSelector,
    body: CreateCredentialBindingRequest
  ): Observable<CredentialBindingView> {
    return this.http.post<CredentialBindingView>(
      this.url(this.bindingPath("credentials", scope)),
      scope.organizationId ? { ...body, organizationId: scope.organizationId } : body
    );
  }

  /**
   * @description Patch a credential binding by id.
   * @param {string} id - binding id.
   * @param {UpdateCredentialBindingRequest} body - fields to replace.
   * @param {string} [organizationId] - tenant id.
   * @return {Observable<CredentialBindingView>}
   * @method
   * @memberOf HarnessUiApi
   */
  updateCredential(
    id: string,
    body: UpdateCredentialBindingRequest,
    organizationId?: string
  ): Observable<CredentialBindingView> {
    return this.http.patch<CredentialBindingView>(
      this.url(`/credentials/${encodeURIComponent(id)}`),
      body,
      { params: withParam(new HttpParams(), "organizationId", organizationId) }
    );
  }

  /**
   * @description Delete a credential binding by id.
   * @param {string} id - binding id.
   * @param {string} [organizationId] - tenant id.
   * @return {Observable<{ deleted: true }>}
   * @method
   * @memberOf HarnessUiApi
   */
  deleteCredential(id: string, organizationId?: string): Observable<{ deleted: true }> {
    return this.http.delete<{ deleted: true }>(
      this.url(`/credentials/${encodeURIComponent(id)}`),
      { params: withParam(new HttpParams(), "organizationId", organizationId) }
    );
  }

  /**
   * @description Resolve the effective credential binding for a key.
   * @param {BindingScopeSelector} scope - scope selector to walk.
   * @param {string} key - logical credential key.
   * @return {Observable<EffectiveCredentialBinding>}
   * @method
   * @memberOf HarnessUiApi
   */
  effectiveCredential(
    scope: BindingScopeSelector,
    key: string
  ): Observable<EffectiveCredentialBinding> {
    return this.http.get<EffectiveCredentialBinding>(
      this.url(`/scoping/effective/credential/${encodeURIComponent(key)}`),
      {
        params: this.scopeParams(scope),
      }
    );
  }

  /**
   * @description List integration bindings at the requested scope.
   * @param {BindingScopeSelector} scope - project, workspace, or organization.
   * @return {Observable<IntegrationBindingView[]>}
   * @method
   * @memberOf HarnessUiApi
   */
  integrations(scope: BindingScopeSelector = {}): Observable<IntegrationBindingView[]> {
    return this.http.get<IntegrationBindingView[]>(this.url(this.bindingPath("integrations", scope)), {
      params: withParam(new HttpParams(), "organizationId", scope.organizationId),
    });
  }

  /**
   * @description Create an integration binding at the requested scope.
   * @param {BindingScopeSelector} scope - project, workspace, or organization.
   * @param {CreateIntegrationBindingRequest} body - provider, config, credential.
   * @return {Observable<IntegrationBindingView>}
   * @method
   * @memberOf HarnessUiApi
   */
  createIntegration(
    scope: BindingScopeSelector,
    body: CreateIntegrationBindingRequest
  ): Observable<IntegrationBindingView> {
    return this.http.post<IntegrationBindingView>(
      this.url(this.bindingPath("integrations", scope)),
      scope.organizationId ? { ...body, organizationId: scope.organizationId } : body
    );
  }

  /**
   * @description Patch an integration binding by id.
   * @param {string} id - binding id.
   * @param {UpdateIntegrationBindingRequest} body - fields to replace.
   * @param {string} [organizationId] - tenant id.
   * @return {Observable<IntegrationBindingView>}
   * @method
   * @memberOf HarnessUiApi
   */
  updateIntegration(
    id: string,
    body: UpdateIntegrationBindingRequest,
    organizationId?: string
  ): Observable<IntegrationBindingView> {
    return this.http.patch<IntegrationBindingView>(
      this.url(`/integrations/${encodeURIComponent(id)}`),
      body,
      { params: withParam(new HttpParams(), "organizationId", organizationId) }
    );
  }

  /**
   * @description Delete an integration binding by id.
   * @param {string} id - binding id.
   * @param {string} [organizationId] - tenant id.
   * @return {Observable<{ deleted: true }>}
   * @method
   * @memberOf HarnessUiApi
   */
  deleteIntegration(id: string, organizationId?: string): Observable<{ deleted: true }> {
    return this.http.delete<{ deleted: true }>(
      this.url(`/integrations/${encodeURIComponent(id)}`),
      { params: withParam(new HttpParams(), "organizationId", organizationId) }
    );
  }

  /**
   * @description Resolve the effective integration binding for a provider.
   * @param {BindingScopeSelector} scope - scope selector to walk.
   * @param {string} provider - provider identifier.
   * @return {Observable<EffectiveIntegrationBinding>}
   * @method
   * @memberOf HarnessUiApi
   */
  effectiveIntegration(
    scope: BindingScopeSelector,
    provider: string
  ): Observable<EffectiveIntegrationBinding> {
    return this.http.get<EffectiveIntegrationBinding>(
      this.url(`/scoping/effective/integration/${encodeURIComponent(provider)}`),
      { params: this.scopeParams(scope) }
    );
  }

  private scopeParams(scope: BindingScopeSelector): HttpParams {
    let params = new HttpParams();
    params = withParam(params, "organizationId", scope.organizationId);
    params = withParam(params, "projectId", scope.projectId);
    params = withParam(params, "workspaceId", scope.workspaceId);
    return params;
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
   * @description Start a Studio agentic (team) run.
   * @summary Posts the orchestrator, request, and optional budget/children to
   * the P9-B `POST /agents/runs` contract and returns the async run view the
   * SSE channel then streams.
   * @param {AgenticRunRequest} body - root agent, prompt, and optional caps.
   * @return {Observable<AgenticRunView>}
   * @method
   * @memberOf HarnessUiApi
   */
  startAgenticRun(body: AgenticRunRequest): Observable<AgenticRunView> {
    return this.http.post<AgenticRunView>(this.url("/agents/runs"), body);
  }

  /**
   * @description Fetch the current view of an agentic run.
   * @summary Reads run status, usage, budget, and the persisted parent/child
   * session list; used to reconcile after a dropped stream.
   * @param {string} runId - the run id.
   * @return {Observable<AgenticRunView>}
   * @method
   * @memberOf HarnessUiApi
   */
  agenticRun(runId: string): Observable<AgenticRunView> {
    return this.http.get<AgenticRunView>(
      this.url(`/agents/runs/${encodeURIComponent(runId)}`)
    );
  }

  /**
   * @description Cancel a running agentic run.
   * @param {string} runId - the run id.
   * @param {string} [reason] - optional human-readable cancel reason.
   * @return {Observable<AgenticCancelResult>}
   * @method
   * @memberOf HarnessUiApi
   */
  cancelAgenticRun(
    runId: string,
    reason?: string
  ): Observable<AgenticCancelResult> {
    return this.http.post<AgenticCancelResult>(
      this.url(`/agents/runs/${encodeURIComponent(runId)}/cancel`),
      reason ? { reason } : {}
    );
  }

  /**
   * @description Absolute (or same-origin) URL of the agentic run SSE channel.
   * @summary The stream replays the persisted run then follows live frames; the
   * component opens it with `fetch` to keep incremental frames.
   * @param {string} runId - the run id.
   * @return {string}
   * @method
   * @memberOf HarnessUiApi
   */
  agenticRunStreamUrl(runId: string): string {
    return this.url(`/agents/runs/${encodeURIComponent(runId)}/stream`);
  }

  /**
   * @description List persisted harness sessions.
   * @summary Reads `GET /sessions`; the workspace session surface filters the
   * result to the active workspace's `sessionIds`.
   * @return {Observable<SessionSummary[]>}
   * @method
   * @memberOf HarnessUiApi
   */
  sessions(): Observable<SessionSummary[]> {
    return this.http.get<SessionSummary[]>(this.url("/sessions"));
  }

  /**
   * @description Read the durable event history of one session.
   * @summary Used to open a child conversation that is not present in the live
   * run frames (for example a run loaded after completion).
   * @param {string} sessionId - the session id.
   * @return {Observable<AgenticSessionEvent[]>}
   * @method
   * @memberOf HarnessUiApi
   */
  sessionEvents(sessionId: string): Observable<AgenticSessionEvent[]> {
    return this.http.get<AgenticSessionEvent[]>(
      this.url(`/sessions/${encodeURIComponent(sessionId)}/events`)
    );
  }

  /**
   * @description List persisted agent hierarchies, optionally filtered.
   * @param {object} [filter] - optional namespace/owner/root-agent filter.
   * @return {Observable<AgentHierarchyView[]>}
   * @method
   * @memberOf HarnessUiApi
   */
  hierarchies(filter?: {
    namespace?: string;
    ownerId?: string;
    rootAgentId?: string;
  }): Observable<AgentHierarchyView[]> {
    let params = new HttpParams();
    params = withParam(params, "namespace", filter?.namespace);
    params = withParam(params, "ownerId", filter?.ownerId);
    params = withParam(params, "rootAgentId", filter?.rootAgentId);
    return this.http.get<AgentHierarchyView[]>(this.url("/hierarchies"), {
      params,
    });
  }

  /**
   * @description Fetch one persisted hierarchy with its node list.
   * @param {string} id - the hierarchy id.
   * @return {Observable<AgentHierarchyView>}
   * @method
   * @memberOf HarnessUiApi
   */
  hierarchy(id: string): Observable<AgentHierarchyView> {
    return this.http.get<AgentHierarchyView>(
      this.url(`/hierarchies/${encodeURIComponent(id)}`)
    );
  }

  /**
   * @description Create a hierarchy (implicit root plus optional descendants).
   * @param {CreateAgentHierarchyRequest} body - the create payload.
   * @return {Observable<AgentHierarchyView>}
   * @method
   * @memberOf HarnessUiApi
   */
  createHierarchy(
    body: CreateAgentHierarchyRequest
  ): Observable<AgentHierarchyView> {
    return this.http.post<AgentHierarchyView>(this.url("/hierarchies"), body);
  }

  /**
   * @description Patch hierarchy metadata and/or re-point the root agent.
   * @param {string} id - the hierarchy id.
   * @param {UpdateAgentHierarchyRequest} body - the fields to change.
   * @return {Observable<AgentHierarchyView>}
   * @method
   * @memberOf HarnessUiApi
   */
  updateHierarchy(
    id: string,
    body: UpdateAgentHierarchyRequest
  ): Observable<AgentHierarchyView> {
    return this.http.patch<AgentHierarchyView>(
      this.url(`/hierarchies/${encodeURIComponent(id)}`),
      body
    );
  }

  /**
   * @description Delete a hierarchy and every node it owns.
   * @param {string} id - the hierarchy id.
   * @return {Observable<{ id: string, removed: boolean }>}
   * @method
   * @memberOf HarnessUiApi
   */
  deleteHierarchy(
    id: string
  ): Observable<{ id: string; removed: boolean }> {
    return this.http.delete<{ id: string; removed: boolean }>(
      this.url(`/hierarchies/${encodeURIComponent(id)}`)
    );
  }

  /**
   * @description Append one child node to a hierarchy.
   * @param {string} id - the hierarchy id.
   * @param {AddAgentHierarchyNodeRequest} body - the node to add.
   * @return {Observable<AgentHierarchyView>}
   * @method
   * @memberOf HarnessUiApi
   */
  addHierarchyNode(
    id: string,
    body: AddAgentHierarchyNodeRequest
  ): Observable<AgentHierarchyView> {
    return this.http.post<AgentHierarchyView>(
      this.url(`/hierarchies/${encodeURIComponent(id)}/nodes`),
      body
    );
  }

  /**
   * @description Patch one hierarchy node's instructions, label, parent, or
   * order.
   * @param {string} id - the hierarchy id.
   * @param {string} nodeId - the node to patch.
   * @param {UpdateAgentHierarchyNodeRequest} body - the fields to change.
   * @return {Observable<AgentHierarchyView>}
   * @method
   * @memberOf HarnessUiApi
   */
  updateHierarchyNode(
    id: string,
    nodeId: string,
    body: UpdateAgentHierarchyNodeRequest
  ): Observable<AgentHierarchyView> {
    return this.http.patch<AgentHierarchyView>(
      this.url(
        `/hierarchies/${encodeURIComponent(id)}/nodes/${encodeURIComponent(
          nodeId
        )}`
      ),
      body
    );
  }

  /**
   * @description Remove a hierarchy node and its entire subtree.
   * @param {string} id - the hierarchy id.
   * @param {string} nodeId - the node to remove.
   * @return {Observable<AgentHierarchyView>}
   * @method
   * @memberOf HarnessUiApi
   */
  removeHierarchyNode(
    id: string,
    nodeId: string
  ): Observable<AgentHierarchyView> {
    return this.http.delete<AgentHierarchyView>(
      this.url(
        `/hierarchies/${encodeURIComponent(id)}/nodes/${encodeURIComponent(
          nodeId
        )}`
      )
    );
  }

  /**
   * @description Apply a new sibling order under one parent.
   * @param {string} id - the hierarchy id.
   * @param {ReorderAgentHierarchyRequest} body - parent and ordered node ids.
   * @return {Observable<AgentHierarchyView>}
   * @method
   * @memberOf HarnessUiApi
   */
  reorderHierarchyNodes(
    id: string,
    body: ReorderAgentHierarchyRequest
  ): Observable<AgentHierarchyView> {
    return this.http.post<AgentHierarchyView>(
      this.url(`/hierarchies/${encodeURIComponent(id)}/nodes/reorder`),
      body
    );
  }

  /**
   * @description Resolve a hierarchy into its runnable tree.
   * @param {string} id - the hierarchy id.
   * @return {Observable<ResolvedAgentHierarchy>}
   * @method
   * @memberOf HarnessUiApi
   */
  resolveHierarchy(id: string): Observable<ResolvedAgentHierarchy> {
    return this.http.get<ResolvedAgentHierarchy>(
      this.url(`/hierarchies/${encodeURIComponent(id)}/resolve`)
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

  /**
   * @description Cancel a workflow run and drive it to a terminal `cancelled`.
   * @summary An idempotent cancel of an already-terminal run reports its
   * existing status instead of failing.
   * @param {string} runId - the run id.
   * @param {string} [reason] - optional human-readable cancel reason.
   * @return {Observable<WorkflowRunCancelResult>}
   * @method
   * @memberOf HarnessUiApi
   */
  cancelWorkflowRun(
    runId: string,
    reason?: string
  ): Observable<WorkflowRunCancelResult> {
    return this.http.post<WorkflowRunCancelResult>(
      this.url(`/workflows/runs/${encodeURIComponent(runId)}/cancel`),
      reason ? { reason } : {}
    );
  }

  /**
   * @description Absolute (or same-origin) URL of a workflow run SSE channel.
   * @param {string} runId - the run id.
   * @return {string}
   * @method
   * @memberOf HarnessUiApi
   */
  workflowRunStreamUrl(runId: string): string {
    return this.url(`/workflows/runs/${encodeURIComponent(runId)}/stream`);
  }

  /**
   * @description Read a run's persisted lifecycle events after a cursor.
   * @summary Backs history replay: opening a past run re-renders its block
   * status, streamed text, and logs from the durable event log.
   * @param {string} runId - the run id.
   * @param {number} [after] - exclusive lower-bound `seq` cursor.
   * @return {Observable<WorkflowRunEvent[]>}
   * @method
   * @memberOf HarnessUiApi
   */
  workflowRunEvents(
    runId: string,
    after?: number
  ): Observable<WorkflowRunEvent[]> {
    return this.http.get<WorkflowRunEvent[]>(
      this.url(`/workflows/runs/${encodeURIComponent(runId)}/events`),
      {
        params:
          typeof after === "number"
            ? new HttpParams().set("after", String(after))
            : new HttpParams(),
      }
    );
  }

  /**
   * @description Open a workflow run's SSE channel and dispatch typed events.
   * @summary Replays persisted events, then follows live frames; resolves when
   * the server completes the stream on a terminal `workflow/run-end` or when the
   * supplied signal aborts.
   * @param {string} runId - the run id.
   * @param {WorkflowRunStreamOptions} options - abort signal and event handlers.
   * @return {Promise<void>} resolves when the stream ends.
   * @method
   * @memberOf HarnessUiApi
   */
  streamWorkflowRun(
    runId: string,
    options: WorkflowRunStreamOptions
  ): Promise<void> {
    return readSseStream(this.workflowRunStreamUrl(runId), {
      signal: options.signal,
      onOpen: options.onOpen,
      onError: options.onError,
      onClose: options.onClose,
      onFrame: (frame) => {
        const event = asWorkflowRunEvent(frame.data);
        if (event) options.onEvent(event);
      },
    });
  }

  // ---- Eval plane -------------------------------------------------------

  /**
   * @description List eval suites, optionally scoped to a project.
   * @param {string|null} [projectId] - restrict to suites owned by this project.
   * @return {Observable<EvalSuiteView[]>}
   * @method
   * @memberOf HarnessUiApi
   */
  evalSuites(projectId?: string | null): Observable<EvalSuiteView[]> {
    return this.http.get<EvalSuiteView[]>(this.url("/evals"), {
      params: withParam(new HttpParams(), "projectId", projectId),
    });
  }

  /**
   * @description Fetch one eval suite by id.
   * @param {string} id - suite id.
   * @return {Observable<EvalSuiteView>}
   * @method
   * @memberOf HarnessUiApi
   */
  evalSuite(id: string): Observable<EvalSuiteView> {
    return this.http.get<EvalSuiteView>(
      this.url(`/evals/${encodeURIComponent(id)}`)
    );
  }

  /**
   * @description Create an eval suite.
   * @param {Object} body - suite fields; `title` is required.
   * @return {Observable<EvalSuiteView>}
   * @method
   * @memberOf HarnessUiApi
   */
  createEvalSuite(body: Partial<EvalSuiteView> & { title: string }): Observable<EvalSuiteView> {
    return this.http.post<EvalSuiteView>(this.url("/evals"), body);
  }

  /**
   * @description Patch mutable fields of an eval suite.
   * @param {string} id - suite id.
   * @param {Object} body - suite fields to change.
   * @return {Observable<EvalSuiteView>}
   * @method
   * @memberOf HarnessUiApi
   */
  updateEvalSuite(id: string, body: Partial<EvalSuiteView>): Observable<EvalSuiteView> {
    return this.http.patch<EvalSuiteView>(
      this.url(`/evals/${encodeURIComponent(id)}`),
      body
    );
  }

  /**
   * @description Delete an eval suite.
   * @param {string} id - suite id.
   * @return {Observable<{removed: boolean}>}
   * @method
   * @memberOf HarnessUiApi
   */
  removeEvalSuite(id: string): Observable<{ removed: boolean }> {
    return this.http.delete<{ removed: boolean }>(
      this.url(`/evals/${encodeURIComponent(id)}`)
    );
  }

  /**
   * @description List the frozen dataset cases bound to a suite.
   * @param {string} id - suite id.
   * @return {Observable<EvalCaseView[]>}
   * @method
   * @memberOf HarnessUiApi
   */
  evalCases(id: string): Observable<EvalCaseView[]> {
    return this.http.get<EvalCaseView[]>(
      this.url(`/evals/${encodeURIComponent(id)}/cases`)
    );
  }

  /**
   * @description List the runs recorded for a suite, newest first.
   * @param {string} id - suite id.
   * @return {Observable<EvalRunView[]>}
   * @method
   * @memberOf HarnessUiApi
   */
  evalRuns(id: string): Observable<EvalRunView[]> {
    return this.http.get<EvalRunView[]>(
      this.url(`/evals/${encodeURIComponent(id)}/runs`)
    );
  }

  /**
   * @description Start a run of the suite.
   * @param {string} id - suite id.
   * @param {EvalRunRequest} [body] - optional model/provider, inline cases, and baseline run.
   * @return {Observable<EvalRunView>}
   * @method
   * @memberOf HarnessUiApi
   */
  runEvalSuite(id: string, body: EvalRunRequest = {}): Observable<EvalRunView> {
    return this.http.post<EvalRunView>(
      this.url(`/evals/${encodeURIComponent(id)}/run`),
      body
    );
  }

  /**
   * @description Fetch one run by id.
   * @param {string} runId - run id.
   * @return {Observable<EvalRunView>}
   * @method
   * @memberOf HarnessUiApi
   */
  evalRun(runId: string): Observable<EvalRunView> {
    return this.http.get<EvalRunView>(
      this.url(`/evals/runs/${encodeURIComponent(runId)}`)
    );
  }

  /**
   * @description Fetch the per-case results for a run.
   * @param {string} runId - run id.
   * @return {Observable<EvalCaseResultView[]>}
   * @method
   * @memberOf HarnessUiApi
   */
  evalRunResults(runId: string): Observable<EvalCaseResultView[]> {
    return this.http.get<EvalCaseResultView[]>(
      this.url(`/evals/runs/${encodeURIComponent(runId)}/results`)
    );
  }

  /**
   * @description Compare prompt variants across the requested models.
   * @param {EvalPromptCompareRequest} body - variants, optional suite/cases, and model ids.
   * @return {Observable<EvalVariantResult[]>}
   * @method
   * @memberOf HarnessUiApi
   */
  comparePromptVariants(
    body: EvalPromptCompareRequest
  ): Observable<EvalVariantResult[]> {
    return this.http.post<EvalVariantResult[]>(
      this.url("/evals/prompt/compare"),
      body
    );
  }

  // ---- Providers, routing and cost -------------------------------------

  /**
   * @description List the configured model providers.
   * @return {Observable<unknown>} the provider catalog as returned by `GET /ai/providers`.
   * @method
   * @memberOf HarnessUiApi
   */
  aiProviders(): Observable<unknown> {
    return this.http.get<unknown>(this.url("/ai/providers"));
  }

  /**
   * @description Read the provider routing configuration.
   * @return {Observable<unknown>} the routing document as returned by `GET /ai/routing`.
   * @method
   * @memberOf HarnessUiApi
   */
  aiRouting(): Observable<unknown> {
    return this.http.get<unknown>(this.url("/ai/routing"));
  }

  /**
   * @description List cost rows, optionally scoped to one session.
   * @param {string|null} [sessionId] - restrict to calls from this session.
   * @return {Observable<HarnessCostRow[]>}
   * @method
   * @memberOf HarnessUiApi
   */
  aiCostRows(sessionId?: string | null): Observable<HarnessCostRow[]> {
    return this.http.get<HarnessCostRow[]>(this.url("/ai/cost"), {
      params: withParam(new HttpParams(), "sessionId", sessionId),
    });
  }

  /**
   * @description List the custom providers from the B4 `/providers` store.
   * @summary Returns persisted provider records (never key material) for the
   * provider-management surface; the plugin catalog read stays on
   * {@link HarnessUiApi.aiProviders}.
   * @return {Observable<HarnessProviderView[]>} the stored providers.
   * @method
   * @memberOf HarnessUiApi
   */
  providerRecords(): Observable<HarnessProviderView[]> {
    return this.http.get<HarnessProviderView[]>(this.url("/providers"));
  }

  /**
   * @description Read the current default provider/model.
   * @return {Observable<HarnessProviderDefault|undefined>} the default selection,
   * or `undefined` when none is set.
   * @method
   * @memberOf HarnessUiApi
   */
  providerDefault(): Observable<HarnessProviderDefault | undefined> {
    return this.http.get<HarnessProviderDefault | undefined>(
      this.url("/providers/default"),
    );
  }

  /**
   * @description Set the global default provider/model.
   * @param {Object} body - the target `provider` id and optional `model` id.
   * @param {string} body.provider - provider id to make the default.
   * @param {string} [body.model] - model id; the server picks when omitted.
   * @return {Observable<HarnessProviderDefault>} the persisted default selection.
   * @method
   * @memberOf HarnessUiApi
   */
  setProviderDefault(body: {
    provider: string;
    model?: string;
  }): Observable<HarnessProviderDefault> {
    return this.http.put<HarnessProviderDefault>(
      this.url("/providers/default"),
      body,
    );
  }

  /**
   * @description Create a custom provider.
   * @param {HarnessProviderWriteRequest} body - provider id, base URL, models
   * and optional `credentialRef` (a secret-store reference, never a key).
   * @return {Observable<HarnessProviderView>} the created provider.
   * @method
   * @memberOf HarnessUiApi
   */
  createProvider(
    body: HarnessProviderWriteRequest,
  ): Observable<HarnessProviderView> {
    return this.http.post<HarnessProviderView>(this.url("/providers"), body);
  }

  /**
   * @description Update an existing provider.
   * @param {string} id - provider id, URL-encoded in the path.
   * @param {HarnessProviderUpdateRequest} body - fields to change; omitted
   * fields are preserved, including an omitted `credentialRef`.
   * @return {Observable<HarnessProviderView>} the updated provider.
   * @method
   * @memberOf HarnessUiApi
   */
  updateProvider(
    id: string,
    body: HarnessProviderUpdateRequest,
  ): Observable<HarnessProviderView> {
    return this.http.put<HarnessProviderView>(
      this.url(`/providers/${encodeURIComponent(id)}`),
      body,
    );
  }

  /**
   * @description Persist provider-specific settings values.
   * @param {string} id - provider id, URL-encoded in the path.
   * @param {Record<string, unknown>} values - setting values keyed by field; the
   * request wraps them as `{ providerId, values }`.
   * @return {Observable<HarnessProviderView>} the updated provider.
   * @method
   * @memberOf HarnessUiApi
   */
  saveProviderSettings(
    id: string,
    values: Record<string, unknown>,
  ): Observable<HarnessProviderView> {
    return this.http.put<HarnessProviderView>(
      this.url(`/providers/${encodeURIComponent(id)}/settings`),
      { providerId: id, values },
    );
  }

  /**
   * @description Remove a provider.
   * @param {string} id - provider id, URL-encoded in the path.
   * @return {Observable<HarnessProviderRemovalResult>} the deletion result,
   * including the sessions pinned to the provider that will fall back to the
   * default.
   * @method
   * @memberOf HarnessUiApi
   */
  removeProvider(id: string): Observable<HarnessProviderRemovalResult> {
    return this.http.delete<HarnessProviderRemovalResult>(
      this.url(`/providers/${encodeURIComponent(id)}`),
    );
  }

  /**
   * @description Probe a provider connection without exposing key material.
   * @param {string} id - provider id, URL-encoded in the path.
   * @return {Observable<HarnessProviderConnectionTestResult>} the secret-safe
   * test outcome (latency, model count, redacted reason, timeout flag).
   * @method
   * @memberOf HarnessUiApi
   */
  testProvider(
    id: string,
  ): Observable<HarnessProviderConnectionTestResult> {
    return this.http.post<HarnessProviderConnectionTestResult>(
      this.url(`/providers/${encodeURIComponent(id)}/test`),
      {},
    );
  }

  /**
   * @description List the discovered memory-backed skills from the B6 store.
   * @summary Reads the `memory` plugin's `GET /memory/skills` catalogue. The
   * plugin is disabled ⇒ this route is unmounted and the request 404s; the host
   * gates the management surface on `isPluginEnabled("memory")` before calling.
   * @return {Observable<HarnessMemorySkillView[]>} the skill catalogue.
   * @method
   * @memberOf HarnessUiApi
   */
  memorySkills(): Observable<HarnessMemorySkillView[]> {
    return this.http.get<HarnessMemorySkillView[]>(this.url("/memory/skills"));
  }

  /**
   * @description List the writable discovery links a rewrite must update.
   * @return {Observable<HarnessMemoryDiscoveryLink[]>} the discovery links.
   * @method
   * @memberOf HarnessUiApi
   */
  memorySkillLinks(): Observable<HarnessMemoryDiscoveryLink[]> {
    return this.http.get<HarnessMemoryDiscoveryLink[]>(
      this.url("/memory/skills/links"),
    );
  }

  /**
   * @description Read the reversible ledger for one skill.
   * @param {string} id - skill id, URL-encoded in the path.
   * @return {Observable<HarnessMemoryHistoryEntry[]>} the ledger entries.
   * @method
   * @memberOf HarnessUiApi
   */
  memorySkillHistory(id: string): Observable<HarnessMemoryHistoryEntry[]> {
    return this.http.get<HarnessMemoryHistoryEntry[]>(
      this.url(`/memory/skills/${encodeURIComponent(id)}/history`),
    );
  }

  /**
   * @description Ask the plugin for the authoritative rename preview.
   * @param {string} id - skill id, URL-encoded in the path.
   * @param {HarnessMemoryRenameDraft} body - the proposed name.
   * @return {Observable<HarnessMemoryPreview>} the preview.
   * @method
   * @memberOf HarnessUiApi
   */
  previewMemorySkillRename(
    id: string,
    body: HarnessMemoryRenameDraft,
  ): Observable<HarnessMemoryPreview> {
    return this.http.post<HarnessMemoryPreview>(
      this.url(`/memory/skills/${encodeURIComponent(id)}/rename/preview`),
      body,
    );
  }

  /**
   * @description Apply a confirmed skill rename.
   * @param {HarnessMemoryApplyRequest} body - target, confirmations, rewrites.
   * @return {Observable<HarnessMemorySkillView>} the renamed skill.
   * @method
   * @memberOf HarnessUiApi
   */
  renameMemorySkill(
    body: HarnessMemoryApplyRequest,
  ): Observable<HarnessMemorySkillView> {
    const id = body.targetSkillId;
    return this.http.post<HarnessMemorySkillView>(
      this.url(`/memory/skills/${encodeURIComponent(id)}/rename`),
      body,
    );
  }

  /**
   * @description Ask the plugin for the authoritative merge preview.
   * @param {HarnessMemoryMergeDraft} body - target and source ids.
   * @return {Observable<HarnessMemoryPreview>} the preview.
   * @method
   * @memberOf HarnessUiApi
   */
  previewMemorySkillMerge(
    body: HarnessMemoryMergeDraft,
  ): Observable<HarnessMemoryPreview> {
    return this.http.post<HarnessMemoryPreview>(
      this.url("/memory/skills/merge/preview"),
      body,
    );
  }

  /**
   * @description Apply a confirmed skill merge.
   * @param {HarnessMemoryApplyRequest} body - target, sources, confirmations.
   * @return {Observable<HarnessMemorySkillView>} the surviving skill.
   * @method
   * @memberOf HarnessUiApi
   */
  mergeMemorySkills(
    body: HarnessMemoryApplyRequest,
  ): Observable<HarnessMemorySkillView> {
    return this.http.post<HarnessMemorySkillView>(
      this.url("/memory/skills/merge"),
      body,
    );
  }

  /**
   * @description Read the custom-root and evolution settings.
   * @return {Observable<HarnessMemorySkillSettings>} the settings.
   * @method
   * @memberOf HarnessUiApi
   */
  memorySkillSettings(): Observable<HarnessMemorySkillSettings> {
    return this.http.get<HarnessMemorySkillSettings>(
      this.url("/memory/skills/settings"),
    );
  }

  /**
   * @description Persist a custom-root / evolution patch.
   * @param {HarnessMemorySkillSettingsUpdate} body - the settings patch.
   * @return {Observable<HarnessMemorySkillSettings>} the saved settings.
   * @method
   * @memberOf HarnessUiApi
   */
  saveMemorySkillSettings(
    body: HarnessMemorySkillSettingsUpdate,
  ): Observable<HarnessMemorySkillSettings> {
    return this.http.put<HarnessMemorySkillSettings>(
      this.url("/memory/skills/settings"),
      body,
    );
  }

  /**
   * @description Re-run skill discovery after a rename or merge.
   * @return {Observable<HarnessMemorySkillView[]>} the refreshed catalogue.
   * @method
   * @memberOf HarnessUiApi
   */
  discoverMemorySkills(): Observable<HarnessMemorySkillView[]> {
    return this.http.post<HarnessMemorySkillView[]>(
      this.url("/memory/skills/discover"),
      {},
    );
  }

  /**
   * @description Reverse a recorded rename or merge from the ledger.
   * @param {string} entryId - ledger entry id, URL-encoded in the path.
   * @return {Observable<HarnessMemorySkillView[]>} the restored catalogue.
   * @method
   * @memberOf HarnessUiApi
   */
  undoMemorySkillChange(
    entryId: string,
  ): Observable<HarnessMemorySkillView[]> {
    return this.http.post<HarnessMemorySkillView[]>(
      this.url(`/memory/skills/history/${encodeURIComponent(entryId)}/undo`),
      {},
    );
  }
}

/**
 * @description Coerce a streamed SSE data payload into a {@link WorkflowRunEvent}.
 * @summary Returns `undefined` unless the payload carries the run id, workflow
 * id, numeric sequence, and string event type that identify a workflow frame.
 * @param {Record<string, unknown>} data - the parsed SSE `data` object.
 * @return {WorkflowRunEvent|undefined} the typed event, or `undefined`.
 * @function asWorkflowRunEvent
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export function asWorkflowRunEvent(
  data: Record<string, unknown>
): WorkflowRunEvent | undefined {
  if (
    typeof data["runId"] !== "string" ||
    typeof data["workflowId"] !== "string" ||
    typeof data["seq"] !== "number" ||
    typeof data["type"] !== "string"
  ) {
    return undefined;
  }
  return {
    runId: data["runId"],
    workflowId: data["workflowId"],
    seq: data["seq"],
    type: data["type"] as WorkflowRunEvent["type"],
    ...(typeof data["blockId"] === "string"
      ? { blockId: data["blockId"] }
      : {}),
    ...(typeof data["status"] === "string" ? { status: data["status"] } : {}),
    payload:
      data["payload"] && typeof data["payload"] === "object"
        ? (data["payload"] as Record<string, unknown>)
        : {},
    ts: typeof data["ts"] === "number" ? data["ts"] : Date.now(),
  };
}
