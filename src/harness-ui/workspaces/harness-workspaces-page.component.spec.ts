import { ComponentFixture, TestBed } from "@angular/core/testing";
import { Subject, of, throwError } from "rxjs";

import { CodeEditorComponent } from "@decaf-ts/for-angular/code-editor";
import { HarnessWorkspacesPage } from "@decaf-ts/for-angular/harness-ui";
import { TerminalSurfaceComponent } from "@decaf-ts/for-angular/terminal";
import type { WorkspaceDirectoryEntry } from "../api/types";
import {
  createFakeHarnessApi,
  directoryResult,
  expectNoAxeViolations,
  fileText,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
  projectView,
  StubCodeEditorComponent,
  StubTerminalSurfaceComponent,
  workspaceView,
} from "../testing/harness-ui-testing";

const WORKSPACES = [
  workspaceView({ workspaceId: "ws-1", title: "Main workspace" }),
  workspaceView({ workspaceId: "ws-2", title: "Scratch workspace" }),
];

const ENTRIES: WorkspaceDirectoryEntry[] = [
  { name: "src", path: "src", type: "directory" },
  { name: "README.md", path: "README.md", type: "file" },
];

describe("HarnessWorkspacesPage", () => {
  let api: ReturnType<typeof createFakeHarnessApi>;

  beforeEach(() => {
    api = createFakeHarnessApi();
    TestBed.configureTestingModule({
      imports: [HarnessWorkspacesPage],
      providers: harnessTestProviders(api),
    });
    TestBed.overrideComponent(HarnessWorkspacesPage, {
      remove: {
        imports: [CodeEditorComponent, TerminalSurfaceComponent],
      },
      add: {
        imports: [StubCodeEditorComponent, StubTerminalSurfaceComponent],
      },
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(): ComponentFixture<HarnessWorkspacesPage> {
    return mountHarness(HarnessWorkspacesPage, {});
  }

  function workspaceButtons(
    fixture: ComponentFixture<HarnessWorkspacesPage>
  ): HTMLButtonElement[] {
    return Array.from(
      harnessRoot(fixture).querySelectorAll(".harness-workspaces__workspace")
    ) as HTMLButtonElement[];
  }

  function entryButtons(
    fixture: ComponentFixture<HarnessWorkspacesPage>
  ): HTMLButtonElement[] {
    return Array.from(
      harnessRoot(fixture).querySelectorAll(".harness-workspaces__entry")
    ) as HTMLButtonElement[];
  }

  it("renders the workspace loading state", () => {
    api.workspaces.mockReturnValue(new Subject<never>().asObservable());

    const fixture = mount();
    const status = harnessRoot(fixture).querySelector(
      ".harness-workspaces__list [role='status']"
    );

    expect(fixture.componentInstance.loading()).toBe(true);
    expect(normalizeText(status?.textContent)).toBe("harness.workspaces.loading");
  });

  it("renders the empty workspace state", () => {
    api.workspaces.mockReturnValue(of([]));

    const fixture = mount();
    const status = harnessRoot(fixture).querySelector(
      ".harness-workspaces__list [role='status']"
    );

    expect(normalizeText(status?.textContent)).toBe("harness.workspaces.empty");
    expect(workspaceButtons(fixture)).toHaveLength(0);
  });

  it("renders the workspace error state and retries loading", () => {
    api.workspaces.mockReturnValue(throwError(() => ({ status: 500, error: "boom" })));

    const fixture = mount();
    const alert = harnessRoot(fixture).querySelector(
      ".harness-workspaces__state--error"
    ) as HTMLElement;

    expect(alert.getAttribute("role")).toBe("alert");
    expect(normalizeText(alert.textContent)).toContain("boom");

    (alert.querySelector("button") as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(api.workspaces).toHaveBeenCalledTimes(2);
  });

  it("auto-selects the first workspace, marks it current and lists its files", () => {
    api.workspaces.mockReturnValue(of(WORKSPACES));
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));

    const fixture = mount();
    const buttons = workspaceButtons(fixture);

    expect(fixture.componentInstance.activeId()).toBe("ws-1");
    expect(api.workspaceFiles).toHaveBeenCalledWith("ws-1", { path: "." });
    expect(buttons).toHaveLength(2);
    expect(buttons[0].getAttribute("aria-current")).toBe("true");
    expect(buttons[1].hasAttribute("aria-current")).toBe(false);
    expect(entryButtons(fixture)).toHaveLength(2);
    expect(normalizeText(entryButtons(fixture)[1].textContent)).toContain("README.md");
    expect(
      harnessRoot(fixture).querySelector(".stub-terminal")?.getAttribute(
        "aria-disabled"
      )
    ).toBe("true");
  });

  it("loads files for a newly selected workspace", () => {
    api.workspaces.mockReturnValue(of(WORKSPACES));
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));

    const fixture = mount();
    workspaceButtons(fixture)[1].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.activeId()).toBe("ws-2");
    expect(api.workspaceFiles).toHaveBeenLastCalledWith("ws-2", { path: "." });
    expect(workspaceButtons(fixture)[1].getAttribute("aria-current")).toBe("true");
  });

  it("renders files loading, empty and error states", () => {
    api.workspaces.mockReturnValue(of([WORKSPACES[0]]));

    const pending = new Subject<never>();
    api.workspaceFiles.mockReturnValue(pending.asObservable());
    const loading = mount();
    expect(
      normalizeText(
        loading.nativeElement.querySelector(
          ".harness-workspaces__files [role='status']"
        )?.textContent
      )
    ).toBe("harness.workspaces.filesLoading");
    loading.destroy();

    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: [] })));
    const empty = mount();
    expect(
      normalizeText(
        empty.nativeElement.querySelector(
          ".harness-workspaces__files [role='status']"
        )?.textContent
      )
    ).toBe("harness.workspaces.filesEmpty");
    empty.destroy();

    api.workspaceFiles.mockReturnValue(
      throwError(() => ({ status: 500, error: "files-boom" }))
    );
    const errored = mount();
    const alert = errored.nativeElement.querySelector(
      ".harness-workspaces__files [role='alert']"
    ) as HTMLElement;
    expect(normalizeText(alert.textContent)).toContain("files-boom");
    (alert.querySelector("button") as HTMLButtonElement).click();
    errored.detectChanges();
    expect(api.workspaceFiles).toHaveBeenCalledTimes(4);
  });

  it("navigates into a directory and opens a file into the editor surface", () => {
    api.workspaces.mockReturnValue(of([WORKSPACES[0]]));
    api.workspaceFiles.mockImplementation(
      (_id: string, query: { path?: string }) =>
        of(
          query.path === "."
            ? directoryResult({ path: ".", entries: ENTRIES })
            : directoryResult({
                path: "src",
                entries: [{ name: "app.ts", path: "src/app.ts", type: "file" }],
              })
        )
    );
    api.workspaceFile.mockReturnValue(
      of(fileText({ path: "src/app.ts", text: "export const answer = 42;" }))
    );

    const fixture = mount();
    entryButtons(fixture)[0].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.currentPath()).toBe("src");
    expect(entryButtons(fixture)).toHaveLength(1);
    expect(normalizeText(entryButtons(fixture)[0].textContent)).toContain("app.ts");

    entryButtons(fixture)[0].click();
    fixture.detectChanges();

    expect(api.workspaceFile).toHaveBeenCalledWith("ws-1", { path: "src/app.ts" });
    expect(fixture.componentInstance.fileContent()).toBe(
      "export const answer = 42;"
    );
    expect(
      normalizeText(
        harnessRoot(fixture).querySelector(".stub-code-editor")?.textContent
      )
    ).toBe("export const answer = 42;");
  });

  it("renders the file loading and file error states", () => {
    api.workspaces.mockReturnValue(of([WORKSPACES[0]]));
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));

    const pending = new Subject<never>();
    api.workspaceFile.mockReturnValue(pending.asObservable());
    const loading = mount();
    (loading.nativeElement.querySelectorAll(
      ".harness-workspaces__entry"
    )[1] as HTMLButtonElement).click();
    loading.detectChanges();
    expect(
      normalizeText(
        loading.nativeElement.querySelector(
          ".harness-workspaces__editor [role='status']"
        )?.textContent
      )
    ).toBe("harness.workspaces.fileLoading");
    loading.destroy();

    api.workspaceFile.mockReturnValue(
      throwError(() => ({ status: 500, error: "file-boom" }))
    );
    const errored = mount();
    const beforeError = api.workspaceFile.mock.calls.length;
    (errored.nativeElement.querySelectorAll(
      ".harness-workspaces__entry"
    )[1] as HTMLButtonElement).click();
    errored.detectChanges();
    const editorAlert = errored.nativeElement.querySelector(
      ".harness-workspaces__editor [role='alert']"
    ) as HTMLElement;
    expect(normalizeText(editorAlert.textContent)).toContain("file-boom");
    expect(api.workspaceFile).toHaveBeenCalledTimes(beforeError + 1);
    expect(api.workspaceFile).toHaveBeenLastCalledWith("ws-1", {
      path: "README.md",
    });

    const retry = editorAlert.querySelector("button") as HTMLButtonElement;
    expect(normalizeText(retry.textContent)).toBe("harness.common.retry");
    retry.click();
    errored.detectChanges();

    expect(api.workspaceFile).toHaveBeenCalledTimes(beforeError + 2);
    expect(api.workspaceFile).toHaveBeenLastCalledWith("ws-1", {
      path: "README.md",
    });
  });

  function byTestId<T extends HTMLElement = HTMLElement>(
    fixture: ComponentFixture<HarnessWorkspacesPage>,
    testId: string
  ): T | null {
    return harnessRoot(fixture).querySelector(`[data-testid="${testId}"]`);
  }

  it("lists the projects assigned to the active workspace through the reverse lookup", () => {
    api.workspaces.mockReturnValue(of([WORKSPACES[0]]));
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));
    api.workspaceProjects.mockReturnValue(
      of([
        projectView({ id: "p1", name: "Alpha", key: "ALP", workspaceId: "ws-1" }),
        projectView({ id: "p2", name: "Beta", key: "BET", workspaceId: "ws-1" }),
      ])
    );

    const fixture = mount();

    expect(api.workspaceProjects).toHaveBeenCalledWith("ws-1");
    expect(byTestId(fixture, "workspace-resources")).not.toBeNull();
    const alpha = byTestId(fixture, "workspace-project-p1");
    const beta = byTestId(fixture, "workspace-project-p2");
    expect(normalizeText(alpha?.textContent)).toContain("Alpha");
    expect(normalizeText(alpha?.textContent)).toContain("ALP");
    expect(normalizeText(beta?.textContent)).toContain("Beta");
    expect(byTestId(fixture, "workspace-projects-empty")).toBeNull();
  });

  it("renders the assigned-projects loading and empty states", () => {
    api.workspaces.mockReturnValue(of([WORKSPACES[0]]));
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));
    api.workspaceProjects.mockReturnValue(new Subject<never>().asObservable());

    const loading = mount();
    expect(
      normalizeText(
        loading.nativeElement.querySelector(
          "[data-testid='workspace-resources'] [role='status']"
        )?.textContent
      )
    ).toBe("harness.workspaces.projects.loading");
    loading.destroy();

    api.workspaceProjects.mockReturnValue(of([]));
    const empty = mount();
    expect(
      normalizeText(byTestId(empty, "workspace-projects-empty")?.textContent)
    ).toBe("harness.workspaces.projects.empty");
    empty.destroy();
  });

  it("renders the assigned-projects error state and retries the lookup", () => {
    api.workspaces.mockReturnValue(of([WORKSPACES[0]]));
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));
    api.workspaceProjects.mockReturnValue(
      throwError(() => ({ status: 500, error: "projects-boom" }))
    );

    const fixture = mount();
    const alert = fixture.nativeElement.querySelector(
      "[data-testid='workspace-resources'] [role='alert']"
    ) as HTMLElement;

    expect(normalizeText(alert?.textContent)).toContain("projects-boom");

    const callsBefore = api.workspaceProjects.mock.calls.length;
    (
      alert.querySelector(
        "[data-testid='workspace-projects-retry']"
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    expect(api.workspaceProjects.mock.calls.length).toBeGreaterThan(callsBefore);
  });

  it("reloads the assigned projects when the active workspace changes", () => {
    api.workspaces.mockReturnValue(of(WORKSPACES));
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));
    api.workspaceProjects.mockReturnValue(of([]));

    const fixture = mount();
    expect(api.workspaceProjects).toHaveBeenCalledWith("ws-1");

    workspaceButtons(fixture)[1].click();
    fixture.detectChanges();

    expect(api.workspaceProjects).toHaveBeenCalledWith("ws-2");
  });

  it("mounts workspace-scoped credential and integration bindings for the active workspace", () => {
    api.workspaces.mockReturnValue(of([WORKSPACES[0]]));
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));
    api.workspaceProjects.mockReturnValue(of([]));

    const fixture = mount();

    expect(byTestId(fixture, "credentials-section")).not.toBeNull();
    expect(byTestId(fixture, "integrations-bindings-section")).not.toBeNull();
    expect(
      byTestId(fixture, "credentials-section")?.getAttribute("data-scope-kind")
    ).toBe("workspace");
    expect(
      byTestId(fixture, "integrations-bindings-section")?.getAttribute(
        "data-scope-kind"
      )
    ).toBe("workspace");
    expect(api.credentials).toHaveBeenCalledWith({ workspaceId: "ws-1" });
    expect(api.integrations).toHaveBeenCalledWith({ workspaceId: "ws-1" });
  });

  it("has no WCAG A/AA axe violations for the loaded workspace screen", async () => {
    api.workspaces.mockReturnValue(of([WORKSPACES[0]]));
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));

    const fixture = mount();

    await expectNoAxeViolations(harnessRoot(fixture));
  });
});
