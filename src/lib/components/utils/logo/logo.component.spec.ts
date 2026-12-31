import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoggedEnvironment } from '@decaf-ts/logging';
import { By } from '@angular/platform-browser';
import { NgxMediaService } from '../../../services/media/media.service';
import { WindowColorSchemes } from '../../../shared/constants';
import { DcfLogoComponent } from './logo.component';
import { provideDecafEnvironment } from '../../../shared/providers';
import type { DecafEnvConfig } from '../../../engine/types';
import { logoTheme } from './theme';
import { expectThemeOverrideRendered } from '../../../shared/theme-testing';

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

  const root = (): HTMLElement => fixture.debugElement.children[0].nativeElement as HTMLElement;
  const icon = () => fixture.debugElement.query(By.css('img.dcf-logo-icon'));
  const fullLogo = () => fixture.debugElement.query(By.css('.dcf-logo-full'));
  const stack = () => fullLogo().parent!.nativeElement as HTMLElement;
  const textBlock = () => fixture.debugElement.query(By.css('.dcf-logo-text'));

  /** Whether an element's own visibility keeps it in the accessibility tree. */
  const exposed = (element: { nativeElement: HTMLElement }): boolean =>
    !element.nativeElement.classList.contains('invisible');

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
    expect(root().classList.contains('relative')).toBe(true);
    expect(root().classList.contains('w-full')).toBe(true);
    expect(root().classList.contains('gap-3')).toBe(false);
  });

  it('exposes the stage widths through CSS custom properties with the utility fallbacks', () => {
    expect(root().style.getPropertyValue('--dcf-logo-icon-w')).toBe('calc(var(--dcf-control-height) * 2 / 3)');
    expect(root().style.getPropertyValue('--dcf-logo-logo-w')).toBe('calc(var(--dcf-control-height) * 7 / 3)');

    fixture.componentRef.setInput('iconSize', '3rem');
    fixture.componentRef.setInput('logoWidth', 150);
    fixture.detectChanges();

    expect(root().style.getPropertyValue('--dcf-logo-icon-w')).toBe('3rem');
    expect(root().style.getPropertyValue('--dcf-logo-logo-w')).toBe('150px');
  });

  it('shares one stage for icon and full logo, sized by the collapsed/expanded slots', () => {
    expect(stack()).toBeTruthy();

    fixture.componentRef.setInput('collapsed', true);
    fixture.detectChanges();
    expect(stack().classList.contains('w-(--dcf-logo-icon-w)')).toBe(true);
    expect(stack().classList.contains('group-hover:w-(--dcf-logo-logo-w)')).toBe(true);
    expect(stack().classList.contains('group-focus-within:w-(--dcf-logo-logo-w)')).toBe(true);

    fixture.componentRef.setInput('collapsed', false);
    fixture.detectChanges();
    expect(stack().classList.contains('w-(--dcf-logo-logo-w)')).toBe(true);
    expect(stack().classList.contains('w-(--dcf-logo-icon-w)')).toBe(false);
  });

  it('shows the centered icon while collapsed and keeps the full logo and text hidden behind the group reveal', () => {
    fixture.componentRef.setInput('collapsed', true);
    fixture.componentRef.setInput('title', 'Decaf App');
    fixture.componentRef.setInput('subtitle', 'v1.0.0');
    fixture.detectChanges();

    expect(icon()).toBeTruthy();
    expect(icon().nativeElement.getAttribute('src')).toBe('assets/images/decaf-logo-icon.svg');
    for (const token of ['visible', 'opacity-100', 'left-1/2', '-translate-x-1/2', 'top-1/2', '-translate-y-1/2']) {
      expect(icon().nativeElement.classList.contains(token), token).toBe(true);
    }
    expect(icon().nativeElement.classList.contains('invisible')).toBe(false);
    expect(icon().nativeElement.classList.contains('group-hover:invisible')).toBe(true);
    expect(icon().nativeElement.classList.contains('group-hover:opacity-0')).toBe(true);
    expect(icon().nativeElement.classList.contains('group-focus-within:invisible')).toBe(true);
    expect(icon().nativeElement.classList.contains('transition-[opacity,visibility]')).toBe(true);

    for (const element of [fullLogo(), textBlock()]) {
      const classes = element.nativeElement.classList as DOMTokenList;
      expect(classes.contains('invisible')).toBe(true);
      expect(classes.contains('opacity-0')).toBe(true);
      expect(classes.contains('[clip-path:inset(0_100%_0_0)]')).toBe(true);
      expect(classes.contains('group-hover:visible')).toBe(true);
      expect(classes.contains('group-hover:opacity-100')).toBe(true);
      expect(classes.contains('group-hover:[clip-path:inset(0_0_0_0)]')).toBe(true);
      expect(classes.contains('group-hover:delay-200')).toBe(true);
      expect(classes.contains('group-focus-within:visible')).toBe(true);
      expect(classes.contains('group-focus-within:[clip-path:inset(0_0_0_0)]')).toBe(true);
      expect(classes.contains('group-focus-within:delay-200')).toBe(true);
      expect(classes.contains('transition-[opacity,visibility,clip-path]')).toBe(true);
      expect(classes.contains('duration-150')).toBe(true);
      expect(classes.contains('ease-in-out')).toBe(true);
      expect(classes.contains('hidden')).toBe(false);
      expect(classes.contains('group-hover:flex')).toBe(false);
    }
    expect(textBlock().nativeElement.classList.contains('group-hover:ml-3')).toBe(true);
    expect(
      textBlock().nativeElement.classList.contains(
        'ml-[calc(var(--dcf-logo-logo-w)_-_var(--dcf-logo-icon-w)_+_0.75rem)]'
      )
    ).toBe(true);
  });

  it('swaps to the full logo and text block when expanded, fading the icon out from the same left edge', () => {
    fixture.componentRef.setInput('collapsed', false);
    fixture.detectChanges();

    for (const token of ['invisible', 'opacity-0', 'left-0', 'top-1/2', '-translate-y-1/2']) {
      expect(icon().nativeElement.classList.contains(token), token).toBe(true);
    }
    expect(icon().nativeElement.classList.contains('visible')).toBe(false);
    expect(icon().nativeElement.classList.contains('group-hover:invisible')).toBe(false);
    expect(icon().nativeElement.classList.contains('transition-[opacity,visibility]')).toBe(true);

    for (const element of [fullLogo(), textBlock()]) {
      const classes = element.nativeElement.classList as DOMTokenList;
      expect(classes.contains('visible')).toBe(true);
      expect(classes.contains('opacity-100')).toBe(true);
      expect(classes.contains('[clip-path:inset(0_0_0_0)]')).toBe(true);
      expect(classes.contains('invisible')).toBe(false);
      expect(classes.contains('transition-[opacity,visibility,clip-path]')).toBe(true);
      expect(classes.contains('duration-150')).toBe(true);
      expect(classes.contains('ease-in-out')).toBe(true);
      expect(classes.contains('group-hover:invisible')).toBe(false);
    }
    expect(textBlock().nativeElement.classList.contains('ml-3')).toBe(true);
  });

  it('keeps one accessible logo image per state, using visibility so the hidden layer leaves the tree', () => {
    fixture.componentRef.setInput('collapsed', true);
    fixture.componentRef.setInput('title', 'Decaf App');
    fixture.detectChanges();

    expect(exposed(icon())).toBe(true);
    expect(exposed(fullLogo())).toBe(false);
    expect(exposed(textBlock())).toBe(false);

    fixture.componentRef.setInput('collapsed', false);
    fixture.detectChanges();

    expect(exposed(icon())).toBe(false);
    expect(exposed(fullLogo())).toBe(true);
    expect(exposed(textBlock())).toBe(true);
    // The full-logo wrapper holds the light/dark pair; only one source is displayed per scheme.
    const images = fullLogo().queryAll(By.css('img'));
    expect(images).toHaveLength(2);
    expect(images[0].nativeElement.classList.contains('dark:hidden')).toBe(true);
    expect(images[0].nativeElement.classList.contains('hidden')).toBe(false);
    expect(images[1].nativeElement.classList.contains('hidden')).toBe(true);
    expect(images[1].nativeElement.classList.contains('dark:block')).toBe(true);
  });

  it('renders the title and optional subtitle inside the revealed text block', () => {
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
    expect(light.nativeElement.classList.contains('h-[calc(var(--dcf-control-height)*2/3)]')).toBe(true);
    expect(light.nativeElement.classList.contains('w-[calc(var(--dcf-control-height)*7/3)]')).toBe(true);
    expect(dark.nativeElement.classList.contains('h-[calc(var(--dcf-control-height)*2/3)]')).toBe(true);
    expect(dark.nativeElement.classList.contains('w-[calc(var(--dcf-control-height)*7/3)]')).toBe(true);
    expect(icon().nativeElement.classList.contains('size-[calc(var(--dcf-control-height)*2/3)]')).toBe(true);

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
          ? [logoTheme.iconCollapsed, logoTheme.stackCollapsed, logoTheme.fullCollapsed, logoTheme.textCollapsed]
          : [logoTheme.iconExpanded, logoTheme.stackExpanded, logoTheme.fullExpanded, logoTheme.textExpanded];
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

  it('DcfLogoComponent theme input overrides every theme slot', () => {
    expectThemeOverrideRendered(fixture);
  });
});

