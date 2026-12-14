import { ComponentFixture, TestBed } from "@angular/core/testing";
import {
  BLOCK_PALETTE,
  HarnessBlockPalette,
  type BlockKind,
} from "@decaf-ts/for-angular/harness-ui";
import {
  expectNoAxeViolations,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
} from "../testing/harness-ui-testing";

describe("HarnessBlockPalette", () => {
  let fixture: ComponentFixture<HarnessBlockPalette>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessBlockPalette],
      providers: harnessTestProviders(undefined as never),
    });
    fixture = mountHarness(HarnessBlockPalette);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it("renders one button per palette block kind, labelled by class", () => {
    const root = harnessRoot(fixture);
    const buttons = Array.from(
      root.querySelectorAll(".harness-palette__item")
    ) as HTMLButtonElement[];

    expect(buttons).toHaveLength(BLOCK_PALETTE.length);
    expect(buttons.map((button) => button.dataset["blockKind"])).toEqual(
      BLOCK_PALETTE.map((entry) => entry.kind)
    );
    expect(buttons.map((button) => button.dataset["blockClass"])).toEqual(
      BLOCK_PALETTE.map((entry) => entry.class)
    );

    const llm = buttons.find((button) => button.dataset["blockKind"] === "llm")!;
    expect(normalizeText(llm.textContent)).toContain(
      "workflow.palette.llm.label"
    );
    expect(normalizeText(llm.textContent)).toContain("harness.workflow.class.llm");
  });

  it("emits the clicked block kind", () => {
    const emitted: BlockKind[] = [];
    fixture.componentInstance.add.subscribe((kind) => emitted.push(kind));

    const root = harnessRoot(fixture);
    for (const kind of ["llm", "human", "branch"] as BlockKind[]) {
      (root.querySelector(`[data-block-kind="${kind}"]`) as HTMLButtonElement).click();
    }

    expect(emitted).toEqual(["llm", "human", "branch"]);
  });

  it("exposes a labelled section and an accessible list", async () => {
    const root = harnessRoot(fixture);
    const section = root.querySelector(".harness-palette") as HTMLElement;

    expect(section.getAttribute("aria-label")).toBe(
      "harness.workflow.palette.title"
    );
    expect(root.querySelector("ul.harness-palette__list")?.getAttribute("role")).toBe(
      "list"
    );
    expect(root.querySelectorAll("h2.harness-palette__title")).toHaveLength(1);

    await expectNoAxeViolations(root);
  });
});
