import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { DomSanitizer } from '@angular/platform-browser';
import { NgxMediaService, NgxRenderingEngine } from '@decaf-ts/for-angular';
import { GenuiI18nService } from '../../i18n/genui-i18n';
import { GenuiSvgComponent } from './genui-svg.component';
import { genuiSvgTheme } from './theme';

const VALID_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 60">' +
  '<rect width="100" height="60" fill="#dbe4ff"/>' +
  '<circle cx="50" cy="30" r="16" fill="#3b5bdb"/>' +
  '</svg>';

const HOSTILE_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 60" onload="alert(\'x\')">' +
  "<script>alert('x')</script>" +
  '<foreignObject width="100" height="60"><div xmlns="http://www.w3.org/1999/xhtml">html</div></foreignObject>' +
  '<a href="javascript:alert(\'x\')"><rect width="100" height="60" fill="#dbe4ff" style="cursor:pointer" onclick="alert(\'x\')"/></a>' +
  '<circle cx="50" cy="30" r="16" fill="#3b5bdb"/>' +
  '</svg>';

let mediaDark: WritableSignal<boolean>;

function root(fixture: ComponentFixture<GenuiSvgComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function figureOf(fixture: ComponentFixture<GenuiSvgComponent>): HTMLElement | null {
  return root(fixture).querySelector(`figure.${genuiSvgTheme.root}`);
}

function frameOf(fixture: ComponentFixture<GenuiSvgComponent>): HTMLElement | null {
  return root(fixture).querySelector(`div.${genuiSvgTheme.frame}`);
}

function fallback(fixture: ComponentFixture<GenuiSvgComponent>): HTMLElement | null {
  return root(fixture).querySelector(`p.${genuiSvgTheme.empty}`);
}

function mount(
  code: string,
  title?: string | null,
  height?: number | null
): ComponentFixture<GenuiSvgComponent> {
  const fixture = TestBed.createComponent(GenuiSvgComponent);
  fixture.componentRef.setInput('code', code);
  if (title !== undefined) fixture.componentRef.setInput('title', title);
  if (height !== undefined) fixture.componentRef.setInput('height', height);
  fixture.detectChanges();
  return fixture;
}

describe('GenuiSvgComponent', () => {
  beforeEach(() => {
    mediaDark = signal(false);
    TestBed.configureTestingModule({
      imports: [GenuiSvgComponent],
      providers: [
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: mediaDark,
            toggleClass: (host: ElementRef<HTMLElement>, name: string, enabled: boolean) =>
              host.nativeElement.classList.toggle(name, enabled),
          },
        },
      ],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  describe('valid markup', () => {
    it('renders the sanitized SVG inside the themed frame', () => {
      const fixture = mount(VALID_SVG, 'Quarterly revenue');

      const frame = frameOf(fixture);
      expect(frame).not.toBeNull();
      expect(frame!.querySelector('svg')).not.toBeNull();
      expect(frame!.querySelector('rect')).not.toBeNull();
      expect(frame!.querySelector('circle')).not.toBeNull();
      expect(figureOf(fixture)?.classList.contains(genuiSvgTheme.root)).toBe(true);
      expect(frame!.classList.contains(genuiSvgTheme.frame)).toBe(true);
    });

    it('applies the height as a max-height style and forwards it to the svg cap', () => {
      const sized = mount(VALID_SVG, null, 220);
      const sizedFigure = figureOf(sized) as HTMLElement;
      expect(sizedFigure.style.maxHeight).toBe('220px');
      expect(sizedFigure.style.getPropertyValue('--genui-svg-max-height')).toBe('220px');
      expect(frameOf(sized)!.querySelector('svg')).not.toBeNull();

      const unsized = mount(VALID_SVG);
      const unsizedFigure = figureOf(unsized) as HTMLElement;
      expect(unsizedFigure.style.maxHeight).toBe('');
      expect(unsizedFigure.style.getPropertyValue('--genui-svg-max-height')).toBe('');
    });

    it('strips hostile markup while safe shapes survive', () => {
      const fixture = mount(HOSTILE_SVG);

      const svg = frameOf(fixture)?.querySelector('svg');
      expect(svg).not.toBeNull();
      expect(svg!.querySelector('script')).toBeNull();
      expect(svg!.querySelector('foreignObject')).toBeNull();
      expect(svg!.querySelector('[onload]')).toBeNull();
      expect(svg!.querySelector('[onclick]')).toBeNull();
      expect(svg!.querySelector('[style]')).toBeNull();
      expect(svg!.querySelector('a')).toBeNull();
      expect(svg!.querySelector('circle')).not.toBeNull();
    });

    it('renders the title figcaption only when provided and keeps it unclassed', () => {
      const titled = mount(VALID_SVG, 'Quarterly revenue');
      const caption = root(titled).querySelector('figcaption');
      expect(caption?.textContent?.trim()).toBe('Quarterly revenue');
      expect(caption?.hasAttribute('class')).toBe(false);

      const untitled = mount(VALID_SVG);
      expect(root(untitled).querySelector('figcaption')).toBeNull();
    });
  });

  describe('security boundary', () => {
    it('passes only the cleaned markup to the sanitizer bypass', () => {
      const spy = vi.spyOn(TestBed.inject(DomSanitizer), 'bypassSecurityTrustHtml');

      mount(HOSTILE_SVG);

      expect(spy).toHaveBeenCalledTimes(1);
      const cleaned = spy.mock.calls[0]![0] as string;
      expect(cleaned).toContain('<svg');
      expect(cleaned).not.toContain('<script');
      expect(cleaned).not.toContain('foreignObject');
      expect(cleaned).not.toContain('onload');
      expect(cleaned).toContain('circle');
    });

    it('never bypasses the sanitizer for rejected markup', () => {
      const spy = vi.spyOn(TestBed.inject(DomSanitizer), 'bypassSecurityTrustHtml');

      const fixture = mount('');

      expect(spy).not.toHaveBeenCalled();
      expect(figureOf(fixture)).toBeNull();
      expect(fallback(fixture)).not.toBeNull();
    });
  });

  describe('fallback states', () => {
    it.each([
      ['empty markup', ''],
      ['malformed markup', '<svg xmlns="http://www.w3.org/2000/svg"><rect'],
      ['non-SVG root', '<div>not an svg root</div>'],
    ])('renders the localized fallback for %s with no figure', (_label, code) => {
      const fixture = mount(code, 'Should not render');

      expect(figureOf(fixture)).toBeNull();
      expect(fallback(fixture)?.textContent?.trim()).toBe(
        TestBed.inject(GenuiI18nService).t('image.failed')
      );
    });

    it('localizes the fallback into Portuguese', () => {
      TestBed.inject(GenuiI18nService).setLocale('pt');
      const fixture = mount('');

      expect(fallback(fixture)?.textContent?.trim()).toBe('Imagem indisponível');
    });

    it('renders the empty slot on the fallback paragraph', () => {
      const fixture = mount('');
      expect(fallback(fixture)?.classList.contains(genuiSvgTheme.empty)).toBe(true);
    });
  });

  describe('component contract', () => {
    it('exposes the IDecafComponent surface, merges caller classes and reacts to the dark palette', () => {
      const fixture = mount(VALID_SVG);
      const component = fixture.componentInstance;

      for (const name of ['className', 'uid', 'locale', 'refreshing', 'enableDarkMode'] as const) {
        expect(isSignal(component[name]), name).toBe(true);
      }
      expect(isSignal(component.elementClass)).toBe(true);
      expect(component.uid()).toMatch(/^dcf-genui-svg-/);
      expect(component.elementClass()).toContain(genuiSvgTheme.root);

      fixture.componentRef.setInput('className', 'caller-class');
      fixture.detectChanges();
      expect(figureOf(fixture)?.classList.contains('caller-class')).toBe(true);

      const hostElement = root(fixture);
      expect(hostElement.classList.contains('dcf-palette-dark')).toBe(false);
      mediaDark.set(true);
      fixture.detectChanges();
      expect(hostElement.classList.contains('dcf-palette-dark')).toBe(true);
      fixture.componentRef.setInput('enableDarkMode', false);
      fixture.detectChanges();
      expect(hostElement.classList.contains('dcf-palette-dark')).toBe(false);
    });

    it('registers under its selector in the dynamic engine registry', () => {
      expect(NgxRenderingEngine.components('ngx-decaf-genui-svg').constructor).toBe(GenuiSvgComponent);
    });
  });
});
