import { ComponentFixture, TestBed } from "@angular/core/testing";
import { TranslateService } from "@ngx-translate/core";

import { HarnessWorkspacePickerComponent } from "@decaf-ts/for-angular/harness-ui";
import {
  createTranslateStub,
  expectNoAxeViolations,
  harnessRoot,
  normalizeText,
  workspaceView,
} from "../testing/harness-ui-testing";

const WORKSPACES = [
  workspaceView({
    workspaceId: "ws-1",
    title: "Main workspace",
    path: "/work/main",
  }),
  workspaceView({
    workspaceId: "ws-2",
    title: "Scratch workspace",
    path: "/work/scratch",
  }),
];

describe("HarnessWorkspacePickerComponent", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessWorkspacePickerComponent],
      providers: [{ provide: TranslateService, useValue: createTranslateStub() }],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(
    inputs: Record<string, unknown> = {}
  ): ComponentFixture<HarnessWorkspacePickerComponent> {
    const fixture = TestBed.createComponent(HarnessWorkspacePickerComponent);
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    return fixture;
  }

  function byTestId<T extends HTMLElement = HTMLElement>(
    fixture: ComponentFixture<HarnessWorkspacePickerComponent>,
    testId: string
  ): T | null {
    return harnessRoot(fixture).querySelector(`[data-testid="${testId}"]`);
  }

  it("renders an empty option plus one option per registered workspace", () => {
    const fixture = mount({ workspaces: WORKSPACES });

    const select = byTestId<HTMLSelectElement>(fixture, "workspace-picker-select");
    expect(select).not.toBeNull();
    expect(Array.from(select!.options).map((option) => option.value)).toEqual([
      "",
      "ws-1",
      "ws-2",
    ]);
    expect(normalizeText(select!.options[0].textContent)).toBe(
      "harness.projects.workspace.none"
    );
    expect(normalizeText(select!.options[1].textContent)).toBe(
      "Main workspace — /work/main"
    );
  });

  it("reflects a form value through writeValue without emitting onChange", () => {
    const fixture = mount({ workspaces: WORKSPACES });
    const onChange = jest.fn();
    fixture.componentInstance.registerOnChange(onChange);

    fixture.componentInstance.writeValue("ws-2");
    fixture.detectChanges();

    const select = byTestId<HTMLSelectElement>(fixture, "workspace-picker-select");
    expect(select!.value).toBe("ws-2");
    expect(fixture.componentInstance.value()).toBe("ws-2");
    expect(onChange).not.toHaveBeenCalled();
    expect(byTestId(fixture, "workspace-picker-invalid")).toBeNull();
  });

  it("emits the selected workspace and marks the control touched", () => {
    const fixture = mount({ workspaces: WORKSPACES });
    const onChange = jest.fn();
    const onTouched = jest.fn();
    fixture.componentInstance.registerOnChange(onChange);
    fixture.componentInstance.registerOnTouched(onTouched);

    const select = byTestId<HTMLSelectElement>(fixture, "workspace-picker-select");
    select!.value = "ws-1";
    select!.dispatchEvent(new Event("change", { bubbles: true }));
    fixture.detectChanges();

    expect(onChange).toHaveBeenCalledWith("ws-1");
    expect(onTouched).toHaveBeenCalled();
    expect(fixture.componentInstance.value()).toBe("ws-1");
  });

  it("emits an empty string when the blank option unassigns the workspace", () => {
    const fixture = mount({ workspaces: WORKSPACES });
    const onChange = jest.fn();
    fixture.componentInstance.registerOnChange(onChange);
    fixture.componentInstance.writeValue("ws-1");
    fixture.detectChanges();

    const select = byTestId<HTMLSelectElement>(fixture, "workspace-picker-select");
    select!.value = "";
    select!.dispatchEvent(new Event("change", { bubbles: true }));
    fixture.detectChanges();

    expect(onChange).toHaveBeenCalledWith("");
    expect(fixture.componentInstance.value()).toBeNull();
  });

  it("shows a stored id that is not registered as an explicit invalid option", () => {
    const fixture = mount({ workspaces: [WORKSPACES[0]] });
    fixture.componentInstance.writeValue("ws-missing");
    fixture.detectChanges();

    const select = byTestId<HTMLSelectElement>(fixture, "workspace-picker-select");
    expect(select!.value).toBe("ws-missing");
    expect(select!.getAttribute("aria-invalid")).toBe("true");

    const invalid = byTestId(fixture, "workspace-picker-invalid");
    expect(invalid).not.toBeNull();
    expect(invalid!.getAttribute("role")).toBe("status");
    expect(normalizeText(invalid!.textContent)).toContain("id=ws-missing");
    expect(select!.getAttribute("aria-describedby")).toBe(
      invalid!.getAttribute("id")
    );
  });

  it("filters options by the search term while keeping the current selection", () => {
    const fixture = mount({ workspaces: WORKSPACES });
    fixture.componentInstance.writeValue("ws-2");
    fixture.detectChanges();

    const search = byTestId<HTMLInputElement>(fixture, "workspace-picker-search");
    search!.value = "scratch";
    search!.dispatchEvent(new Event("input", { bubbles: true }));
    fixture.detectChanges();

    const select = byTestId<HTMLSelectElement>(fixture, "workspace-picker-select");
    expect(Array.from(select!.options).map((option) => option.value)).toEqual([
      "",
      "ws-2",
    ]);
    expect(fixture.componentInstance.search()).toBe("scratch");
  });

  it("explains when no workspaces are registered yet", () => {
    const fixture = mount({ workspaces: [] });

    expect(normalizeText(harnessRoot(fixture).textContent)).toContain(
      "harness.projects.workspace.noneRegistered"
    );
    expect(byTestId(fixture, "workspace-picker-invalid")).toBeNull();
  });

  it("honours the id and testid prefix supplied by the parent", () => {
    const fixture = mount({
      workspaces: WORKSPACES,
      controlId: "settings-workspace",
      testIdPrefix: "settings-workspace-picker",
    });

    const select = byTestId<HTMLSelectElement>(
      fixture,
      "settings-workspace-picker-select"
    );
    expect(select?.id).toBe("settings-workspace");
    expect(byTestId(fixture, "settings-workspace-picker-search")?.getAttribute("id")).toBe(
      "settings-workspace-search"
    );
  });

  it("disables the search and select controls when the form control is disabled", () => {
    const fixture = mount({ workspaces: WORKSPACES });
    fixture.componentInstance.setDisabledState(true);
    fixture.detectChanges();

    expect(
      (byTestId<HTMLSelectElement>(fixture, "workspace-picker-select") as HTMLSelectElement)
        .disabled
    ).toBe(true);
    expect(
      (byTestId<HTMLInputElement>(fixture, "workspace-picker-search") as HTMLInputElement)
        .disabled
    ).toBe(true);
  });

  it("has no WCAG A/AA axe violations", async () => {
    const fixture = mount({ workspaces: WORKSPACES });
    fixture.componentInstance.writeValue("ws-1");
    fixture.detectChanges();

    await expectNoAxeViolations(harnessRoot(fixture));
  });
});
