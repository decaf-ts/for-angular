import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideRouter } from "@angular/router";
import { Subject, of, throwError } from "rxjs";
import { HarnessAgentLibrary } from "@decaf-ts/for-angular/harness-ui";
import {
  agentProfileVersion,
  agentProfileView,
  buttonByText,
  createFakeHarnessApi,
  expectNoAxeViolations,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
  settleFixture,
} from "../testing/harness-ui-testing";

describe("HarnessAgentLibrary", () => {
  let api: ReturnType<typeof createFakeHarnessApi>;

  beforeEach(() => {
    api = createFakeHarnessApi();
    TestBed.configureTestingModule({
      imports: [HarnessAgentLibrary],
      providers: [...harnessTestProviders(api), provideRouter([])],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(): ComponentFixture<HarnessAgentLibrary> {
    return mountHarness(HarnessAgentLibrary, {});
  }

  it("shows the loading state while agents are in flight", () => {
    const pending = new Subject<never>();
    api.agents.mockReturnValue(pending.asObservable());

    const fixture = mount();
    const section = harnessRoot(fixture).querySelector(
      ".harness-studio-agents"
    ) as HTMLElement;

    expect(fixture.componentInstance.loading()).toBe(true);
    expect(section.getAttribute("aria-busy")).toBe("true");
    expect(api.agents).toHaveBeenCalledTimes(1);
  });

  it("renders the empty state", async () => {
    const fixture = mount();
    const empty = harnessRoot(fixture).querySelector(
      ".harness-studio-agents__empty"
    ) as HTMLElement;

    expect(normalizeText(empty.textContent)).toBe("harness.studio.list.empty");
    expect(empty.getAttribute("role")).toBe("status");

    await expectNoAxeViolations(harnessRoot(fixture));
  });

  it("links to the agentic team-run page", () => {
    const fixture = mount();
    const link = harnessRoot(fixture).querySelector(
      '[data-testid="studio-team-run-link"]'
    ) as HTMLAnchorElement;

    expect(link).not.toBeNull();
    expect(link.getAttribute("href")).toBe("/studio/team-run");
    expect(normalizeText(link.textContent)).toBe(
      "harness.studio.agentic.title"
    );
  });

  it("renders the error state when the list fails", () => {
    api.agents.mockReturnValue(
      throwError(() => ({ status: 500, error: "agent store down" }))
    );
    const fixture = mount();
    const alert = harnessRoot(fixture).querySelector(
      ".harness-studio-agents__alert"
    ) as HTMLElement;

    expect(alert.getAttribute("role")).toBe("alert");
    expect(normalizeText(alert.textContent)).toContain("agent store down");
  });

  it("renders the agent cards with model and published revision", () => {
    api.agents.mockReturnValue(
      of([
        agentProfileView({
          id: "a1",
          name: "Reviewer",
          model: "deepseek-chat",
          publishedRevision: 2,
        }),
        agentProfileView({ id: "a2", name: "Builder", model: "", publishedRevision: undefined }),
      ])
    );
    const fixture = mount();
    const cards = Array.from(
      harnessRoot(fixture).querySelectorAll(".harness-studio-agents__card")
    );

    expect(cards).toHaveLength(2);
    expect(normalizeText(cards[0].textContent)).toContain("Reviewer");
    expect(normalizeText(cards[0].textContent)).toContain("deepseek-chat · v2");
    expect(normalizeText(cards[1].textContent)).toContain("— · v0");
  });

  it("selects an agent and loads its versions", () => {
    const agent = agentProfileView({ id: "a1", name: "Reviewer" });
    api.agents.mockReturnValue(of([agent]));
    api.agentVersions.mockReturnValue(
      of([
        agentProfileVersion({ id: "a1:v2", agentProfileId: "a1", revision: 2 }),
        agentProfileVersion({ id: "a1:v1", agentProfileId: "a1", revision: 1 }),
      ])
    );
    const fixture = mount();

    (
      harnessRoot(fixture).querySelector(
        ".harness-studio-agents__card"
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    expect(api.agentVersions).toHaveBeenCalledWith("a1");
    expect(fixture.componentInstance.selected()?.id).toBe("a1");
    const versions = harnessRoot(fixture).querySelectorAll(
      ".harness-studio-agents__version"
    );
    expect(versions).toHaveLength(2);
    expect(normalizeText(versions[0].textContent)).toContain("v2");
  });

  it("creates a new agent through the editor save event", async () => {
    const created = agentProfileView({ id: "a-new", name: "New agent" });
    api.agents.mockReturnValue(of([]));
    api.createAgent.mockReturnValue(of(created));
    const fixture = mount();
    await settleFixture(fixture);

    fixture.componentInstance.save({
      name: "New agent",
      persona: "Help",
      model: "deepseek-chat",
      tools: ["read"],
    });
    await settleFixture(fixture);

    expect(api.createAgent).toHaveBeenCalledWith({
      name: "New agent",
      persona: "Help",
      model: "deepseek-chat",
      tools: ["read"],
    });
    expect(
      normalizeText(
        harnessRoot(fixture).querySelector(".harness-studio-agents__status")
          ?.textContent
      )
    ).toBe("Saved");
    expect(api.agents).toHaveBeenCalledTimes(2);
  });

  it("updates the selected agent and publishes it", () => {
    const agent = agentProfileView({ id: "a1", name: "Reviewer", revision: 1 });
    api.agents.mockReturnValue(of([agent]));
    api.agentVersions.mockReturnValue(of([]));
    api.updateAgent.mockReturnValue(of({ ...agent, revision: 2 }));
    api.publishAgent.mockReturnValue(
      of(agentProfileVersion({ id: "a1:v2", agentProfileId: "a1", revision: 2 }))
    );
    const fixture = mount();
    (
      harnessRoot(fixture).querySelector(
        ".harness-studio-agents__card"
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    fixture.componentInstance.save({
      name: "Reviewer v2",
      persona: "Still careful",
      model: "deepseek-chat",
    });
    fixture.detectChanges();
    expect(api.updateAgent).toHaveBeenCalledWith("a1", {
      name: "Reviewer v2",
      persona: "Still careful",
      model: "deepseek-chat",
    });

    api.agentVersions.mockReturnValue(
      of([
        agentProfileVersion({ id: "a1:v2", agentProfileId: "a1", revision: 2 }),
      ])
    );
    buttonByText(fixture, "harness.studio.action.publish")!.click();
    fixture.detectChanges();

    expect(api.publishAgent).toHaveBeenCalledWith("a1");
    expect(
      normalizeText(
        harnessRoot(fixture).querySelector(".harness-studio-agents__status")
          ?.textContent
      )
    ).toBe("Published v2");
    expect(
      harnessRoot(fixture).querySelectorAll(".harness-studio-agents__version")
    ).toHaveLength(1);
  });

  it("clears the selection when starting a new agent", () => {
    const agent = agentProfileView({ id: "a1", name: "Reviewer" });
    api.agents.mockReturnValue(of([agent]));
    const fixture = mount();
    (
      harnessRoot(fixture).querySelector(
        ".harness-studio-agents__card"
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selected()).toBeDefined();

    buttonByText(fixture, "harness.studio.action.new")!.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selected()).toBeUndefined();
    expect(fixture.componentInstance.versions()).toEqual([]);
  });
});
