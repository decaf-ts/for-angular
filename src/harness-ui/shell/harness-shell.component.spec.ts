import { readFileSync } from "node:fs";
import { join } from "node:path";

import { Component } from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";

import { HarnessShellComponent } from "@decaf-ts/for-angular/harness-ui";

@Component({
  standalone: true,
  imports: [HarnessShellComponent],
  template: `
    <ngx-decaf-harness-shell
      [showSidebar]="showSidebar"
      [showInspector]="showInspector"
      [showDock]="showDock"
      [sidebarLabel]="sidebarLabel"
      [inspectorLabel]="inspectorLabel"
    >
      <span harnessRail class="projected-rail">Rail</span>
      <span harnessTopbar class="projected-topbar">Topbar</span>
      <span harnessSidebar class="projected-sidebar">Sidebar</span>
      <span class="projected-main">Main</span>
      <span harnessInspector class="projected-inspector">Inspector</span>
      <span harnessDock class="projected-dock">Dock</span>
    </ngx-decaf-harness-shell>
  `,
})
class HarnessShellHostComponent {
  showSidebar = true;
  showInspector = true;
  showDock = true;
  sidebarLabel = "Context";
  inspectorLabel = "Inspector";
}

// jsdom does not evaluate component-scoped media queries and the jest preset
// does not expose inline styles on the compiled component, so the responsive
// grid contract is asserted against the component's declared stylesheet,
// mirroring the graph renderer side-panel CSS test.
function componentStyles(): string {
  return readFileSync(
    join(process.cwd(), "src/harness-ui/shell/harness-shell.component.ts"),
    "utf8",
  );
}

function mount(): ComponentFixture<HarnessShellHostComponent> {
  const fixture = TestBed.createComponent(HarnessShellHostComponent);
  fixture.detectChanges();
  return fixture;
}

