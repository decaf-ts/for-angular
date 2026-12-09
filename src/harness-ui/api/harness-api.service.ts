import { HttpClient, HttpParams } from "@angular/common/http";
import { Injectable, InjectionToken, inject } from "@angular/core";
import { Observable } from "rxjs";
import type {
  BoardIntakeResult,
  BoardSourceDescriptor,
  BoardView,
  CreateProjectRequest,
  CreateTaskRequest,
  CycleReport,
  ProjectView,
  TaskGraphEdge,
  TaskGraphView,
  TaskStatus,
  TaskView,
  UpdateProjectRequest,
  UpdateTaskRequest,
  WorkspaceDirectoryResult,
  WorkspaceFileText,
  WorkspaceView,
} from "./types";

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
 * @summary Wraps the board, task, graph, project, and workspace endpoints
 * exposed by the harness server, returning typed RxJS observables. Grouped
 * accessors: `board*` for the kanban and source intake, `tasks*`/`transitionTask`
 * / `decomposeTask` / `*TaskDependencies` for the task engine, `graph` /
 * `validateGraph` for the DAG projection, `projects*` for project CRUD, and
 * `workspaces`/`workspaceFiles`/`workspaceFile` for read-only workspace
 * browsing. The base URL comes from {@link HARNESS_UI_API_BASE}.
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
}
