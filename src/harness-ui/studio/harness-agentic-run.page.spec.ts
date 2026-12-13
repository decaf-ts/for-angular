import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideRouter } from "@angular/router";
import { provideTranslateService, TranslateService } from "@ngx-translate/core";
import { of } from "rxjs";

import { HarnessAgenticRunPage } from "./harness-agentic-run.page";
import type { AgenticSessionMeta } from "../api/types";
import en from "../../lib/i18n/data/en.json";
import {
  agentProfileView,
  agenticRunView,
  agenticSessionEvent,
  createFakeHarnessApi,
  expectNoAxeViolations,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
  settleFixture,
} from "../testing/harness-ui-testing";

const EN = en as unknown as { harness: { studio: { agentic: unknown } } };

function t(path: string): string {
  return path
    .split(".")
    .reduce<unknown>(
      (node, part) => (node as Record<string, unknown>)[part],
      EN
    ) as string;
}

const SESSIONS: AgenticSessionMeta[] = [
  {
    sessionId: "s-root",
    parentSessionId: null,
    agentId: "agent-root",
    label: "Orchestrator",
    depth: 0,
  },
  {
    sessionId: "s-child-a",
    parentSessionId: "s-root",
    agentId: "agent-researcher",
    label: "Researcher",
    depth: 1,
  },
  {
    sessionId: "s-child-b",
    parentSessionId: "s-root",
    agentId: "agent-writer",
    label: "Writer",
    depth: 1,
  },
];

