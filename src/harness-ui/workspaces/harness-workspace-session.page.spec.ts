import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideRouter } from "@angular/router";
import { of, throwError, Subject } from "rxjs";

import { HarnessWorkspaceSessionPage } from "@decaf-ts/for-angular/harness-ui";
import type { HarnessCostRow } from "../ai/types";
import type { AgenticSessionEvent, SessionSummary } from "../api/types";
import {
  createFakeHarnessApi,
  expectNoAxeViolations,
  graphView,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
  projectView,
  workspaceView,
} from "../testing/harness-ui-testing";

const CONSOLE_LOG = jest.spyOn(console, "log").mockImplementation(() => undefined);

afterAll(() => CONSOLE_LOG.mockRestore());

const WORKSPACES = [
  workspaceView({
    workspaceId: "ws-1",
    title: "Main workspace",
    sessionIds: ["sess-1"],
  }),
];

const SESSIONS: SessionSummary[] = [
  {
    sessionId: "sess-1",
    title: "Fix the login page",
    model: "gpt-5-mini",
    status: "idle",
    createdAt: 1_700_000_000_000,
    updatedAt: 1_700_000_000_000,
  },
];

const PATCH = [
  "*** Update File: src/app.ts",
  "@@ -1 +1,2 @@",
  " const keep = true;",
  "+const fresh = 1;",
  "-const stale = 0;",
].join("\n");

function sessionEvent(
  seq: number,
  type: string,
  payload: Record<string, unknown>
): AgenticSessionEvent {
  return {
    id: `sess-1:${seq}`,
    sessionId: "sess-1",
    seq,
    type,
    payload,
    ts: 1_700_000_000_000 + seq,
  };
}

const EVENTS: AgenticSessionEvent[] = [
  sessionEvent(1, "user/message", { content: "Please update the page." }),
  sessionEvent(2, "tool/call", {
    call: { id: "call-1", name: "apply_patch", args: { input: PATCH } },
    arguments: JSON.stringify({ input: PATCH }),
  }),
  sessionEvent(3, "tool/result", {
    call: { id: "call-1", name: "apply_patch" },
    result: { content: "applied", isError: false },
  }),
  sessionEvent(4, "tool/call", {
    call: { id: "check-1", name: "npm test" },
    arguments: { command: "npm test" },
  }),
  sessionEvent(5, "tool/result", {
    call: { id: "check-1", name: "npm test" },
    result: { content: "all green", isError: false },
  }),
];

// `parsePatchFiles` is fed a raw patch string by `projectWorkspaceSession`; the
// projection only extracts a diff when the tool call carries the raw patch (as
// opposed to the JSON-encoded `arguments` the durable log stores today — see
// `workspace-session-model.spec.ts`). This fixture exercises the rendering of
// the diff/changed-file UI contract independently of that extraction defect.
const RAW_PATCH_EVENTS: AgenticSessionEvent[] = [
  sessionEvent(1, "user/message", { content: "Please update the page." }),
  sessionEvent(2, "tool/call", {
    call: { id: "call-1", name: "apply_patch" },
    arguments: PATCH,
  }),
  sessionEvent(3, "tool/result", {
    call: { id: "call-1", name: "apply_patch" },
    result: { content: "applied", isError: false },
  }),
];

const RAW_RENDER_EVENTS: AgenticSessionEvent[] = [
  ...RAW_PATCH_EVENTS,
  sessionEvent(4, "tool/call", {
    call: { id: "check-1", name: "npm test" },
    arguments: { command: "npm test" },
  }),
  sessionEvent(5, "tool/result", {
    call: { id: "check-1", name: "npm test" },
    result: { content: "all green", isError: false },
  }),
];

