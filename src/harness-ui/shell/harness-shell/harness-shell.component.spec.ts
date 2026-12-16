/**
 * @module harness-ui/shell/harness-shell/harness-shell.component.spec
 * @summary Unit and contract coverage for {@link HarnessShellComponent}: projection into the six
 * regions, the aria labels, the root state attributes for the three visibility inputs and the
 * mobile drawer, the theme utilities that carry the responsive grid and drawer layout, every
 * `theme.ts` slot through the rendered DOM, the `IDecafComponent` surface and the dark palette
 * reaction.
 */
import { Component, ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NgxMediaService } from '@decaf-ts/for-angular';
import { HarnessShellComponent } from '@decaf-ts/for-angular/harness-ui';
import { harnessShellTheme } from './theme';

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
  readonly sidebarLabel = signal('Context');
  readonly inspectorLabel = signal('Inspector');
}

let mediaDark: WritableSignal<boolean>;

function mediaProvider(): { provide: unknown; useValue: unknown } {
  mediaDark = signal(false);
  return {
    provide: NgxMediaService,
    useValue: {
      isDarkModeSignal: mediaDark,
      toggleClass: (host: ElementRef<HTMLElement>, name: string, enabled: boolean) =>
        host.nativeElement.classList.toggle(name, enabled),
    },
  };
}

function mount(): ComponentFixture<HarnessShellHostComponent> {
  const fixture = TestBed.createComponent(HarnessShellHostComponent);
  fixture.detectChanges();
  return fixture;
}

