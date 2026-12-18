import { createEnvironmentInjector, EnvironmentInjector } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import { NgxToast } from '../../utils/NgxToast';
import type { IToastButton } from '../../shared/types';
import { toastTheme } from './theme';
import { DcfToastComponent } from './toast.component';

describe('DcfToastComponent', () => {
  let component: DcfToastComponent;
  let fixture: ComponentFixture<DcfToastComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DcfToastComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(DcfToastComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  it('should create the component with default signal input values', () => {
    expect(component).toBeTruthy();
    expect(component.animated()).toBe(true);
    // Component default is a non-zero auto-dismiss duration (2000ms); 0 would mean "never
    // auto-dismiss", which is not this component's declared default (`input<number>(2000)`).
    expect(component.duration()).toBe(2000);
    expect(component.position()).toBe('bottom');
    expect(component.layout()).toBe('baseline');
    expect(component.isOpen()).toBe(false);
    expect(component.keyboardClose()).toBe(false);
    expect(component.translucent()).toBe(false);
    expect(component.element).toBe(fixture.nativeElement);
  });

  it('should accept signal inputs', () => {
    fixture.componentRef.setInput('message', 'Signal message');
    fixture.componentRef.setInput('header', 'Signal header');
    fixture.componentRef.setInput('color', 'success');
    fixture.componentRef.setInput('position', 'top');
    fixture.componentRef.setInput('duration', 2500);
    fixture.componentRef.setInput('buttons', [{ text: 'Close', role: 'cancel' }]);
    fixture.detectChanges();

    expect(component.message()).toBe('Signal message');
    expect(component.header()).toBe('Signal header');
    expect(component.color()).toBe('success');
    expect(component.position()).toBe('top');
    expect(component.duration()).toBe(2500);
    expect(component.buttons()).toEqual([{ text: 'Close', role: 'cancel' }]);
  });

  it('should present the toast, emit willPresentEvent and presentEvent, and set isOpen', async () => {
    fixture.componentRef.setInput('animated', false);
    const willPresentSpy = vi.fn();
    const presentSpy = vi.fn();
    component.willPresentEvent.subscribe(willPresentSpy);
    component.presentEvent.subscribe(presentSpy);

    expect(component.isOpen()).toBe(false);
    await component.present();

    expect(willPresentSpy).toHaveBeenCalledTimes(1);
    expect(presentSpy).toHaveBeenCalledTimes(1);
    expect(component.isOpen()).toBe(true);
    expect(component.isRendered()).toBe(true);
  });

  it('should toggle the enter animation only after the hidden state paints (double rAF)', async () => {
    fixture.componentRef.setInput('animated', true);
    const rafCallbacks: FrameRequestCallback[] = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb: FrameRequestCallback) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });

    const presenting = component.present();

    expect(component.isRendered()).toBe(true);
    expect(component.isAnimActive()).toBe(false);

    rafCallbacks[0](performance.now());
    expect(component.isAnimActive()).toBe(false);

    rafCallbacks[1](performance.now());
    await presenting;

    expect(component.isAnimActive()).toBe(true);
    // The zoneless scheduler may enqueue extra rAF callbacks of its own; the animation
    // contract only requires the first two to come from the component itself.
    expect(rafCallbacks.length).toBeGreaterThanOrEqual(2);
  });

  it('should dismiss the toast, emit willDismissEvent and didDismissEvent, and set isOpen to false', async () => {
    fixture.componentRef.setInput('animated', false);
    await component.present();

    const willDismissSpy = vi.fn();
    const didDismissSpy = vi.fn();
    component.willDismissEvent.subscribe(willDismissSpy);
    component.didDismissEvent.subscribe(didDismissSpy);

    const dismissed = await component.dismiss({ result: 123 }, 'confirm');

    expect(dismissed).toBe(true);
    expect(component.isOpen()).toBe(false);
    expect(component.isRendered()).toBe(false);
    expect(willDismissSpy).toHaveBeenCalledWith({ data: { result: 123 }, role: 'confirm' });
    expect(didDismissSpy).toHaveBeenCalledWith({ data: { result: 123 }, role: 'confirm' });
  });

  it('should resolve onWillDismiss and onDidDismiss promises', async () => {
    fixture.componentRef.setInput('animated', false);
    await component.present();

    const willDismissPromise = component.onWillDismiss();
    const didDismissPromise = component.onDidDismiss();

    await component.dismiss('payload', 'custom-role');

    const willDismissDetail = await willDismissPromise;
    const didDismissDetail = await didDismissPromise;

    expect(willDismissDetail).toEqual({ data: 'payload', role: 'custom-role' });
    expect(didDismissDetail).toEqual({ data: 'payload', role: 'custom-role' });
  });

  it('should return cached dismiss details when onDidDismiss is called after dismissal', async () => {
    fixture.componentRef.setInput('animated', false);
    await component.present();
    await component.dismiss('cached', 'done');

    const detail = await component.onDidDismiss();
    expect(detail).toEqual({ data: 'cached', role: 'done' });
  });

  it('should auto-dismiss after duration expires', async () => {
    vi.useFakeTimers();
    fixture.componentRef.setInput('animated', false);
    fixture.componentRef.setInput('duration', 1000);

    const didDismissSpy = vi.fn();
    component.didDismissEvent.subscribe(didDismissSpy);

    await component.present();
    expect(component.isOpen()).toBe(true);

    vi.advanceTimersByTime(1100);
    expect(component.isOpen()).toBe(false);
    expect(didDismissSpy).toHaveBeenCalledWith({ data: undefined, role: 'timeout' });
    vi.useRealTimers();
  });

  it('should handle button clicks and call button handler', async () => {
    fixture.componentRef.setInput('animated', false);
    await component.present();

    const handler = vi.fn().mockReturnValue(true);
    const button: IToastButton = { text: 'Retry', role: 'retry', handler };

    await component.handleButtonClick(button);

    expect(handler).toHaveBeenCalledTimes(1);
    expect(component.isOpen()).toBe(false);
  });

  it('should not dismiss when button handler returns false', async () => {
    fixture.componentRef.setInput('animated', false);
    await component.present();

    const handler = vi.fn().mockReturnValue(false);
    const button: IToastButton = { text: 'Stay', role: 'cancel', handler };

    await component.handleButtonClick(button);

    expect(handler).toHaveBeenCalledTimes(1);
    expect(component.isOpen()).toBe(true);
  });

  it('should correctly partition start and end buttons', () => {
    fixture.componentRef.setInput('buttons', [
      { text: 'Start 1', side: 'start' },
      { text: 'End 1', side: 'end' },
      { text: 'End 2' },
    ]);
    fixture.detectChanges();

    expect(component.startButtons().length).toBe(1);
    expect(component.startButtons()[0].text).toBe('Start 1');
    expect(component.endButtons().length).toBe(2);
    expect(component.endButtons()[0].text).toBe('End 1');
  });

  it('should register with NgxRenderingEngine via @Dynamic decorator', () => {
    const entry = NgxRenderingEngine.components('ngx-decaf-toast');
    expect(entry.constructor).toBe(DcfToastComponent);
  });

  it('can be created through the rendering engine for overlay helpers', async () => {
    const injector = NgxRenderingEngine.injectProviders(DcfToastComponent, TestBed.inject(EnvironmentInjector));
    const toast = NgxRenderingEngine.createHostComponent<DcfToastComponent>(
      DcfToastComponent,
      { message: 'Engine toast', color: 'danger', animated: false },
      injector
    );

    try {
      expect(toast.message()).toBe('Engine toast');
      expect(toast.color()).toBe('danger');
      await toast.present();
      expect(toast.isOpen()).toBe(true);
      await toast.dismiss(undefined, 'cancel');
      expect(toast.isOpen()).toBe(false);
    } finally {
      NgxRenderingEngine.destroyHostComponent(toast);
    }
  });

  it('lets NgxToast create an overlay from the configured environment', async () => {
    let previousInjector: EnvironmentInjector | undefined;
    try {
      previousInjector = NgxRenderingEngine.environment;
    } catch {
      previousInjector = undefined;
    }
    NgxRenderingEngine.environment = TestBed.inject(EnvironmentInjector);
    const toastHelper = new NgxToast();

    try {
      const toast = await toastHelper.create({ message: 'Helper toast', duration: 3000, position: 'top' });
      expect(toast).toBeInstanceOf(DcfToastComponent);
      expect(toast.message()).toBe('Helper toast');
      expect(toast.isOpen()).toBe(true);
      await toast.dismiss(undefined, 'cancel');
      await vi.waitFor(() => expect(toast.element.isConnected).toBe(false));
    } finally {
      NgxRenderingEngine.environment = previousInjector as EnvironmentInjector;
    }
  });

  it('creates a toast after a child provider injector has been destroyed', async () => {
    const previousInjector = NgxRenderingEngine.environment;
    const rootInjector = TestBed.inject(EnvironmentInjector);
    const childInjector = createEnvironmentInjector([], rootInjector);
    NgxRenderingEngine.environment = rootInjector;
    let providerInjector: EnvironmentInjector | undefined;
    let toast: DcfToastComponent | undefined;

    try {
      providerInjector = NgxRenderingEngine.injectProviders(DcfToastComponent, childInjector);
      providerInjector.destroy();
      childInjector.destroy();

      toast = await new NgxToast().create({
        message: 'Permanent injector',
        animated: false,
        duration: 3000,
        position: 'top',
      });

      expect(NgxRenderingEngine.environment).toBe(rootInjector);
      expect(toast.message()).toBe('Permanent injector');
      await toast.dismiss(undefined, 'cancel');
    } finally {
      if (toast) NgxRenderingEngine.destroyHostComponent(toast);
      if (!providerInjector?.destroyed) providerInjector?.destroy();
      if (!childInjector.destroyed) childInjector.destroy();
      NgxRenderingEngine.environment = previousInjector;
    }
  });

  it('creates a toast when the environment already has the component as a class provider', async () => {
    const previousInjector = NgxRenderingEngine.environment;
    const injector = createEnvironmentInjector([DcfToastComponent], TestBed.inject(EnvironmentInjector));
    NgxRenderingEngine.environment = injector;
    let toast: DcfToastComponent | undefined;

    try {
      toast = await new NgxToast().create({
        message: 'Class-provided toast',
        animated: false,
        duration: 3000,
        position: 'top',
      });
      expect(toast).toBeInstanceOf(DcfToastComponent);
      expect(toast.message()).toBe('Class-provided toast');
      await toast.dismiss(undefined, 'cancel');
    } finally {
      if (toast) NgxRenderingEngine.destroyHostComponent(toast);
      injector.destroy();
      NgxRenderingEngine.environment = previousInjector;
    }
  });

  describe('toastTheme contract', () => {
    const iconColors = [
      'success',
      'danger',
      'warning',
      'primary',
      'secondary',
      'tertiary',
      'info',
      'light',
      'medium',
      'dark',
    ] as const;

    function contentElement(): HTMLElement | null {
      return fixture.nativeElement.querySelector('[class*="toast-content"]');
    }

    function iconElement(): HTMLElement | null {
      return fixture.nativeElement.querySelector('.toast-icon-container');
    }

    function closeElement(): HTMLElement | null {
      return fixture.nativeElement.querySelector('.toast-close');
    }

    async function renderOpen(): Promise<void> {
      fixture.componentRef.setInput('animated', false);
      fixture.componentRef.setInput('isOpen', true);
      await component.present();
      fixture.detectChanges();
    }

    it('should apply the theme base classes to the surface and honor a baseClassName override', () => {
      fixture.componentRef.setInput('isOpen', true);
      fixture.detectChanges();
      const surface = fixture.nativeElement.querySelector('[class*="dcf-toast-wrapper"]');
      expect(surface.className).toContain('dcf-toast-wrapper');
      expect(surface.className).toContain('bg-white');
      expect(surface.className).toContain(toastTheme.base.split(' ')[0]);

      fixture.componentRef.setInput('baseClassName', 'custom-surface-class');
      fixture.detectChanges();
      const overridden = fixture.nativeElement.querySelector('[class*="custom-surface-class"]');
      expect(overridden).toBeTruthy();
    });

    it('should use the divider content classes when an icon renders in the baseline layout', async () => {
      fixture.componentRef.setInput('color', 'primary');
      await renderOpen();
      expect(component.contentClasses).toBe(toastTheme.content.divider);
      const content = contentElement();
      expect(content?.className).toContain('border-s');
      expect(content?.className).toContain('ps-3.5');
    });

    it('should use the plain content classes when the baseline layout has no icon', async () => {
      fixture.componentRef.setInput('color', 'light');
      await renderOpen();
      expect(component.contentClasses).toBe(toastTheme.content.plain);
      expect(contentElement()?.className).toContain('ms-3');
      expect(contentElement()?.className).not.toContain('border-s');
    });

    it('should use the stacked content classes without the start margin in the stacked layout', async () => {
      fixture.componentRef.setInput('color', 'primary');
      fixture.componentRef.setInput('layout', 'stacked');
      await renderOpen();
      expect(component.contentClasses).toBe(toastTheme.content.stacked);
      const content = contentElement();
      expect(content?.className).not.toContain('ms-3');
      expect(content?.className).not.toContain('border-s');
      expect(content?.className).toContain('flex-1');
    });

    it('should resolve icon badge classes from the theme map for every supported color', () => {
      for (const color of iconColors) {
        fixture.componentRef.setInput('color', color);
        fixture.detectChanges();
        expect(component.iconBadgeClasses()).toBe(toastTheme.icon[color]);
      }
    });

    it('should fall back to the default icon badge entry for unknown and unset colors', () => {
      fixture.componentRef.setInput('color', 'not-a-color' as never);
      fixture.detectChanges();
      expect(component.iconBadgeClasses()).toBe(toastTheme.icon['default']);

      fixture.componentRef.setInput('color', undefined);
      fixture.detectChanges();
      expect(component.iconBadgeClasses()).toBe(toastTheme.icon['default']);
    });

    it('should render the icon badge with the theme classes for the active color', async () => {
      fixture.componentRef.setInput('color', 'success');
      await renderOpen();
      const icon = iconElement();
      expect(icon?.className).toContain(toastTheme.icon['success'].split(' ')[0]);
      expect(icon?.className).toContain('bg-success-tint');
    });

    it('should apply the neutral border by default and the icon color border when border is true', () => {
      fixture.componentRef.setInput('color', 'success');
      fixture.detectChanges();
      expect(component.elementClass).toContain(toastTheme.border['neutral']);
      expect(component.elementClass).not.toContain(toastTheme.border['success']);

      fixture.componentRef.setInput('borders', true);
      fixture.detectChanges();
      expect(component.elementClass).toContain(toastTheme.border['success']);
      expect(component.elementClass).not.toContain(toastTheme.border['neutral']);
    });

    it('should fall back to the default border color for unknown colors when border is true', () => {
      fixture.componentRef.setInput('color', 'not-a-color' as never);
      fixture.componentRef.setInput('borders', true);
      fixture.detectChanges();
      expect(component.elementClass).toContain(toastTheme.border['default']);
    });

    it('should resolve close button classes from the theme per layout', async () => {
      fixture.componentRef.setInput('layout', 'baseline');
      await renderOpen();
      expect(component.closeButtonClasses).toBe(toastTheme.close['baseline']);
      expect(closeElement()?.className).toContain('ms-auto');

      fixture.componentRef.setInput('layout', 'stacked');
      fixture.detectChanges();
      expect(component.closeButtonClasses).toBe(toastTheme.close['stacked']);
      const close = closeElement();
      expect(close?.className).toContain('absolute');
      expect(close?.className).toContain('top-3');
      expect(close?.className).toContain('right-3');
      expect(close?.className).not.toContain('ms-auto');
    });
  });

  it('DcfToastComponent theme input overrides every theme slot one level deep', () => {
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
