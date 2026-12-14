import { ComponentFixture, TestBed } from "@angular/core/testing";

import {
  HarnessBreadcrumbComponent,
  type HarnessBreadcrumbItem,
} from "@decaf-ts/for-angular/harness-ui";

const ITEMS: HarnessBreadcrumbItem[] = [
  { id: "home", label: "Home", href: "/home" },
  { id: "project", label: "Project" },
  { id: "current", label: "Current page" },
];

function mount(
  inputs: Record<string, unknown> = {},
): ComponentFixture<HarnessBreadcrumbComponent> {
  const fixture = TestBed.createComponent(HarnessBreadcrumbComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function root(
  fixture: ComponentFixture<HarnessBreadcrumbComponent>,
): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function click(fixture: ComponentFixture<HarnessBreadcrumbComponent>, target: Element) {
  const event = new MouseEvent("click", { bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  fixture.detectChanges();
  return event;
}

describe("HarnessBreadcrumbComponent", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessBreadcrumbComponent],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it("marks the last item as the current page with aria-current=page", () => {
    const fixture = mount({ items: ITEMS });
    const current = root(fixture).querySelectorAll(
      ".harness-breadcrumb__current",
    );

    expect(current).toHaveLength(1);
    expect(current[0].getAttribute("aria-current")).toBe("page");
    expect(current[0].textContent?.trim()).toBe("Current page");
  });

  it("renders an explicit current item as a non-interactive span", () => {
    const items: HarnessBreadcrumbItem[] = [
      { id: "home", label: "Home", href: "/home" },
      { id: "middle", label: "Middle", current: true },
      { id: "end", label: "End" },
    ];
    const fixture = mount({ items });
    const current = root(fixture).querySelectorAll(
      ".harness-breadcrumb__current",
    );

    expect(current).toHaveLength(2);
    expect(current[0].textContent?.trim()).toBe("Middle");
    expect(current[0].getAttribute("aria-current")).toBe("page");
    expect(current[1].textContent?.trim()).toBe("End");
  });

  it("renders href items as links and href-less items as buttons", () => {
    const fixture = mount({ items: ITEMS });
    const links = root(fixture).querySelectorAll(".harness-breadcrumb__link");

    expect(links).toHaveLength(2);
    expect(links[0].tagName).toBe("A");
    expect(links[0].getAttribute("href")).toBe("/home");
    expect(links[1].tagName).toBe("BUTTON");
    expect(links[1].getAttribute("type")).toBe("button");
  });

  it("renders a separator between items but not after the last", () => {
    const fixture = mount({ items: ITEMS });

    expect(
      root(fixture).querySelectorAll(".harness-breadcrumb__separator"),
    ).toHaveLength(ITEMS.length - 1);
  });

  it("emits navigate with the item and prevents default navigation for links", () => {
    const fixture = mount({ items: ITEMS });
    const emitted: HarnessBreadcrumbItem[] = [];
    fixture.componentInstance.navigate.subscribe((item) => emitted.push(item));

    const link = root(fixture).querySelector(
      ".harness-breadcrumb__link",
    ) as HTMLAnchorElement;
    const event = click(fixture, link);

    expect(emitted).toEqual([ITEMS[0]]);
    expect(event.defaultPrevented).toBe(true);
  });

  it("emits navigate for a button item and prevents its default action", () => {
    const fixture = mount({ items: ITEMS });
    const emitted: HarnessBreadcrumbItem[] = [];
    fixture.componentInstance.navigate.subscribe((item) => emitted.push(item));

    const button = root(fixture).querySelectorAll(".harness-breadcrumb__link")[1];
    const event = click(fixture, button);

    expect(emitted).toEqual([ITEMS[1]]);
    expect(event.defaultPrevented).toBe(true);
  });
});
