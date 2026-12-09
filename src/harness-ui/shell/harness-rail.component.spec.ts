import { ComponentFixture, TestBed } from "@angular/core/testing";

import {
  HarnessRailComponent,
  type HarnessRailItem,
} from "@decaf-ts/for-angular/harness-ui";

const ITEMS: HarnessRailItem[] = [
  { id: "workspace", label: "Workspace", icon: "W", ariaLabel: "Go to workspace" },
  { id: "chat", label: "Chat", badge: 3, active: true },
  { id: "settings", label: "Settings", disabled: true },
];

function mount(
  inputs: Record<string, unknown> = {},
): ComponentFixture<HarnessRailComponent> {
  const fixture = TestBed.createComponent(HarnessRailComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function root(fixture: ComponentFixture<HarnessRailComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function buttons(
  fixture: ComponentFixture<HarnessRailComponent>,
): HTMLButtonElement[] {
  return Array.from(
    root(fixture).querySelectorAll(".harness-rail__button"),
  ) as HTMLButtonElement[];
}

describe("HarnessRailComponent", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessRailComponent],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it("renders one button per item with glyph, label and badge", () => {
    const fixture = mount({ items: ITEMS });
    const rendered = buttons(fixture);

    expect(root(fixture).querySelector(".harness-rail")?.getAttribute("aria-label")).toBe(
      "Primary",
    );
    expect(rendered).toHaveLength(ITEMS.length);

    const glyphs = Array.from(
      root(fixture).querySelectorAll(".harness-rail__glyph"),
    ).map((glyph) => glyph.textContent?.trim());
    expect(glyphs).toEqual(["W", "C", "S"]);

    const badges = root(fixture).querySelectorAll(".harness-rail__badge");
    expect(badges).toHaveLength(1);
    expect(badges[0].textContent?.trim()).toBe("3");

    expect(rendered[0].getAttribute("aria-label")).toBe("Go to workspace");
    expect(rendered[1].getAttribute("aria-label")).toBe("Chat");
    expect(rendered[2].getAttribute("aria-label")).toBe("Settings");
  });

  it("uses the custom nav label when provided", () => {
    const fixture = mount({ items: ITEMS, label: "Sections" });

    expect(
      root(fixture).querySelector(".harness-rail")?.getAttribute("aria-label"),
    ).toBe("Sections");
  });

  it("marks the active item with aria-current=page and an active class", () => {
    const fixture = mount({ items: ITEMS });
    const rendered = buttons(fixture);

    expect(rendered[1].getAttribute("aria-current")).toBe("page");
    expect(rendered[1].classList.contains("is-active")).toBe(true);
    expect(rendered[0].hasAttribute("aria-current")).toBe(false);
    expect(rendered[2].hasAttribute("aria-current")).toBe(false);
  });

  it("emits itemActivated with the clicked item", () => {
    const fixture = mount({ items: ITEMS });
    const emitted: HarnessRailItem[] = [];
    fixture.componentInstance.itemActivated.subscribe((item) =>
      emitted.push(item),
    );

    buttons(fixture)[0].click();
    fixture.detectChanges();

    expect(emitted).toEqual([ITEMS[0]]);
  });

  it("does not emit for a disabled item", () => {
    const fixture = mount({ items: ITEMS });
    const emitted: HarnessRailItem[] = [];
    fixture.componentInstance.itemActivated.subscribe((item) =>
      emitted.push(item),
    );

    const disabledButton = buttons(fixture)[2];
    expect(disabledButton.disabled).toBe(true);
    disabledButton.click();
    fixture.componentInstance.activate(ITEMS[2]);
    fixture.detectChanges();

    expect(emitted).toHaveLength(0);
  });
});
