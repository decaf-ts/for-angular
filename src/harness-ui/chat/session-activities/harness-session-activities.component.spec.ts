import { ComponentFixture, TestBed } from "@angular/core/testing";

import type { SessionActivityItem } from "@decaf-ts/ui-decorators/plugin";

import { HarnessSessionActivitiesComponent } from "./harness-session-activities.component";
import type { HarnessSessionActivitySection } from "./session-activities-model";

function item(overrides: Partial<SessionActivityItem> = {}): SessionActivityItem {
  return {
    id: "item-1",
    status: "running",
    text: "Indexing workspace",
    ...overrides,
  };
}

function section(
  overrides: Partial<HarnessSessionActivitySection> = {},
): HarnessSessionActivitySection {
  return {
    key: "local:work",
    id: "work",
    label: "Work",
    items: [item()],
    ...overrides,
  };
}

describe("HarnessSessionActivitiesComponent", () => {
  let fixture: ComponentFixture<HarnessSessionActivitiesComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessSessionActivitiesComponent],
    });
    fixture = TestBed.createComponent(HarnessSessionActivitiesComponent);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(
    sections: readonly HarnessSessionActivitySection[],
  ): HTMLElement {
    fixture.componentRef.setInput("sections", sections);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  function byTestId(root: HTMLElement, id: string): HTMLElement | null {
    return root.querySelector(`[data-testid="${id}"]`);
  }

  it("renders nothing when there are no sections", () => {
    const root = mount([]);
    expect(byTestId(root, "session-activities")).toBeNull();
    expect(root.textContent?.trim()).toBe("");
  });

  it("renders nothing when every section is empty or disabled", () => {
    const root = mount([
      section({ key: "local:empty", id: "empty", items: [] }),
      section({ key: "local:disabled", id: "disabled", enabled: false }),
    ]);

    expect(byTestId(root, "session-activities")).toBeNull();
    expect(root.textContent).not.toContain("Activities");
  });

  it("renders the group, label, live count, and items", () => {
    const root = mount([
      section({
        key: "local:work",
        id: "work",
        label: "Work",
        items: [
          item({ id: "job-1", status: "running", text: "Indexing workspace" }),
          item({ id: "job-2", status: "done", text: "Build image" }),
        ],
      }),
      section({
        key: "acme:jobs",
        id: "jobs",
        label: "Jobs",
        items: [item({ id: "job-3", status: "waiting", text: "Awaiting review" })],
      }),
    ]);

    const group = byTestId(root, "session-activities");
    expect(group).not.toBeNull();
    expect(group?.getAttribute("aria-label")).toBe("Activities");
    expect(root.textContent).toContain("Activities");

    const toggle = byTestId(root, "session-activities-toggle");
    expect(toggle?.getAttribute("aria-expanded")).toBe("true");
    expect(byTestId(root, "session-activities-count")?.textContent?.trim()).toBe(
      "3",
    );

    const work = byTestId(root, "session-activity-local:work");
    expect(work).not.toBeNull();
    expect(work?.textContent).toContain("Work");
    expect(
      byTestId(root, "session-activity-count-local:work")?.textContent?.trim(),
    ).toBe("2");

    const running = byTestId(root, "session-activity-item-local:work-job-1");
    const done = byTestId(root, "session-activity-item-local:work-job-2");
    expect(running?.getAttribute("data-status")).toBe("running");
    expect(running?.textContent).toContain("Indexing workspace");
    expect(running?.textContent).toContain("Running");
    expect(done?.getAttribute("data-status")).toBe("done");
    expect(done?.textContent).toContain("Done");

    const jobs = byTestId(root, "session-activity-acme:jobs");
    expect(jobs).not.toBeNull();
    expect(
      byTestId(root, "session-activity-count-acme:jobs")?.textContent?.trim(),
    ).toBe("1");
  });

  it("renders a detail line and a literal time label", () => {
    const root = mount([
      section({
        items: [
          item({
            id: "job-1",
            status: "attention",
            text: "Needs input",
            detail: "approval pending",
            time: "2m",
          }),
        ],
      }),
    ]);

    const entry = byTestId(root, "session-activity-item-local:work-job-1");
    expect(entry?.textContent).toContain("approval pending");
    expect(entry?.textContent).toContain("2m");
    expect(entry?.querySelector(".hsa__time")?.textContent?.trim()).toBe("2m");
  });

  it("collapses and expands the group from the toggle", () => {
    const root = mount([section()]);

    const toggle = byTestId(
      root,
      "session-activities-toggle",
    ) as HTMLButtonElement;
    expect(byTestId(root, "session-activity-local:work")).not.toBeNull();

    toggle.click();
    fixture.detectChanges();

    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(byTestId(root, "session-activity-local:work")).toBeNull();
    expect(root.textContent).toContain("Activities");

    toggle.click();
    fixture.detectChanges();

    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(byTestId(root, "session-activity-local:work")).not.toBeNull();
  });

  it("does not render a header or empty card for an empty contributor", () => {
    const root = mount([
      section({ key: "local:valid", id: "valid", items: [item()] }),
      section({ key: "local:empty", id: "empty", label: "Empty", items: [] }),
    ]);

    expect(byTestId(root, "session-activity-local:valid")).not.toBeNull();
    expect(byTestId(root, "session-activity-local:empty")).toBeNull();
    expect(root.textContent).not.toContain("Empty");
  });

  it("hides the count for an uncounted section and excludes it from the total", () => {
    const root = mount([
      section({
        key: "local:counted",
        id: "counted",
        items: [item(), item({ id: "item-2" })],
      }),
      section({
        key: "local:uncounted",
        id: "uncounted",
        uncounted: true,
        items: [item({ id: "item-3" })],
      }),
    ]);

    expect(
      byTestId(root, "session-activity-count-local:counted")?.textContent?.trim(),
    ).toBe("2");
    expect(byTestId(root, "session-activity-count-local:uncounted")).toBeNull();
    expect(byTestId(root, "session-activities-count")?.textContent?.trim()).toBe(
      "2",
    );
  });

  it("hides the total badge when every visible section is uncounted", () => {
    const root = mount([
      section({ key: "local:uncounted", id: "uncounted", uncounted: true }),
    ]);

    expect(byTestId(root, "session-activity-local:uncounted")).not.toBeNull();
    expect(byTestId(root, "session-activities-count")).toBeNull();
  });
});
