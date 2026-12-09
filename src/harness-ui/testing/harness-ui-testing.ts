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
import { TranslateService } from "@ngx-translate/core";
import axe from "axe-core";
import { of } from "rxjs";

import { HarnessUiApi } from "@decaf-ts/for-angular/harness-ui";
import type {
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
  | "workspaceFile";

export type FakeHarnessApi = Record<HarnessApiMethod, jest.Mock>;

/**
 * Translation stub: returns the key itself, with any interpolation params
 * appended in a stable `key param=value` shape. That keeps every rendered
 * label non-empty for axe while remaining fully deterministic.
 */
export function createTranslateStub(): { instant: jest.Mock } {
  return {
    instant: jest.fn((key: string, params?: Record<string, unknown>) => {
      if (!key) return key;
      if (!params) return key;
      const rendered = Object.keys(params)
        .sort()
        .map((name) => `${name}=${String(params[name])}`)
        .join(" ");
      return rendered ? `${key} ${rendered}` : key;
    }),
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
 * Builds a fully stubbed `HarnessUiApi`. Every method returns a synchronous
 * `of(...)` empty value unless the caller overrides it, so no test reaches the
 * network and no observable timing is involved.
 */
export function createFakeHarnessApi(
  overrides: Partial<Record<HarnessApiMethod, jest.Mock>> = {}
): FakeHarnessApi {
  const intake: BoardIntakeResult = { sourceId: "src", imported: [], skipped: 0 };
  const cycle: CycleReport = { hasCycle: false, cycle: [] };

  const base: FakeHarnessApi = {
    board: jest.fn(() => of(boardView())),
    boardSources: jest.fn(() => of([])),
    boardIntake: jest.fn(() => of(intake)),
    tasks: jest.fn(() => of([])),
    createTask: jest.fn(() => of(taskView({ id: "created", title: "Created", status: "todo" }))),
    updateTask: jest.fn(() => of(taskView({ id: "updated", title: "Updated", status: "todo" }))),
    transitionTask: jest.fn(() => of(taskView({ id: "transitioned", title: "Transitioned", status: "todo" }))),
    decomposeTask: jest.fn(() => of([])),
    taskDependencies: jest.fn(() => of([])),
    setTaskDependencies: jest.fn(() => of([])),
    graph: jest.fn(() => of(graphView())),
    validateGraph: jest.fn(() => of(cycle)),
    projects: jest.fn(() => of([])),
    project: jest.fn(() => of(projectView({ id: "p1", name: "Project", key: "PRJ" }))),
    createProject: jest.fn(() => of(projectView({ id: "p1", name: "Project", key: "PRJ" }))),
    updateProject: jest.fn(() => of(projectView({ id: "p1", name: "Project", key: "PRJ" }))),
    workspaces: jest.fn(() => of([])),
    workspaceFiles: jest.fn(() => of(directoryResult())),
    workspaceFile: jest.fn(() => of(fileText())),
  };

  for (const [method, override] of Object.entries(overrides)) {
    if (!override) continue;
    (base as unknown as Record<string, jest.Mock>)[method] = override;
  }

  return base;
}

export function harnessTestProviders(api: FakeHarnessApi): Provider[] {
  return [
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
 * Lightweight stand-in for `decaf-kanban-board` used only where the real CDK
 * drag-drop surface is irrelevant to the page shell under test.
 */
@Component({
  selector: "decaf-kanban-board",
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
