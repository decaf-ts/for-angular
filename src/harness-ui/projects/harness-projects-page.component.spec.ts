import { ComponentFixture, TestBed } from "@angular/core/testing";
import { Subject, of, throwError } from "rxjs";

import { HarnessProjectsPage } from "@decaf-ts/for-angular/harness-ui";
import {
  buttonByText,
  componentStyles,
  createFakeHarnessApi,
  expectNoAxeViolations,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
  projectView,
  taskView,
  workspaceView,
} from "../testing/harness-ui-testing";

const PROJECT_SOURCE = "src/harness-ui/projects/harness-projects-page.component.ts";

const PROJECTS = [
  projectView({
    id: "p1",
    name: "Alpha",
    key: "ALP",
    description: "First project",
    workspaceId: "ws-1",
    visibility: "private",
  }),
  projectView({ id: "p2", name: "Beta", key: "BET", visibility: "public" }),
];

const TASKS = [
  taskView({ id: "t1", title: "One", status: "todo", projectId: "p1" }),
  taskView({ id: "t2", title: "Two", status: "blocked", projectId: "p1" }),
  taskView({ id: "t3", title: "Three", status: "done", projectId: "p1" }),
  taskView({ id: "t4", title: "Four", status: "cancelled", projectId: "p1" }),
  taskView({ id: "t5", title: "Five", status: "in_progress", projectId: "p2" }),
  taskView({ id: "t6", title: "Six", status: "done", projectId: "p2" }),
  taskView({ id: "t7", title: "Seven", status: "blocked", projectId: "p2" }),
  taskView({ id: "t8", title: "Eight", status: "todo" }),
];

const WORKSPACES = [
  workspaceView({ workspaceId: "ws-1", title: "Main workspace", path: "/main" }),
  workspaceView({ workspaceId: "ws-2", title: "Scratch workspace", path: "/scratch" }),
];

async function tick(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
}

