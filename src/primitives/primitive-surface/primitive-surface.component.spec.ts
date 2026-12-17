import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NgxMediaService } from '@decaf-ts/for-angular';
import { PrimitiveSurfaceComponent } from './primitive-surface.component';
import { primitiveSurfaceTheme } from './theme';
import type { PrimitiveTone } from '../types';

const TONES: PrimitiveTone[] = ['neutral', 'accent', 'success', 'warning', 'danger', 'muted'];

function expectSlotRendered(fixture: ComponentFixture<PrimitiveSurfaceComponent>, classes: string): void {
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

describe('PrimitiveSurfaceComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [PrimitiveSurfaceComponent], providers: [mediaProvider()] });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(inputs: Record<string, unknown> = {}): ComponentFixture<PrimitiveSurfaceComponent> {
    const fixture = TestBed.createComponent(PrimitiveSurfaceComponent);
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    return fixture;
  }

  it('renders every theme slot through the DOM', () => {
    const fixture = mount({ title: 'Account', subtitle: 'Overview' });
    const host = fixture.nativeElement as HTMLElement;

    expectSlotRendered(fixture, primitiveSurfaceTheme.root);
    expectSlotRendered(fixture, primitiveSurfaceTheme.header);
    expectSlotRendered(fixture, primitiveSurfaceTheme.title);
    expectSlotRendered(fixture, primitiveSurfaceTheme.subtitle);
    expect(host.querySelector('.dcf-primitive-surface__title')?.textContent?.trim()).toBe('Account');
    expect(host.querySelector('.dcf-primitive-surface__subtitle')?.textContent?.trim()).toBe('Overview');
  });

  it('renders every tone slot of the theme through the DOM', () => {
    expect(Object.keys(primitiveSurfaceTheme.tone)).toEqual(TONES);
    const fixture = mount({});
    const root = fixture.nativeElement as HTMLElement;

    for (const tone of TONES) {
      fixture.componentRef.setInput('tone', tone);
      fixture.detectChanges();
      expect(root.querySelector('.dcf-primitive-surface')?.getAttribute('data-tone')).toBe(tone);
      expectSlotRendered(fixture, primitiveSurfaceTheme.tone[tone]);
      expectSlotRendered(fixture, primitiveSurfaceTheme.root);
    }
  });

  it('renders the header only while a title or subtitle exists', () => {
    const fixture = mount({});
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('.dcf-primitive-surface__header')).toBeNull();
    expect(host.querySelector('.dcf-primitive-surface__title')).toBeNull();
    expect(host.querySelector('.dcf-primitive-surface__subtitle')).toBeNull();

    fixture.componentRef.setInput('title', 'Account');
    fixture.detectChanges();
    expect(host.querySelector('.dcf-primitive-surface__header')).toBeTruthy();
    expect(host.querySelector('.dcf-primitive-surface__title')?.textContent?.trim()).toBe('Account');
    expect(host.querySelector('.dcf-primitive-surface__subtitle')).toBeNull();

    fixture.componentRef.setInput('title', undefined);
    fixture.componentRef.setInput('subtitle', 'Overview');
    fixture.detectChanges();
    expect(host.querySelector('.dcf-primitive-surface__header')).toBeTruthy();
    expect(host.querySelector('.dcf-primitive-surface__title')).toBeNull();
    expect(host.querySelector('.dcf-primitive-surface__subtitle')?.textContent?.trim()).toBe('Overview');
  });

  it('keeps the default tone', () => {
    const fixture = mount({});
    const component = fixture.componentInstance;

    expect(component.tone()).toBe('neutral');
    expect((fixture.nativeElement as HTMLElement).querySelector('.dcf-primitive-surface')?.getAttribute('data-tone')).toBe('neutral');
  });

  it('exposes the IDecafComponent members as signals and merges className into the root', () => {
    const fixture = mount({ className: 'caller-class' });
    const component = fixture.componentInstance;
    const members = ['title', 'subtitle', 'tone', 'className', 'uid', 'locale', 'refreshing', 'enableDarkMode'] as const;

    for (const member of members) {
      expect(isSignal(component[member]), member).toBe(true);
    }
    expect(component.uid()).toMatch(/^dcf-primitive-surface-/);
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
