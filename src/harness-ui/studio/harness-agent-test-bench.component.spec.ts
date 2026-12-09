import { ComponentFixture, TestBed } from "@angular/core/testing";
import { of, throwError } from "rxjs";
import { HarnessAgentTestBench } from "@decaf-ts/for-angular/harness-ui";
import {
  agentProfileView,
  agentTestBenchResult,
  buttonByText,
  createFakeHarnessApi,
  expectNoAxeViolations,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
} from "../testing/harness-ui-testing";

describe("HarnessAgentTestBench", () => {
  let api: ReturnType<typeof createFakeHarnessApi>;

  beforeEach(() => {
    api = createFakeHarnessApi();
    TestBed.configureTestingModule({
      imports: [HarnessAgentTestBench],
      providers: harnessTestProviders(api),
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(
    agent?: ReturnType<typeof agentProfileView>
  ): ComponentFixture<HarnessAgentTestBench> {
    const fixture = mountHarness(HarnessAgentTestBench, { agent });
    fixture.detectChanges();
    return fixture;
  }

  it("disables the run button until an agent is selected", async () => {
    const fixture = mount();
    const run = buttonByText(fixture, "harness.studio.test.run")!;

    expect(run.disabled).toBe(true);
    expect(harnessRoot(fixture).querySelector(".harness-test-bench__result")).toBeNull();

    await expectNoAxeViolations(harnessRoot(fixture));
  });

  it("runs the selected agent and renders provider, cost, tokens and output", () => {
    api.testAgent.mockReturnValue(
      of(
        agentTestBenchResult({
          provider: "deepseek",
          model: "deepseek-chat",
          output: "hello from the bench",
          inputTokens: 12,
          outputTokens: 8,
          totalCost: 0.0042,
          currency: "USD",
        })
      )
    );
    const fixture = mount(agentProfileView({ id: "a1", name: "Reviewer" }));
    fixture.componentInstance.input.set("say hi");
    fixture.detectChanges();

    buttonByText(fixture, "harness.studio.test.run")!.click();
    fixture.detectChanges();

    expect(api.testAgent).toHaveBeenCalledWith("a1", { input: "say hi" });
    expect(fixture.componentInstance.busy()).toBe(false);
    const root = harnessRoot(fixture);
    const meta = normalizeText(
      root.querySelector(".harness-test-bench__meta")?.textContent
    );
    expect(meta).toContain("deepseek / deepseek-chat");
    expect(meta).toContain("0.0042");
    expect(meta).toContain("20 tokens");
    expect(normalizeText(root.querySelector(".harness-test-bench__output")?.textContent)).toBe(
      "hello from the bench"
    );
  });

  it("renders the error state when the bench call fails", () => {
    api.testAgent.mockReturnValue(
      throwError(() => ({ status: 429, error: "rate limited" }))
    );
    const fixture = mount(agentProfileView({ id: "a1", name: "Reviewer" }));
    buttonByText(fixture, "harness.studio.test.run")!.click();
    fixture.detectChanges();

    const alert = harnessRoot(fixture).querySelector(
      ".harness-test-bench__error"
    ) as HTMLElement;
    expect(alert.getAttribute("role")).toBe("alert");
    expect(normalizeText(alert.textContent)).toContain("rate limited");
    expect(fixture.componentInstance.busy()).toBe(false);
  });
});
