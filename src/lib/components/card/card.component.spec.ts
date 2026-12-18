import { Component, isSignal } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { DcfBaseDirective } from '../../directives/base/base.directive';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import { NgxMediaService } from '../../services/media/media.service';
import { WindowColorSchemes } from '../../shared/constants';
import {
  DcfCardComponent,
  DcfCardDescriptionComponent,
  DcfCardMetaComponent,
  DcfCardSubtitleComponent,
  DcfCardTitleComponent,
} from './card.component';
import { cardTheme } from './theme';
import { expectThemeOverrideRendered } from '../../shared/theme-testing';

describe('DcfCardComponent', () => {
  let fixture: ComponentFixture<DcfCardComponent>;
  let component: DcfCardComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DcfCardComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    // The media service is a global singleton: never leak a dark scheme into other specs (L-028).
    TestBed.inject(NgxMediaService).setColorScheme(WindowColorSchemes.light);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render a static surface by default', () => {
    const root = fixture.nativeElement.querySelector('div.dcf-card');
    expect(root).toBeTruthy();
    expect(fixture.nativeElement.querySelector('a.dcf-card')).toBeNull();
    expect(fixture.nativeElement.querySelector('button.dcf-card')).toBeNull();
  });

  it('should apply the default neutral surface classes', () => {
    const root = fixture.nativeElement.querySelector('div.dcf-card');
    expect(root.className).toContain('bg-white');
    expect(root.className).toContain('rounded-lg');
  });

  it('should render title and description when provided', () => {
    fixture.componentRef.setInput('title', 'Card Title');
    fixture.componentRef.setInput('description', 'Card description.');
    fixture.detectChanges();
    const h3 = fixture.nativeElement.querySelector('h3');
    const p = fixture.nativeElement.querySelector('p');
    expect(h3.textContent).toContain('Card Title');
    expect(p.textContent).toContain('Card description.');
  });

  it('should render a literal non-key title unchanged', () => {
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', { 'card.title': 'Invoice' });
    translate.use('en');
    fixture.componentRef.setInput('title', 'Card Title');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h3').textContent).toBe('Card Title');
  });

  describe('inherited title translation', () => {
    let translate: TranslateService;

    beforeEach(() => {
      translate = TestBed.inject(TranslateService);
      translate.setTranslation('en', { 'card.title': 'Invoice' });
      translate.setTranslation('pt', { 'card.title': 'Fatura' });
      translate.use('en');
    });

    it('defaults translatable to true and translates the inherited title key', () => {
      expect(component.translatable()).toBe(true);
      fixture.componentRef.setInput('title', 'card.title');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('h3').textContent).toBe('Invoice');
    });

    it('follows language changes for the translated title', () => {
      fixture.componentRef.setInput('title', 'card.title');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('h3').textContent).toBe('Invoice');

      translate.use('pt');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('h3').textContent).toBe('Fatura');
    });

    it('renders the key verbatim when translatable is false', () => {
      fixture.componentRef.setInput('title', 'card.title');
      fixture.componentRef.setInput('translatable', false);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('h3').textContent).toBe('card.title');
    });
  });

  it('should not render the header block without a title', () => {
    fixture.componentRef.setInput('description', 'Orphan description.');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h3')).toBeNull();
  });

  it('should not render a divider for projected content without a title', () => {
    fixture.nativeElement.querySelector('.space-y-6').innerHTML = '<span>Projected content</span>';
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.border-b')).toBeNull();
  });

  it('should append caller-supplied classes', () => {
    fixture.componentRef.setInput('className', 'border-brand-500');
    fixture.detectChanges();
    const root = fixture.nativeElement.querySelector('div.dcf-card');
    expect(root.className).toContain('border-brand-500');
  });

  it('should project content into the body', () => {
    fixture.nativeElement.querySelector('.space-y-6').innerHTML = '<span>Projected</span>';
    expect(fixture.nativeElement.textContent).toContain('Projected');
  });

  it('should place the image at the top by default', () => {
    fixture.componentRef.setInput('image', '/img.png');
    fixture.detectChanges();
    const img = fixture.nativeElement.querySelector('img');
    expect(img).toBeTruthy();
    expect(img.className).toContain('w-full');
  });

  it('should switch to a row layout for left and right images', () => {
    fixture.componentRef.setInput('image', '/img.png');
    fixture.componentRef.setInput('imagePosition', 'left');
    fixture.detectChanges();
    const root = fixture.nativeElement.querySelector('div.dcf-card');
    expect(root.classList.contains('flex')).toBe(true);
    expect(root.classList.contains('flex-row')).toBe(true);
    expect(root.classList.contains('items-stretch')).toBe(true);
    expect(root.classList.contains('flex-col')).toBe(false);
    expect(root.querySelector('.flex-col.flex-1')).toBeTruthy();
  });

  it('should apply the color surface classes with no outer border and no divider', () => {
    fixture.componentRef.setInput('color', 'primary');
    fixture.componentRef.setInput('title', 'T');
    fixture.detectChanges();
    const root = fixture.nativeElement.querySelector('div.dcf-card');
    expect(root.className).toContain('bg-primary-500');
    expect(root.className).not.toContain('bg-white');
    expect(root.className).not.toContain('border-primary-600');
    expect(root.className).not.toContain('border-gray-200');
    expect(fixture.nativeElement.querySelector('.border-b')).toBeNull();
  });

  it('should keep the neutral divider on the default surface', () => {
    fixture.componentRef.setInput('title', 'T');
    fixture.detectChanges();
    const divider = fixture.nativeElement.querySelector('.border-b');
    expect(divider.className).toContain('border-gray-100');
  });

  it('should use dark text and the neutral divider on the light color surface', () => {
    fixture.componentRef.setInput('color', 'light');
    fixture.componentRef.setInput('title', 'T');
    fixture.componentRef.setInput('description', 'D');
    fixture.detectChanges();
    const root = fixture.nativeElement.querySelector('div.dcf-card');
    expect(root.className).toContain('border-gray-200');
    const divider = fixture.nativeElement.querySelector('.border-b');
    expect(divider.className).toContain('border-gray-200');
    expect(fixture.nativeElement.querySelector('h3').className).toContain('text-gray-900');
    expect(fixture.nativeElement.querySelector('p').className).toContain('text-gray-500');
  });

  it('should use contrast text on colored surfaces', () => {
    fixture.componentRef.setInput('color', 'success');
    fixture.componentRef.setInput('title', 'T');
    fixture.componentRef.setInput('description', 'D');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h3').className).toContain('text-white');
    expect(fixture.nativeElement.querySelector('p').className).toContain('text-white/80');
  });

  it('should render the surfaceless transparent card without an outer border', () => {
    fixture.componentRef.setInput('color', 'transparent');
    fixture.detectChanges();
    const root = fixture.nativeElement.querySelector('div.dcf-card');
    expect(root.className).toContain('bg-transparent');
    expect(root.classList.contains('border')).toBe(false);
    expect(root.className).toContain('text-gray-900');
    expect(root.className).toContain('dark:text-white');
  });

  it('should render the default surface over a translucent dark background', () => {
    fixture.detectChanges();
    const root = fixture.nativeElement.querySelector('div.dcf-card');
    expect(root.className).toContain('dark:bg-white/[0.03]');
  });

  it('should follow the surface for the outer border and honor an explicit override', () => {
    fixture.detectChanges();
    let root = fixture.nativeElement.querySelector('div.dcf-card');
    expect(root.classList.contains('border')).toBe(true);

    fixture.componentRef.setInput('borders', false);
    fixture.detectChanges();
    root = fixture.nativeElement.querySelector('div.dcf-card');
    expect(root.classList.contains('border')).toBe(false);

    fixture.componentRef.setInput('color', 'primary');
    fixture.componentRef.setInput('borders', true);
    fixture.detectChanges();
    root = fixture.nativeElement.querySelector('div.dcf-card');
    expect(root.classList.contains('border')).toBe(true);
  });

  it('should drop the body divider when divider is false', () => {
    fixture.componentRef.setInput('divider', false);
    fixture.componentRef.setInput('title', 'T');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.border-b')).toBeNull();
  });

  describe('anchor rendering', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('href', 'https://example.com');
      fixture.detectChanges();
    });

    it('should render an anchor when href is set', () => {
      const anchor = fixture.nativeElement.querySelector('a.dcf-card');
      expect(anchor).toBeTruthy();
      expect(anchor.getAttribute('href')).toBe('https://example.com');
    });

    it('should forward target, rel and download', () => {
      fixture.componentRef.setInput('target', '_blank');
      fixture.componentRef.setInput('rel', 'noopener');
      fixture.componentRef.setInput('download', 'file.txt');
      fixture.detectChanges();
      const anchor = fixture.nativeElement.querySelector('a.dcf-card');
      expect(anchor.getAttribute('target')).toBe('_blank');
      expect(anchor.getAttribute('rel')).toBe('noopener');
      expect(anchor.getAttribute('download')).toBe('file.txt');
    });

    it('should drop the destination when disabled', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      const anchor = fixture.nativeElement.querySelector('a.dcf-card');
      expect(anchor.getAttribute('href')).toBe('');
      expect(anchor.getAttribute('aria-disabled')).toBe('true');
    });

    it('should keep external hrefs as native anchors', () => {
      const spy = vi.fn();
      const subscription = component.clickEvent.subscribe(spy);
      const router = TestBed.inject(Router);
      const navSpy = vi.spyOn(router, 'navigateByUrl');
      const event = new MouseEvent('click', { bubbles: true, cancelable: true });
      fixture.nativeElement.querySelector('a.dcf-card').dispatchEvent(event);
      expect(spy).toHaveBeenCalledTimes(1);
      expect(navSpy).not.toHaveBeenCalled();
      expect(event.defaultPrevented).toBe(false);
      subscription.unsubscribe();
    });
  });

  describe('button rendering', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('button', true);
      fixture.detectChanges();
    });

    it('should render a button element', () => {
      const btn = fixture.nativeElement.querySelector('button.dcf-card');
      expect(btn).toBeTruthy();
      expect(btn.getAttribute('type')).toBe('button');
    });

    it('should forward the native type', () => {
      fixture.componentRef.setInput('type', 'submit');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('button.dcf-card').getAttribute('type')).toBe('submit');
    });

    it('should emit clickEvent on click when enabled', () => {
      const spy = vi.fn();
      const subscription = component.clickEvent.subscribe(spy);
      fixture.nativeElement.querySelector('button.dcf-card').click();
      expect(spy).toHaveBeenCalledTimes(1);
      subscription.unsubscribe();
    });

    it('should block clicks when disabled', () => {
      const spy = vi.fn();
      const subscription = component.clickEvent.subscribe(spy);
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      const btn = fixture.nativeElement.querySelector('button.dcf-card');
      expect(btn.disabled).toBe(true);
      btn.click();
      expect(spy).not.toHaveBeenCalled();
      subscription.unsubscribe();
    });

    it('should add the interactive treatment when enabled', () => {
      const btn = fixture.nativeElement.querySelector('button.dcf-card');
      expect(btn.className).toContain('cursor-pointer');
    });
  });

  describe('internal route navigation', () => {
    it('should navigate internal hrefs through the router with the configured direction', () => {
      fixture.componentRef.setInput('href', '/invoices/1');
      fixture.componentRef.setInput('routerDirection', 'root');
      fixture.detectChanges();
      const router = TestBed.inject(Router);
      const spy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
      const event = new MouseEvent('click', { bubbles: true, cancelable: true });
      fixture.nativeElement.querySelector('a.dcf-card').dispatchEvent(event);
      expect(spy).toHaveBeenCalledWith('/invoices/1', {
        state: { navigationDirection: 'root' },
      });
      expect(event.defaultPrevented).toBe(true);
    });

    it('should keep target anchors away from the router', () => {
      fixture.componentRef.setInput('href', '/invoices/1');
      fixture.componentRef.setInput('target', '_blank');
      fixture.detectChanges();
      const router = TestBed.inject(Router);
      const spy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
      const event = new MouseEvent('click', { bubbles: true, cancelable: true });
      fixture.nativeElement.querySelector('a.dcf-card').dispatchEvent(event);
      expect(spy).not.toHaveBeenCalled();
      expect(event.defaultPrevented).toBe(false);
    });
  });

  it('C8: DcfCardComponent registers with the rendering engine and declares the ngx-decaf-card selector', () => {
    expect(NgxRenderingEngine.components('ngx-decaf-card').constructor).toBe(DcfCardComponent);
  });

  it('C9: DcfCardComponent honors the IDecafComponent contract with className input and elementClass getter', () => {
    expect(isSignal(component.className)).toBe(true);
    expect(component.elementClass).toContain('dcf-card');
  });

  it('C10: DcfCardComponent declares signal inputs for the shipped card presentation properties', () => {
    expect(isSignal(component.title)).toBe(true);
    expect(isSignal(component.description)).toBe(true);
    expect(isSignal(component.divider)).toBe(true);
    expect(isSignal(component.color)).toBe(true);
    expect(isSignal(component.borders)).toBe(true);
    expect(isSignal(component.button)).toBe(true);
    expect(isSignal(component.disabled)).toBe(true);
    expect(isSignal(component.href)).toBe(true);
    expect(isSignal(component.target)).toBe(true);
    expect(isSignal(component.rel)).toBe(true);
    expect(isSignal(component.download)).toBe(true);
    expect(isSignal(component.image)).toBe(true);
    expect(isSignal(component.imagePosition)).toBe(true);
    expect(isSignal(component.className)).toBe(true);
  });

  it('C16: DcfCardComponent extends DcfBaseDirective and inherits its signal contract', () => {
    expect(component).toBeInstanceOf(DcfBaseDirective);
    const signals = [
      'title',
      'className',
      'translatable',
      'borders',
      'enableDarkMode',
      'session',
      'name',
      'handlers',
      'events',
    ] as const;
    for (const key of signals) {
      expect(isSignal((component as unknown as Record<string, unknown>)[key])).toBe(true);
    }
    expect(component.title()).toBe('');
    expect(component.className()).toBe('');
    expect(component.translatable()).toBe(true);
    expect(component.borders()).toBeUndefined();
    expect(component.enableDarkMode()).toBe(true);
    expect(component.session()).toBeUndefined();
    expect(component.name()).toBe('');
    expect(component.handlers()).toEqual({});
    expect(component.events()).toEqual({});
  });

  it('C14: DcfCardComponent receives the dark palette class from NgxMediaService', () => {
    const mediaService = TestBed.inject(NgxMediaService);
    const host = fixture.nativeElement as HTMLElement;
    mediaService.setColorScheme(WindowColorSchemes.light);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(false);
    mediaService.setColorScheme(WindowColorSchemes.dark);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(true);
    mediaService.setColorScheme(WindowColorSchemes.light);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(false);
  });

  it('C14: DcfCardComponent ignores the media service color scheme when enableDarkMode is false', () => {
    const mediaService = TestBed.inject(NgxMediaService);
    const host = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('enableDarkMode', false);
    mediaService.setColorScheme(WindowColorSchemes.dark);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(false);
    fixture.componentRef.setInput('enableDarkMode', true);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(true);
  });

  it('C15: DcfCardComponent is exported from the components and public-apis barrels', async () => {
    const barrel = await import('../index');
    const publicApis = await import('../../public-apis');
    expect(barrel.DcfCardComponent).toBe(DcfCardComponent);
    expect(publicApis.DcfCardComponent).toBe(DcfCardComponent);
  });

  describe('cardTheme contract', () => {
    /**
     * @description Finds the rendered element carrying every class token of a theme slot.
     * @summary Scans the fixture subtree for an element whose class list contains all tokens
     * of the given class string, proving the slot renders token-complete through the DOM.
     * @param {string} classes - The theme slot class string.
     * @return {HTMLElement | null} The matching element, or null when absent.
     */
    function elementWithClasses(classes: string): HTMLElement | null {
      const tokens = classes.split(' ').filter(Boolean);
      const all = Array.from(fixture.nativeElement.querySelectorAll('*')) as HTMLElement[];
      return all.find((el) => tokens.every((token) => el.classList.contains(token))) ?? null;
    }

    /**
     * @description Asserts a theme slot renders token-complete on a single element.
     * @param {string} classes - The theme slot class string.
     * @return {void} Throws when no element carries every token.
     */
    function expectSlotRendered(classes: string): void {
      const el = elementWithClasses(classes);
      expect(el, `slot not rendered: "${classes}"`).toBeTruthy();
      for (const token of classes.split(' ').filter(Boolean)) {
        expect(el?.classList.contains(token)).toBe(true);
      }
    }

    it('renders the body and title divider slots on the static branch', () => {
      fixture.componentRef.setInput('title', 'Card Title');
      fixture.detectChanges();
      const bodyWrap = cardTheme.bodyWrap('default');
      expectSlotRendered(bodyWrap);
      expectSlotRendered(`${cardTheme.titleWrap} ${cardTheme.titleDivider} ${component.dividerClasses}`);
      expectSlotRendered(cardTheme.bodyContent);
      expectSlotRendered(cardTheme.titleWrap);
    });

    it('renders the full-width image slot at the top and bottom placements', () => {
      fixture.componentRef.setInput('image', '/img.png');
      fixture.detectChanges();
      expectSlotRendered(cardTheme.imageFull);

      fixture.componentRef.setInput('imagePosition', 'bottom');
      fixture.detectChanges();
      expectSlotRendered(cardTheme.imageFull);
    });

    it('renders the side image slot for the left and right placements', () => {
      fixture.componentRef.setInput('image', '/img.png');
      fixture.componentRef.setInput('imagePosition', 'left');
      fixture.detectChanges();
      expectSlotRendered(cardTheme.imageSide);

      fixture.componentRef.setInput('imagePosition', 'right');
      fixture.detectChanges();
      expectSlotRendered(cardTheme.imageSide);
    });

    it('renders the same body and title divider slots through the anchor branch', () => {
      fixture.componentRef.setInput('href', 'https://example.com');
      fixture.componentRef.setInput('title', 'Card Title');
      fixture.detectChanges();
      const bodyWrap = cardTheme.bodyWrap('default');
      expectSlotRendered(`${cardTheme.titleWrap} ${cardTheme.titleDivider} ${component.dividerClasses}`);
      expectSlotRendered(bodyWrap);
      expectSlotRendered(cardTheme.bodyContent);
      expectSlotRendered(cardTheme.titleWrap);
    });

    it('renders the title divider through the button branch', () => {
      fixture.componentRef.setInput('button', true);
      fixture.componentRef.setInput('title', 'Card Title');
      fixture.detectChanges();
      expectSlotRendered(`${cardTheme.titleWrap} ${cardTheme.titleDivider} ${component.dividerClasses}`);
      expectSlotRendered(cardTheme.bodyWrap('default'));
      expectSlotRendered(cardTheme.bodyContent);
    });

    it('renders every body size slot', () => {
      for (const size of ['blank', 'small', 'medium', 'large', 'default'] as const) {
        fixture.componentRef.setInput('size', size);
        fixture.detectChanges();
        expectSlotRendered(cardTheme.bodyWrap(size));
      }
    });

    it('blank cards force the transparent surface and drop the border and divider unless borders is true', () => {
      fixture.componentRef.setInput('size', 'blank');
      fixture.componentRef.setInput('color', 'primary');
      fixture.detectChanges();
      expect(component.elementClass).toContain('bg-transparent');
      expect(component.elementClass).not.toContain('bg-primary-500');
      expect(component.elementClass.split(' ')).not.toContain('border');
      expect(component.showDivider()).toBe(false);
      fixture.componentRef.setInput('borders', true);
      fixture.detectChanges();
      expect(component.elementClass).toContain('bg-transparent');
      expect(component.elementClass.split(' ')).toContain('border');
    });
  });

  it('DcfCardComponent theme input overrides every theme slot', () => {
    fixture.componentRef.setInput('title', 'Card title');
    fixture.detectChanges();
    expectThemeOverrideRendered(fixture);
  });
});