const COST_ROWS: HarnessCostRow[] = [
  {
    id: "cost-1",
    provider: "openai",
    model: "gpt-5-mini",
    inputTokens: 1200,
    outputTokens: 3400,
    reasoningTokens: 200,
    totalCost: 0.62,
    currency: "USD",
    createdAt: 1_700_000_000_000,
  },
  {
    id: "cost-2",
    provider: "openai",
    model: "gpt-5-mini",
    inputTokens: 800,
    outputTokens: 2100,
    reasoningTokens: 100,
    totalCost: 0.41,
    currency: "USD",
    createdAt: 1_700_000_001_000,
  },
];

describe("HarnessWorkspaceSessionPage", () => {
  let api: ReturnType<typeof createFakeHarnessApi>;

  beforeEach(() => {
    api = createFakeHarnessApi();
    api.workspaces.mockReturnValue(of(WORKSPACES));
    api.sessions.mockReturnValue(of(SESSIONS));
    api.sessionEvents.mockReturnValue(of(EVENTS));
    api.aiCostRows.mockReturnValue(of(COST_ROWS));
    api.workspaceProjects.mockReturnValue(
      of([projectView({ id: "proj-1", name: "Apollo", key: "APL" })])
    );
    api.graph.mockReturnValue(
      of(
        graphView({
          nodes: [{ id: "task-1", title: "Ship it", status: "todo" }],
          order: ["task-1"],
        })
      )
    );

    TestBed.configureTestingModule({
      imports: [HarnessWorkspaceSessionPage],
      providers: [...harnessTestProviders(api), provideRouter([])],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(): ComponentFixture<HarnessWorkspaceSessionPage> {
    return mountHarness(HarnessWorkspaceSessionPage, { workspaceId: "ws-1" });
  }

  function byTestId<T extends HTMLElement = HTMLElement>(
    fixture: ComponentFixture<HarnessWorkspaceSessionPage>,
    testId: string
  ): T | null {
    return harnessRoot(fixture).querySelector(`[data-testid="${testId}"]`);
  }

  it("renders the workspace loading state", () => {
    api.workspaces.mockReturnValue(new Subject<never>().asObservable());

    const fixture = mount();

    expect(fixture.componentInstance.loading()).toBe(true);
    expect(
      normalizeText(
        harnessRoot(fixture).querySelector("[role='status']")?.textContent
      )
    ).toBe("harness.workspaces.loading");
  });

  it("renders the workspace error state", () => {
    api.workspaces.mockReturnValue(
      throwError(() => ({ status: 500, error: "boom" }))
    );

    const fixture = mount();
    const alert = harnessRoot(fixture).querySelector("[role='alert']");

    expect(normalizeText(alert?.textContent)).toContain("boom");
  });

  it("renders the empty state when the workspace id is unknown", () => {
    api.workspaces.mockReturnValue(of([]));

    const fixture = mount();

    expect(fixture.componentInstance.active()).toBeNull();
    expect(
      normalizeText(
        harnessRoot(fixture).querySelector("[role='status']")?.textContent
      )
    ).toBe("harness.workspaces.empty");
  });

  it("lists the workspace sessions and renders the selected transcript", () => {
    const fixture = mount();

    expect(api.sessions).toHaveBeenCalled();
    expect(api.sessionEvents).toHaveBeenCalledWith("sess-1");
    expect(api.aiCostRows).toHaveBeenCalledWith("sess-1");

    expect(byTestId(fixture, "workspace-session-page")).not.toBeNull();
    expect(byTestId(fixture, "workspace-session")).not.toBeNull();
    expect(
      normalizeText(
        fixture.componentInstance.sessions()[0]?.title
      )
    ).toBe("Fix the login page");
    expect(
      normalizeText(byTestId(fixture, "workspace-session-sess-1")?.textContent)
    ).toContain("Fix the login page");

    const transcript = byTestId(fixture, "workspace-session");
    expect(normalizeText(transcript?.textContent)).toContain(
      "Please update the page."
    );
    expect(
      byTestId(fixture, "workspace-session-tool-apply_patch")
    ).not.toBeNull();
  });

  it("renders the inline diff and changed-file rows when a diff is projected", () => {
    api.sessionEvents.mockReturnValue(of(RAW_PATCH_EVENTS));

    const fixture = mount();

    expect(byTestId(fixture, "workspace-session-diff")).not.toBeNull();
    expect(
      normalizeText(byTestId(fixture, "workspace-session-diff")?.textContent)
    ).toContain("src/app.ts");
  });

  it("switches the tab panel through files, checks and usage", () => {
    api.sessionEvents.mockReturnValue(of(RAW_RENDER_EVENTS));

    const fixture = mount();

    (byTestId(fixture, "workspace-session-tab-files") as HTMLButtonElement).click();
    fixture.detectChanges();
    const changed = byTestId(fixture, "workspace-session-changed");
    expect(normalizeText(changed?.textContent)).toContain("src/app.ts");
    expect(normalizeText(changed?.textContent)).toContain("+1");
    expect(normalizeText(changed?.textContent)).toContain("-1");

    (byTestId(fixture, "workspace-session-tab-checks") as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(
      normalizeText(byTestId(fixture, "workspace-session-check")?.textContent)
    ).toBe("npm test");

    (byTestId(fixture, "workspace-session-tab-usage") as HTMLButtonElement).click();
    fixture.detectChanges();
    const cost = byTestId(fixture, "workspace-session-cost");
    expect(normalizeText(cost?.textContent)).toContain("2");
    expect(normalizeText(cost?.textContent)).toContain("1.03");

    (byTestId(fixture, "workspace-session-tab-graph") as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(
      harnessRoot(fixture).querySelector("ngx-decaf-run-graph-mini")
    ).not.toBeNull();
  });

  it("links back to the workspace list and opens the session in chat", () => {
    const fixture = mount();
    const root = harnessRoot(fixture);

    expect(
      byTestId(fixture, "workspace-session-back")?.getAttribute("href")
    ).toBe("/workspaces");
    expect(
      byTestId(fixture, "workspace-session-open-chat")?.getAttribute("href")
    ).toBe("/chat/sess-1");
  });

  it("shows honest empty states for a workspace with no sessions", () => {
    api.workspaces.mockReturnValue(
      of([workspaceView({ workspaceId: "ws-1", title: "Empty", sessionIds: [] })])
    );

    const fixture = mount();

    expect(api.sessions).not.toHaveBeenCalled();

    (byTestId(fixture, "workspace-session-tab-files") as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(
      normalizeText(
        byTestId(fixture, "workspace-session")?.querySelector("[role='status']")
          ?.textContent
      )
    ).toBe("harness.workspaces.session.select");
    expect(
      normalizeText(
        harnessRoot(fixture).querySelector(
          ".harness-workspace-session__panel [role='status']"
        )?.textContent
      )
    ).toBe("harness.workspaces.session.changedFilesEmpty");

    (byTestId(fixture, "workspace-session-tab-checks") as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(
      normalizeText(
        harnessRoot(fixture).querySelector(
          ".harness-workspace-session__panel [role='status']"
        )?.textContent
      )
    ).toBe("harness.workspaces.session.checksEmpty");

    (byTestId(fixture, "workspace-session-tab-usage") as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(
      normalizeText(
        harnessRoot(fixture).querySelector(
          ".harness-workspace-session__panel [role='status']"
        )?.textContent
      )
    ).toBe("harness.workspaces.session.costEmpty");
    expect(byTestId(fixture, "workspace-session-cost")).toBeNull();
  });

  it("renders a session with no messages as an explicit transcript empty state", () => {
    api.sessionEvents.mockReturnValue(of([]));

    const fixture = mount();

    expect(
      normalizeText(
        byTestId(fixture, "workspace-session")?.querySelector("[role='status']")
          ?.textContent
      )
    ).toBe("harness.workspaces.session.transcriptEmpty");
  });

  it("has no WCAG A/AA axe violations for the loaded session surface", async () => {
    const fixture = mount();

    await expectNoAxeViolations(harnessRoot(fixture));
  });
});
