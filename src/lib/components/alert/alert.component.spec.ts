import { isSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { DcfBaseDirective } from '../../directives/base/base.directive';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import { DcfAlertComponent } from './alert.component';
import { ALERT_ASSERTIVE_COLORS, alertTheme } from './theme';

describe('DcfAlertComponent', () => {
  let component: DcfAlertComponent;
  let fixture: ComponentFixture<DcfAlertComponent>;

  const colors = [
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
  ];

  const surface = (): HTMLElement | null => fixture.nativeElement.querySelector('.dcf-alert');

  function elementWithClasses(classes: string): HTMLElement | null {
    const tokens = classes.split(' ').filter(Boolean);
    const all = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('*'));
    return all.find((el) => tokens.every((t) => el.classList.contains(t))) ?? null;
  }

  function expectSlotRendered(classes: string): void {
    expect(elementWithClasses(classes), `slot not rendered: "${classes}"`).toBeTruthy();
  }

  async function set(name: string, value: unknown): Promise<void> {
    fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DcfAlertComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfAlertComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  it('has the expected defaults and renders in the host, not in an overlay', () => {
    expect(component.visible()).toBe(true);
    expect(component.layout()).toBe('baseline');
    expect(component.closable()).toBe(true);
    expect(surface()).toBeTruthy();
    expect(fixture.nativeElement.contains(surface())).toBe(true);
    expect(getComputedStyle(surface() as HTMLElement).position).not.toBe('fixed');
  });

  it('renders the message, header and projected content', async () => {
    await set('message', 'Hello message');
    await set('header', 'Hello header');
    expect(surface()?.textContent).toContain('Hello message');
    expect(surface()?.textContent).toContain('Hello header');
    expectSlotRendered(alertTheme.header);
    expectSlotRendered(alertTheme.message);
  });

  it('registers with NgxRenderingEngine through @Dynamic', () => {
    expect(NgxRenderingEngine.components('ngx-decaf-alert').constructor).toBe(DcfAlertComponent);
  });

  it('C16: DcfAlertComponent extends DcfBaseDirective and inherits its signal contract', () => {
    expect(component).toBeInstanceOf(DcfBaseDirective);
    const signals = [
      'header',
      'message',
      'visible',
      'baseClassName',
      'borders',
      'className',
      'translatable',
      'enableDarkMode',
      'session',
      'name',
      'handlers',
      'events',
    ] as const;
    for (const key of signals) {
      expect(isSignal((component as unknown as Record<string, unknown>)[key])).toBe(true);
    }
    expect(component.className()).toBe('');
    expect(component.translatable()).toBe(true);
    expect(component.enableDarkMode()).toBe(true);
    expect(component.session()).toBeUndefined();
    expect(component.name()).toBe('');
    expect(component.handlers()).toEqual({});
    expect(component.events()).toEqual({});
    expect(component.borders()).toBe(false);
    expect(component.baseClassName()).toBe(alertTheme.base);
  });

  describe('header and message translation', () => {
    let translate: TranslateService;

    beforeEach(() => {
      translate = TestBed.inject(TranslateService);
      translate.setTranslation('en', { 'alert.title': 'Saved', 'alert.message': 'Item saved' });
      translate.setTranslation('pt', { 'alert.title': 'Salvo', 'alert.message': 'Item salvo' });
      translate.use('en');
    });

    it('defaults translatable to true and translates the header and message keys', async () => {
      await set('header', 'alert.title');
      await set('message', 'alert.message');
      expect(surface()?.textContent).toContain('Saved');
      expect(surface()?.textContent).toContain('Item saved');
    });

    it('follows language changes for the translated header and message', async () => {
      await set('header', 'alert.title');
      await set('message', 'alert.message');
      expect(surface()?.textContent).toContain('Saved');

      translate.use('pt');
      fixture.detectChanges();
      await fixture.whenStable();
      expect(surface()?.textContent).toContain('Salvo');
      expect(surface()?.textContent).toContain('Item salvo');
    });

    it('renders the keys verbatim when translatable is false', async () => {
      await set('translatable', false);
      await set('header', 'alert.title');
      await set('message', 'alert.message');
      expect(surface()?.textContent).toContain('alert.title');
      expect(surface()?.textContent).toContain('alert.message');
      expect(surface()?.textContent).not.toContain('Saved');
    });

    it('renders literal strings without a matching key unchanged', async () => {
      await set('header', 'Hello header');
      await set('message', 'Hello message');
      expect(surface()?.textContent).toContain('Hello header');
      expect(surface()?.textContent).toContain('Hello message');
    });
  });

  describe('no overlay behavior', () => {
    it('does not auto-hide and does not move to document.body', () => {
      vi.useFakeTimers();
      try {
        const before = document.body.querySelectorAll('.dcf-alert').length;
        const next = TestBed.createComponent(DcfAlertComponent);
        next.detectChanges();
        vi.advanceTimersByTime(60000);
        next.detectChanges();
        expect(next.componentInstance.visible()).toBe(true);
        expect(next.nativeElement.querySelector('.dcf-alert')).toBeTruthy();
        expect(document.body.querySelectorAll('.dcf-alert').length).toBe(before + 1);
        expect(Array.from(document.body.children)).not.toContain(next.nativeElement.querySelector('.dcf-alert'));
        expect(next.nativeElement.contains(next.nativeElement.querySelector('.dcf-alert'))).toBe(true);
      } finally {
        vi.useRealTimers();
      }
    });
  });

  describe('close and visible', () => {
    it('hides on close button click and emits closeEvent', async () => {
      const spy = vi.fn();
      component.closeEvent.subscribe(spy);
      const closeEl = fixture.nativeElement.querySelector('.alert-close') as HTMLElement;
      expect(closeEl).toBeTruthy();
      (closeEl.querySelector('button') ?? closeEl).click();
      fixture.detectChanges();

      expect(component.visible()).toBe(false);
      expect(surface()).toBeNull();
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith({ data: undefined, role: 'cancel' });
    });

    it('keeps close() immediate in tests while the leave binding defers DOM removal in real browsers', async () => {
      // jsdom has no Element.getAnimations, so Angular treats `animate.leave` as unsupported and
      // removes the element right away (same behavior the loading spec documents). In a real
      // browser the leave class holds the removal until `animationend`; `closeEvent` still emits
      // immediately on both paths. Reduced motion is the global a11y guard's concern
      // (src/assets/theme/utils/a11y.scss) — no per-component media query here.
      const spy = vi.fn();
      component.closeEvent.subscribe(spy);
      expect(alertTheme.animation.enter).toBe('dcf-alert-enter');
      expect(alertTheme.animation.leave).toBe('dcf-alert-leave');

      const closeEl = fixture.nativeElement.querySelector('.alert-close') as HTMLElement;
      (closeEl.querySelector('button') ?? closeEl).click();
      fixture.detectChanges();

      expect(component.visible()).toBe(false);
      expect(spy).toHaveBeenCalledTimes(1);
      expect(surface()).toBeNull();
    });

    it('close() is a no-op when already hidden', async () => {
      const spy = vi.fn();
      component.closeEvent.subscribe(spy);
      component.close();
      component.close();
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('renders nothing when visible is false and renders again when set back (two-way)', async () => {
      await set('visible', false);
      expect(surface()).toBeNull();
      expect(fixture.nativeElement.querySelector('[role]')).toBeNull();
      await set('visible', true);
      expect(surface()).toBeTruthy();
    });

    it('hides the close button when closable is false', async () => {
      await set('closable', false);
      expect(fixture.nativeElement.querySelector('.alert-close')).toBeNull();
    });

    it('gives the close button a translated accessible name', () => {
      expect(fixture.nativeElement.querySelector('.sr-only')?.textContent).toContain('component.alert.close');
    });

    it('runs a button handler and closes with its role unless it returns false', async () => {
      const spy = vi.fn();
      component.closeEvent.subscribe(spy);
      await component.handleButtonClick({ text: 'Keep', handler: () => false });
      expect(component.visible()).toBe(true);
      expect(spy).not.toHaveBeenCalled();

      const handler = vi.fn();
      await component.handleButtonClick({ text: 'Undo', handler, role: 'undo' });
      expect(handler).toHaveBeenCalledTimes(1);
      expect(component.visible()).toBe(false);
      expect(spy).toHaveBeenCalledWith({ data: undefined, role: 'undo' });
    });

    it('partitions start and end buttons and normalizes strings', async () => {
      await set('buttons', ['Plain', { text: 'S', side: 'start' }, { text: 'E', side: 'end' }]);
      expect(component.startButtons().map((b) => b.text)).toEqual(['S']);
      expect(component.endButtons().map((b) => b.text)).toEqual(['Plain', 'E']);
      expectSlotRendered(alertTheme.buttonsStart['baseline']);
      expectSlotRendered(alertTheme.buttonsEnd['baseline']);
    });
  });

  describe('role', () => {
    it.each(colors)('uses the right role for %s', async (color) => {
      await set('color', color);
      const expected = ALERT_ASSERTIVE_COLORS.includes(color) ? 'alert' : 'status';
      expect(component.role()).toBe(expected);
      expect(surface()?.getAttribute('role')).toBe(expected);
    });

    it('uses status without a color', () => {
      expect(surface()?.getAttribute('role')).toBe('status');
    });
  });

  describe('color variants and icons', () => {
    it.each(colors)('renders the %s icon badge from the theme', async (color) => {
      await set('icon', 'star'); // light/medium/dark have no contextual icon
      await set('color', color);
      expect(component.iconBadgeClasses()).toBe(alertTheme.icon[color]);
      expectSlotRendered(`${alertTheme.iconBox['baseline']} ${alertTheme.icon[color]}`);
    });

    it('falls back to the default badge for unknown colors and hides the icon without a status color', async () => {
      await set('color', 'weird');
      expect(component.iconBadgeClasses()).toBe(alertTheme.icon['default']);
      expect(elementWithClasses(alertTheme.iconBox['baseline'])).toBeNull();
      await set('icon', 'star');
      expect(component.iconName()).toBe('star');
      expectSlotRendered(alertTheme.iconBox['baseline']);
    });

    it('maps the default icon names per color', async () => {
      const expected: Record<string, string> = {
        success: 'check',
        danger: 'x',
        warning: 'alert-triangle',
        info: 'info-circle',
        primary: 'info-circle',
      };
      for (const [color, name] of Object.entries(expected)) {
        await set('color', color);
        expect(component.iconName()).toBe(name);
      }
    });

    it('resolves button color and fill', () => {
      expect(component.getButtonColor('x')).toBe('primary');
      expect(component.getButtonColor({ text: 'c', role: 'cancel' })).toBe('medium');
      expect(component.getButtonColor({ text: 'c', color: 'danger' })).toBe('danger');
      expect(component.getButtonFill('x')).toBe('clear');
      expect(component.getButtonFill({ text: 'c', fill: 'solid' })).toBe('solid');
      expect(component.getButtonClasses({ text: 'c', className: ['a', 'b'] })).toBe('a b');
      expect(component.getButtonIcon({ text: 'c', icon: 'i' })).toBe('i');
      expect(component.getButtonText({ text: 'c' })).toBe('c');
    });
  });

  describe('alertTheme contract', () => {
    it('applies base, neutral border and className on the surface', async () => {
      await set('className', 'extra-class');
      expect(surface()?.className).toContain(alertTheme.base.split(' ')[0]);
      expect(component.elementClass).toContain(alertTheme.border['neutral']);
      expect(component.elementClass).toContain(alertTheme.layout['baseline']);
      expect(component.elementClass).toContain('extra-class');
      expectSlotRendered(alertTheme.base);
    });

    it('honors a baseClassName override', async () => {
      await set('baseClassName', 'dcf-alert custom-base');
      expect(surface()?.classList.contains('custom-base')).toBe(true);
      expect(surface()?.classList.contains('shadow-sm')).toBe(false);
    });

    it.each(colors)('takes the %s border only when borders is true', async (color) => {
      await set('color', color);
      expect(component.elementClass).toContain(alertTheme.border['neutral']);
      await set('borders', true);
      expect(component.elementClass).toContain(alertTheme.border[color]);
      expect(component.elementClass).not.toContain(alertTheme.border['neutral']);
    });

    it('falls back to the default border for unknown or missing colors', async () => {
      await set('borders', true);
      expect(component.elementClass).toContain(alertTheme.border['default']);
      await set('color', 'weird');
      expect(component.elementClass).toContain(alertTheme.border['default']);
    });

    it.each(['baseline', 'stacked'] as const)('renders the %s layout slots', async (layout) => {
      await set('layout', layout);
      await set('color', 'success');
      await set('buttons', [{ text: 'S', side: 'start' }, { text: 'E' }]);
      expect(component.elementClass).toContain(alertTheme.layout[layout]);
      expectSlotRendered(alertTheme.iconBox[layout]);
      expectSlotRendered(alertTheme.buttonsStart[layout]);
      expectSlotRendered(alertTheme.buttonsEnd[layout]);
      expectSlotRendered(alertTheme.close[layout]);
    });

    it('resolves the content slot: divider, plain and stacked', async () => {
      await set('color', 'success');
      expect(component.contentClasses).toBe(alertTheme.content.divider);
      expectSlotRendered(alertTheme.content.divider);
      await set('color', undefined);
      expect(component.contentClasses).toBe(alertTheme.content.plain);
      expectSlotRendered(alertTheme.content.plain);
      await set('layout', 'stacked');
      expect(component.contentClasses).toBe(alertTheme.content.stacked);
      expectSlotRendered(alertTheme.content.stacked);
    });

    it('exposes the theme and keeps every slot single-spaced', () => {
      expect(component['resolvedTheme']()).toEqual(alertTheme);
      const strings: string[] = [alertTheme.base, alertTheme.header, alertTheme.message];
      for (const key of [
        'layout',
        'border',
        'content',
        'iconBox',
        'buttonsStart',
        'buttonsEnd',
        'close',
        'animation',
        'icon',
      ] as const) {
        strings.push(...Object.values(alertTheme[key]));
      }
      for (const s of strings) {
        expect(s).not.toContain('  ');
        expect(s).toBe(s.trim());
      }
    });

    it('carries a visible focus ring and dark classes on the close button', () => {
      for (const layout of ['baseline', 'stacked'] as const) {
        expect(alertTheme.close[layout]).toContain('focus-visible:ring-2');
        expect(alertTheme.close[layout]).toContain('dark:');
      }
    });
  });

  it('DcfAlertComponent theme input overrides every theme slot one level deep', () => {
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
