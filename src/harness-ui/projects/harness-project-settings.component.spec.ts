import { ComponentFixture, TestBed } from "@angular/core/testing";
import { Subject, of, throwError } from "rxjs";

import { HarnessProjectSettings } from "@decaf-ts/for-angular/harness-ui";
import {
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
    defaultBranch: "main",
    workspaceId: "ws-1",
    visibility: "private",
  }),
  projectView({
    id: "p2",
    name: "Beta",
    key: "BET",
    description: "Second project",
    visibility: "public",
  }),
];

describe("HarnessProjectSettings", () => {
  let api: ReturnType<typeof createFakeHarnessApi>;

  beforeEach(() => {
    api = createFakeHarnessApi();
    TestBed.configureTestingModule({
      imports: [HarnessProjectSettings],
      providers: harnessTestProviders(api),
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(): ComponentFixture<HarnessProjectSettings> {
    return mountHarness(HarnessProjectSettings, {});
  }

  function form(fixture: ComponentFixture<HarnessProjectSettings>): HTMLFormElement {
    return harnessRoot(fixture).querySelector(
      "form.harness-project-settings__form"
    ) as HTMLFormElement;
  }

  it("renders the loading state while projects load", () => {
    api.projects.mockReturnValue(new Subject<never>().asObservable());

    const fixture = mount();
    const status = harnessRoot(fixture).querySelector("[role='status']");

    expect(fixture.componentInstance.loading()).toBe(true);
    expect(normalizeText(status?.textContent)).toBe("harness.projects.loading");
  });

  it("renders the empty state when no projects exist", () => {
    api.projects.mockReturnValue(of([]));

    const fixture = mount();
    const empty = harnessRoot(fixture).querySelector(".harness-project-settings__empty");

    expect(normalizeText(empty?.textContent)).toBe("harness.projects.empty");
    expect(form(fixture)).toBeNull();
  });

  it("renders the error state when loading projects fails", () => {
    api.projects.mockReturnValue(throwError(() => ({ status: 500, error: "boom" })));

    const fixture = mount();
    const alert = harnessRoot(fixture).querySelector(
      ".harness-project-settings__error"
    );

    expect(alert?.getAttribute("role")).toBe("alert");
    expect(normalizeText(alert?.textContent)).toBe("boom");
  });

  it("selects the first project and renders its editable settings", () => {
    api.projects.mockReturnValue(of(PROJECTS));

    const fixture = mount();
    const root = harnessRoot(fixture);
    const select = root.querySelector("#settings-project") as HTMLSelectElement;

    expect(fixture.componentInstance.selectedId()).toBe("p1");
    expect(select.value).toBe("p1");
    expect(Array.from(select.options).map((option) => option.value)).toEqual([
      "p1",
      "p2",
    ]);
    expect(
      (root.querySelector("#settings-description") as HTMLTextAreaElement).value
    ).toBe("First project");
    expect((root.querySelector("#settings-branch") as HTMLInputElement).value).toBe(
      "main"
    );
    expect(
      (root.querySelector("#settings-workspace") as HTMLInputElement).value
    ).toBe("ws-1");
    expect(
      (root.querySelector("#settings-visibility") as HTMLSelectElement).value
    ).toBe("private");
  });

  it("switches projects when the selector changes", () => {
    api.projects.mockReturnValue(of(PROJECTS));

    const fixture = mount();
    const select = harnessRoot(fixture).querySelector(
      "#settings-project"
    ) as HTMLSelectElement;
    select.value = "p2";
    select.dispatchEvent(new Event("change", { bubbles: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.selectedId()).toBe("p2");
    expect(
      (harnessRoot(fixture).querySelector(
        "#settings-description"
      ) as HTMLTextAreaElement).value
    ).toBe("Second project");
  });

  it("saves settings through updateProject and announces success", () => {
    api.projects.mockReturnValue(of(PROJECTS));
    api.updateProject.mockReturnValue(
      of(
        projectView({
          id: "p1",
          name: "Alpha",
          key: "ALP",
          description: "Updated",
          visibility: "team",
        })
      )
    );

    const fixture = mount();
    fixture.componentInstance.form.patchValue({ description: "Updated" });
    fixture.detectChanges();

    form(fixture).dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true })
    );
    fixture.detectChanges();

    expect(api.updateProject).toHaveBeenCalledWith(
      "p1",
      expect.objectContaining({ description: "Updated" })
    );
    expect(fixture.componentInstance.saved()).toBe(true);
    expect(
      normalizeText(
        harnessRoot(fixture).querySelector(".harness-project-settings__saved")
          ?.textContent
      )
    ).toBe("harness.common.saved");
  });

  it("disables the save button while saving", () => {
    api.projects.mockReturnValue(of(PROJECTS));
    api.updateProject.mockReturnValue(new Subject<never>().asObservable());

    const fixture = mount();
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
  });

  it("has no WCAG A/AA axe violations for the settings form", async () => {
    api.projects.mockReturnValue(of(PROJECTS));

    const fixture = mount();

    await expectNoAxeViolations(harnessRoot(fixture));
  });
});