describe("HarnessAgenticRunPage", () => {
  let api: ReturnType<typeof createFakeHarnessApi>;
  const fetchMock = jest.fn(() => new Promise<Response>(() => {}));

  beforeEach(() => {
    (globalThis as Record<string, unknown>)["fetch"] = fetchMock;
    api = createFakeHarnessApi();
    api.agents.mockReturnValue(
      of([agentProfileView({ id: "agent-1", name: "Orchestrator" })])
    );

    TestBed.configureTestingModule({
      imports: [HarnessAgenticRunPage],
      providers: [
        ...harnessTestProviders(api),
        provideTranslateService(),
        provideRouter([]),
      ],
    });

    const translate = TestBed.inject(TranslateService);
    translate.setDefaultLang("en");
    translate.use("en");
    translate.setTranslation("en", en, true);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    fetchMock.mockClear();
    delete (globalThis as Record<string, unknown>)["fetch"];
  });

  function mount(
    inputs: Record<string, unknown> = {}
  ): ComponentFixture<HarnessAgenticRunPage> {
    return mountHarness(HarnessAgenticRunPage, inputs);
  }

  function byTestId(
    fixture: ComponentFixture<HarnessAgenticRunPage>,
    id: string
  ): HTMLElement | null {
    return harnessRoot(fixture).querySelector(`[data-testid="${id}"]`);
  }

  function delegationButton(
    fixture: ComponentFixture<HarnessAgenticRunPage>,
    sessionId: string
  ): HTMLButtonElement {
    const item = harnessRoot(fixture).querySelector(
      `[role="treeitem"][data-session-id="${sessionId}"]`
    ) as HTMLElement;
    const button = item.querySelector(
      '[data-testid="agentic-delegation"]'
    ) as HTMLButtonElement;
    return button;
  }

  it("renders the idle team-run surface", async () => {
    const fixture = mount();

    expect(byTestId(fixture, "studio-agentic-page")).not.toBeNull();
    const idle = byTestId(fixture, "agentic-idle");
    expect(idle).not.toBeNull();
    expect(normalizeText(idle!.textContent)).toBe(
      t("harness.studio.agentic.tree.empty")
    );
    const status = byTestId(fixture, "agentic-status");
    expect(status?.getAttribute("data-status")).toBe("idle");
    expect(normalizeText(status?.textContent)).toBe(
      t("harness.studio.agentic.status.idle")
    );

    await expectNoAxeViolations(harnessRoot(fixture));
  });

  it("starts a run and shows the running status", async () => {
    const fixture = mount();
    fixture.componentInstance.request.set("Summarise the repository");
    fixture.detectChanges();

    const run = byTestId(fixture, "agentic-run") as HTMLButtonElement;
    expect(run.disabled).toBe(false);
    run.click();
    await settleFixture(fixture);

    expect(api.startAgenticRun).toHaveBeenCalledWith({
      rootAgentId: "agent-1",
      prompt: "Summarise the repository",
    });
    const status = byTestId(fixture, "agentic-status");
    expect(status?.getAttribute("data-status")).toBe("running");
    expect(normalizeText(status?.textContent)).toBe(
      t("harness.studio.agentic.status.running")
    );
    expect(byTestId(fixture, "agentic-error")).toBeNull();
  });

  it("renders the delegation tree from the run sessions (root plus two children)", async () => {
    api.agenticRun.mockReturnValue(
      of(
        agenticRunView({
          runId: "run-9",
          rootSessionId: "s-root",
          rootAgentId: "agent-root",
          sessions: SESSIONS,
        })
      )
    );

    const fixture = mount({ runId: "run-9" });
    await settleFixture(fixture);

    expect(api.agenticRun).toHaveBeenCalledWith("run-9");
    expect(byTestId(fixture, "agentic-idle")).toBeNull();

    const items = Array.from(
      harnessRoot(fixture).querySelectorAll('[role="treeitem"]')
    ) as HTMLElement[];
    expect(items).toHaveLength(3);

    const rows = items.map((item) => ({
      sessionId: item.getAttribute("data-session-id"),
      depth: item.getAttribute("data-depth"),
      agentId: item.getAttribute("data-agent-id"),
      level: item.getAttribute("aria-level"),
      label: normalizeText(
        item.querySelector(".harness-agentic__node-label")?.textContent
      ),
    }));

    expect(rows[0]).toMatchObject({
      sessionId: "s-root",
      depth: "0",
      agentId: "agent-root",
      level: "1",
      label: "Orchestrator",
    });
    expect(rows[1]).toMatchObject({
      sessionId: "s-child-a",
      depth: "1",
      agentId: "agent-researcher",
      level: "2",
      label: "Researcher",
    });
    expect(rows[2]).toMatchObject({
      sessionId: "s-child-b",
      depth: "1",
      agentId: "agent-writer",
      level: "2",
      label: "Writer",
    });
  });

  it("opens a child conversation from its durable session events", async () => {
    api.agenticRun.mockReturnValue(
      of(
        agenticRunView({
          runId: "run-9",
          rootSessionId: "s-root",
          sessions: SESSIONS,
        })
      )
    );
    api.sessionEvents.mockImplementation((sessionId: string) => {
      if (sessionId === "s-child-a") {
        return of([
          agenticSessionEvent({
            id: "s-child-a:1",
            sessionId: "s-child-a",
            seq: 1,
            type: "user/message",
            payload: { content: "Child question" },
          }),
          agenticSessionEvent({
            id: "s-child-a:2",
            sessionId: "s-child-a",
            seq: 2,
            type: "assistant/message",
            payload: { message: { content: "Child answer" } },
          }),
        ]);
      }
      return of([
        agenticSessionEvent({
          id: `${sessionId}:1`,
          sessionId,
          seq: 1,
          type: "user/message",
          payload: { content: "Root question" },
        }),
      ]);
    });

    const fixture = mount({ runId: "run-9" });
    await settleFixture(fixture);

    expect(api.sessionEvents).toHaveBeenCalledWith("s-root");
    expect(normalizeText(byTestId(fixture, "agentic-transcript")!.textContent))
      .toContain("Root question");

    delegationButton(fixture, "s-child-a").click();
    await settleFixture(fixture);

    expect(api.sessionEvents).toHaveBeenCalledWith("s-child-a");
    const meta = byTestId(fixture, "agentic-conversation-meta");
    expect(normalizeText(meta?.textContent)).toContain("Researcher");
    const transcript = normalizeText(
      byTestId(fixture, "agentic-transcript")!.textContent
    );
    expect(transcript).toContain("Child question");
    expect(transcript).toContain("Child answer");
    expect(transcript).not.toContain("Root question");

    const messages = Array.from(
      harnessRoot(fixture).querySelectorAll('[data-testid="agentic-message"]')
    ) as HTMLElement[];
    expect(messages.map((message) => message.getAttribute("data-role"))).toEqual([
      "user",
      "assistant",
    ]);
  });

  it("cancels a running run through the stop button", async () => {
    const fixture = mount();
    fixture.componentInstance.request.set("Do the work");
    fixture.detectChanges();
    (byTestId(fixture, "agentic-run") as HTMLButtonElement).click();
    await settleFixture(fixture);

    const stop = byTestId(fixture, "agentic-stop") as HTMLButtonElement;
    expect(stop.disabled).toBe(false);
    stop.click();
    await settleFixture(fixture);

    expect(api.cancelAgenticRun).toHaveBeenCalledTimes(1);
    expect(api.cancelAgenticRun).toHaveBeenCalledWith(
      "run-1",
      expect.stringContaining("cancelled")
    );
    expect(byTestId(fixture, "agentic-status")?.getAttribute("data-status")).toBe(
      "cancelled"
    );
  });

  it("renders an error state when the run view carries an error", async () => {
    api.agenticRun.mockReturnValue(
      of(
        agenticRunView({
          runId: "run-err",
          rootSessionId: "s-root",
          status: "error",
          error: "Orchestrator crashed",
        })
      )
    );

    const fixture = mount({ runId: "run-err" });
    await settleFixture(fixture);

    const alert = byTestId(fixture, "agentic-error");
    expect(alert).not.toBeNull();
    expect(normalizeText(alert?.textContent)).toContain("Orchestrator crashed");
    expect(byTestId(fixture, "agentic-status")?.getAttribute("data-status")).toBe(
      "error"
    );

    await expectNoAxeViolations(harnessRoot(fixture));
  });

  it("renders a finished run without an error alert", async () => {
    api.agenticRun.mockReturnValue(
      of(
        agenticRunView({
          runId: "run-done",
          rootSessionId: "s-root",
          status: "done",
          error: undefined,
        })
      )
    );

    const fixture = mount({ runId: "run-done" });
    await settleFixture(fixture);

    expect(byTestId(fixture, "agentic-error")).toBeNull();
    expect(byTestId(fixture, "agentic-status")?.getAttribute("data-status")).toBe(
      "done"
    );
    expect(
      normalizeText(byTestId(fixture, "agentic-status")?.textContent)
    ).toBe(t("harness.studio.agentic.status.done"));
  });

  it("never renders a raw harness.studio.agentic translation key", async () => {
    const fixture = mount({ runId: "run-9" });
    await settleFixture(fixture);
    const rendered = harnessRoot(fixture).textContent ?? "";

    expect(rendered).not.toContain("harness.studio.agentic.");
    expect(rendered).toContain(t("harness.studio.agentic.title"));
    expect(rendered).toContain(t("harness.studio.agentic.tree.title"));
    expect(rendered).toContain(t("harness.studio.agentic.conversation.title"));
  });
});
