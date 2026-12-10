import { ComponentFixture, TestBed } from "@angular/core/testing";
import { Subject, of, throwError } from "rxjs";

import { HarnessBoardPage } from "@decaf-ts/for-angular/harness-ui";
import type { TaskView } from "../api/types";
import {
  boardColumn,
  boardView,
  buttonByText,
  createFakeHarnessApi,
  expectNoAxeViolations,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
  taskView,
} from "../testing/harness-ui-testing";

function runTask(status: TaskView["status"]): TaskView {
  return taskView({ id: "t1", title: "Ship the board", status });
}

function viewFor(task: TaskView) {
  return boardView([boardColumn(task.status, [task.status], [task])]);
}

describe("HarnessBoardPage", () => {
  let api: ReturnType<typeof createFakeHarnessApi>;

  beforeEach(() => {
    api = createFakeHarnessApi();
    TestBed.configureTestingModule({
      imports: [HarnessBoardPage],
      providers: harnessTestProviders(api),
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(): ComponentFixture<HarnessBoardPage> {
    const fixture = mountHarness(HarnessBoardPage, {});
    // Second pass: the impure translate pipe feeds kanban inputs whose rendered
    // state settles only after the child's own change detection.
    fixture.detectChanges();
    return fixture;
  }

  it("renders the loading state while the board request is in flight", () => {
    const pending = new Subject<never>();
    api.board.mockReturnValue(pending.asObservable());

    const fixture = mount();
    const root = harnessRoot(fixture);
    const section = root.querySelector(".harness-board") as HTMLElement;

    expect(fixture.componentInstance.loading()).toBe(true);
    expect(section.getAttribute("aria-busy")).toBe("true");
    // The kanban renders the loading text twice (spinner label + visible span);
    // assert the visible span's own text.
    expect(
      normalizeText(
        root.querySelector(".dcf-kanban-state-loading > span")?.textContent
      )
    ).toBe("harness.board.loading");
    expect(api.board).toHaveBeenCalledTimes(1);
  });

  it("renders the empty state when the board has no tasks", () => {
    api.board.mockReturnValue(of(boardView([])));

    const fixture = mount();
    const empty = harnessRoot(fixture).querySelector(".dcf-kanban-state-empty");

    expect(fixture.componentInstance.loading()).toBe(false);
    expect(normalizeText(empty?.textContent)).toBe("harness.board.empty");
  });

  it("renders the error state and retries through reload()", () => {
    api.board.mockReturnValue(throwError(() => ({ status: 500, error: "boom" })));

    const fixture = mount();
    const root = harnessRoot(fixture);
    const alert = root.querySelector(".harness-board__state--error") as HTMLElement;

    expect(alert.getAttribute("role")).toBe("alert");
    expect(normalizeText(alert.textContent)).toContain("boom");

    const retry = buttonByText(fixture, "harness.common.retry");
    expect(retry).not.toBeNull();
    retry?.click();
    fixture.detectChanges();

    expect(api.board).toHaveBeenCalledTimes(2);
  });

  it("shows board sources and runs intake before reloading the board", () => {
    api.board.mockReturnValue(
      of(
        boardView([], [
          { id: "jira-1", title: "Jira", provider: "jira" },
        ])
      )
    );

    const fixture = mount();
    const chip = buttonByText(fixture, "harness.board.intake Jira");

    expect(chip).not.toBeNull();
    chip?.click();
    fixture.detectChanges();

    expect(api.boardIntake).toHaveBeenCalledWith("jira-1");
    expect(api.board).toHaveBeenCalledTimes(2);
  });

  it("disables intake and transition actions while busy", () => {
    api.board.mockReturnValue(
      of(
        boardView(
          [boardColumn("in_progress", ["in_progress"], [runTask("in_progress")])],
          [{ id: "jira-1", title: "Jira", provider: "jira" }]
        )
      )
    );
    const pending = new Subject<TaskView>();
    api.transitionTask.mockReturnValue(pending.asObservable());

    const fixture = mount();
    fixture.componentInstance.selectedId.set("t1");
    fixture.detectChanges();

    const review = buttonByText(fixture, "harness.board.action.review");
    review?.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.busy()).toBe(true);
    expect(review?.disabled).toBe(true);
    expect(buttonByText(fixture, "harness.board.intake Jira")?.disabled).toBe(
      true
    );
  });

  it("runs review -> done through transitionTask and reloads the board between steps", () => {
    const run = runTask("in_progress");
    const review = runTask("in_review");
    const done = runTask("done");
    api.board
      .mockReturnValueOnce(of(viewFor(run)))
      .mockReturnValueOnce(of(viewFor(review)))
      .mockReturnValueOnce(of(viewFor(done)));
    api.transitionTask.mockImplementation((id: string, status: TaskView["status"]) =>
      of(taskView({ id, title: "Ship the board", status }))
    );

    const fixture = mount();
    fixture.componentInstance.selectedId.set("t1");
    fixture.detectChanges();

    const reviewButton = buttonByText(fixture, "harness.board.action.review");
    expect(reviewButton).not.toBeNull();
    reviewButton?.click();
    fixture.detectChanges();

    expect(api.transitionTask).toHaveBeenNthCalledWith(1, "t1", "in_review");
    expect(api.board).toHaveBeenCalledTimes(2);
    expect(fixture.componentInstance.selectedTask()?.status).toBe("in_review");

    const doneButton = buttonByText(fixture, "harness.board.action.done");
    expect(doneButton).not.toBeNull();
    doneButton?.click();
    fixture.detectChanges();

    expect(api.transitionTask).toHaveBeenNthCalledWith(2, "t1", "done");
    expect(api.board).toHaveBeenCalledTimes(3);
    expect(fixture.componentInstance.selectedTask()?.status).toBe("done");
  });

  it("surfaces a move-rejected error through translate.instant", () => {
    api.board.mockReturnValue(
      of(boardView([boardColumn("todo", ["todo"], [runTask("todo")])]))
    );

    const fixture = mount();
    fixture.componentInstance.onMoveRejected({
      task: runTask("todo"),
      fromColumn: "todo",
      toColumn: "done",
      reason: "wip-limit",
    } as never);
    fixture.detectChanges();

    expect(fixture.componentInstance.actionError()).toContain(
      "harness.board.moveRejected"
    );
    expect(fixture.componentInstance.actionError()).toContain("wip-limit");
  });

  it("has no WCAG A/AA axe violations with sources and a selected task", async () => {
    api.board.mockReturnValue(
      of(
        boardView(
          [boardColumn("in_progress", ["in_progress"], [runTask("in_progress")])],
          [{ id: "jira-1", title: "Jira", provider: "jira" }]
        )
      )
    );

    const fixture = mount();
    fixture.componentInstance.selectedId.set("t1");
    fixture.detectChanges();

    await expectNoAxeViolations(harnessRoot(fixture));
  });
});
