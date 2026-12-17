import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NgxMediaService } from '@decaf-ts/for-angular';
import { PrimitiveTextComponent } from './primitive-text.component';
import { primitiveTextTheme } from './theme';
import type { PrimitiveTone } from '../types';

const TONES: PrimitiveTone[] = ['neutral', 'accent', 'success', 'warning', 'danger', 'muted'];
const FILLED_TONES: PrimitiveTone[] = ['accent', 'success', 'warning', 'danger', 'muted'];

function expectSlotRendered(fixture: ComponentFixture<PrimitiveTextComponent>, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  expect(tokens.length, `theme slot is empty: ${classes}`).toBeGreaterThan(0);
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

describe('PrimitiveTextComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [PrimitiveTextComponent], providers: [mediaProvider()] });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(inputs: Record<string, unknown> = {}): ComponentFixture<PrimitiveTextComponent> {
    const fixture = TestBed.createComponent(PrimitiveTextComponent);
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    return fixture;
  }

  it('renders the root, label, value and strong theme slots through the DOM', () => {
    const fixture = mount({ label: 'Status', value: 'Active', variant: 'strong' });
    const host = fixture.nativeElement as HTMLElement;

    expectSlotRendered(fixture, primitiveTextTheme.root);
    expectSlotRendered(fixture, primitiveTextTheme.label);
    expectSlotRendered(fixture, primitiveTextTheme.value);
    expectSlotRendered(fixture, primitiveTextTheme.strong);
    expect(host.querySelector('.dcf-primitive-text__label')?.textContent?.trim()).toBe('Status');
    expect(host.querySelector('.dcf-primitive-text__value')?.textContent?.trim()).toBe('Active');
    expect(host.querySelector('code')).toBeNull();
  });

  it('keeps the four input defaults', () => {
    const fixture = mount();
    const component = fixture.componentInstance;
    const host = fixture.nativeElement as HTMLElement;

    expect(component.label()).toBeUndefined();
    expect(component.value()).toBe('');
    expect(component.tone()).toBe('neutral');
    expect(component.variant()).toBe('text');
    expectSlotRendered(fixture, primitiveTextTheme.root);
    expectSlotRendered(fixture, primitiveTextTheme.value);
    expect(host.querySelector('[data-tone]')?.getAttribute('data-tone')).toBe('neutral');
    expect(host.querySelector('.dcf-primitive-text__value')?.textContent?.trim()).toBe('');
    expect(host.querySelector('.dcf-primitive-text__value--strong')).toBeNull();
  });

  it('renders the label only while it is a non-empty string', () => {
    const fixture = mount({ value: 'Active' });
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('.dcf-primitive-text__label')).toBeNull();

    fixture.componentRef.setInput('label', '');
    fixture.detectChanges();
    expect(host.querySelector('.dcf-primitive-text__label')).toBeNull();

    fixture.componentRef.setInput('label', 'Status');
    fixture.detectChanges();
    expect(host.querySelector('.dcf-primitive-text__label')?.textContent?.trim()).toBe('Status');
  });

  it('renders the code variant as a code element without the strong class', () => {
    const fixture = mount({ value: 'npm run test:fast', variant: 'code' });
    const host = fixture.nativeElement as HTMLElement;
    const code = host.querySelector('code');

    expect(code?.textContent?.trim()).toBe('npm run test:fast');
    expect(host.classList.contains('dcf-primitive-text__value--strong')).toBe(false);
    expect(host.querySelector('.dcf-primitive-text__value--strong')).toBeNull();
    expectSlotRendered(fixture, primitiveTextTheme.value);
  });

  it('renders the strong variant with the value and strong slots', () => {
    const fixture = mount({ value: 'Always', variant: 'strong' });
    const host = fixture.nativeElement as HTMLElement;
    const value = host.querySelector('.dcf-primitive-text__value');

    expect(value?.textContent?.trim()).toBe('Always');
    expect(value?.classList.contains('dcf-primitive-text__value--strong')).toBe(true);
    expectSlotRendered(fixture, primitiveTextTheme.value);
    expectSlotRendered(fixture, primitiveTextTheme.strong);
    expect(host.querySelector('code')).toBeNull();
  });

  it('covers every tone key and renders every filled tone slot through the DOM', () => {
    expect(Object.keys(primitiveTextTheme.tone)).toEqual(TONES);
    expect(primitiveTextTheme.tone.neutral).toBe('');
    const fixture = mount({ value: 'Active' });
    const host = fixture.nativeElement as HTMLElement;

    for (const tone of TONES) {
      fixture.componentRef.setInput('tone', tone);
      fixture.detectChanges();
      expect(host.querySelector('[data-tone]')?.getAttribute('data-tone')).toBe(tone);
    }
    for (const tone of FILLED_TONES) {
      fixture.componentRef.setInput('tone', tone);
      fixture.detectChanges();
      expectSlotRendered(fixture, primitiveTextTheme.tone[tone]);
    }
  });

  it('exposes the IDecafComponent members as signals and merges className into the root', () => {
    const fixture = mount({ className: 'caller-class' });
    const component = fixture.componentInstance;
    const members = [
      'label',
      'value',
      'tone',
      'variant',
      'className',
      'elementClass',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ] as const;

    for (const member of members) {
      expect(isSignal(component[member]), member).toBe(true);
    }
    expect(component.uid()).toMatch(/^dcf-primitive-text-/);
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