function host(fixture: ComponentFixture<HarnessShellHostComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function region(fixture: ComponentFixture<HarnessShellHostComponent>, testId: string): HTMLElement | null {
  return host(fixture).querySelector(`[data-testid="${testId}"]`);
}

function shellRoot(fixture: ComponentFixture<HarnessShellHostComponent>): HTMLElement {
  return region(fixture, 'harness-shell') as HTMLElement;
}

function toggle(fixture: ComponentFixture<HarnessShellHostComponent>): HTMLButtonElement {
  return host(fixture).querySelector('[data-testid="inspector-toggle"]') as HTMLButtonElement;
}

function expectSlotRendered(fixture: ComponentFixture<HarnessShellHostComponent>, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(host(fixture).querySelectorAll<HTMLElement>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
  );
  expect(rendered, `theme slot classes: ${classes}`).toBeTruthy();
}

function expectClasses(element: Element, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  for (const token of tokens) {
    expect(element.classList.contains(token), `missing theme token '${token}'`).toBe(true);
  }
}

describe('HarnessShellComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessShellHostComponent],
      providers: [mediaProvider()],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders every named region and projects content into its matching slot', () => {
    const fixture = mount();

    expect(region(fixture, 'harness-shell')).not.toBeNull();
    expect(region(fixture, 'harness-shell-rail')?.querySelector('.projected-rail')).not.toBeNull();
    expect(region(fixture, 'harness-shell-topbar')?.querySelector('.projected-topbar')).not.toBeNull();
    expect(region(fixture, 'harness-shell-sidebar')?.querySelector('.projected-sidebar')).not.toBeNull();
    expect(region(fixture, 'harness-shell-main')?.querySelector('.projected-main')).not.toBeNull();
    expect(region(fixture, 'harness-shell-inspector')?.querySelector('.projected-inspector')).not.toBeNull();
    expect(region(fixture, 'harness-shell-dock')?.querySelector('.projected-dock')).not.toBeNull();
  });

  it('applies the default sidebar and inspector aria labels', () => {
    const fixture = mount();

    expect(region(fixture, 'harness-shell-sidebar')?.getAttribute('aria-label')).toBe('Context');
    expect(region(fixture, 'harness-shell-inspector')?.getAttribute('aria-label')).toBe('Inspector');

    fixture.componentInstance.sidebarLabel.set('Sections');
    fixture.componentInstance.inspectorLabel.set('Details');
    fixture.detectChanges();

    expect(region(fixture, 'harness-shell-sidebar')?.getAttribute('aria-label')).toBe('Sections');
    expect(region(fixture, 'harness-shell-inspector')?.getAttribute('aria-label')).toBe('Details');
  });

  it('starts with every region open, the drawer closed and no track collapsed', () => {
    const fixture = mount();
    const element = shellRoot(fixture);

    expect(element.getAttribute('data-sidebar')).toBe('open');
    expect(element.getAttribute('data-inspector')).toBe('open');
    expect(element.getAttribute('data-dock')).toBe('open');
    expect(element.getAttribute('data-drawer')).toBe('closed');

    for (const slot of [harnessShellTheme.sidebarTrackHidden, harnessShellTheme.inspectorTrackHidden]) {
      for (const token of slot.split(/\s+/).filter(Boolean)) {
        expect(element.classList.contains(token), `unexpected theme token '${token}'`).toBe(false);
      }
    }
    expect(region(fixture, 'harness-shell-sidebar')?.classList.contains('hidden')).toBe(false);
    expect(region(fixture, 'harness-shell-dock')?.classList.contains('hidden')).toBe(false);
  });

  it('hides the sidebar region and collapses its track when showSidebar is false', () => {
    const fixture = mount();

    fixture.componentInstance.showSidebar.set(false);
    fixture.detectChanges();

    expect(shellRoot(fixture).getAttribute('data-sidebar')).toBe('closed');
    expectClasses(shellRoot(fixture), harnessShellTheme.sidebarTrackHidden);
    expect(region(fixture, 'harness-shell-sidebar')?.classList.contains('hidden')).toBe(true);
  });

  it('hides the inspector region and collapses its track when showInspector is false', () => {
    const fixture = mount();

    fixture.componentInstance.showInspector.set(false);
    fixture.detectChanges();

    expect(shellRoot(fixture).getAttribute('data-inspector')).toBe('closed');
    expectClasses(shellRoot(fixture), harnessShellTheme.inspectorTrackHidden);
    expect(region(fixture, 'harness-shell-inspector')?.classList.contains('hidden')).toBe(true);
  });

  it('hides the dock region when showDock is false', () => {
    const fixture = mount();

    fixture.componentInstance.showDock.set(false);
    fixture.detectChanges();

    expect(shellRoot(fixture).getAttribute('data-dock')).toBe('closed');
    expect(region(fixture, 'harness-shell-dock')?.classList.contains('hidden')).toBe(true);
  });

  it('carries the desktop grid placement, the geometry properties and the three breakpoint variants', () => {
    const root = harnessShellTheme.root;

    // Regions are placed with explicit grid lines because the grid-template-areas arbitrary
    // declaration is dropped by this Tailwind pipeline.
    expect(harnessShellTheme.rail).toContain('[grid-column:1]');
    expect(harnessShellTheme.rail).toContain('[grid-row:1/4]');
    expect(harnessShellTheme.topbar).toContain('[grid-column:2/5]');
    expect(harnessShellTheme.topbar).toContain('[grid-row:1]');
    expect(harnessShellTheme.sidebar).toContain('[grid-column:2]');
    expect(harnessShellTheme.sidebar).toContain('[grid-row:2]');
    expect(harnessShellTheme.main).toContain('[grid-column:3]');
    expect(harnessShellTheme.inspector).toContain('[grid-column:4]');
    expect(harnessShellTheme.inspectorDrawer).toContain('[grid-column:4]');
    expect(harnessShellTheme.dock).toContain('[grid-column:2/5]');
    expect(harnessShellTheme.dock).toContain('[grid-row:3]');
    for (const property of [
      '--dcf-harness-shell-rail-width',
      '--dcf-harness-shell-sidebar-width',
      '--dcf-harness-shell-inspector-width',
      '--dcf-harness-shell-topbar-height',
    ]) {
      expect(root).toContain(property);
    }
    for (const variant of ['max-[1281px]:', 'max-[1025px]:', 'max-[769px]:']) {
      expect(root).toContain(variant);
    }
    // The 1280px-and-below sidebar column reads the collapse property, not a hardcoded band.
    expect(root).toContain('var(--dcf-harness-shell-sidebar-width,minmax(220px,248px))');
    expect(harnessShellTheme.topbar).toContain('max-[1281px]:[grid-column:2/4]');
    expect(harnessShellTheme.topbar).toContain('max-[769px]:[grid-column:1]');
    expect(harnessShellTheme.rail).toContain('max-[769px]:[grid-row:3]');
    expect(root).toContain('max-[769px]:[grid-template-columns:minmax(0,1fr)]');
  });

  it('collapses to topbar/main/rail below 768px with the sidebar, inspector and dock hidden', () => {
    expect(harnessShellTheme.sidebar).toContain('max-[769px]:hidden');
    expect(harnessShellTheme.inspector).toContain('max-[769px]:hidden');
    expect(harnessShellTheme.dock).toContain('max-[769px]:hidden');
    expect(harnessShellTheme.toggle).toContain('max-[769px]:inline-flex');
    expect(harnessShellTheme.inspectorDrawer).not.toContain('max-[769px]:hidden');
  });

  it('renders the labelled mobile inspector toggle targeting the inspector region', () => {
    const fixture = mount();
    const renderedToggle = toggle(fixture);
    const inspector = region(fixture, 'harness-shell-inspector');

    // The toggle is the mobile opener the shell previously lacked.
    expect(renderedToggle).not.toBeNull();
    expect(inspector?.id).toBe('harness-shell-inspector');
    expect(renderedToggle.getAttribute('aria-controls')).toBe(inspector?.id as string);
    expect(renderedToggle.getAttribute('aria-label')).toBe('Inspector');
    expect(renderedToggle.getAttribute('aria-expanded')).toBe('false');
    expect(region(fixture, 'harness-shell-inspector-backdrop')).toBeNull();

    fixture.componentInstance.inspectorLabel.set('Details');
    fixture.detectChanges();

    expect(renderedToggle.getAttribute('aria-label')).toBe('Details');
    expect(region(fixture, 'harness-shell-inspector-close')?.getAttribute('aria-label')).toBe('Close inspector');
  });

  it('opens and closes the mobile inspector drawer via the toggle', () => {
    const fixture = mount();
    const renderedToggle = toggle(fixture);

    renderedToggle.click();
    fixture.detectChanges();

    expect(renderedToggle.getAttribute('aria-expanded')).toBe('true');
    expect(shellRoot(fixture).getAttribute('data-drawer')).toBe('open');
    expectClasses(region(fixture, 'harness-shell-inspector') as HTMLElement, harnessShellTheme.inspectorDrawer);

    (region(fixture, 'harness-shell-inspector-close') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(renderedToggle.getAttribute('aria-expanded')).toBe('false');
    expect(shellRoot(fixture).getAttribute('data-drawer')).toBe('closed');
    expectClasses(region(fixture, 'harness-shell-inspector') as HTMLElement, harnessShellTheme.inspector);
  });

  it('closes the mobile inspector drawer from the backdrop', () => {
    const fixture = mount();
    const renderedToggle = toggle(fixture);

    renderedToggle.click();
    fixture.detectChanges();
    expect(shellRoot(fixture).getAttribute('data-drawer')).toBe('open');

    const backdrop = region(fixture, 'harness-shell-inspector-backdrop') as HTMLElement;
    expect(backdrop.getAttribute('aria-hidden')).toBe('true');
    backdrop.click();
    fixture.detectChanges();

    expect(renderedToggle.getAttribute('aria-expanded')).toBe('false');
    expect(shellRoot(fixture).getAttribute('data-drawer')).toBe('closed');
    expect(region(fixture, 'harness-shell-inspector-backdrop')).toBeNull();
  });

  it('does not render the mobile inspector toggle when the inspector is hidden', () => {
    const fixture = mount();

    fixture.componentInstance.showInspector.set(false);
    fixture.detectChanges();

    expect(host(fixture).querySelector('[data-testid="inspector-toggle"]')).toBeNull();
  });

  it('declares the mobile drawer overlay, toggle, backdrop and close styles', () => {
    expect(harnessShellTheme.toggle).toContain('max-[769px]:fixed');
    expect(harnessShellTheme.toggle).toContain('size-11');
    expect(harnessShellTheme.close).toContain('max-[769px]:absolute');
    expect(harnessShellTheme.close).toContain('max-[769px]:inline-flex');
    expect(harnessShellTheme.backdrop).toContain('max-[769px]:block');
    expect(harnessShellTheme.backdrop).toContain('bg-black/40');
    expect(harnessShellTheme.inspector).toContain('max-[1281px]:fixed');
    expect(harnessShellTheme.inspectorDrawer).toContain('max-[1281px]:fixed');
    expect(harnessShellTheme.inspectorDrawer).toContain('overflow-y-auto');
  });

  it('renders every theme slot through the DOM', () => {
    const base = mount();
    expectSlotRendered(base, harnessShellTheme.root);
    expectSlotRendered(base, harnessShellTheme.rail);
    expectSlotRendered(base, harnessShellTheme.topbar);
    expectSlotRendered(base, harnessShellTheme.sidebar);
    expectSlotRendered(base, harnessShellTheme.main);
    expectSlotRendered(base, harnessShellTheme.inspector);
    expectSlotRendered(base, harnessShellTheme.dock);
    expectSlotRendered(base, harnessShellTheme.toggle);
    expectSlotRendered(base, harnessShellTheme.close);

    const sidebarHidden = mount();
    sidebarHidden.componentInstance.showSidebar.set(false);
    sidebarHidden.detectChanges();
    expectSlotRendered(sidebarHidden, harnessShellTheme.sidebarTrackHidden);

    const inspectorHidden = mount();
    inspectorHidden.componentInstance.showInspector.set(false);
    inspectorHidden.detectChanges();
    expectSlotRendered(inspectorHidden, harnessShellTheme.inspectorTrackHidden);

    const drawer = mount();
    toggle(drawer).click();
    drawer.detectChanges();
    expectSlotRendered(drawer, harnessShellTheme.inspectorDrawer);
    expectSlotRendered(drawer, harnessShellTheme.backdrop);
  });

  it('implements IDecafComponent with its signal members and caller classes', () => {
    const fixture = TestBed.createComponent(HarnessShellComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    for (const name of ['className', 'uid', 'locale', 'refreshing', 'enableDarkMode'] as const) {
      expect(isSignal(component[name])).toBe(true);
    }
    expect(isSignal(component.elementClass)).toBe(true);
    expect(component.elementClass()).toContain('dcf-harness-shell');
    expect(component.uid()).toMatch(/^dcf-harness-shell-/);

    fixture.componentRef.setInput('className', 'caller-class');
    fixture.componentRef.setInput('showSidebar', false);
    fixture.detectChanges();
    expect(
      (fixture.nativeElement as HTMLElement)
        .querySelector('[data-testid="harness-shell"]')
        ?.classList.contains('caller-class')
    ).toBe(true);
    expect(component.elementClass()).toContain('[--dcf-harness-shell-sidebar-width:0px]');
  });

  it('follows the media service dark palette and honours enableDarkMode', () => {
    const fixture = TestBed.createComponent(HarnessShellComponent);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    mediaDark.set(true);
    fixture.detectChanges();
    expect(element.classList.contains('dcf-palette-dark')).toBe(true);

    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(element.classList.contains('dcf-palette-dark')).toBe(false);
  });
});
