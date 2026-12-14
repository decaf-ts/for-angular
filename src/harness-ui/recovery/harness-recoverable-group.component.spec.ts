/**
 * @module for-angular/harness-ui/recovery/harness-recoverable-group.component.spec
 * @summary Unit coverage for {@link HarnessRecoverableGroupComponent}
 * (SAA-4363 / SAA-4390): it renders nothing for an empty list, lists one
 * button per interrupted session with the `interrupted` badge, falls back to
 * the session id for a blank title, and emits `openSession` with the id.
 */
import { ComponentFixture, TestBed } from "@angular/core/testing";

import { HarnessRecoverableGroupComponent } from "./harness-recoverable-group.component";
import type { SessionAutoResumeItem } from "./harness-recovery.types";

function item(
  sessionId: string,
  overrides: Partial<SessionAutoResumeItem> = {},
): SessionAutoResumeItem {
  return { sessionId, status: "awaiting-decision", ...overrides };
}

function mount(
  items: readonly SessionAutoResumeItem[],
): ComponentFixture<HarnessRecoverableGroupComponent> {
  const fixture = TestBed.createComponent(HarnessRecoverableGroupComponent);
  fixture.componentRef.setInput("items", items);
  fixture.detectChanges();
  return fixture;
}

function root(
  fixture: ComponentFixture<HarnessRecoverableGroupComponent>,
): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function normalize(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

describe("HarnessRecoverableGroupComponent", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessRecoverableGroupComponent],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it("renders nothing for an empty list", () => {
    const fixture = mount([]);

    expect(
      root(fixture).querySelector('[data-testid="recoverable-group"]'),
    ).toBeNull();
    expect(normalize(root(fixture).textContent)).toBe("");
  });

  it("renders one labelled row per interrupted session", () => {
    const fixture = mount([
      item("s-1", { title: "Crashed deploy" }),
      item("s-2"),
    ]);

    const group = root(fixture).querySelector(
      '[data-testid="recoverable-group"]',
    );
    expect(group).not.toBeNull();
    expect(
      normalize(group!.querySelector(".rcg-label")?.textContent),
    ).toBe("Recoverable");

    const buttons = Array.from(
      root(fixture).querySelectorAll<HTMLButtonElement>("button.rcg-item"),
    );
    expect(buttons).toHaveLength(2);
    expect(buttons[0].getAttribute("data-testid")).toBe("recoverable-s-1");
    expect(buttons[0].getAttribute("title")).toBe("Crashed deploy");
    expect(normalize(buttons[0].querySelector(".rcg-item__title")?.textContent)).toBe(
      "Crashed deploy",
    );
    expect(normalize(buttons[0].querySelector(".rcg-badge")?.textContent)).toBe(
      "interrupted",
    );

    expect(buttons[1].getAttribute("data-testid")).toBe("recoverable-s-2");
    expect(normalize(buttons[1].querySelector(".rcg-item__title")?.textContent)).toBe(
      "s-2",
    );
    expect(normalize(buttons[1].querySelector(".rcg-badge")?.textContent)).toBe(
      "interrupted",
    );
  });

  it("uses the session id for a blank title", () => {
    const fixture = mount([item("session-blank", { title: "  " })]);

    const button = root(fixture).querySelector<HTMLButtonElement>(
      'button[data-testid="recoverable-session-blank"]',
    )!;
    expect(normalize(button.querySelector(".rcg-item__title")?.textContent)).toBe(
      "session-blank",
    );
  });

  it("emits openSession with the chosen session id", () => {
    const fixture = mount([item("s-1", { title: "One" }), item("s-2")]);

    const opened: string[] = [];
    fixture.componentInstance.openSession.subscribe((id) => opened.push(id));

    root(fixture)
      .querySelector<HTMLButtonElement>('button[data-testid="recoverable-s-2"]')!
      .click();
    root(fixture)
      .querySelector<HTMLButtonElement>('button[data-testid="recoverable-s-1"]')!
      .click();

    expect(opened).toEqual(["s-2", "s-1"]);
  });
});