describe("HarnessProjectsPage", () => {
  let api: ReturnType<typeof createFakeHarnessApi>;

  beforeEach(() => {
    api = createFakeHarnessApi();
    TestBed.configureTestingModule({
      imports: [HarnessProjectsPage],
      providers: harnessTestProviders(api),
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(): ComponentFixture<HarnessProjectsPage> {
    return mountHarness(HarnessProjectsPage, {});
  }

  function form(fixture: ComponentFixture<HarnessProjectsPage>): HTMLFormElement {
    return harnessRoot(fixture).querySelector(
      "form.harness-projects__form"
    ) as HTMLFormElement;
  }

  function dialog(fixture: ComponentFixture<HarnessProjectsPage>): HTMLElement {
    return harnessRoot(fixture).querySelector(
      ".harness-projects__dialog"
    ) as HTMLElement;
  }

  function newButtons(fixture: ComponentFixture<HarnessProjectsPage>): HTMLButtonElement[] {
    return Array.from(
      harnessRoot(fixture).querySelectorAll("button")
    ).filter(
      (button) => normalizeText(button.textContent) === "harness.projects.new"
    ) as HTMLButtonElement[];
  }

  function facts(scope: ParentNode): Map<string, string> {
    const result = new Map<string, string>();
    for (const fact of Array.from(
      scope.querySelectorAll(".harness-projects__fact")
    )) {
      const label = normalizeText(fact.querySelector("dt")?.textContent);
      const value = normalizeText(fact.querySelector("dd")?.textContent);
      result.set(label, value);
    }
    return result;
  }

  function press(target: EventTarget, key: string): void {
    target.dispatchEvent(
      new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })
    );
  }

  it("renders the loading state while loading projects", () => {
    api.projects.mockReturnValue(new Subject<never>().asObservable());

    const fixture = mount();
    const root = harnessRoot(fixture);
    const status = root.querySelector(".harness-projects__state[role='status']");

    expect(fixture.componentInstance.loading()).toBe(true);
    expect(normalizeText(status?.textContent)).toBe("harness.projects.loading");
    expect(root.querySelector(".harness-projects__state--error")).toBeNull();
    expect(root.querySelector(".harness-projects__summary")).toBeNull();
    expect(root.querySelector(".harness-projects__list")).toBeNull();
    expect(normalizeText(root.textContent)).not.toContain(
      "harness.projects.empty"
    );
  });

  it("renders the empty state with a single create affordance", () => {
    api.projects.mockReturnValue(of([]));

    const fixture = mount();
    const root = harnessRoot(fixture);
    const empty = root.querySelector(".harness-projects__state[role='status']");

    expect(normalizeText(empty?.textContent)).toContain("harness.projects.empty");
    expect(root.querySelector(".harness-projects__summary")).toBeNull();
    expect(root.querySelector(".harness-projects__list")).toBeNull();

    const create = newButtons(fixture);
    expect(create).toHaveLength(1);

    create[0].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.mode()).toBe("create");
    expect(form(fixture)).not.toBeNull();
  });

  it("renders the error state only and retries the projects request", () => {
    api.projects.mockReturnValue(throwError(() => ({ status: 500, error: "boom" })));

    const fixture = mount();
    const root = harnessRoot(fixture);
    const alert = root.querySelector(".harness-projects__state--error");

    expect(alert?.getAttribute("role")).toBe("alert");
    expect(normalizeText(alert?.textContent)).toContain("boom");
    expect(root.querySelector(".harness-projects__state[role='status']")).toBeNull();
    expect(root.querySelector(".harness-projects__summary")).toBeNull();
    expect(root.querySelector(".harness-projects__list")).toBeNull();
    expect(normalizeText(root.textContent)).not.toContain("harness.projects.empty");

    buttonByText(fixture, "harness.common.retry")?.click();
    fixture.detectChanges();

    expect(api.projects).toHaveBeenCalledTimes(2);
  });

  it("shows the data-backed summary counts derived from projects and tasks", () => {
    api.projects.mockReturnValue(of(PROJECTS));
    api.tasks.mockReturnValue(of(TASKS));

    const fixture = mount();
    const root = harnessRoot(fixture);
    const summary = root.querySelector(".harness-projects__summary");

    expect(summary?.getAttribute("aria-label")).toBe(
      "harness.projects.summary.title"
    );

    const metrics = new Map<string, string>();
    for (const metric of Array.from(
      root.querySelectorAll(".harness-projects__metric")
    )) {
      metrics.set(
        normalizeText(metric.querySelector(".harness-projects__metric-label")?.textContent),
        normalizeText(metric.querySelector(".harness-projects__metric-value")?.textContent)
      );
    }

    expect(Object.fromEntries(metrics)).toEqual({
      "harness.projects.summary.projects": "2",
      "harness.projects.summary.open": "5",
      "harness.projects.summary.blocked": "2",
      "harness.projects.summary.done": "2",
    });
  });

  it("renders each project card with facts and exactly one named edit button", () => {
    api.projects.mockReturnValue(of(PROJECTS));
    api.tasks.mockReturnValue(of(TASKS));

    const fixture = mount();
    const items = Array.from(
      harnessRoot(fixture).querySelectorAll("li.harness-projects__item")
    );

    expect(items).toHaveLength(2);

    const alpha = items[0];
    expect(
      normalizeText(alpha.querySelector(".harness-projects__item-name")?.textContent)
    ).toBe("Alpha");
    expect(
      normalizeText(alpha.querySelector(".harness-projects__item-key")?.textContent)
    ).toBe("ALP");
    expect(
      normalizeText(
        alpha.querySelector(".harness-projects__item-visibility")?.textContent
      )
    ).toBe("harness.projects.visibility.private");

    const alphaFacts = facts(alpha);
    expect(alphaFacts.get("harness.projects.card.workspace")).toBe("ws-1");
    expect(alphaFacts.get("harness.projects.card.openTasks")).toBe("2");

    const alphaEdit = Array.from(alpha.querySelectorAll("button")).filter(
      (button) =>
        (button.getAttribute("aria-label") ?? "").startsWith(
          "harness.projects.editNamed"
        )
    );
    expect(alphaEdit).toHaveLength(1);
    expect(alphaEdit[0].getAttribute("aria-label")).toBe(
      "harness.projects.editNamed name=Alpha"
    );
    expect(normalizeText(alphaEdit[0].textContent)).toBe("harness.common.edit");

    const beta = items[1];
    expect(
      normalizeText(beta.querySelector(".harness-projects__item-name")?.textContent)
    ).toBe("Beta");
    expect(
      normalizeText(
        beta.querySelector(".harness-projects__item-visibility")?.textContent
      )
    ).toBe("harness.projects.visibility.public");

    const betaFacts = facts(beta);
    expect(betaFacts.get("harness.projects.card.workspace")).toBe(
      "harness.projects.card.noWorkspace"
    );
    expect(betaFacts.get("harness.projects.card.openTasks")).toBe("2");

    expect(
      Array.from(beta.querySelectorAll("button")).filter((button) =>
        (button.getAttribute("aria-label") ?? "").includes("Beta")
      )
    ).toHaveLength(1);
  });

  it("renders projects in a responsive card grid with 3/2/1 columns", () => {
    api.projects.mockReturnValue(of(PROJECTS));
    api.tasks.mockReturnValue(of(TASKS));

    const fixture = mount();
    const list = harnessRoot(fixture).querySelector(
      "ul.harness-projects__list"
    ) as HTMLUListElement;

    expect(list).not.toBeNull();
    expect(list.getAttribute("role")).toBe("list");
    expect(list.querySelectorAll("li.harness-projects__card")).toHaveLength(
      PROJECTS.length
    );

    const css = componentStyles(PROJECT_SOURCE);
    expect(css).toMatch(
      /\.harness-projects__list\s*\{[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/
    );

    const tabletIndex = css.indexOf("@media (max-width: 1024px)");
    expect(tabletIndex).toBeGreaterThanOrEqual(0);
    const tablet = css.slice(tabletIndex);
    expect(tablet).toMatch(
      /\.harness-projects__list\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/
    );

    const mobileIndex = css.indexOf("@media (max-width: 640px)");
    expect(mobileIndex).toBeGreaterThanOrEqual(0);
    const mobile = css.slice(
      mobileIndex,
      css.indexOf("@media (prefers-reduced-motion", mobileIndex) > mobileIndex
        ? css.indexOf("@media (prefers-reduced-motion", mobileIndex)
        : undefined
    );
    expect(mobile).toMatch(
      /\.harness-projects__list\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/
    );
  });

  it("renders exactly one New project control in the non-empty state", () => {
    api.projects.mockReturnValue(of(PROJECTS));

    const fixture = mount();

    expect(newButtons(fixture)).toHaveLength(1);
  });

  it("opens the shared create dialog on demand with a tall description field", async () => {
    api.projects.mockReturnValue(of(PROJECTS));

    const fixture = mount();
    const root = harnessRoot(fixture);

    expect(form(fixture)).toBeNull();
    expect(dialog(fixture)).toBeNull();

    const trigger = newButtons(fixture)[0];
    trigger.click();
    fixture.detectChanges();

    const open = dialog(fixture);
    expect(open).not.toBeNull();
    expect(open.getAttribute("role")).toBe("dialog");
    expect(open.getAttribute("aria-modal")).toBe("true");
    expect(open.getAttribute("aria-labelledby")).toBe("project-dialog-title");
    expect(normalizeText(open.querySelector("h2")?.textContent)).toBe(
      "harness.projects.createTitle"
    );
    expect(form(fixture)?.getAttribute("aria-label")).toBe(
      "harness.projects.createTitle"
    );

    const description = root.querySelector(
      "#project-description"
    ) as HTMLTextAreaElement;
    expect(description).not.toBeNull();
    expect(description.closest(".harness-projects__field--wide")).not.toBeNull();
    expect(componentStyles(PROJECT_SOURCE)).toMatch(
      /\.harness-projects__field textarea\s*\{[^}]*min-height:\s*6rem/
    );

    press(open, "Escape");
    fixture.detectChanges();

    expect(dialog(fixture)).toBeNull();
    expect(form(fixture)).toBeNull();
    expect(fixture.componentInstance.mode()).toBe("idle");

    await tick();
    expect(document.activeElement).toBe(trigger);
  });

  it("opens the same dialog for edit, prefilled, and returns focus on Escape", async () => {
    api.projects.mockReturnValue(of(PROJECTS));

    const fixture = mount();
    const root = harnessRoot(fixture);
    const card = root.querySelector("li.harness-projects__item") as HTMLElement;
    const trigger = card.querySelector(
      "button[aria-label^='harness.projects.editNamed']"
    ) as HTMLButtonElement;

    expect(form(fixture)).toBeNull();

    trigger.click();
    fixture.detectChanges();

    const open = dialog(fixture);
    expect(open).not.toBeNull();
    expect(open.getAttribute("role")).toBe("dialog");
    expect(form(fixture)?.getAttribute("aria-label")).toBe(
      "harness.projects.editTitle"
    );
    expect(fixture.componentInstance.editingId()).toBe("p1");
    expect(
      (root.querySelector("#project-name") as HTMLInputElement).value
    ).toBe("Alpha");
    expect(
      (root.querySelector("#project-key") as HTMLInputElement).value
    ).toBe("ALP");
    expect(
      (root.querySelector("#project-description") as HTMLTextAreaElement).value
    ).toBe("First project");
    expect(
      (root.querySelector("#project-workspace") as HTMLInputElement).value
    ).toBe("ws-1");
    expect(
      (root.querySelector("#project-visibility") as HTMLSelectElement).value
    ).toBe("private");

    press(open, "Escape");
    fixture.detectChanges();

    expect(dialog(fixture)).toBeNull();

    await tick();
    expect(document.activeElement).toBe(trigger);
  });

  it("keeps submit disabled until the create form is valid, then creates and reloads", () => {
    api.projects.mockReturnValue(of([]));

    const fixture = mount();
    newButtons(fixture)[0]?.click();
    fixture.detectChanges();

    const submit = form(fixture).querySelector(
      "button[type='submit']"
    ) as HTMLButtonElement;
    expect(submit.disabled).toBe(true);

    fixture.componentInstance.form.patchValue({
      name: "Gamma",
      key: "GAM",
      visibility: "public",
    });
    fixture.detectChanges();
    expect(submit.disabled).toBe(false);

    form(fixture).dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true })
    );
    fixture.detectChanges();

    expect(api.createProject).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Gamma",
        key: "GAM",
        visibility: "public",
      })
    );
    expect(api.projects).toHaveBeenCalledTimes(2);
    expect(fixture.componentInstance.mode()).toBe("idle");
  });

  it("edits an existing project through updateProject", () => {
    api.projects.mockReturnValue(of(PROJECTS));

    const fixture = mount();
    const trigger = harnessRoot(fixture).querySelector(
      "button[aria-label^='harness.projects.editNamed']"
    ) as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.editingId()).toBe("p1");

    fixture.componentInstance.form.patchValue({ name: "Alpha renamed" });
    fixture.detectChanges();
    form(fixture).dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true })
    );
    fixture.detectChanges();

    expect(api.updateProject).toHaveBeenCalledWith(
      "p1",
      expect.objectContaining({ name: "Alpha renamed" })
    );
    expect(api.projects).toHaveBeenCalledTimes(2);
  });

  it("disables actions while a save is in flight", () => {
    api.projects.mockReturnValue(of(PROJECTS));
    api.updateProject.mockReturnValue(new Subject<never>().asObservable());

    const fixture = mount();
    const trigger = harnessRoot(fixture).querySelector(
      "button[aria-label^='harness.projects.editNamed']"
    ) as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();

    form(fixture).dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true })
    );
    fixture.detectChanges();

    expect(fixture.componentInstance.saving()).toBe(true);
    expect(
      (harnessRoot(fixture).querySelector(
        "button[type='submit']"
      ) as HTMLButtonElement).disabled
    ).toBe(true);
    expect(newButtons(fixture)[0]?.disabled).toBe(true);
  });

  function workspaceSelect(
    fixture: ComponentFixture<HarnessProjectsPage>
  ): HTMLSelectElement {
    return harnessRoot(fixture).querySelector(
      "#project-workspace"
    ) as HTMLSelectElement;
  }

  function selectWorkspace(
    fixture: ComponentFixture<HarnessProjectsPage>,
    workspaceId: string
  ): void {
    const select = workspaceSelect(fixture);
    select.value = workspaceId;
    select.dispatchEvent(new Event("change", { bubbles: true }));
    fixture.detectChanges();
  }

  function submitForm(
    fixture: ComponentFixture<HarnessProjectsPage>
  ): void {
    form(fixture).dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true })
    );
    fixture.detectChanges();
  }

  it("creates a project with a workspace selected in the picker", () => {
    api.projects.mockReturnValue(of([]));
    api.workspaces.mockReturnValue(of(WORKSPACES));

    const fixture = mount();
    newButtons(fixture)[0]?.click();
    fixture.detectChanges();

    fixture.componentInstance.form.patchValue({ name: "Gamma", key: "GAM" });
    fixture.detectChanges();

    expect(workspaceSelect(fixture).value).toBe("");
    selectWorkspace(fixture, "ws-1");
    submitForm(fixture);

    expect(api.createProject).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Gamma",
        key: "GAM",
        workspaceId: "ws-1",
      })
    );
    expect(api.assignProjectWorkspace).not.toHaveBeenCalled();
  });

  it("edits a project's first workspace assignment through the dedicated endpoint", () => {
    api.projects.mockReturnValue(
      of([projectView({ id: "p1", name: "Alpha", key: "ALP" })])
    );
    api.workspaces.mockReturnValue(of(WORKSPACES));
    api.updateProject.mockReturnValue(
      of(projectView({ id: "p1", name: "Alpha", key: "ALP" }))
    );
    api.assignProjectWorkspace.mockReturnValue(
      of(projectView({ id: "p1", name: "Alpha", key: "ALP", workspaceId: "ws-1" }))
    );

    const fixture = mount();
    (
      harnessRoot(fixture).querySelector(
        "button[aria-label^='harness.projects.editNamed']"
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    selectWorkspace(fixture, "ws-1");
    submitForm(fixture);

    expect(api.updateProject).toHaveBeenCalledWith(
      "p1",
      expect.objectContaining({ name: "Alpha", key: "ALP" })
    );
    expect(api.updateProject.mock.calls[0][1]).not.toHaveProperty("workspaceId");
    expect(api.assignProjectWorkspace).toHaveBeenCalledWith("p1", "ws-1", false);
    expect(fixture.componentInstance.mode()).toBe("idle");
  });

  it("asks for confirmation before reassigning and then passes reassign:true", () => {
    api.projects.mockReturnValue(of(PROJECTS));
    api.workspaces.mockReturnValue(of(WORKSPACES));
    api.updateProject.mockReturnValue(
      of(projectView({ id: "p1", name: "Alpha", key: "ALP" }))
    );
    api.assignProjectWorkspace.mockReturnValue(
      of(projectView({ id: "p1", name: "Alpha", key: "ALP", workspaceId: "ws-2" }))
    );

    const fixture = mount();
    (
      harnessRoot(fixture).querySelector(
        "button[aria-label^='harness.projects.editNamed']"
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    selectWorkspace(fixture, "ws-2");
    submitForm(fixture);

    expect(fixture.componentInstance.pendingReassign()).toEqual({
      from: "ws-1",
      to: "ws-2",
    });
    expect(api.updateProject).not.toHaveBeenCalled();
    expect(api.assignProjectWorkspace).not.toHaveBeenCalled();
    expect(
      harnessRoot(fixture).querySelector(
        "[data-testid='project-workspace-confirm']"
      )
    ).not.toBeNull();

    (
      harnessRoot(fixture).querySelector(
        "[data-testid='project-workspace-confirm-button']"
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    expect(api.assignProjectWorkspace).toHaveBeenCalledWith("p1", "ws-2", true);
    expect(fixture.componentInstance.pendingReassign()).toBeNull();
    expect(fixture.componentInstance.mode()).toBe("idle");
  });

  it("unassigns a project workspace after confirmation", () => {
    api.projects.mockReturnValue(of(PROJECTS));
    api.workspaces.mockReturnValue(of(WORKSPACES));
    api.updateProject.mockReturnValue(
      of(projectView({ id: "p1", name: "Alpha", key: "ALP" }))
    );
    api.clearProjectWorkspace.mockReturnValue(
      of(projectView({ id: "p1", name: "Alpha", key: "ALP" }))
    );

    const fixture = mount();
    (
      harnessRoot(fixture).querySelector(
        "button[aria-label^='harness.projects.editNamed']"
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    selectWorkspace(fixture, "");
    submitForm(fixture);

    expect(fixture.componentInstance.pendingReassign()).toEqual({
      from: "ws-1",
      to: "",
    });
    expect(api.clearProjectWorkspace).not.toHaveBeenCalled();

    (
      harnessRoot(fixture).querySelector(
        "[data-testid='project-workspace-confirm-button']"
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    expect(api.clearProjectWorkspace).toHaveBeenCalledWith("p1");
    expect(api.assignProjectWorkspace).not.toHaveBeenCalled();
  });

  it("cancelling the inline reassign confirmation aborts the save", () => {
    api.projects.mockReturnValue(of(PROJECTS));
    api.workspaces.mockReturnValue(of(WORKSPACES));

    const fixture = mount();
    (
      harnessRoot(fixture).querySelector(
        "button[aria-label^='harness.projects.editNamed']"
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    selectWorkspace(fixture, "ws-2");
    submitForm(fixture);

    (
      harnessRoot(fixture).querySelector(
        "[data-testid='project-workspace-confirm-cancel']"
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    expect(fixture.componentInstance.pendingReassign()).toBeNull();
    expect(api.updateProject).not.toHaveBeenCalled();
    expect(api.assignProjectWorkspace).not.toHaveBeenCalled();
    expect(fixture.componentInstance.mode()).toBe("edit");
  });

  it("has no WCAG A/AA axe violations for the grid", async () => {
    api.projects.mockReturnValue(of(PROJECTS));
    api.tasks.mockReturnValue(of(TASKS));

    const fixture = mount();

    await expectNoAxeViolations(harnessRoot(fixture));
  });

  it("has no WCAG A/AA axe violations for the open dialog", async () => {
    api.projects.mockReturnValue(of(PROJECTS));

    const fixture = mount();
    newButtons(fixture)[0].click();
    fixture.detectChanges();

    await expectNoAxeViolations(harnessRoot(fixture));
  });
});
