import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import libEn from '../../i18n/data/en.json';
import * as api from '../../public-apis';
import { NgxMediaService } from '../../services/media/media.service';
import { AngularEngineKeys, WindowColorSchemes } from '../../shared/constants';
import type { KeyValue } from '../../shared/types';
import { DcfSkeletonComponent } from './skeleton.component';
import { skeletonTheme } from './theme';
import { expectThemeOverrideRendered } from '../../shared/theme-testing';

/**
 * @description The `component.skeleton.loading` value from the bundled en catalog.
 * @return {string} The catalog value (`Loading...`).
 */
function catalogLoadingValue(): string {
  return ((libEn['component'] as KeyValue)['skeleton'] as KeyValue)['loading'] as string;
}

/**
 * @description Resolves a dotted key against the bundled en catalog.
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
 * @description Builds the synchronous TranslateService mock used by the skeleton TestBed.
 * @return {TranslateService} Mocked service.
 */
function createTranslateServiceMock(): TranslateService {
  return {
    instant: (key: string | string[]): string =>
      Array.isArray(key) ? key.map((k) => resolveTranslation(k)).join(',') : resolveTranslation(key),
  } as unknown as TranslateService;
}

describe('DcfSkeletonComponent', () => {
  let fixture: ComponentFixture<DcfSkeletonComponent>;

  const wrapper = (): HTMLElement => fixture.nativeElement.querySelector('div[role="status"]');
  const shapes = (): HTMLElement[] => Array.from(fixture.nativeElement.querySelectorAll('span[aria-hidden="true"]'));
  const srOnly = (): HTMLElement => fixture.nativeElement.querySelector('.sr-only');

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
      imports: [DcfSkeletonComponent],
      providers: [{ provide: TranslateService, useValue: createTranslateServiceMock() }],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfSkeletonComponent);
  });

  afterEach(() => {
    TestBed.inject(NgxMediaService).setColorScheme(WindowColorSchemes.light);
  });

  it('renders one text line by default inside a busy status wrapper', () => {
    fixture.detectChanges();

    expect(wrapper()).toBeTruthy();
    expect(wrapper().getAttribute('role')).toBe('status');
    expect(wrapper().getAttribute('aria-busy')).toBe('true');
    expect(shapes().length).toBe(1);
    expect(shapes()[0].getAttribute('aria-hidden')).toBe('true');
    assertClassTokens(shapes()[0], skeletonTheme.shape.text);
    assertClassTokens(shapes()[0], skeletonTheme.fill);
    assertClassTokens(shapes()[0], skeletonTheme.animated);
    expect(fixture.nativeElement.querySelector('ion-skeleton-text')).toBeNull();
    expect(fixture.nativeElement.querySelector('ion-')).toBeNull();
  });

  it('renders the requested number of text lines and clamps to at least one', () => {
    fixture.componentRef.setInput('lines', 3);
    fixture.detectChanges();
    expect(shapes().length).toBe(3);

    fixture.componentRef.setInput('lines', 0);
    fixture.detectChanges();
    expect(shapes().length).toBe(1);

    fixture.componentRef.setInput('lines', 2.7);
    fixture.detectChanges();
    expect(shapes().length).toBe(2);
  });

  it('renders rect and circle shapes and ignores lines for them', () => {
    fixture.componentRef.setInput('shape', 'rect');
    fixture.componentRef.setInput('lines', 4);
    fixture.detectChanges();
    expect(shapes().length).toBe(1);
    assertClassTokens(shapes()[0], skeletonTheme.shape.rect);
    expect(shapes()[0].classList.contains('rounded-md')).toBe(true);
    expect(shapes()[0].classList.contains('rounded-full')).toBe(false);

    fixture.componentRef.setInput('shape', 'circle');
    fixture.detectChanges();
    expect(shapes().length).toBe(1);
    assertClassTokens(shapes()[0], skeletonTheme.shape.circle);
    expect(shapes()[0].classList.contains('rounded-full')).toBe(true);
  });

  it('falls back to the text shape for unknown shape values', () => {
    fixture.componentRef.setInput('shape', 'triangle');
    fixture.detectChanges();
    assertClassTokens(shapes()[0], skeletonTheme.shape.text);
  });

  it('applies width and height inputs as pixel numbers or CSS lengths', () => {
    fixture.detectChanges();
    expect(shapes()[0].style.width).toBe('');
    expect(shapes()[0].style.height).toBe('');

    fixture.componentRef.setInput('width', 120);
    fixture.componentRef.setInput('height', '3rem');
    fixture.detectChanges();
    expect(shapes()[0].style.width).toBe('120px');
    expect(shapes()[0].style.height).toBe('3rem');

    fixture.componentRef.setInput('lines', 2);
    fixture.detectChanges();
    for (const shape of shapes()) {
      expect(shape.style.width).toBe('120px');
      expect(shape.style.height).toBe('3rem');
    }
  });

  it('drops the pulse animation when animated is false', () => {
    fixture.detectChanges();
    expect(shapes()[0].classList.contains('animate-pulse')).toBe(true);

    fixture.componentRef.setInput('animated', false);
    fixture.detectChanges();
    expect(shapes()[0].classList.contains('animate-pulse')).toBe(false);
    expect(shapes()[0].classList.contains('motion-reduce:animate-none')).toBe(false);
    assertClassTokens(shapes()[0], skeletonTheme.fill);
  });

  it('announces the translated component.skeleton.loading catalog value in the sr-only span by default', () => {
    fixture.detectChanges();
    expect(srOnly().textContent?.trim()).toBe(catalogLoadingValue());
  });

  it('announces the label input verbatim in the sr-only span when provided', () => {
    fixture.componentRef.setInput('label', 'Fetching records...');
    fixture.detectChanges();
    expect(srOnly().textContent?.trim()).toBe('Fetching records...');
  });

  it('applies caller-supplied classes to the status wrapper', () => {
    fixture.componentRef.setInput('className', 'custom-skeleton');
    fixture.detectChanges();
    expect(wrapper().classList.contains('custom-skeleton')).toBe(true);
    assertClassTokens(wrapper(), skeletonTheme.wrapper);
  });

  it('reacts to the NgxMediaService color scheme through enableDarkMode', () => {
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    TestBed.inject(NgxMediaService).setColorScheme(WindowColorSchemes.dark);
    fixture.detectChanges();
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    TestBed.inject(NgxMediaService).setColorScheme(WindowColorSchemes.light);
    fixture.detectChanges();
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });

  it('registers with the rendering engine and the public-apis barrel exposes DcfSkeletonComponent', () => {
    const entry = NgxRenderingEngine.components('ngx-decaf-skeleton');
    expect(entry.constructor).toBe(DcfSkeletonComponent);
    expect(api.DcfSkeletonComponent).toBe(DcfSkeletonComponent);
  });

  describe('skeletonTheme contract', () => {
    it('renders the wrapper, fill and animated slots', () => {
      fixture.detectChanges();
      assertClassTokens(wrapper(), skeletonTheme.wrapper);
      assertClassTokens(shapes()[0], skeletonTheme.fill);
      assertClassTokens(shapes()[0], skeletonTheme.animated);
    });

    it('resolves every shape slot through the rendered shape element', () => {
      for (const shape of ['text', 'rect', 'circle'] as const) {
        fixture.componentRef.setInput('shape', shape);
        fixture.detectChanges();
        assertClassTokens(shapes()[0], skeletonTheme.shape[shape]);
      }
    });
  });

  it('DcfSkeletonComponent theme input overrides every theme slot', () => {
    expectThemeOverrideRendered(fixture);
  });
});
