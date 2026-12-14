import { ComponentFixture, TestBed } from "@angular/core/testing";
import { Subject, of, throwError } from "rxjs";

import { HarnessWorkspaceFilesTab } from "@decaf-ts/for-angular/harness-ui";
import type { WorkspaceDirectoryEntry } from "../api/types";
import {
  createFakeHarnessApi,
  directoryResult,
  expectNoAxeViolations,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
} from "../testing/harness-ui-testing";

const ENTRIES: WorkspaceDirectoryEntry[] = [
  { name: "src", path: "src", type: "directory" },
  { name: "README.md", path: "README.md", type: "file" },
];

describe("HarnessWorkspaceFilesTab", () => {
  let api: ReturnType<typeof createFakeHarnessApi>;

  beforeEach(() => {
    api = createFakeHarnessApi();
    TestBed.configureTestingModule({
      imports: [HarnessWorkspaceFilesTab],
      providers: harnessTestProviders(api),
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(
    inputs: Record<string, unknown> = {}
  ): ComponentFixture<HarnessWorkspaceFilesTab> {
    return mountHarness(HarnessWorkspaceFilesTab, inputs);
  }

  function entries(
    fixture: ComponentFixture<HarnessWorkspaceFilesTab>
  ): HTMLButtonElement[] {
    return Array.from(
      harnessRoot(fixture).querySelectorAll(".harness-workspace-files__entry")
    ) as HTMLButtonElement[];
  }

  it("asks for a workspace when none is provided", () => {
    const fixture = mount();
    const message = harnessRoot(fixture).querySelector(
      ".harness-workspace-files__message[role='status']"
    );

    expect(normalizeText(message?.textContent)).toBe("harness.workspaces.pick");
    expect(api.workspaceFiles).not.toHaveBeenCalled();
  });

  it("renders the loading state while listing a workspace", () => {
    api.workspaceFiles.mockReturnValue(new Subject<never>().asObservable());

    const fixture = mount({ workspaceId: "ws-1" });
    const status = harnessRoot(fixture).querySelector(
      ".harness-workspace-files__message[role='status']"
    );

    expect(fixture.componentInstance.loading()).toBe(true);
    expect(normalizeText(status?.textContent)).toBe("harness.workspaces.filesLoading");
    expect(api.workspaceFiles).toHaveBeenCalledWith("ws-1", { path: "." });
  });

  it("renders the empty state", () => {
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: [] })));

    const fixture = mount({ workspaceId: "ws-1" });
    const status = harnessRoot(fixture).querySelector(
      ".harness-workspace-files__message[role='status']"
    );

    expect(normalizeText(status?.textContent)).toBe("harness.workspaces.filesEmpty");
  });

  it("renders the error state and retries the current path", () => {
    api.workspaceFiles.mockReturnValue(
      throwError(() => ({ status: 500, error: "boom" }))
    );

    const fixture = mount({ workspaceId: "ws-1" });
    const alert = harnessRoot(fixture).querySelector(
      ".harness-workspace-files__error"
    ) as HTMLElement;

    expect(alert.getAttribute("role")).toBe("alert");
    expect(normalizeText(alert.textContent)).toContain("boom");

    (alert.querySelector("button") as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(api.workspaceFiles).toHaveBeenCalledTimes(2);
    expect(api.workspaceFiles).toHaveBeenLastCalledWith("ws-1", { path: "." });
  });

  it("lists directory entries", () => {
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));

    const fixture = mount({ workspaceId: "ws-1" });
    const rendered = entries(fixture);

    expect(rendered).toHaveLength(2);
    expect(normalizeText(rendered[0].textContent)).toContain("src");
    expect(rendered[0].classList.contains("is-directory")).toBe(true);
    expect(normalizeText(rendered[1].textContent)).toContain("README.md");
    expect(rendered[1].classList.contains("is-directory")).toBe(false);
  });

  it("navigates into a directory and back up through history", () => {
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

    const fixture = mount({ workspaceId: "ws-1" });
    entries(fixture)[0].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.currentPath()).toBe("src");
    expect(fixture.componentInstance.history()).toEqual(["."]);
    expect(normalizeText(entries(fixture)[0].textContent)).toContain("app.ts");

    const up = harnessRoot(fixture).querySelector(
      ".harness-workspace-files__up"
    ) as HTMLButtonElement;
    expect(up).not.toBeNull();
    up.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.currentPath()).toBe(".");
    expect(fixture.componentInstance.history()).toEqual([]);
    expect(api.workspaceFiles).toHaveBeenLastCalledWith("ws-1", { path: "." });
  });

  it("emits fileSelected for files but not for directories", () => {
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));

    const fixture = mount({ workspaceId: "ws-1" });
    const selected: WorkspaceDirectoryEntry[] = [];
    fixture.componentInstance.fileSelected.subscribe((entry) =>
      selected.push(entry)
    );

    entries(fixture)[1].click();
    fixture.detectChanges();

    expect(selected).toEqual([ENTRIES[1]]);
    expect(api.workspaceFiles).toHaveBeenCalledTimes(1);
  });

  it("has no WCAG A/AA axe violations for a listed directory", async () => {
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));

    const fixture = mount({ workspaceId: "ws-1" });

    await expectNoAxeViolations(harnessRoot(fixture));
  });
});
