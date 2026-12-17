/**
 * @module harness-ui/shell/harness-rail/harness-rail.component.spec
 * @summary Unit and contract coverage for {@link HarnessRailComponent}: one button per item with
 * glyph and badge, the nav label, the active slot, one emission per click, the disabled guard,
 * every `theme.ts` slot through the rendered DOM, the `IDecafComponent` surface and the dark
 * palette reaction.
 */
import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NgxMediaService } from '@decaf-ts/for-angular';
import { HarnessRailComponent, type HarnessRailItem } from '@decaf-ts/for-angular/harness-ui';
import { harnessRailTheme } from './theme';

const ITEMS: HarnessRailItem[] = [
  { id: 'workspace', label: 'Workspace', icon: 'W', ariaLabel: 'Go to workspace' },
  { id: 'chat', label: 'Chat', badge: 3, active: true },
  { id: 'settings', label: 'Settings', disabled: true },
];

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

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<HarnessRailComponent> {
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

function byTestId(fixture: ComponentFixture<HarnessRailComponent>, testId: string): HTMLElement | null {
  return root(fixture).querySelector(`[data-testid="${testId}"]`);
}

function buttons(fixture: ComponentFixture<HarnessRailComponent>): HTMLButtonElement[] {
  return Array.from(root(fixture).querySelectorAll('[data-testid="harness-rail-button"]')) as HTMLButtonElement[];
}

function expectSlotRendered(fixture: ComponentFixture<HarnessRailComponent>, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(root(fixture).querySelectorAll<HTMLElement>('*')).find((candidate) =>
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

describe('HarnessRailComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessRailComponent],
      providers: [mediaProvider()],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders one button per item with glyph, label and badge', () => {
    const fixture = mount({ items: ITEMS });
    const rendered = buttons(fixture);

    expect(byTestId(fixture, 'harness-rail')?.getAttribute('aria-label')).toBe('Primary');
    expect(rendered).toHaveLength(ITEMS.length);
    expect(root(fixture).querySelectorAll('[data-testid="harness-rail-list"]')).toHaveLength(1);
    expect(root(fixture).querySelectorAll('[data-testid="harness-rail-item"]')).toHaveLength(ITEMS.length);

    const glyphs = Array.from(root(fixture).querySelectorAll('[data-testid="harness-rail-glyph"]')).map((glyph) =>
      glyph.textContent?.trim()
    );
    expect(glyphs).toEqual(['W', 'C', 'S']);

    const badges = root(fixture).querySelectorAll('[data-testid="harness-rail-badge"]');
    expect(badges).toHaveLength(1);
    expect(badges[0].textContent?.trim()).toBe('3');

    expect(rendered[0].getAttribute('aria-label')).toBe('Go to workspace');
    expect(rendered[1].getAttribute('aria-label')).toBe('Chat');
    expect(rendered[2].getAttribute('aria-label')).toBe('Settings');
  });

  it('uses the custom nav label when provided', () => {
    const fixture = mount({ items: ITEMS, label: 'Sections' });

    expect(byTestId(fixture, 'harness-rail')?.getAttribute('aria-label')).toBe('Sections');
  });

  it('marks the active item with aria-current=page and the active theme slot', () => {
    const fixture = mount({ items: ITEMS });
    const rendered = buttons(fixture);

    expect(rendered[1].getAttribute('aria-current')).toBe('page');
    expectClasses(rendered[1], harnessRailTheme.buttonActive);
    expectClasses(rendered[0], harnessRailTheme.button);
    expectClasses(rendered[2], harnessRailTheme.button);
    expect(rendered[0].hasAttribute('aria-current')).toBe(false);
    expect(rendered[2].hasAttribute('aria-current')).toBe(false);
  });

  it('emits itemActivated with the clicked item', () => {
    const fixture = mount({ items: ITEMS });
    const emitted: HarnessRailItem[] = [];
    fixture.componentInstance.itemActivated.subscribe((item) => emitted.push(item));

    buttons(fixture)[0].click();
    fixture.detectChanges();

    expect(emitted).toEqual([ITEMS[0]]);
  });

  it('does not emit for a disabled item', () => {
    const fixture = mount({ items: ITEMS });
    const emitted: HarnessRailItem[] = [];
    fixture.componentInstance.itemActivated.subscribe((item) => emitted.push(item));

    const disabledButton = buttons(fixture)[2];
    expect(disabledButton.disabled).toBe(true);
    disabledButton.click();
    fixture.componentInstance.activate(ITEMS[2]);
    fixture.detectChanges();

    expect(emitted).toHaveLength(0);
  });

  it('renders every theme slot through the DOM', () => {
    const fixture = mount({ items: ITEMS });

    expectSlotRendered(fixture, harnessRailTheme.root);
    expectSlotRendered(fixture, harnessRailTheme.list);
    expectSlotRendered(fixture, harnessRailTheme.item);
    expectSlotRendered(fixture, harnessRailTheme.button);
    expectSlotRendered(fixture, harnessRailTheme.buttonActive);
    expectSlotRendered(fixture, harnessRailTheme.glyph);
    expectSlotRendered(fixture, harnessRailTheme.badge);
  });

  it('implements IDecafComponent with its signal members and caller classes', () => {
    const fixture = mount({ items: ITEMS, className: 'caller-class' });
    const component = fixture.componentInstance;

    for (const name of ['className', 'uid', 'locale', 'refreshing', 'enableDarkMode'] as const) {
      expect(isSignal(component[name])).toBe(true);
    }
    expect(isSignal(component.elementClass)).toBe(true);
    expect(component.elementClass()).toBe(`${harnessRailTheme.root} caller-class`);
    expect(component.uid()).toMatch(/^dcf-harness-rail-/);
    expect(byTestId(fixture, 'harness-rail')?.classList.contains('caller-class')).toBe(true);
  });

  it('follows the media service dark palette and honours enableDarkMode', () => {
    const fixture = mount({ items: ITEMS });

    mediaDark.set(true);
    fixture.detectChanges();
    expect(root(fixture).classList.contains('dcf-palette-dark')).toBe(true);

    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(root(fixture).classList.contains('dcf-palette-dark')).toBe(false);
  });
});
