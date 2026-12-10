import { readFileSync } from "node:fs";
import { join } from "node:path";

import { Component, signal } from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";

import { HarnessShellComponent } from "@decaf-ts/for-angular/harness-ui";

@Component({
  standalone: true,
  imports: [HarnessShellComponent],
  template: `
    <ngx-decaf-harness-shell
      [showSidebar]="showSidebar()"
      [showInspector]="showInspector()"
      [showDock]="showDock()"
      [sidebarLabel]="sidebarLabel()"
      [inspectorLabel]="inspectorLabel()"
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
  // Zoneless: plain-field mutation never reaches change detection here, so the
  // host exposes signal-backed inputs instead.
  readonly showSidebar = signal(true);
  readonly showInspector = signal(true);
  readonly showDock = signal(true);
  readonly sidebarLabel = signal("Context");
  readonly inspectorLabel = signal("Inspector");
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

    fixture.componentInstance.sidebarLabel.set("Sections");
    fixture.componentInstance.inspectorLabel.set("Details");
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

    fixture.componentInstance.showSidebar.set(false);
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

    fixture.componentInstance.showInspector.set(false);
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

    fixture.componentInstance.showDock.set(false);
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
});
