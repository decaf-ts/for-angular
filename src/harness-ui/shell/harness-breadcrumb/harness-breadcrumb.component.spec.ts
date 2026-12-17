/**
 * @module harness-ui/shell/harness-breadcrumb/harness-breadcrumb.component.spec
 * @summary Unit and contract coverage for {@link HarnessBreadcrumbComponent}: the trailing and
 * explicit current items, the anchor-versus-button branch, the separators, the `navigate`
 * output with prevented defaults, every `theme.ts` slot through the rendered DOM, the
 * `IDecafComponent` surface and the dark palette reaction.
 */
import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NgxMediaService } from '@decaf-ts/for-angular';
import { HarnessBreadcrumbComponent, type HarnessBreadcrumbItem } from '@decaf-ts/for-angular/harness-ui';
import { harnessBreadcrumbTheme } from './theme';

const ITEMS: HarnessBreadcrumbItem[] = [
  { id: 'home', label: 'Home', href: '/home' },
  { id: 'project', label: 'Project' },
  { id: 'current', label: 'Current page' },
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

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<HarnessBreadcrumbComponent> {
  const fixture = TestBed.createComponent(HarnessBreadcrumbComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function root(fixture: ComponentFixture<HarnessBreadcrumbComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function click(fixture: ComponentFixture<HarnessBreadcrumbComponent>, target: Element) {
  const event = new MouseEvent('click', { bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  fixture.detectChanges();
  return event;
}

function expectSlotRendered(fixture: ComponentFixture<HarnessBreadcrumbComponent>, classes: string): void {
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

describe('HarnessBreadcrumbComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessBreadcrumbComponent],
      providers: [mediaProvider()],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('marks the last item as the current page with aria-current=page', () => {
    const fixture = mount({ items: ITEMS });
    const current = root(fixture).querySelectorAll('[data-testid="breadcrumb-current"]');

    expect(current).toHaveLength(1);
    expect(current[0].getAttribute('aria-current')).toBe('page');
    expect(current[0].textContent?.trim()).toBe('Current page');
  });

  it('renders an explicit current item as a non-interactive span', () => {
    const items: HarnessBreadcrumbItem[] = [
      { id: 'home', label: 'Home', href: '/home' },
      { id: 'middle', label: 'Middle', current: true },
      { id: 'end', label: 'End' },
    ];
    const fixture = mount({ items });
    const current = root(fixture).querySelectorAll('[data-testid="breadcrumb-current"]');

    expect(current).toHaveLength(2);
    expect(current[0].textContent?.trim()).toBe('Middle');
    expect(current[0].getAttribute('aria-current')).toBe('page');
    expect(current[1].textContent?.trim()).toBe('End');
  });

  it('renders href items as links and href-less items as buttons', () => {
    const fixture = mount({ items: ITEMS });
    const links = root(fixture).querySelectorAll('[data-testid="breadcrumb-link"]');

    expect(links).toHaveLength(2);
    expect(links[0].tagName).toBe('A');
    expect(links[0].getAttribute('href')).toBe('/home');
    expect(links[1].tagName).toBe('BUTTON');
    expect(links[1].getAttribute('type')).toBe('button');
  });

  it('renders a separator between items but not after the last', () => {
    const fixture = mount({ items: ITEMS });

    expect(root(fixture).querySelectorAll('[data-testid="breadcrumb-separator"]')).toHaveLength(ITEMS.length - 1);
  });

  it('emits navigate with the item and prevents default navigation for links', () => {
    const fixture = mount({ items: ITEMS });
    const emitted: HarnessBreadcrumbItem[] = [];
    fixture.componentInstance.navigate.subscribe((item) => emitted.push(item));

    const link = root(fixture).querySelector('[data-testid="breadcrumb-link"]') as HTMLAnchorElement;
    const event = click(fixture, link);

    expect(emitted).toEqual([ITEMS[0]]);
    expect(event.defaultPrevented).toBe(true);
  });

  it('emits navigate for a button item and prevents its default action', () => {
    const fixture = mount({ items: ITEMS });
    const emitted: HarnessBreadcrumbItem[] = [];
    fixture.componentInstance.navigate.subscribe((item) => emitted.push(item));

    const button = root(fixture).querySelectorAll('[data-testid="breadcrumb-link"]')[1];
    const event = click(fixture, button);

    expect(emitted).toEqual([ITEMS[1]]);
    expect(event.defaultPrevented).toBe(true);
  });

  describe('theme contract', () => {
    it('renders every theme slot through the DOM', () => {
      const fixture = mount({ items: ITEMS });

      expectSlotRendered(fixture, harnessBreadcrumbTheme.root);
      expectSlotRendered(fixture, harnessBreadcrumbTheme.list);
      expectSlotRendered(fixture, harnessBreadcrumbTheme.item);
      expectSlotRendered(fixture, harnessBreadcrumbTheme.link);
      expectSlotRendered(fixture, harnessBreadcrumbTheme.current);
      expectSlotRendered(fixture, harnessBreadcrumbTheme.separator);
    });
  });

  describe('component contract', () => {
    it('implements IDecafComponent with its signal members and joins caller classes', () => {
      const fixture = mount({ items: ITEMS, className: 'caller-class' });
      const component = fixture.componentInstance;
      for (const name of ['className', 'uid', 'locale', 'refreshing', 'enableDarkMode'] as const) {
        expect(isSignal(component[name])).toBe(true);
      }
      expect(isSignal(component.elementClass)).toBe(true);
      expect(component.uid()).toMatch(/^dcf-harness-breadcrumb-/);
      expect(component.elementClass()).toContain(harnessBreadcrumbTheme.root);
      expect(component.elementClass()).toContain('caller-class');

      const nav = root(fixture).querySelector('[data-testid="breadcrumb"]');
      expect(nav).not.toBeNull();
      expectClasses(nav!, harnessBreadcrumbTheme.root);
      expect(nav!.classList.contains('caller-class')).toBe(true);
      expect(nav!.getAttribute('aria-label')).toBe('Breadcrumb');

      const metadata = (
        HarnessBreadcrumbComponent as unknown as {
          ɵcmp: { selectors: string[][]; outputs: Record<string, string> };
        }
      ).ɵcmp;
      expect(metadata.selectors).toEqual([['ngx-decaf-harness-breadcrumb']]);
      expect(Object.keys(metadata.outputs)).toEqual(
        expect.arrayContaining(['navigate', 'localeChange', 'refreshingChange'])
      );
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
});
