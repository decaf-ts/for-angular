import { Component, input, isSignal, signal, type WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { NgxMediaService } from '@decaf-ts/for-angular';
import { SLOT_REGISTRY, SlotOutletComponent, SlotRegistry } from '@decaf-ts/for-angular/slots';
import { slotOutletTheme } from './theme';

let mediaDark: WritableSignal<boolean>;
let registry: SlotRegistry;

/** Entry component mounted by the outlet; declares only `label` and `tone` as inputs. */
@Component({
  selector: 'spec-slot-entry',
  standalone: true,
  template: '<span [attr.data-tone]="tone()">{{ label() }}</span>',
})
class SpecSlotEntryComponent {
  readonly label = input('entry');
  readonly tone = input('neutral');
}

/** Host component that projects fallback content into the outlet. */
@Component({
  selector: 'spec-slot-host',
  standalone: true,
  imports: [SlotOutletComponent],
  template: `<ngx-decaf-slot-outlet [name]="name()" [theme]="theme()" [scope]="scope()">
    <span data-testid="fallback">No extension registered</span>
  </ngx-decaf-slot-outlet>`,
})
class SpecSlotHostComponent {
  readonly name = input('test.slot');
  readonly theme = input<string | undefined>(undefined);
  readonly scope = input<string | undefined>(undefined);
}

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<SlotOutletComponent> {
  const fixture = TestBed.createComponent(SlotOutletComponent);
  fixture.componentRef.setInput('name', 'test.slot');
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function element(fixture: ComponentFixture<SlotOutletComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function wrapper(fixture: ComponentFixture<SlotOutletComponent>): HTMLElement {
  return element(fixture).querySelector('[data-slot-outlet]') as HTMLElement;
}

function entryElements(fixture: ComponentFixture<SlotOutletComponent>): HTMLElement[] {
  const host = element(fixture);
  const parent = host.parentElement ?? host;
  return Array.from(parent.querySelectorAll('spec-slot-entry')) as HTMLElement[];
}

function entryElement(fixture: ComponentFixture<SlotOutletComponent>): HTMLElement | null {
  return entryElements(fixture)[0] ?? null;
}

function declare(name: string, kind: 'single' | 'list' = 'single'): void {
  registry.declare(name, { kind }, 'spec');
}

function register(name: string, overrides: Record<string, unknown> = {}): void {
  registry.register({
    name,
    component: SpecSlotEntryComponent,
    registrant: 'spec',
    data: { label: 'Attach file', tone: 'accent' },
    ...overrides,
  });
}

function expectSlotRendered(fixture: ComponentFixture<SlotOutletComponent>, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(element(fixture).querySelectorAll<HTMLElement>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
  );
  expect(rendered, `theme slot classes: ${classes}`).toBeTruthy();
}

describe('SlotOutletComponent', () => {
  beforeEach(() => {
    mediaDark = signal(false);
    registry = new SlotRegistry();
    TestBed.configureTestingModule({
      imports: [SlotOutletComponent],
      providers: [
        { provide: SLOT_REGISTRY, useValue: registry },
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: mediaDark,
            toggleClass: (host: { nativeElement: HTMLElement }, name: string, enabled: boolean) =>
              host.nativeElement.classList.toggle(name, enabled),
          },
        },
      ],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('shows the projected fallback while the slot has no entry', () => {
    const fixture = TestBed.createComponent(SpecSlotHostComponent);
    fixture.detectChanges();

    const outlet = fixture.nativeElement.querySelector('ngx-decaf-slot-outlet') as HTMLElement;
    const div = outlet.querySelector('[data-slot-outlet]') as HTMLElement;

    expect(div.hidden).toBe(false);
    expect(div.textContent).toContain('No extension registered');
    expect(outlet.querySelector('spec-slot-entry')).toBeNull();
  });

  it('mounts a registered entry and hides the fallback', () => {
    declare('test.slot');
    register('test.slot');
    const fixture = mount();

    expect(entryElement(fixture)).not.toBeNull();
    expect(wrapper(fixture).hidden).toBe(true);
    expect(entryElement(fixture)?.textContent).toContain('Attach file');
  });

  it('forwards each data key only when the entry component declares the input', () => {
    declare('test.slot');
    register('test.slot', { data: { label: 'Attach file', tone: 'accent', missing: 'not-an-input' } });
    const fixture = mount();

    const entry = entryElement(fixture) as HTMLElement;
    expect(entry.textContent).toContain('Attach file');
    expect(entry.querySelector('[data-tone]')?.getAttribute('data-tone')).toBe('accent');
  });

  it('stamps the entry scope/theme and lets the inputs override them', () => {
    declare('test.slot');
    register('test.slot', { scope: 'plugin', theme: 'accent' });
    const fixture = mount();

    const entry = entryElement(fixture) as HTMLElement;
    expect(entry.getAttribute('data-decaf-slot-scope')).toBe('plugin');
    expect(entry.getAttribute('data-decaf-slot-theme')).toBe('accent');

    fixture.componentRef.setInput('scope', 'host');
    fixture.componentRef.setInput('theme', 'dark');
    fixture.detectChanges();

    const overridden = entryElement(fixture) as HTMLElement;
    expect(overridden.getAttribute('data-decaf-slot-scope')).toBe('host');
    expect(overridden.getAttribute('data-decaf-slot-theme')).toBe('dark');
  });

  it('re-renders when the slot ledger mutates', () => {
    declare('test.slot');
    const fixture = mount();
    expect(entryElement(fixture)).toBeNull();

    register('test.slot');
    fixture.detectChanges();

    expect(entryElement(fixture)).not.toBeNull();
    expect(wrapper(fixture).hidden).toBe(true);
  });

  it('re-subscribes when the name changes and ignores the old slot', () => {
    declare('a.slot');
    declare('b.slot');
    const fixture = mount({ name: 'a.slot' });
    register('a.slot');
    fixture.detectChanges();
    expect(entryElement(fixture)).not.toBeNull();

    fixture.componentRef.setInput('name', 'b.slot');
    fixture.detectChanges();
    expect(entryElement(fixture)).toBeNull();

    register('a.slot', { priority: 1, data: { label: 'Old slot entry' } });
    fixture.detectChanges();
    expect(entryElement(fixture)).toBeNull();

    register('b.slot', { data: { label: 'New slot entry' } });
    fixture.detectChanges();
    expect(entryElement(fixture)?.textContent).toContain('New slot entry');
  });

  it('unsubscribes and clears the container on destroy', () => {
    declare('test.slot', 'list');
    register('test.slot', { id: 'entry-1' });
    const fixture = mount();
    expect(entryElement(fixture)).not.toBeNull();

    fixture.destroy();

    expect(entryElements(fixture)).toHaveLength(0);
    expect(() => register('test.slot', { id: 'entry-2', data: { label: 'After destroy' } })).not.toThrow();
    expect(entryElements(fixture)).toHaveLength(0);
  });

  it('renders the single root theme slot and joins caller classes', () => {
    declare('test.slot');
    const fixture = mount({ className: 'caller-class' });

    expectSlotRendered(fixture, slotOutletTheme.root);
    expect(wrapper(fixture).classList.contains('caller-class')).toBe(true);
    expect(wrapper(fixture).classList.contains('dcf-slot-outlet')).toBe(true);
  });

  it('exposes the IDecafComponent surface', () => {
    const fixture = mount();
    const instance = fixture.componentInstance;

    expect(isSignal(instance.name)).toBe(true);
    expect(isSignal(instance.theme)).toBe(true);
    expect(isSignal(instance.scope)).toBe(true);
    expect(isSignal(instance.className)).toBe(true);
    expect(isSignal(instance.uid)).toBe(true);
    expect(isSignal(instance.locale)).toBe(true);
    expect(isSignal(instance.refreshing)).toBe(true);
    expect(isSignal(instance.enableDarkMode)).toBe(true);
    expect(instance.uid()).toMatch(/^dcf-slot-outlet-/);
    expect(instance.enableDarkMode()).toBe(true);
  });

  it('follows the media service dark palette and honours enableDarkMode', () => {
    const fixture = mount();

    mediaDark.set(true);
    fixture.detectChanges();
    expect(element(fixture).classList.contains('dcf-palette-dark')).toBe(true);

    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(element(fixture).classList.contains('dcf-palette-dark')).toBe(false);
  });
});