describe('DcfLogoComponent environment fallback', () => {
  const defaults = [
    'assets/images/decaf-logo-icon.svg',
    'assets/images/decaf-logo.svg',
    'assets/images/decaf-logo-white.svg',
  ];
  const brand = { icon: 'env-icon.svg', src: 'env-light.svg', srcDark: 'env-dark.svg' };

  afterEach(() => {
    TestBed.resetTestingModule();
    delete (window as unknown as { ENV?: unknown }).ENV;
  });

  /** Renders the logo and returns the `[icon, light, dark]` image sources. */
  async function sources(
    logo?: DecafEnvConfig['logo'],
    inputs: Record<string, string | undefined> = {},
    provide = true
  ): Promise<(string | null)[]> {
    await TestBed.configureTestingModule({
      imports: [DcfLogoComponent],
      providers: provide ? [provideDecafEnvironment({ app: 'spec', env: 'development', logo } as DecafEnvConfig)] : [],
    }).compileComponents();
    const fixture = TestBed.createComponent(DcfLogoComponent);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    return fixture.debugElement.queryAll(By.css('img')).map((image) => image.nativeElement.getAttribute('src'));
  }

  it('keeps the built-in paths without the environment provider', async () => {
    expect(await sources(undefined, {}, false)).toEqual(defaults);
  });

  it('keeps the built-in paths when the environment has no logo', async () => {
    expect(await sources(undefined)).toEqual(defaults);
  });

  it('uses the environment logo when no input is passed', async () => {
    expect(await sources(brand)).toEqual(['env-icon.svg', 'env-light.svg', 'env-dark.svg']);
  });

  it('falls through to the environment on an explicit undefined input', async () => {
    const inputs = { iconSrc: undefined, logoSrc: undefined, logoSrcDark: undefined };
    expect(await sources(brand, inputs)).toEqual(['env-icon.svg', 'env-light.svg', 'env-dark.svg']);
  });

  it('prefers each input over the environment', async () => {
    const inputs = { iconSrc: 'in-icon.svg', logoSrc: 'in-light.svg', logoSrcDark: 'in-dark.svg' };
    expect(await sources(brand, inputs)).toEqual(['in-icon.svg', 'in-light.svg', 'in-dark.svg']);
  });

  it('resolves each path on its own with a partial environment', async () => {
    expect(await sources({ icon: 'env-icon.svg' })).toEqual(['env-icon.svg', defaults[1], defaults[2]]);
  });

  it('falls back from the dark path to the environment light logo before the built-in file', async () => {
    expect(await sources({ src: 'env-light.svg' })).toEqual([defaults[0], 'env-light.svg', 'env-light.svg']);
  });

  it('keeps the built-in dark file when only the light input is passed', async () => {
    expect(await sources(undefined, { logoSrc: 'in-light.svg' })).toEqual([defaults[0], 'in-light.svg', defaults[2]]);
  });

  // `accumulate` writes into a process-wide singleton: remove `logo` so no case sees another one.
  describe('with the real accumulated environment', () => {
    const forgetLogo = () => delete (LoggedEnvironment as unknown as { logo?: unknown }).logo;
    const accumulated = async (logo?: DecafEnvConfig['logo']) => {
      forgetLogo();
      const environment = LoggedEnvironment.accumulate((logo ? { logo } : {}) as DecafEnvConfig);
      await TestBed.configureTestingModule({
        imports: [DcfLogoComponent],
        providers: [provideDecafEnvironment(environment as unknown as DecafEnvConfig)],
      }).compileComponents();
      const fixture = TestBed.createComponent(DcfLogoComponent);
      fixture.detectChanges();
      return fixture.debugElement.queryAll(By.css('img')).map((image) => image.nativeElement.getAttribute('src'));
    };

    afterEach(forgetLogo);

    it('keeps the built-in paths without a logo', async () => {
      expect(await accumulated()).toEqual(defaults);
    });

    it('takes only the light logo, also for the dark scheme', async () => {
      expect(await accumulated({ src: 'env-light.svg' })).toEqual([defaults[0], 'env-light.svg', 'env-light.svg']);
    });

    it('takes the full logo', async () => {
      expect(await accumulated(brand)).toEqual(['env-icon.svg', 'env-light.svg', 'env-dark.svg']);
    });

    it('ignores empty strings', async () => {
      expect(await accumulated({ icon: '', src: '', srcDark: '' })).toEqual(defaults);
    });
  });
});
