import { ComponentFixture, TestBed } from "@angular/core/testing";
import { Subject, of, throwError } from "rxjs";

import { HarnessProjectsPage } from "@decaf-ts/for-angular/harness-ui";
import {
  buttonByText,
  createFakeHarnessApi,
  expectNoAxeViolations,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
  projectView,
} from "../testing/harness-ui-testing";

const PROJECTS = [
  projectView({
    id: "p1",
    name: "Alpha",
    key: "ALP",
    description: "First project",
    visibility: "private",
  }),
  projectView({ id: "p2", name: "Beta", key: "BET", visibility: "public" }),
];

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

  it("renders the loading state while loading projects", () => {
    api.projects.mockReturnValue(new Subject<never>().asObservable());

    const fixture = mount();
    const status = harnessRoot(fixture).querySelector(
      ".harness-projects__state[role='status']"
    );

    expect(fixture.componentInstance.loading()).toBe(true);
    expect(normalizeText(status?.textContent)).toBe("harness.projects.loading");
  });

  it("renders the empty state with a create affordance", () => {
    api.projects.mockReturnValue(of([]));

    const fixture = mount();
    const root = harnessRoot(fixture);
    const empty = root.querySelector(".harness-projects__state[role='status']");

    expect(normalizeText(empty?.textContent)).toContain("harness.projects.empty");

    const create = buttonByText(fixture, "harness.projects.new");
    create?.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.mode()).toBe("create");
    expect(form(fixture)).not.toBeNull();
  });

  it("renders the error state and retries the projects request", () => {
    api.projects.mockReturnValue(throwError(() => ({ status: 500, error: "boom" })));

    const fixture = mount();
    const alert = harnessRoot(fixture).querySelector(
      ".harness-projects__state--error"
    );

    expect(alert?.getAttribute("role")).toBe("alert");
    expect(normalizeText(alert?.textContent)).toContain("boom");

    buttonByText(fixture, "harness.common.retry")?.click();
    fixture.detectChanges();

    expect(api.projects).toHaveBeenCalledTimes(2);
  });

  it("lists projects with name, key, visibility and description", () => {
    api.projects.mockReturnValue(of(PROJECTS));

    const fixture = mount();
    const root = harnessRoot(fixture);
    const items = root.querySelectorAll(".harness-projects__item");

    expect(items).toHaveLength(2);
    expect(
      normalizeText(items[0].querySelector(".harness-projects__item-name")?.textContent)
    ).toBe("Alpha");
    expect(
      normalizeText(items[0].querySelector(".harness-projects__item-key")?.textContent)
    ).toBe("ALP");
    expect(
      normalizeText(
        items[0].querySelector(".harness-projects__item-visibility")?.textContent
      )
    ).toBe("harness.projects.visibility.private");
    expect(
      normalizeText(
        items[0].querySelector(".harness-projects__item-description")?.textContent
      )
    ).toBe("First project");
  });

  it("keeps submit disabled until the create form is valid, then creates and reloads", () => {
    api.projects.mockReturnValue(of([]));

    const fixture = mount();
    buttonByText(fixture, "harness.projects.new")?.click();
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
    buttonByText(fixture, "harness.common.edit")?.click();
    fixture.detectChanges();

    expect(form(fixture).getAttribute("aria-label")).toBe(
      "harness.projects.editTitle"
    );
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
    buttonByText(fixture, "harness.common.edit")?.click();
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
    expect(buttonByText(fixture, "harness.projects.new")?.disabled).toBe(true);
  });

  it("has no WCAG A/AA axe violations for the list and the create form", async () => {
    api.projects.mockReturnValue(of(PROJECTS));

    const fixture = mount();
    buttonByText(fixture, "harness.projects.new")?.click();
    fixture.detectChanges();

    await expectNoAxeViolations(harnessRoot(fixture));
  });
});