describe('DcfCard content companions', () => {
  beforeEach(() => {
    // ngx-decaf-card-description extends DcfBaseDirective, which injects NgxRouterService ->
    // ActivatedRoute; provideRouter satisfies that DI chain (same pattern as the main describe).
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  function render(type: unknown): HTMLElement {
    const fixture = TestBed.createComponent(type as never);
    fixture.componentRef.setInput('className', 'extra');
    fixture.detectChanges();
    return fixture.nativeElement.firstElementChild as HTMLElement;
  }

  it('should render meta with caller classes', () => {
    const el = render(DcfCardMetaComponent);
    expect(el.tagName).toBe('SPAN');
    expect(el.className).toContain('block');
    expect(el.className).toContain('text-gray-500');
    expect(el.className).toContain('text-theme-xs');
    expect(el.className).toContain('extra');
  });

  it('should render subtitle as a level-3 heading', () => {
    const el = render(DcfCardSubtitleComponent);
    expect(el.getAttribute('role')).toBe('heading');
    expect(el.getAttribute('aria-level')).toBe('3');
    expect(el.className).toContain('extra');
  });

  it('should render title as a heading with the configured aria level', () => {
    const el = render(DcfCardTitleComponent);
    expect(el.tagName).toBe('DIV');
    expect(el.getAttribute('role')).toBe('heading');
    expect(el.getAttribute('aria-level')).toBe('1');
    expect(el.className).toContain('extra');
  });

  it('should render description with muted classes', () => {
    const el = render(DcfCardDescriptionComponent);
    expect(el.tagName).toBe('P');
    expect(el.className).toContain('font-normal');
    expect(el.className).toContain('text-gray-500');
    expect(el.className).toContain('extra');
  });
});

describe('DcfCardDescriptionComponent content input', () => {
  function make(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(DcfCardDescriptionComponent);
    Object.entries(inputs).forEach(([k, v]) => fixture.componentRef.setInput(k, v));
    fixture.detectChanges();
    return fixture;
  }
  const para = (f: ComponentFixture<unknown>) => (f.nativeElement as HTMLElement).querySelector('p') as HTMLElement;

  beforeEach(() => {
    // DcfCardDescriptionComponent extends DcfBaseDirective, which injects NgxRouterService ->
    // ActivatedRoute; provideRouter satisfies that DI chain.
    TestBed.configureTestingModule({ imports: [TranslateModule.forRoot()], providers: [provideRouter([])] });
  });

  @Component({
    standalone: true,
    imports: [DcfCardDescriptionComponent],
    template: `<ngx-decaf-card-description [content]="content">projected</ngx-decaf-card-description>`,
  })
  class HostComponent {
    content: string | readonly string[] = '';
  }

  it('renders projected content when content is empty', () => {
    const f = TestBed.createComponent(HostComponent);
    f.detectChanges();
    expect(para(f).textContent?.trim()).toBe('projected');
    expect(para(f).className).toContain('font-normal');
  });

  it('content wins over projected content', () => {
    const f = TestBed.createComponent(HostComponent);
    f.componentInstance.content = 'from input';
    f.detectChanges();
    expect(para(f).textContent?.trim()).toBe('from input');
  });

  it('parses formatting tags', () => {
    const f = make({ content: 'a <b>bold</b><br>b <a href="https://x.test">l</a>' });
    expect(para(f).querySelector('b')?.textContent).toBe('bold');
    expect(para(f).querySelector('br')).not.toBeNull();
    expect(para(f).querySelector('a')?.getAttribute('href')).toBe('https://x.test');
  });

  it('strips XSS payloads from the DOM and keeps harmless text', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const f = make({
      content:
        'before<script>alert(1)</script><img src=x onerror=alert(1)><a href="javascript:alert(1)">x</a>' +
        '<iframe src="https://evil.test"></iframe><b style="background:url(javascript:alert(1))">s</b>after',
    });
    const p = para(f);
    expect(p.querySelector('script')).toBeNull();
    expect(p.querySelector('iframe')).toBeNull();
    expect(p.querySelector('[onerror]')).toBeNull();
    expect(p.querySelector('[style]')).toBeNull();
    p.querySelectorAll('a').forEach((a) => expect(a.getAttribute('href') ?? '').not.toMatch(/^\s*javascript:/i));
    expect(p.textContent).toContain('before');
    expect(p.textContent).toContain('after');
    expect(p.textContent).toContain('s');
  });

  it('translatable resolves the key and follows language changes', () => {
    const t = TestBed.inject(TranslateService);
    t.setTranslation('en', { k: 'hello <b>en</b>' });
    t.setTranslation('pt', { k: 'ola <b>pt</b>' });
    t.use('en');
    const f = make({ content: 'k', translatable: true });
    expect(para(f).textContent).toBe('hello en');
    expect(para(f).querySelector('b')).not.toBeNull();
    t.use('pt');
    f.detectChanges();
    expect(para(f).textContent).toBe('ola pt');
  });

  const lineTexts = (f: ComponentFixture<unknown>) => Array.from(para(f).children).map((e) => e.textContent);

  it('plain string renders a single line', () => {
    expect(lineTexts(make({ content: 'one' }))).toEqual(['one']);
  });

  it('array renders one line per item in order', () => {
    const f = make({ content: ['a', 'b <b>x</b>', 'c'] });
    expect(lineTexts(f)).toEqual(['a', 'b x', 'c']);
    expect(para(f).querySelector('p')).toBeNull();
  });

  it('neutralizes one malicious item and keeps the others', () => {
    const f = make({ content: ['first', '<img src=x onerror=alert(1)>mid', 'last'] });
    expect(para(f).querySelector('[onerror]')).toBeNull();
    expect(lineTexts(f)).toEqual(['first', 'mid', 'last']);
  });

  it('skips empty items and falls back to projection when none are left', () => {
    expect(lineTexts(make({ content: ['a', '', '  ', 'b'] }))).toEqual(['a', 'b']);
    const host = TestBed.createComponent(HostComponent);
    host.componentInstance.content = ['', ' '];
    host.detectChanges();
    expect(para(host).textContent?.trim()).toBe('projected');
  });

  it('translatable array translates each key and follows language changes', () => {
    const t = TestBed.inject(TranslateService);
    t.setTranslation('en', { k1: 'one', k2: 'two' });
    t.setTranslation('pt', { k1: 'um', k2: 'dois' });
    t.use('en');
    const f = make({ content: ['k1', 'k2'], translatable: true });
    expect(lineTexts(f)).toEqual(['one', 'two']);
    t.use('pt');
    f.detectChanges();
    expect(lineTexts(f)).toEqual(['um', 'dois']);
  });

  it('translatable false renders the key verbatim', () => {
    const t = TestBed.inject(TranslateService);
    t.setTranslation('en', { k: 'translated' });
    t.use('en');
    const f = make({ content: 'k' });
    expect(para(f).textContent).toBe('k');
  });

})
