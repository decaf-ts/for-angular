import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NgxMediaService } from '@decaf-ts/for-angular';
import { PrimitiveBadgeComponent } from './primitive-badge.component';
import { primitiveBadgeTheme } from './theme';
import type { PrimitiveTone } from '../types';

const TONES: PrimitiveTone[] = ['neutral', 'accent', 'success', 'warning', 'danger', 'muted'];

function expectSlotRendered(fixture: ComponentFixture<PrimitiveBadgeComponent>, classes: string): void {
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

describe('PrimitiveBadgeComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [PrimitiveBadgeComponent], providers: [mediaProvider()] });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(inputs: Record<string, unknown> = {}): ComponentFixture<PrimitiveBadgeComponent> {
    const fixture = TestBed.createComponent(PrimitiveBadgeComponent);
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    return fixture;
  }

  it('renders the root and label theme slots through the DOM', () => {
    const fixture = mount({ label: 'Status', value: 'Live' });

    expectSlotRendered(fixture, primitiveBadgeTheme.root);
    expectSlotRendered(fixture, primitiveBadgeTheme.label);
    const label = (fixture.nativeElement as HTMLElement).querySelector('.dcf-primitive-badge__label');
    expect(label?.textContent?.trim()).toBe('Status');
  });

  it('renders every tone slot of the theme through the DOM', () => {
    expect(Object.keys(primitiveBadgeTheme.tone)).toEqual(TONES);
    const fixture = mount({ value: 'Live' });
    const root = fixture.nativeElement as HTMLElement;

    for (const tone of TONES) {
      fixture.componentRef.setInput('tone', tone);
      fixture.detectChanges();
      expectSlotRendered(fixture, primitiveBadgeTheme.tone[tone]);
      expect(root.querySelector('[data-tone]')?.getAttribute('data-tone')).toBe(tone);
    }
  });

  it('renders the label only while it is a non-empty string', () => {
    const fixture = mount({ value: 'Live' });
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('.dcf-primitive-badge__label')).toBeNull();

    fixture.componentRef.setInput('label', '');
    fixture.detectChanges();
    expect(host.querySelector('.dcf-primitive-badge__label')).toBeNull();

    fixture.componentRef.setInput('label', 'Status');
    fixture.detectChanges();
    expect(host.querySelector('.dcf-primitive-badge__label')?.textContent?.trim()).toBe('Status');
  });

  it('keeps the default value and tone', () => {
    const fixture = mount();
    const component = fixture.componentInstance;

    expect(component.value()).toBe('');
    expect(component.tone()).toBe('neutral');
    expectSlotRendered(fixture, primitiveBadgeTheme.tone.neutral);
    expect((fixture.nativeElement as HTMLElement).querySelector('.dcf-primitive-badge__value')?.textContent?.trim()).toBe('');
  });

  it('exposes the IDecafComponent members as signals and merges className into the root', () => {
    const fixture = mount({ className: 'caller-class' });
    const component = fixture.componentInstance;
    const members = ['label', 'value', 'tone', 'className', 'uid', 'locale', 'refreshing', 'enableDarkMode'] as const;

    for (const member of members) {
      expect(isSignal(component[member]), member).toBe(true);
    }
    expect(component.uid()).toMatch(/^dcf-primitive-badge-/);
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