function host(fixture: ComponentFixture<HarnessShellHostComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function shellElement(
  fixture: ComponentFixture<HarnessShellHostComponent>,
): HTMLElement {
  return host(fixture).querySelector(
    "ngx-decaf-harness-shell",
  ) as HTMLElement;
}

describe("HarnessShellComponent", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessShellHostComponent],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it("renders every named region and projects content into its matching slot", () => {
    const fixture = mount();
    const root = host(fixture);

    expect(root.querySelector(".harness-shell")).not.toBeNull();
    expect(
      root.querySelector(".harness-shell__rail .projected-rail"),
    ).not.toBeNull();
    expect(
      root.querySelector(".harness-shell__topbar .projected-topbar"),
    ).not.toBeNull();
    expect(
      root.querySelector(".harness-shell__sidebar .projected-sidebar"),
    ).not.toBeNull();
    expect(
      root.querySelector(".harness-shell__main .projected-main"),
    ).not.toBeNull();
    expect(
      root.querySelector(".harness-shell__inspector .projected-inspector"),
    ).not.toBeNull();
    expect(
      root.querySelector(".harness-shell__dock .projected-dock"),
    ).not.toBeNull();
  });

  it("applies the default sidebar and inspector aria labels", () => {
    const fixture = mount();
    const root = host(fixture);

    expect(
      root.querySelector(".harness-shell__sidebar")?.getAttribute("aria-label"),
    ).toBe("Context");
    expect(
      root.querySelector(".harness-shell__inspector")?.getAttribute("aria-label"),
    ).toBe("Inspector");

    fixture.componentInstance.sidebarLabel = "Sections";
    fixture.componentInstance.inspectorLabel = "Details";
    fixture.detectChanges();

    expect(
      root.querySelector(".harness-shell__sidebar")?.getAttribute("aria-label"),
    ).toBe("Sections");
    expect(
      root.querySelector(".harness-shell__inspector")?.getAttribute("aria-label"),
    ).toBe("Details");
  });

  it("starts with all regions visible and no hidden modifier classes", () => {
    const fixture = mount();
    const element = shellElement(fixture);

    expect(element.classList.contains("harness-ui")).toBe(true);
    expect(element.classList.contains("harness-shell--sidebar-hidden")).toBe(
      false,
    );
    expect(element.classList.contains("harness-shell--inspector-hidden")).toBe(
      false,
    );
    expect(element.classList.contains("harness-shell--dock-hidden")).toBe(false);
  });

  it("hides the sidebar region when showSidebar is false", () => {
    const fixture = mount();
    const element = shellElement(fixture);

    fixture.componentInstance.showSidebar = false;
    fixture.detectChanges();

    expect(element.classList.contains("harness-shell--sidebar-hidden")).toBe(
      true,
    );
    expect(componentStyles()).toContain(
      ":host(.harness-shell--sidebar-hidden) .harness-shell__sidebar",
    );
    expect(componentStyles()).toContain(
      ":host(.harness-shell--sidebar-hidden) {\n        --dcf-alias-shell-sidebar-width: 0px;",
    );
  });

  it("hides the inspector region when showInspector is false", () => {
    const fixture = mount();
    const element = shellElement(fixture);

    fixture.componentInstance.showInspector = false;
    fixture.detectChanges();

    expect(element.classList.contains("harness-shell--inspector-hidden")).toBe(
      true,
    );
    expect(componentStyles()).toContain(
      ":host(.harness-shell--inspector-hidden) .harness-shell__inspector",
    );
    expect(componentStyles()).toContain(
      ":host(.harness-shell--inspector-hidden) {\n        --dcf-alias-shell-inspector-width: 0px;",
    );
  });

  it("hides the dock region when showDock is false", () => {
    const fixture = mount();
    const element = shellElement(fixture);

    fixture.componentInstance.showDock = false;
    fixture.detectChanges();

    expect(element.classList.contains("harness-shell--dock-hidden")).toBe(true);
    expect(componentStyles()).toContain(
      ":host(.harness-shell--dock-hidden) .harness-shell__dock",
    );
  });

  it("lays out the six desktop grid areas", () => {
    const css = componentStyles();

    expect(css).toMatch(
      /"rail topbar topbar topbar"[\s\S]*"rail sidebar main inspector"[\s\S]*"rail dock dock dock"/,
    );
  });

  it("collapses to topbar/main/rail below 768px", () => {
    const css = componentStyles();
    const mediaIndex = css.indexOf("@media (max-width: 768px)");

    expect(mediaIndex).toBeGreaterThanOrEqual(0);

    const mobile = css.slice(mediaIndex);

    expect(mobile).toContain("grid-template-areas");
    expect(mobile).toMatch(/"topbar"[\s\S]*"main"[\s\S]*"rail"/);
    expect(mobile).toContain(".harness-shell__sidebar");
    expect(mobile).toContain(".harness-shell__inspector");
    expect(mobile).toContain(".harness-shell__dock");
    expect(mobile).toContain("display: none");
  });

  it("renders the labelled mobile inspector toggle targeting the inspector region", () => {
    const fixture = mount();
    const root = host(fixture);
    const toggle = root.querySelector(
      '[data-testid="inspector-toggle"]',
    ) as HTMLButtonElement | null;
    const inspector = root.querySelector(
      ".harness-shell__inspector",
    ) as HTMLElement | null;

    // The toggle is the mobile opener the shell previously lacked.
    expect(toggle).not.toBeNull();
    expect(inspector?.id).toBe("harness-shell-inspector");
    expect(toggle?.getAttribute("aria-controls")).toBe(
      inspector?.id as string,
    );
    expect(toggle?.getAttribute("aria-label")).toBe("Inspector");
    expect(toggle?.getAttribute("aria-expanded")).toBe("false");
    expect(
      (root.querySelector(
        ".harness-shell__inspector-backdrop",
      ) as HTMLElement | null)?.getAttribute("aria-hidden"),
    ).toBe("true");

    fixture.componentInstance.inspectorLabel = "Details";
    fixture.componentInstance.sidebarLabel = "Context";
    fixture.detectChanges();

    expect(toggle?.getAttribute("aria-label")).toBe("Details");
    expect(
      (root.querySelector(
        ".harness-shell__inspector-drawer-close",
      ) as HTMLElement | null)?.getAttribute("aria-label"),
    ).toBe("Close inspector");
  });

  it("opens and closes the mobile inspector drawer via the toggle", () => {
    const fixture = mount();
    const root = host(fixture);
    const element = shellElement(fixture);
    const toggle = root.querySelector(
      '[data-testid="inspector-toggle"]',
    ) as HTMLButtonElement;

    toggle.click();
    fixture.detectChanges();

    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(
      element.classList.contains("harness-shell--inspector-drawer-open"),
    ).toBe(true);

    const close = root.querySelector(
      ".harness-shell__inspector-drawer-close",
    ) as HTMLButtonElement;
    close.click();
    fixture.detectChanges();

    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(
      element.classList.contains("harness-shell--inspector-drawer-open"),
    ).toBe(false);
  });

  it("closes the mobile inspector drawer from the backdrop", () => {
    const fixture = mount();
    const root = host(fixture);
    const element = shellElement(fixture);
    const toggle = root.querySelector(
      '[data-testid="inspector-toggle"]',
    ) as HTMLButtonElement;

    toggle.click();
    fixture.detectChanges();
    expect(
      element.classList.contains("harness-shell--inspector-drawer-open"),
    ).toBe(true);

    (
      root.querySelector(
        ".harness-shell__inspector-backdrop",
      ) as HTMLElement
    ).click();
    fixture.detectChanges();

    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(
      element.classList.contains("harness-shell--inspector-drawer-open"),
    ).toBe(false);
  });

  it("does not render the mobile inspector toggle when the inspector is hidden", () => {
    const fixture = mount();

    fixture.componentInstance.showInspector = false;
    fixture.detectChanges();

    expect(
      host(fixture).querySelector('[data-testid="inspector-toggle"]'),
    ).toBeNull();
  });

  it("declares the mobile drawer overlay, toggle, backdrop and close styles", () => {
    const css = componentStyles();
    const mediaIndex = css.indexOf("@media (max-width: 768px)");

    expect(mediaIndex).toBeGreaterThanOrEqual(0);

    const mobile = css.slice(mediaIndex);

    expect(mobile).toContain(".harness-shell__inspector-toggle");
    expect(mobile).toContain("position: fixed");
    expect(mobile).toContain(
      ":host(.harness-shell--inspector-drawer-open) .harness-shell__inspector",
    );
    expect(mobile).toContain(
      ":host(.harness-shell--inspector-drawer-open) .harness-shell__inspector-backdrop",
    );
    expect(mobile).toContain(
      ":host(.harness-shell--inspector-drawer-open) .harness-shell__inspector-drawer-close",
    );
    expect(mobile).toContain("overflow-y: auto");
  });
});
