import { readFileSync } from "node:fs";
import { join } from "node:path";

import {
  Component,
  EventEmitter,
  Input,
  Output,
  Provider,
  Type,
} from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { ActivatedRoute, Router, convertToParamMap } from "@angular/router";
import { TranslateService } from "@ngx-translate/core";
import axe from "axe-core";
import { of } from "rxjs";
import type { Observable } from "rxjs";
import { vi } from "vitest";
import type { Mock } from "vitest";

import { HarnessUiApi } from "@decaf-ts/for-angular/harness-ui";
import type {
  AgentProfileVersionView,
  AgentProfileView,
  AgentTestBenchResult,
  BoardColumnView,
  BoardIntakeResult,
  BoardSourceDescriptor,
  BoardView,
  CycleReport,
  ProjectView,
  TaskGraphView,
  TaskPriority,
  TaskStatus,
  TaskView,
  WorkspaceDirectoryResult,
  WorkflowBlock,
  WorkflowDocument,
  WorkflowRunView,
  WorkflowValidationIssue,
  WorkflowVersionView,
  WorkflowView,
  WorkspaceFileText,
  WorkspaceView,
} from "../api/types";

/**
 * Test-only harness helpers for the `@decaf-ts/for-angular/harness-ui`
 * secondary entrypoint.
 *
 * Everything here exists to keep the component specs deterministic: a
 * synchronous `HarnessUiApi` fake, a key-returning translation stub (no
 * network loader), component stubs for the CodeMirror/Ionic children of the
 * workspaces screen, and a thin `axe-core` wrapper that only runs the WCAG
 * A/AA tags (component-level tests cannot satisfy page-level landmark
 * best-practice rules).
 */

const NOW = 1700000000000;

export type HarnessApiMethod =
  | "board"
  | "boardSources"
  | "boardIntake"
  | "tasks"
  | "createTask"
  | "updateTask"
  | "transitionTask"
  | "decomposeTask"
  | "taskDependencies"
  | "setTaskDependencies"
  | "graph"
  | "validateGraph"
  | "projects"
  | "project"
  | "createProject"
  | "updateProject"
  | "workspaces"
  | "workspaceFiles"
  | "workspaceFile"
  | "agents"
  | "agent"
  | "createAgent"
  | "updateAgent"
  | "publishAgent"
  | "agentVersions"
  | "testAgent"
  | "workflows"
  | "workflow"
  | "createWorkflow"
  | "updateWorkflow"
  | "deleteWorkflow"
  | "validateWorkflowDocument"
  | "publishWorkflow"
  | "workflowVersions"
  | "runWorkflow"
  | "workflowRuns"
  | "workflowRun"
  | "resumeWorkflowRun";

export type FakeHarnessApi = Record<HarnessApiMethod, Mock>;

/**
 * Translation stub: returns the key itself, with any interpolation params
 * appended in a stable `key param=value` shape. That keeps every rendered
 * label non-empty for axe while remaining fully deterministic.
 */
export function createTranslateStub(): {
  instant: Mock;
  get: Mock;
  getCurrentLang: () => string;
  getFallbackLang: () => string;
  onLangChange: Observable<unknown>;
  onTranslationChange: Observable<unknown>;
  onDefaultLangChange: Observable<unknown>;
  onFallbackLangChange: Observable<unknown>;
} {
  return {
    instant: vi.fn((key: string, params?: Record<string, unknown>) => {
      if (!key) return key;
      if (!params) return key;
      const rendered = Object.keys(params)
        .sort()
        .map((name) => `${name}=${String(params[name])}`)
        .join(" ");
      return rendered ? `${key} ${rendered}` : key;
    }),
    get: vi.fn((key: string) => of(key)),
    getCurrentLang: () => "en",
    getFallbackLang: () => "en",
    // DcfTranslatePipe subscribes to these in its constructor; ngx-translate's
    // own pipe reads getFallbackLang on default-lang events.
    onLangChange: of({ lang: "en" }),
    onTranslationChange: of({}),
    onDefaultLangChange: of({}),
    onFallbackLangChange: of({}),
  };
}

