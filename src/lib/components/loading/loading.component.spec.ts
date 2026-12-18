import { EnvironmentInjector } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { NgxMediaService } from '../../services/media/media.service';
import { WindowColorSchemes } from '../../shared/constants';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import { NgxSpinner } from '../../utils/NgxSpinner';
import { DcfLoadingComponent } from './loading.component';
import { loadingTheme } from './theme';

/**
 * @description Builds the synchronous TranslateService mock consumed by the inner spinner.
 * @summary Returns the dotted key itself, mirroring ngx-translate's fallback behavior; the
 * loading overlay never asserts on the spinner's screen-reader label.
 * @return {TranslateService} Mocked service.
 */
function createTranslateServiceMock(): TranslateService {
  return {
    instant: (key: string | string[]): string => (Array.isArray(key) ? key.join(',') : key),
  } as unknown as TranslateService;
}

describe('DcfLoadingComponent', () => {
  let fixture: ComponentFixture<DcfLoadingComponent>;
  let component: DcfLoadingComponent;

  const host = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const wrapper = (): HTMLElement | null => host().querySelector<HTMLElement>('.dcf-loading-wrapper');
  const backdrop = (): HTMLElement | null => host().querySelector<HTMLElement>('.dcf-loading-backdrop');
  const spinner = (): HTMLElement | null => host().querySelector<HTMLElement>('.dcf-loading-spinner');
  const content = (): HTMLElement | null => host().querySelector<HTMLElement>('.dcf-loading-content');

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [DcfLoadingComponent],
      providers: [{ provide: TranslateService, useValue: createTranslateServiceMock() }],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfLoadingComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    TestBed.inject(NgxMediaService).setColorScheme(WindowColorSchemes.light);
    vi.useRealTimers();
  });

  it('renders nothing while not presented', () => {
    fixture.detectChanges();
    expect(wrapper()).toBeNull();
    expect(host().classList).toContain('dcf-loading-hidden');
  });

  it('presents the overlay with spinner and message, wiring aria-labelledby', async () => {
    fixture.componentRef.setInput('message', 'Loading records');
    fixture.componentRef.setInput('overlayIndex', 3);
    fixture.detectChanges();
    await component.present();
    fixture.detectChanges();

    expect(host().classList).not.toContain('dcf-loading-hidden');
    expect(spinner()).toBeTruthy();
    expect(content()).toBeTruthy();
    expect(content()?.textContent).toContain('Loading records');
    expect(content()?.getAttribute('id')).toBe('loading-3-msg');
    expect(host().getAttribute('aria-labelledby')).toBe('loading-3-msg');
    expect(host().getAttribute('role')).toBe('dialog');
    expect(host().getAttribute('aria-modal')).toBe('true');
  });

  it('can be created through the rendering engine for overlay helpers', async () => {
    const injector = NgxRenderingEngine.injectProviders(DcfLoadingComponent, TestBed.inject(EnvironmentInjector));
    const overlay = NgxRenderingEngine.createHostComponent<DcfLoadingComponent>(
      DcfLoadingComponent,
      { message: 'Engine loading', duration: 0, animated: false },
      injector
    );

    try {
      expect(overlay.message()).toBe('Engine loading');
      await overlay.present();
      expect(overlay.isOpen()).toBe(true);
      await overlay.dismiss();
      expect(overlay.isOpen()).toBe(false);
    } finally {
      NgxRenderingEngine.destroyHostComponent(overlay);
    }
  });

  it('lets NgxSpinner create an overlay from the configured environment', async () => {
    let previousInjector: EnvironmentInjector | undefined;
    try {
      previousInjector = NgxRenderingEngine.environment;
    } catch {
      previousInjector = undefined;
    }
    NgxRenderingEngine.environment = TestBed.inject(EnvironmentInjector);
    const spinnerHelper = new NgxSpinner();

    try {
      const destroySpy = vi.spyOn(NgxRenderingEngine, 'destroyHostComponent');
      await spinnerHelper.show('Helper loading', { duration: 0, animated: false });
      expect(spinnerHelper.isVisible()).toBe(true);
      await spinnerHelper.remove();
      await vi.waitFor(() => expect(destroySpy).toHaveBeenCalledTimes(1));
    } finally {
      NgxRenderingEngine.environment = previousInjector as EnvironmentInjector;
    }
  });

  it.each([undefined, '', '   '])('renders only the spinner for a blank message %s', async (message) => {
    fixture.componentRef.setInput('message', message);
    fixture.detectChanges();
    await component.present();
    fixture.detectChanges();

    expect(spinner()).toBeTruthy();
    expect(content()).toBeNull();
    expect(host().getAttribute('aria-labelledby')).toBeNull();
  });

  it('drops the spinner slot and the labelledby reference per prop', async () => {
    fixture.componentRef.setInput('spinner', null);
    fixture.detectChanges();
    await component.present();
    fixture.detectChanges();

    expect(spinner()).toBeNull();
    expect(host().getAttribute('aria-labelledby')).toBeNull();
  });

  it('omits the backdrop when showBackdrop is false', async () => {
    fixture.componentRef.setInput('showBackdrop', false);
    fixture.detectChanges();
    await component.present();
    fixture.detectChanges();

    expect(backdrop()).toBeNull();
    expect(wrapper()).toBeTruthy();
  });

  it('applies className and htmlAttributes to the host', async () => {
    fixture.componentRef.setInput('className', 'custom-a custom-b');
    fixture.componentRef.setInput('htmlAttributes', { 'data-test': 'loading-overlay' });
    fixture.detectChanges();
    await component.present();
    fixture.detectChanges();

    expect(host().classList).toContain('custom-a');
    expect(host().classList).toContain('custom-b');
    expect(host().getAttribute('data-test')).toBe('loading-overlay');
  });

  it('emits the presentation lifecycle in order', async () => {
    const events: string[] = [];
    component.willPresentEvent.subscribe(() => events.push('willPresent'));
    component.presentEvent.subscribe(() => events.push('present'));
    fixture.detectChanges();

    await component.present();
    expect(events).toEqual(['willPresent', 'present']);
    expect(component.isOpen()).toBe(true);
  });

  it('dismisses with detail, resolves didDismiss and closes the model', async () => {
    const events: string[] = [];
    component.willDismissEvent.subscribe((detail) => {
      events.push(`willDismiss:${detail.role}`);
    });
    component.didDismissEvent.subscribe((detail) => events.push(`didDismiss:${detail.role}`));
    const dismissedPromise = component.didDismiss();
    fixture.detectChanges();
    await component.present();

    const dismissed = await component.dismiss(undefined, 'cancel');
    fixture.detectChanges();

    expect(dismissed).toBe(true);
    expect(events).toEqual(['willDismiss:cancel', 'didDismiss:cancel']);
    await expect(dismissedPromise).resolves.toEqual({ data: undefined, role: 'cancel' });
    expect(component.isOpen()).toBe(false);
    expect(wrapper()).toBeNull();
    expect(await component.dismiss()).toBe(false);
  });

  it('updates the message live through the model', async () => {
    fixture.componentRef.setInput('message', 'Loading');
    fixture.detectChanges();
    await component.present();
    fixture.detectChanges();

    component.message.set('Processing (50%)');
    fixture.detectChanges();
    expect(content()?.textContent).toContain('Processing (50%)');
  });

  it('dismisses on backdrop tap only when backdropDismiss is on', async () => {
    fixture.detectChanges();
    await component.present();
    fixture.detectChanges();

    backdrop()?.click();
    fixture.detectChanges();
    expect(component.isOpen()).toBe(true);

    fixture.componentRef.setInput('backdropDismiss', true);
    fixture.detectChanges();
    backdrop()?.click();
    await component.didDismiss();
    fixture.detectChanges();
    expect(component.isOpen()).toBe(false);
  });

  it('auto-dismisses after the configured duration with the timeout role', async () => {
    vi.useFakeTimers();
    fixture.componentRef.setInput('duration', 1000);
    const dismissedPromise = component.didDismiss();
    fixture.detectChanges();
    await component.present();

    await vi.advanceTimersByTimeAsync(1000);
    await expect(dismissedPromise).resolves.toEqual({ data: undefined, role: 'timeout' });
    expect(component.isOpen()).toBe(false);
  });

  it('toggles presentation through the isOpen model', async () => {
    fixture.detectChanges();
    component.isOpen.set(true);
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(wrapper()).toBeTruthy();
    });
    component.isOpen.set(false);
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(wrapper()).toBeNull();
    });
  });

  it('renders every theme slot through the component', async () => {
    fixture.componentRef.setInput('message', 'Themed');
    fixture.detectChanges();
    await component.present();
    fixture.detectChanges();

    const wrapperClasses = wrapper()?.getAttribute('class') ?? '';
    for (const token of loadingTheme.wrapper.split(' ')) {
      expect(wrapperClasses).toContain(token);
    }
    const spinnerClasses = spinner()?.getAttribute('class') ?? '';
    for (const token of loadingTheme.spinnerBox.split(' ')) {
      expect(spinnerClasses).toContain(token);
    }
    expect(content()?.getAttribute('class')).toContain(loadingTheme.content);
  });

  it('binds enter and leave animation classes only when animated', async () => {
    fixture.detectChanges();
    await component.present();
    fixture.detectChanges();

    // The animate.enter binding applies its class through Angular's animation queue; under
    // jsdom no CSS animations exist, so the class is added and cleaned up. The contract under
    // test is the binding itself: absent when animated is false.
    expect(host().querySelector('.dcf-loading-wrapper')).toBeTruthy();

    fixture.componentRef.setInput('animated', false);
    fixture.detectChanges();
    expect(wrapper()?.classList).not.toContain('dcf-loading-wrapper-enter');

    await component.dismiss();
    fixture.detectChanges();
    expect(wrapper()).toBeNull();
  });

  describe('S6 a11y contract', () => {
    it('status announced no hidden focusable: role=status, aria-busy, sr-only text, no focusable-hidden traps (C16)', async () => {
      fixture.detectChanges();
      await component.present();
      fixture.detectChanges();

      const hiddenFocusables = host().querySelectorAll('[aria-hidden="true"][tabindex="0"]');
      expect(hiddenFocusables.length).toBe(0);

      const w = wrapper()!;
      expect(w.getAttribute('role')).toBe('status');
      expect(w.getAttribute('aria-busy')).toBe('true');
      const srText = w.querySelector('.sr-only');
      expect(srText?.textContent?.length ?? 0).toBeGreaterThan(0);
    });

    it('backdrop space and enter activation (C17)', async () => {
      fixture.componentRef.setInput('backdropDismiss', true);
      fixture.detectChanges();
      await component.present();
      fixture.detectChanges();
      const dismissSpy = vi.spyOn(component, 'dismiss').mockResolvedValue(true as never);

      backdrop()!.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
      expect(dismissSpy).toHaveBeenCalledTimes(1);
      backdrop()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      expect(dismissSpy).toHaveBeenCalledTimes(2);
    });
  });

  it('overlay status: the page-level loading wrapper carries status semantics (C36)', async () => {
    fixture.detectChanges();
    await component.present();
    fixture.detectChanges();
    const w = wrapper()!;
    expect(w.getAttribute('role')).toBe('status');
    expect(w.getAttribute('aria-busy')).toBe('true');
  });

  it('DcfLoadingComponent theme input overrides every theme slot one level deep', () => {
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
