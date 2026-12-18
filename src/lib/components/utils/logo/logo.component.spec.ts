import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NgxMediaService } from '../../../services/media/media.service';
import { WindowColorSchemes } from '../../../shared/constants';
import { DcfLogoComponent } from './logo.component';
import { logoTheme } from './theme';

describe('DcfLogoComponent', () => {
  let component: DcfLogoComponent;
  let fixture: ComponentFixture<DcfLogoComponent>;

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [DcfLogoComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DcfLogoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    // The media service is shared across specs; leave its global scheme in the default state.
    TestBed.inject(NgxMediaService).setColorScheme(WindowColorSchemes.light);
  });

  const icon = () => fixture.debugElement.query(By.css('img.dcf-logo-icon'));
  const fullLogo = () => fixture.debugElement.query(By.css('.dcf-logo-full'));
  const textBlock = () => fixture.debugElement.query(By.css('.dcf-logo-text'));

  function expectSlotRendered(classes: string): void {
    const tokens = classes.split(' ').filter(Boolean);
    const elements = Array.from(fixture.nativeElement.querySelectorAll('*')) as Element[];
    const rendered = elements.find((element) => tokens.every((token) => element.classList.contains(token)));

    expect(rendered, `Expected theme slot classes: ${classes}`).toBeTruthy();
    for (const token of tokens) {
      expect(rendered?.classList.contains(token), `Expected class "${token}" from theme slot: ${classes}`).toBe(true);
    }
  }

  it('creates the logo component', () => {
    expect(component).toBeTruthy();
  });

  it('shows only the icon logo while collapsed, carrying the group hover/focus swap classes', () => {
    fixture.componentRef.setInput('collapsed', true);
    fixture.detectChanges();

    expect(icon()).toBeTruthy();
    expect(icon().nativeElement.getAttribute('src')).toBe('assets/images/decaf-logo-icon.svg');
    expect(icon().nativeElement.classList.contains('hidden')).toBe(false);
    expect(icon().nativeElement.classList.contains('group-hover:hidden')).toBe(true);
    expect(icon().nativeElement.classList.contains('group-focus-within:hidden')).toBe(true);

    for (const element of [fullLogo(), textBlock()]) {
      expect(element.nativeElement.classList.contains('hidden')).toBe(true);
      expect(element.nativeElement.classList.contains('group-hover:flex')).toBe(true);
      expect(element.nativeElement.classList.contains('group-focus-within:flex')).toBe(true);
    }
  });

  it('swaps to the full logo and text block when expanded, hiding the icon', () => {
    fixture.componentRef.setInput('collapsed', false);
    fixture.detectChanges();

    expect(icon().nativeElement.classList.contains('hidden')).toBe(true);
    expect(icon().nativeElement.classList.contains('group-hover:hidden')).toBe(false);

    for (const element of [fullLogo(), textBlock()]) {
      expect(element.nativeElement.classList.contains('hidden')).toBe(false);
      expect(element.nativeElement.classList.contains('group-hover:flex')).toBe(false);
    }
  });

  it('renders the title and optional subtitle', () => {
    fixture.componentRef.setInput('title', 'Decaf App');
    fixture.componentRef.setInput('subtitle', 'v1.0.0');
    fixture.detectChanges();

    const text = textBlock().nativeElement.textContent;
    expect(text).toContain('Decaf App');
    expect(text).toContain('v1.0.0');
  });

  it('uses the explicit alt independently from title and preserves an explicitly empty alt', () => {
    fixture.componentRef.setInput('title', 'Brand name');
    fixture.componentRef.setInput('alt', 'Company logo');
    fixture.detectChanges();

    expect(icon().nativeElement.getAttribute('alt')).toBe('Company logo');
    expect(
      fullLogo()
        .queryAll(By.css('img'))
        .map((image) => image.nativeElement.getAttribute('alt'))
    ).toEqual(['Company logo', 'Company logo']);
    expect(textBlock().nativeElement.textContent).toContain('Brand name');

    fixture.componentRef.setInput('alt', '');
    fixture.detectChanges();
    expect(icon().nativeElement.getAttribute('alt')).toBe('');
  });

  it('falls back to title and then Logo for image alternative text', () => {
    fixture.componentRef.setInput('title', 'Decaf App');
    fixture.detectChanges();
    expect(icon().nativeElement.getAttribute('alt')).toBe('Decaf App');

    fixture.componentRef.setInput('title', '');
    fixture.detectChanges();
    expect(icon().nativeElement.getAttribute('alt')).toBe('Logo');
  });

  it('keeps current dimensions as defaults and applies optional CSS lengths and pixel sizes', () => {
    const [light, dark] = fullLogo().queryAll(By.css('img'));
    expect(light.nativeElement.classList.contains('h-8')).toBe(true);
    expect(light.nativeElement.classList.contains('w-28')).toBe(true);
    expect(dark.nativeElement.classList.contains('h-8')).toBe(true);
    expect(dark.nativeElement.classList.contains('w-28')).toBe(true);
    expect(icon().nativeElement.classList.contains('h-8')).toBe(true);
    expect(icon().nativeElement.classList.contains('w-8')).toBe(true);

    fixture.componentRef.setInput('logoWidth', 150);
    fixture.componentRef.setInput('logoHeight', 69);
    fixture.componentRef.setInput('iconSize', '2rem');
    fixture.detectChanges();

    for (const image of [light.nativeElement, dark.nativeElement]) {
      expect(image.style.width).toBe('150px');
      expect(image.style.height).toBe('69px');
      expect(image.classList.contains('max-w-none')).toBe(true);
      expect(image.classList.contains('shrink-0')).toBe(true);
      expect(image.classList.contains('max-w-full')).toBe(false);
    }
    expect(icon().nativeElement.style.width).toBe('2rem');
    expect(icon().nativeElement.style.height).toBe('2rem');
  });

  it('reacts to the dark scheme from NgxMediaService on its host', async () => {
    const mediaService = TestBed.inject(NgxMediaService);
    const host = fixture.nativeElement as HTMLElement;

    await mediaService.setColorScheme(WindowColorSchemes.light);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(false);

    await mediaService.setColorScheme(WindowColorSchemes.dark);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(true);

    await mediaService.setColorScheme(WindowColorSchemes.light);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(false);
  });

  it('renders every logo theme slot through the DOM', () => {
    fixture.componentRef.setInput('title', 'Brand');
    fixture.componentRef.setInput('subtitle', 'Tagline');

    for (const customSize of [false, true]) {
      fixture.componentRef.setInput('logoWidth', customSize ? 150 : undefined);
      fixture.componentRef.setInput('logoHeight', customSize ? 69 : undefined);

      for (const collapsed of [true, false]) {
        fixture.componentRef.setInput('collapsed', collapsed);
        fixture.detectChanges();

        const stateSlots = collapsed
          ? [logoTheme.iconCollapsed, logoTheme.fullCollapsed, logoTheme.textCollapsed]
          : [logoTheme.iconExpanded, logoTheme.fullExpanded, logoTheme.textExpanded];
        const imageSlots = customSize
          ? [logoTheme.logoLightSized, logoTheme.logoDarkSized]
          : [logoTheme.logoLight, logoTheme.logoDark];
        const sharedSlots = [logoTheme.root, ...imageSlots, logoTheme.title, logoTheme.subtitle];
        for (const classes of [...sharedSlots, ...stateSlots]) {
          expectSlotRendered(classes);
        }
      }
    }
  });

  it('renders the light and dark logo images with the dark-mode swap classes', () => {
    const images = fullLogo().queryAll(By.css('img'));
    expect(images.length).toBe(2);

    expect(images[0].nativeElement.getAttribute('src')).toBe('assets/images/decaf-logo.svg');
    expect(images[0].nativeElement.classList.contains('dark:hidden')).toBe(true);

    expect(images[1].nativeElement.getAttribute('src')).toBe('assets/images/decaf-logo-white.svg');
    expect(images[1].nativeElement.classList.contains('hidden')).toBe(true);
    expect(images[1].nativeElement.classList.contains('dark:block')).toBe(true);
  });

  it('DcfLogoComponent theme input overrides every theme slot one level deep', () => {
    const read = (): Record<string, unknown> =>
      (component as unknown as { resolvedTheme: () => Record<string, unknown> }).resolvedTheme();
    expect(typeof (component as unknown as { theme: unknown }).theme).toBe('function');
    const defaults = read();
    const leaves: string[][] = [];
    const walk = (value: unknown, path: string[]): void => {
      if (typeof value === 'string') {
        leaves.push(path);
        return;
      }
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        for (const [key, child] of Object.entries(value)) walk(child, [...path, key]);
      }
    };
    walk(defaults, []);
    expect(leaves.length).toBeGreaterThan(0);
    const valueAt = (source: unknown, path: string[]): unknown =>
      path.reduce<unknown>((acc, key) => (acc as Record<string, unknown>)[key], source);
    for (const path of leaves) {
      const override: Record<string, unknown> = {};
      let cursor = override;
      path.forEach((key, index) => {
        if (index === path.length - 1) {
          cursor[key] = 'theme-probe-slot';
        } else {
          cursor[key] = {};
          cursor = cursor[key] as Record<string, unknown>;
        }
      });
      fixture.componentRef.setInput('theme', override);
      fixture.detectChanges();
      expect(valueAt(read(), path), path.join('.')).toBe('theme-probe-slot');
      for (const other of leaves.filter((p) => p.join('.') !== path.join('.') && !(path.length > 2 && p.slice(0, 2).join('.') === path.slice(0, 2).join('.')))) {
        expect(valueAt(read(), other), `sibling ${other.join('.')}`).toBe(valueAt(defaults, other));
      }
    }
    fixture.componentRef.setInput('theme', undefined);
    fixture.detectChanges();
    expect(read()).toEqual(defaults);
  });
})