export function taskView(
  overrides: Partial<TaskView> & { id: string; title: string; status: TaskStatus }
): TaskView {
  return {
    description: undefined,
    priority: "medium" as TaskPriority,
    projectId: undefined,
    parentId: undefined,
    assignee: undefined,
    source: "local",
    externalId: undefined,
    externalUrl: undefined,
    branch: undefined,
    order: 0,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

export function boardColumn(
  id: string,
  statuses: TaskStatus[],
  tasks: TaskView[] = []
): BoardColumnView {
  return { id, title: id, statuses, tasks };
}

export function boardView(
  columns: BoardColumnView[] = [],
  sources: BoardSourceDescriptor[] = []
): BoardView {
  return { columns, sources };
}

export function graphView(
  overrides: Partial<TaskGraphView> = {}
): TaskGraphView {
  return {
    nodes: [],
    edges: [],
    order: [],
    ...overrides,
  };
}

export function projectView(
  overrides: Partial<ProjectView> & { id: string; name: string; key: string }
): ProjectView {
  return {
    description: undefined,
    workspaceId: undefined,
    defaultBranch: undefined,
    visibility: "team",
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

export function workspaceView(
  overrides: Partial<WorkspaceView> & { workspaceId: string }
): WorkspaceView {
  return {
    path: `/workspaces/${overrides.workspaceId}`,
    title: overrides.workspaceId,
    sessionIds: [],
    createdAt: new Date(NOW).toISOString(),
    updatedAt: new Date(NOW).toISOString(),
    ...overrides,
  };
}

export function directoryResult(
  overrides: Partial<WorkspaceDirectoryResult> = {}
): WorkspaceDirectoryResult {
  return {
    path: ".",
    depth: 1,
    entries: [],
    truncated: false,
    ...overrides,
  };
}

export function fileText(
  overrides: Partial<WorkspaceFileText> = {}
): WorkspaceFileText {
  return {
    path: "README.md",
    offset: 0,
    limit: 4000,
    lines: 1,
    text: "hello",
    eof: true,
    truncated: false,
    totalLines: 1,
    totalBytes: 5,
    ...overrides,
  };
}

/**
 * @description a fake {@link AgentProfileView} for specs.
 * @summary Merges `overrides` onto a minimal profile; `id` and `name` are required.
 * @returns {AgentProfileView}
 * @function agentProfileView
 */
export function agentProfileView(
  overrides: Partial<AgentProfileView> & { id: string; name: string }
): AgentProfileView {
  return {
    description: undefined,
    persona: "",
    provider: undefined,
    model: "mock-model",
    cheapModel: undefined,
    fallbackModel: undefined,
    tools: [],
    memory: undefined,
    handoff: undefined,
    settings: undefined,
    revision: 0,
    publishedRevision: undefined,
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: undefined,
    ...overrides,
  };
}

/**
 * @description a fake {@link AgentProfileVersionView} for specs.
 * @summary Merges `overrides` onto a snapshot with a fixed content hash.
 * @returns {AgentProfileVersionView}
 * @function agentProfileVersion
 */
export function agentProfileVersion(
  overrides: Partial<AgentProfileVersionView> & {
    id: string;
    agentProfileId: string;
    revision: number;
  }
): AgentProfileVersionView {
  return {
    contentHash: "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
    snapshot: {
      name: "Agent",
      persona: "",
      model: "mock-model",
      tools: [],
    },
    createdAt: NOW,
    ...overrides,
  };
}

/**
 * @description a fake {@link AgentTestBenchResult} for specs.
 * @summary Merges `overrides` onto a minimal test-bench result.
 * @returns {AgentTestBenchResult}
 * @function agentTestBenchResult
 */
export function agentTestBenchResult(
  overrides: Partial<AgentTestBenchResult> = {}
): AgentTestBenchResult {
  return {
    agentProfileId: "agent-1",
    provider: "mock",
    model: "mock-model",
    output: "bench output",
    inputTokens: 10,
    outputTokens: 5,
    totalCost: 0.001,
    currency: "USD",
    ...overrides,
  };
}

/**
 * @description a fake {@link WorkflowView.mix} block composition.
 * @summary Merges `overrides` onto a zeroed per-kind count map.
 * @returns {BlockMix}
 * @function blockMix
 */
export function blockMix(
  overrides: Partial<WorkflowView["mix"]> = {}
): WorkflowView["mix"] {
  return {
    badge: "deterministic",
    deterministic: 0,
    llm: 0,
    control: 0,
    total: 0,
    counts: {
      trigger: 0,
      llm: 0,
      agent: 0,
      human: 0,
      command: 0,
      branch: 0,
      parallel: 0,
      merge: 0,
      notify: 0,
    },
    ...overrides,
  };
}

/**
 * @description a fake {@link WorkflowBlock} for specs.
 * @summary Returns `{ id, kind, label: id }` merged with `overrides`.
 * @returns {WorkflowBlock}
 * @function workflowBlock
 */
export function workflowBlock(
  id: string,
  kind: WorkflowBlock["kind"],
  overrides: Partial<WorkflowBlock> = {}
): WorkflowBlock {
  return { id, kind, label: id, ...overrides };
}

/**
 * @description a fake {@link WorkflowView} for specs.
 * @summary Merges `overrides` onto a view with a single-trigger document; `id` and `name` are required.
 * @returns {WorkflowView}
 * @function workflowView
 */
export function workflowView(
  overrides: Partial<WorkflowView> & { id: string; name: string }
): WorkflowView {
  const document: WorkflowDocument = overrides.document ?? {
    nodes: [workflowBlock("trigger-1", "trigger")],
    edges: [],
    entry: "trigger-1",
  };
  return {
    description: undefined,
    projectId: undefined,
    revision: 0,
    publishedRevision: undefined,
    document,
    mix: blockMix({ total: document.nodes.length }),
    badge: "deterministic",
    valid: true,
    issues: [],
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: undefined,
    ...overrides,
  };
}

/**
 * @description a fake {@link WorkflowVersionView} for specs.
 * @summary Merges `overrides` onto a published snapshot with a fixed content hash.
 * @returns {WorkflowVersionView}
 * @function workflowVersion
 */
export function workflowVersion(
  overrides: Partial<WorkflowVersionView> & {
    id: string;
    workflowId: string;
    revision: number;
  }
): WorkflowVersionView {
  return {
    contentHash: "abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789",
    document: {
      nodes: [workflowBlock("trigger-1", "trigger")],
      edges: [],
      entry: "trigger-1",
    },
    mix: blockMix(),
    badge: "deterministic",
    createdAt: NOW,
    ...overrides,
  };
}

/**
 * @description a fake {@link WorkflowRunView} for specs.
 * @summary Merges `overrides` onto a succeeded run; `id` and `workflowId` are required.
 * @returns {WorkflowRunView}
 * @function workflowRunView
 */
export function workflowRunView(
  overrides: Partial<WorkflowRunView> & { id: string; workflowId: string }
): WorkflowRunView {
  return {
    workflowRevision: 0,
    status: "succeeded",
    input: "",
    results: [],
    costByBlock: {},
    totalCost: 0,
    totalTokens: 0,
    currency: "USD",
    startedAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

/**
 * @description a fake workflow validation response for specs.
 * @summary Defaults to `{ valid: true, issues: [] }` and accepts overrides.
 * @returns {object}
 * @function workflowValidation
 */
export function workflowValidation(
  overrides: {
    valid?: boolean;
    issues?: WorkflowValidationIssue[];
  } = {}
): { valid: boolean; issues: WorkflowValidationIssue[] } {
  return { valid: overrides.valid ?? true, issues: overrides.issues ?? [] };
}

/**
 * Builds a fully stubbed `HarnessUiApi`. Every method returns a synchronous
 * `of(...)` empty value unless the caller overrides it, so no test reaches the
 * network and no observable timing is involved.
 */
export function createFakeHarnessApi(
  overrides: Partial<Record<HarnessApiMethod, Mock>> = {}
): FakeHarnessApi {
  const intake: BoardIntakeResult = { sourceId: "src", imported: [], skipped: 0 };
  const cycle: CycleReport = { hasCycle: false, cycle: [] };

  const base: FakeHarnessApi = {
    board: vi.fn(() => of(boardView())),
    boardSources: vi.fn(() => of([])),
    boardIntake: vi.fn(() => of(intake)),
    tasks: vi.fn(() => of([])),
    createTask: vi.fn(() => of(taskView({ id: "created", title: "Created", status: "todo" }))),
    updateTask: vi.fn(() => of(taskView({ id: "updated", title: "Updated", status: "todo" }))),
    transitionTask: vi.fn(() => of(taskView({ id: "transitioned", title: "Transitioned", status: "todo" }))),
    decomposeTask: vi.fn(() => of([])),
    taskDependencies: vi.fn(() => of([])),
    setTaskDependencies: vi.fn(() => of([])),
    graph: vi.fn(() => of(graphView())),
    validateGraph: vi.fn(() => of(cycle)),
    projects: vi.fn(() => of([])),
    project: vi.fn(() => of(projectView({ id: "p1", name: "Project", key: "PRJ" }))),
    createProject: vi.fn(() => of(projectView({ id: "p1", name: "Project", key: "PRJ" }))),
    updateProject: vi.fn(() => of(projectView({ id: "p1", name: "Project", key: "PRJ" }))),
    workspaces: vi.fn(() => of([])),
    workspaceFiles: vi.fn(() => of(directoryResult())),
    workspaceFile: vi.fn(() => of(fileText())),
    agents: vi.fn(() => of([])),
    agent: vi.fn(() => of(agentProfileView({ id: "agent-1", name: "Agent" }))),
    createAgent: vi.fn(() =>
      of(agentProfileView({ id: "agent-1", name: "Agent" }))
    ),
    updateAgent: vi.fn(() =>
      of(agentProfileView({ id: "agent-1", name: "Agent" }))
    ),
    publishAgent: vi.fn(() =>
      of(agentProfileVersion({ id: "agent-1", agentProfileId: "agent-1", revision: 1 }))
    ),
    agentVersions: vi.fn(() => of([])),
    testAgent: vi.fn(() => of(agentTestBenchResult())),
    workflows: vi.fn(() => of([])),
    workflow: vi.fn(() => of(workflowView({ id: "wf-1", name: "Workflow" }))),
    createWorkflow: vi.fn(() =>
      of(workflowView({ id: "wf-1", name: "Workflow" }))
    ),
    updateWorkflow: vi.fn(() =>
      of(workflowView({ id: "wf-1", name: "Workflow" }))
    ),
    deleteWorkflow: vi.fn(() => of({ removed: true })),
    validateWorkflowDocument: vi.fn(() => of(workflowValidation())),
    publishWorkflow: vi.fn(() =>
      of(workflowVersion({ id: "wf-1:v1", workflowId: "wf-1", revision: 1 }))
    ),
    workflowVersions: vi.fn(() => of([])),
    runWorkflow: vi.fn(() =>
      of(workflowRunView({ id: "run-1", workflowId: "wf-1" }))
    ),
    workflowRuns: vi.fn(() => of([])),
    workflowRun: vi.fn(() =>
      of(workflowRunView({ id: "run-1", workflowId: "wf-1" }))
    ),
    resumeWorkflowRun: vi.fn(() =>
      of(workflowRunView({ id: "run-1", workflowId: "wf-1" }))
    ),
  };

  for (const [method, override] of Object.entries(overrides)) {
    if (!override) continue;
    (base as unknown as Record<string, Mock>)[method] = override;
  }

  return base;
}

export function harnessTestProviders(api: FakeHarnessApi): Provider[] {
  // Components reachable from the harness pages inject NgxRouterService,
  // which requires Router and ActivatedRoute; provide inert stand-ins.
  const routeStub = {
    snapshot: {
      params: {},
      queryParams: {},
      paramMap: convertToParamMap({}),
      queryParamMap: convertToParamMap({}),
    },
  };
  const routerStub = {
    url: "/",
    events: of(),
    currentNavigation: (): null => null,
    getCurrentNavigation: (): null => null,
  };
  return [
    { provide: Router, useValue: routerStub },
    { provide: ActivatedRoute, useValue: routeStub },
    { provide: HarnessUiApi, useValue: api },
    { provide: TranslateService, useValue: createTranslateStub() },
  ];
}

export function mountHarness<T>(
  type: Type<T>,
  inputs: Record<string, unknown> = {}
): ComponentFixture<T> {
  const fixture = TestBed.createComponent(type);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

export function harnessRoot<T>(fixture: ComponentFixture<T>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

/**
 * Flushes the microtask that Angular 21's signal/`ngModel` pipeline schedules
 * and runs one more change detection. TestBed-based component specs that read
 * `ngModel`-bound DOM values or subscribe-then-render status text need this
 * after mounting or dispatching an event.
 */
export async function settleFixture<T>(
  fixture: ComponentFixture<T>
): Promise<void> {
  await fixture.whenStable();
  await Promise.resolve();
  fixture.detectChanges();
}

export function normalizeText(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

/**
 * Reads a component's declared source (including its inline `styles` block).
 *
 * jsdom does not apply Angular's emulated-encapsulation stylesheet to the
 * rendered tree and the jest preset drops inline `styles` from the compiled
 * component definition, so specs that need to assert a visual contract which
 * cannot be measured in jsdom (dash patterns, minimum heights, font floors)
 * read the component source instead of `getComputedStyle`.
 *
 * @param relativePath - repository-relative path to the `.component.ts` file.
 */
export function componentStyles(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), "utf8");
}

export function buttonByText<T>(
  fixture: ComponentFixture<T>,
  text: string
): HTMLButtonElement | null {
  return (
    Array.from(
      harnessRoot(fixture).querySelectorAll("button")
    ) as HTMLButtonElement[]
  ).find((button) => normalizeText(button.textContent) === text) ?? null;
}

/**
 * Runs the WCAG A/AA axe rules against the mounted component and asserts there
 * are no violations. `color-contrast` is disabled because jsdom cannot resolve
 * computed colours; every other accessibility rule relevant to a component is
 * exercised for real.
 */
export async function expectNoAxeViolations(host: HTMLElement): Promise<void> {
  const attached = !document.body.contains(host);
  if (attached) document.body.appendChild(host);
  try {
    const results = await axe.run(host, {
      runOnly: {
        type: "tag",
        values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
      },
      rules: { "color-contrast": { enabled: false } },
    });
    const violations = results.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      nodes: violation.nodes.map((node) => node.target),
    }));
    expect(violations).toEqual([]);
  } finally {
    if (attached) host.remove();
  }
}

/** Lightweight stand-in for the CodeMirror-backed editor. */
@Component({
  selector: "app-code-editor",
  standalone: true,
  template: `<pre class="stub-code-editor" [attr.aria-label]="ariaLabel">{{ code }}</pre>`,
})
export class StubCodeEditorComponent {
  @Input() mode = "code";
  @Input() code = "";
  @Input() ariaLabel: string | null = null;
  @Input() placeholder: string | null = null;
}

/** Lightweight stand-in for the Ionic terminal surface. */
@Component({
  selector: "ngx-decaf-terminal-surface",
  standalone: true,
  template: `<div
    class="stub-terminal"
    role="log"
    [attr.aria-label]="title"
    [attr.aria-disabled]="disabled"
  >{{ title }}</div>`,
})
export class StubTerminalSurfaceComponent {
  @Input() interactions: unknown[] = [];
  @Input() title = "";
  @Input() disabled = false;
}

/**
 * Lightweight stand-in for `ngx-decaf-kanban-board` used only where the real CDK
 * drag-drop surface is irrelevant to the page shell under test.
 */
@Component({
  selector: "ngx-decaf-kanban-board",
  standalone: true,
  template: `
    <div
      class="stub-kanban"
      [attr.aria-busy]="loading"
      [attr.aria-label]="label"
    >
      @if (loading) {
        <p class="stub-kanban__loading" role="status">{{ loadingMessage }}</p>
      } @else if (!items.length) {
        <p class="stub-kanban__empty" role="status">{{ emptyMessage }}</p>
      } @else {
        <ul class="stub-kanban__items" role="list">
          @for (item of items; track $index) {
            <li class="stub-kanban__item">
              <button type="button" class="stub-kanban__card" (click)="select(item)">
                {{ titleOf(item) }}
              </button>
            </li>
          }
        </ul>
      }
    </div>
  `,
})
export class StubKanbanBoardComponent {
  @Input() items: TaskView[] = [];
  @Input() config: { title?: (task: TaskView) => string } | null = null;
  @Input() selectedId: string | null = null;
  @Input() loading = false;
  @Input() disabled = false;
  @Input() emptyMessage = "";
  @Input() loadingMessage = "";
  @Input() label = "";
  @Output() taskSelected = new EventEmitter<{ task: TaskView }>();
  @Output() selectionCleared = new EventEmitter<void>();
  @Output() taskMoved = new EventEmitter<unknown>();
  @Output() taskMoveRejected = new EventEmitter<unknown>();

  titleOf(item: TaskView): string {
    return this.config?.title?.(item) ?? item.title;
  }

  select(item: TaskView): void {
    this.taskSelected.emit({ task: item });
  }
}
