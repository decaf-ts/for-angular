import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import libEn from '../../i18n/data/en.json';
import * as api from '../../public-apis';
import { NgxMediaService } from '../../services/media/media.service';
import { WindowColorSchemes } from '../../shared/constants';
import type { ElementColor, KeyValue } from '../../shared/types';
import { DcfSpinnerComponent } from './spinner.component';
import { spinnerTheme } from './theme';
import { expectThemeOverrideRendered } from '../../shared/theme-testing';

/**
 * @description The `component.spinner.loading` value from the bundled en catalog.
 * @return {string} The catalog value (`Loading...`).
 */
function catalogLoadingValue(): string {
  return ((libEn['component'] as KeyValue)['spinner'] as KeyValue)['loading'] as string;
}

/**
 * @description Resolves a dotted key against the bundled en catalog.
 * @summary Falls back to the key itself when missing, mirroring ngx-translate's behavior.
 * @param {string} key - Dotted catalog key.
 * @return {string} The resolved value or the key.
 */
function resolveTranslation(key: string): string {
  const resolved = key
    .split('.')
    .reduce<unknown>((acc, part) => (acc && typeof acc === 'object' ? (acc as KeyValue)[part] : undefined), libEn);
  return typeof resolved === 'string' ? resolved : key;
}

/**
 * @description Builds the synchronous TranslateService mock used by the spinner TestBed.
 * @summary `instant` resolves through the bundled en catalog, so the default label assertion
 * reads the same value a translated application renders.
 * @return {TranslateService} Mocked service.
 */
function createTranslateServiceMock(): TranslateService {
  return {
    instant: (key: string | string[]): string =>
      Array.isArray(key) ? key.map((k) => resolveTranslation(k)).join(',') : resolveTranslation(key),
  } as unknown as TranslateService;
}

