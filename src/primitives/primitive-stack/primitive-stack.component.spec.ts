import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NgxMediaService } from '@decaf-ts/for-angular';
import { PrimitiveStackComponent } from './primitive-stack.component';
import { primitiveStackTheme } from './theme';

function expectSlotRendered(fixture: ComponentFixture<PrimitiveStackComponent>, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('*')).find(
    (candidate) => tokens.every((token) => candidate.classList.contains(token))
  );
  expect(rendered, `theme slot classes: ${classes}`).toBeTruthy();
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

describe('PrimitiveStackComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [PrimitiveStackComponent], providers: [mediaProvider()] });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(inputs: Record<string, unknown> = {}): ComponentFixture<PrimitiveStackComponent> {
    const fixture = TestBed.createComponent(PrimitiveStackComponent);
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    return fixture;
  }

  function flexElement(fixture: ComponentFixture<PrimitiveStackComponent>): HTMLElement {
    const element = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('.dcf-primitive-stack');
    expect(element).toBeTruthy();
    return element as HTMLElement;
  }

  it('renders the root theme slot through the DOM', () => {
    const fixture = mount({});

    expectSlotRendered(fixture, primitiveStackTheme.root);
    expect(flexElement(fixture)).toBeTruthy();
  });

  it('keeps the five input defaults', () => {
    const fixture = mount({});
    const component = fixture.componentInstance;

    expect(component.direction()).toBe('column');
    expect(component.gap()).toBe('0.375rem');
    expect(component.align()).toBe('stretch');
    expect(component.justify()).toBe('flex-start');
    expect(component.wrap()).toBe(false);
  });

  it('binds direction on the flex element in both values', () => {
    const fixture = mount({});
    const element = flexElement(fixture);

    expect(element.style.flexDirection).toBe('column');
    fixture.componentRef.setInput('direction', 'row');
    fixture.detectChanges();
    expect(element.style.flexDirection).toBe('row');
  });

  it('binds gap, alignment and justification on the flex element', () => {
    const fixture = mount({ gap: '1rem', align: 'center', justify: 'space-between' });
    const element = flexElement(fixture);

    expect(element.style.gap).toBe('1rem');
    expect(element.style.alignItems).toBe('center');
    expect(element.style.justifyContent).toBe('space-between');
  });

  it('binds wrap on the flex element in both values', () => {
    const fixture = mount({});
    const element = flexElement(fixture);

    expect(element.style.flexWrap).toBe('nowrap');
    fixture.componentRef.setInput('wrap', true);
    fixture.detectChanges();
    expect(element.style.flexWrap).toBe('wrap');
  });

  it('exposes the IDecafComponent members as signals and merges className into the root', () => {
    const fixture = mount({ className: 'caller-class' });
    const component = fixture.componentInstance;
    const members = ['direction', 'gap', 'align', 'justify', 'wrap', 'className', 'uid', 'locale', 'refreshing', 'enableDarkMode'] as const;

    for (const member of members) {
      expect(isSignal(component[member]), member).toBe(true);
    }
    expect(component.uid()).toMatch(/^dcf-primitive-stack-/);
    expect(component.elementClass()).toContain('caller-class');
    expectSlotRendered(fixture, 'caller-class');
  });

  it('toggles the dark-palette class from the media service', () => {
    const fixture = mount();
    const host = fixture.nativeElement as HTMLElement;

    expect(host.classList.contains('dcf-palette-dark')).toBe(false);
    mediaDark.set(true);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(true);

    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(false);
  });
});