describe('DcfSpinnerComponent', () => {
  let fixture: ComponentFixture<DcfSpinnerComponent>;

  const wrapper = (): HTMLDivElement => fixture.nativeElement.querySelector('div[role="status"]');
  const svg = (): SVGElement => fixture.nativeElement.querySelector('svg');
  const srOnly = (): HTMLElement => fixture.nativeElement.querySelector('.sr-only');

  /**
   * @description Asserts the element carries every class token of the expected string.
   * @summary Reads the `class` attribute because `className` on SVG elements is an
   * `SVGAnimatedString`, not a plain string.
   * @param {Element | null} el - Rendered element under assertion.
   * @param {string} expected - Space-separated class string from the theme.
   */
  function assertClassTokens(el: Element | null, expected: string): void {
    expect(el).toBeTruthy();
    const className = el?.getAttribute('class') ?? '';
    for (const token of expected.split(' ')) {
      expect(className).toContain(token);
    }
  }

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [DcfSpinnerComponent],
      providers: [{ provide: TranslateService, useValue: createTranslateServiceMock() }],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfSpinnerComponent);
  });

  afterEach(() => {
    // The media service is a global singleton: never leak a dark scheme into other specs (L-028).
    TestBed.inject(NgxMediaService).setColorScheme(WindowColorSchemes.light);
  });

  it('renders the crescent spinner inside a status wrapper hidden from assistive technology', () => {
    fixture.detectChanges();

    expect(wrapper()).toBeTruthy();
    expect(svg()).toBeTruthy();
    expect(svg().getAttribute('viewBox')).toBe('0 0 24 24');
    expect(svg().getAttribute('aria-hidden')).toBe('true');
    // Flowbite crescent: gray track circle + thin accent arc path
    expect(svg().querySelector('.dcf-spinner-crescent-track')).toBeTruthy();
    expect(svg().querySelector('path[stroke-linecap="round"]')).toBeTruthy();
  });

  it('announces the translated component.spinner.loading catalog value in the sr-only span by default', () => {
    fixture.detectChanges();

    expect(srOnly().textContent?.trim()).toBe(catalogLoadingValue());
  });

  it('announces the label input verbatim in the sr-only span when provided', () => {
    fixture.componentRef.setInput('label', 'Fetching records...');
    fixture.detectChanges();

    expect(srOnly().textContent?.trim()).toBe('Fetching records...');
  });

  it('registers with the rendering engine and the public-apis barrel exposes DcfSpinnerComponent', () => {
    const entry = NgxRenderingEngine.components('ngx-decaf-spinner');
    expect(entry.constructor).toBe(DcfSpinnerComponent);
    expect(api.DcfSpinnerComponent).toBe(DcfSpinnerComponent);
  });

  it('applies caller-supplied classes to the status wrapper', () => {
    fixture.componentRef.setInput('className', 'custom-spinner');
    fixture.detectChanges();

    expect(wrapper().classList.contains('custom-spinner')).toBe(true);
  });

  it('applies the duration style to the animated elements when set and keeps the default when unset', () => {
    fixture.detectChanges();
    expect(svg().style.animationDuration).toBe('');

    fixture.componentRef.setInput('duration', 2500);
    fixture.detectChanges();
    expect(svg().style.animationDuration).toBe('2500ms');

    fixture.componentRef.setInput('name', 'dots');
    fixture.detectChanges();
    const dots = fixture.nativeElement.querySelectorAll('circle.dcf-spinner-dot');
    expect(dots.length).toBe(3);
    expect((dots[0] as SVGElement).style.animationDuration).toBe('2500ms');
    expect((dots[2] as SVGElement).style.animationDuration).toBe('2500ms');
  });

  it('toggles the animation play state through the paused input', () => {
    fixture.detectChanges();
    expect(svg().style.animationPlayState).toBe('running');

    fixture.componentRef.setInput('paused', true);
    fixture.detectChanges();
    expect(svg().style.animationPlayState).toBe('paused');

    fixture.componentRef.setInput('name', 'pulse');
    fixture.detectChanges();
    const circle = fixture.nativeElement.querySelector('svg circle[fill="currentColor"]');
    expect((circle as SVGElement).style.animationPlayState).toBe('paused');
  });

  describe('spinnerTheme contract', () => {
    const colors = [
      'transparent',
      'default',
      'primary',
      'secondary',
      'tertiary',
      'success',
      'warning',
      'info',
      'danger',
      'light',
      'medium',
      'dark',
      'error',
    ] as const satisfies readonly ElementColor[];

    it('renders the wrapper base classes and the svg size slot by default', () => {
      fixture.detectChanges();

      assertClassTokens(wrapper(), spinnerTheme.base);
      assertClassTokens(svg(), spinnerTheme.svg);
    });

    it('resolves every ElementColor from the theme color map through the wrapper', () => {
      for (const color of colors) {
        fixture.componentRef.setInput('color', color);
        fixture.detectChanges();
        assertClassTokens(wrapper(), spinnerTheme.color[color]);
      }
    });

    it('renders the crescent animation class on the svg', () => {
      fixture.componentRef.setInput('name', 'crescent');
      fixture.detectChanges();

      expect(svg().classList.contains(spinnerTheme.variants.crescent)).toBe(true);
      expect(svg().querySelectorAll('circle').length).toBe(1);
    });

    it('renders the dots animation class on all three circles, not on the svg box', () => {
      fixture.componentRef.setInput('name', 'dots');
      fixture.detectChanges();

      const dots = fixture.nativeElement.querySelectorAll('circle.dcf-spinner-dot');
      expect(dots.length).toBe(3);
      for (const dot of dots) {
        expect((dot as SVGElement).classList.contains(spinnerTheme.variants.dots)).toBe(true);
      }
      expect(svg().classList.contains(spinnerTheme.variants.dots)).toBe(false);
    });

    it('renders the pulse animation class on the circle', () => {
      fixture.componentRef.setInput('name', 'pulse');
      fixture.detectChanges();

      const circle = fixture.nativeElement.querySelector('svg circle');
      assertClassTokens(circle, spinnerTheme.variants.pulse);
    });

    it('renders the crescent with a gray track circle behind the thin accent arc', () => {
      fixture.componentRef.setInput('name', 'crescent');
      fixture.detectChanges();
      const track = svg().querySelector('.dcf-spinner-crescent-track');
      expect(track).toBeTruthy();
      for (const token of spinnerTheme.crescentTrack.split(' ')) {
        expect(track?.classList.contains(token)).toBe(true);
      }
      expect(track?.getAttribute('stroke')).toBe('currentColor');
      expect(track?.getAttribute('stroke-width')).toBe('2');
      // the accent arc is the second path, stroke-driven with a round cap
      const arc = svg().querySelector('path');
      expect(arc?.getAttribute('stroke-width')).toBe('2');
      expect(arc?.getAttribute('stroke')).toBe('currentColor');
    });

    it('applies the named size presets to the wrapper without the old base box', () => {
      expect(spinnerTheme.base).not.toMatch(/(^|\s)[hw]-6(\s|$)/);
      fixture.componentRef.setInput('size', 'small');
      fixture.detectChanges();
      const small = fixture.nativeElement.querySelector('[role="status"]') as HTMLElement;
      for (const token of ['h-4', 'w-4']) expect(small.classList.contains(token)).toBe(true);
      expect(small.classList.contains('h-6')).toBe(false);
      expect(small.classList.contains('w-6')).toBe(false);

      fixture.componentRef.setInput('size', 'large');
      fixture.detectChanges();
      const large = fixture.nativeElement.querySelector('[role="status"]') as HTMLElement;
      for (const token of ['h-8', 'w-8']) expect(large.classList.contains(token)).toBe(true);
      expect(large.classList.contains('h-6')).toBe(false);
      expect(large.classList.contains('w-6')).toBe(false);

      fixture.componentRef.setInput('size', 'default');
      fixture.detectChanges();
      const named = fixture.nativeElement.querySelector('[role="status"]') as HTMLElement;
      for (const token of spinnerTheme.size.default.split(' ')) expect(named.classList.contains(token)).toBe(true);

      fixture.componentRef.setInput('size', undefined);
      fixture.detectChanges();
      const absent = fixture.nativeElement.querySelector('[role="status"]') as HTMLElement;
      for (const token of spinnerTheme.size.default.split(' ')) expect(absent.classList.contains(token)).toBe(true);
    });

    it('applies explicit pixel dimensions when size is a number', () => {
      fixture.componentRef.setInput('size', 40);
      fixture.detectChanges();
      const wrapper = fixture.nativeElement.querySelector('[role="status"]') as HTMLElement;
      expect(wrapper.style.width).toBe('40px');
      expect(wrapper.style.height).toBe('40px');
      expect(Array.from(wrapper.classList).filter((token) => /^[hw]-/.test(token))).toEqual([]);
    });

    it('applies the stroke to the crescent stroke width and the dots radius', () => {
      // defaults
      fixture.componentRef.setInput('name', 'crescent');
      fixture.detectChanges();
      expect(svg().querySelector('.dcf-spinner-crescent-track')?.getAttribute('stroke-width')).toBe('2');
      expect(svg().querySelector('path')?.getAttribute('stroke-width')).toBe('2');

      fixture.componentRef.setInput('stroke', 4);
      fixture.detectChanges();
      expect(svg().querySelector('.dcf-spinner-crescent-track')?.getAttribute('stroke-width')).toBe('4');
      expect(svg().querySelector('path')?.getAttribute('stroke-width')).toBe('4');

      fixture.componentRef.setInput('name', 'dots');
      fixture.detectChanges();
      const radii = Array.from(svg().querySelectorAll('circle')).map((circle) => circle.getAttribute('r'));
      expect(radii).toEqual(['4', '4', '4']);
    });

    it('falls back to the crescent design for unknown names', () => {
      fixture.componentRef.setInput('name', 'bubbles');
      fixture.detectChanges();

      expect(svg().classList.contains(spinnerTheme.variants.crescent)).toBe(true);
      expect(svg().classList.contains(spinnerTheme.variants.dots)).toBe(false);
      expect(svg().classList.contains(spinnerTheme.variants.pulse)).toBe(false);
    });
  });

  it('DcfSpinnerComponent theme input overrides every theme slot', () => {
    expectThemeOverrideRendered(fixture);
  });
});
