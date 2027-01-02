import { Component, input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { readFileSync } from 'fs';
import { join } from 'path';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import type { ElementColor, ElementFill, ElementShape } from '../../shared/types';
import { DcfButtonComponent } from './button.component';
import type { ButtonExpand, ButtonFlex, ButtonSize } from './theme';
import { buttonTheme } from './theme';
import { expectThemeOverrideRendered } from '../../shared/theme-testing';

@Component({
  standalone: true,
  imports: [DcfButtonComponent],
  template: `<ngx-decaf-button [label]="label()" [href]="href()"
    ><i class="dcf-projected">Projected</i></ngx-decaf-button
  >`,
})
class ButtonLabelHost {
  readonly label = input<string | undefined>(undefined);
  readonly href = input<string | undefined>(undefined);
}

@Component({
  standalone: true,
  imports: [DcfButtonComponent],
  template: `<ngx-decaf-button aria-haspopup="menu">Menu</ngx-decaf-button>`,
})
class ButtonHasPopupAliasHost {}

describe('DcfButtonComponent', () => {
  let fixture: ComponentFixture<DcfButtonComponent>;
  let component: DcfButtonComponent;
  const colors: ElementColor[] = [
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
  ];
  const fills: ElementFill[] = ['clear', 'light', 'outline', 'solid'];
  const colorFillCases = colors.flatMap((color) => fills.map((fill) => [color, fill] as const));
  const sizes: ButtonSize[] = ['default', 'small', 'large'];
  const expands: ButtonExpand[] = ['default', 'block', 'full'];
  const shapes: Array<{ input: Extract<ElementShape, 'round' | ''>; themeKey: 'round' | 'default' }> = [
    { input: 'round', themeKey: 'round' },
    { input: '', themeKey: 'default' },
  ];
  const weights: Array<[boolean, 'bold' | 'regular']> = [
    [false, 'regular'],
    [true, 'bold'],
  ];
  const interactions: Array<[boolean, 'enabled' | 'disabled']> = [
    [false, 'enabled'],
    [true, 'disabled'],
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DcfButtonComponent, ButtonLabelHost, ButtonHasPopupAliasHost, TranslateModule.forRoot()],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render button element', () => {
    const btn = fixture.nativeElement.querySelector('button');
    expect(btn).toBeTruthy();
  });

  it('should mirror the aria-label input onto the native button and anchor', () => {
    fixture.componentRef.setInput('ariaLabel', 'Close dialog');
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('button');
    expect(btn.getAttribute('aria-label')).toBe('Close dialog');

    fixture.componentRef.setInput('href', '/somewhere');
    fixture.detectChanges();
    const anchor = fixture.nativeElement.querySelector('a');
    expect(anchor.getAttribute('aria-label')).toBe('Close dialog');

    fixture.componentRef.setInput('ariaLabel', undefined);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('a').hasAttribute('aria-label')).toBe(false);
  });

  it('forwards and clears description IDs on native buttons and anchors', () => {
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.hasAttribute('aria-describedby')).toBe(false);
    fixture.componentRef.setInput('ariaDescribedBy', 'description');
    fixture.detectChanges();
    expect(button.getAttribute('aria-describedby')).toBe('description');
    fixture.componentRef.setInput('href', '/somewhere');
    fixture.detectChanges();
    const anchor = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;
    expect(anchor.getAttribute('aria-describedby')).toBe('description');
    fixture.componentRef.setInput('ariaDescribedBy', undefined);
    fixture.detectChanges();
    expect(anchor.hasAttribute('aria-describedby')).toBe(false);
  });

  it('forwards ariaPressed to the rendered native button and omits it by default or when cleared', () => {
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.hasAttribute('aria-pressed')).toBe(false);

    for (const value of [true, false, 'true', 'false', 'mixed'] as const) {
      fixture.componentRef.setInput('ariaPressed', value);
      fixture.detectChanges();
      expect(button.getAttribute('aria-pressed')).toBe(String(value));
    }

    fixture.componentRef.setInput('ariaPressed', undefined);
    fixture.detectChanges();
    expect(button.hasAttribute('aria-pressed')).toBe(false);
  });

  describe('accessibility', () => {
    it('forwards ariaHasPopup to the native button and anchor and omits it by default', () => {
      const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
      expect(button.hasAttribute('aria-haspopup')).toBe(false);

      for (const value of [true, false, 'menu', 'listbox', 'tree', 'grid', 'dialog'] as const) {
        fixture.componentRef.setInput('ariaHasPopup', value);
        fixture.detectChanges();
        expect(button.getAttribute('aria-haspopup')).toBe(String(value));
      }

      fixture.componentRef.setInput('ariaHasPopup', undefined);
      fixture.detectChanges();
      expect(button.hasAttribute('aria-haspopup')).toBe(false);

      fixture.componentRef.setInput('href', '/somewhere');
      fixture.componentRef.setInput('ariaHasPopup', 'menu');
      fixture.detectChanges();
      const anchor = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;
      expect(anchor.getAttribute('aria-haspopup')).toBe('menu');

      fixture.componentRef.setInput('ariaHasPopup', undefined);
      fixture.detectChanges();
      expect(anchor.hasAttribute('aria-haspopup')).toBe(false);
    });

    it('accepts the aria-haspopup binding alias', () => {
      const host = TestBed.createComponent(ButtonHasPopupAliasHost);
      host.detectChanges();
      expect(host.nativeElement.querySelector('button').getAttribute('aria-haspopup')).toBe('menu');
      host.destroy();
    });

    it('forwards ariaControls to the native button only when it is set', () => {
      const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
      expect(button.hasAttribute('aria-controls')).toBe(false);

      fixture.componentRef.setInput('ariaControls', 'controlled-panel');
      fixture.detectChanges();
      expect(button.getAttribute('aria-controls')).toBe('controlled-panel');

      fixture.componentRef.setInput('ariaControls', undefined);
      fixture.detectChanges();
      expect(button.hasAttribute('aria-controls')).toBe(false);
    });
  });

  it('forwards an optional tabIndex to the rendered native controls', () => {
    fixture.componentRef.setInput('tabIndex', -1);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('button').getAttribute('tabindex')).toBe('-1');

    fixture.componentRef.setInput('href', '/somewhere');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('a').getAttribute('tabindex')).toBe('-1');
  });

  it('uses caller classes as the complete presentation when unstyled', () => {
    fixture.componentRef.setInput('className', 'gantt-scale');
    fixture.componentRef.setInput('unstyled', true);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.className).toBe('gantt-scale');
    expect(button.disabled).toBe(false);
  });

  it('should apply primary variant classes by default', () => {
    const btn = fixture.nativeElement.querySelector('button');
    expect(btn.className).toContain('bg-primary-500');
  });

  it('keeps a focus ring with 3:1 contrast against gray-900 and gray-950 in dark mode', () => {
    const variables = readFileSync(join(process.cwd(), 'src/assets/theme/variables.scss'), 'utf8');
    const ring = variables.match(/\$dcf-color-primary-tint:\s*(#[0-9a-fA-F]{6})/)?.[1];
    expect(ring).toBeDefined();
    const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
    const gray = (name: 'gray-900' | 'gray-950'): string => {
      const value = coreCss.match(new RegExp(`--color-${name}:oklch\\(([\\d.]+)%\\s+([\\d.]+)\\s+([\\d.]+)\\)`));
      if (!value) throw new Error(`Missing --color-${name} in core.css`);
      const [, lightness, chroma, hue] = value;
      const L = Number(lightness) / 100;
      const C = Number(chroma);
      const radians = (Number(hue) * Math.PI) / 180;
      const a = C * Math.cos(radians);
      const b = C * Math.sin(radians);
      const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
      const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
      const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
      const channels = [
        4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
        -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
        -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
      ].map((value) => {
        const srgb = value <= 0.0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - 0.055;
        return Math.max(0, Math.min(255, Math.round(srgb * 255)));
      });
      return `#${channels.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
    };
    const luminance = (hex: string): number => {
      const values = [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255);
      const linear = values.map((value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
      return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
    };
    const contrast = (background: string): number => (luminance(ring!) + 0.05) / (luminance(background) + 0.05);
    expect(buttonTheme.base).toContain('dark:focus-visible:ring-primary-tint');
    expect(contrast(gray('gray-900'))).toBeGreaterThanOrEqual(3);
    expect(contrast(gray('gray-950'))).toBeGreaterThanOrEqual(3);
  });

  it('should apply outline fill classes', () => {
    fixture.componentRef.setInput('fill', 'outline');
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('button');
    expect(btn.className).toContain('border-primary-500');
  });

  it('keeps a round button the default square whatever the size', () => {
    expect(buttonTheme.shape.round).toContain('w-(--dcf-control-height)');
    expect(buttonTheme.shape.round).toContain('h-(--dcf-control-height)');
    const roundTokens = new Set(buttonTheme.shape.round.split(' '));
    for (const size of ['small', 'default', 'large'] as const) {
      fixture.componentRef.setInput('shape', 'round');
      fixture.componentRef.setInput('size', size);
      fixture.detectChanges();
      const classes = fixture.nativeElement.querySelector('button').classList;
      for (const className of buttonTheme.shape.round.split(' ')) {
        expect(classes.contains(className), `round slot token "${className}"`).toBe(true);
      }
      for (const className of buttonTheme.size[size].split(' ').filter((token) => token && !roundTokens.has(token))) {
        expect(
          classes.contains(className),
          `size "${size}" class "${className}" must not apply to a round button`
        ).toBe(false);
      }
    }
  });

  it('should apply small size classes', () => {
    fixture.componentRef.setInput('size', 'small');
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('button');
    for (const className of buttonTheme.size.small.split(/\s+/)) {
      expect(btn.classList).toContain(className);
    }
  });

  it('should apply full-width classes when expanded', () => {
    fixture.componentRef.setInput('expand', 'full');
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('button');
    expect(btn.className).toContain('w-full');
  });

  it('should apply disabled class when disabled', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('button');
    expect(btn.className).toContain('cursor-not-allowed');
  });

  it('should emit clickEvent on click when not disabled', () => {
    const spy = vi.fn();
    component.clickEvent.subscribe(spy);
    fixture.nativeElement.querySelector('button').click();
    expect(spy).toHaveBeenCalled();
  });

  it('should not emit clickEvent when disabled', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    const spy = vi.fn();
    component.clickEvent.subscribe(spy);
    fixture.nativeElement.querySelector('button').click();
    expect(spy).not.toHaveBeenCalled();
  });

  it('keeps disabled writable for model-route handlers', () => {
    component.disabled.set(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('button').disabled).toBe(true);
    component.disabled.set(false);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('button').disabled).toBe(false);
  });

  it.each(colorFillCases)('should render the theme classes for %s %s', (color, fill) => {
    fixture.componentRef.setInput('color', color);
    fixture.componentRef.setInput('fill', fill);
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('button');
    for (const className of buttonTheme.color[color][fill].split(/\s+/)) {
      expect(btn.classList).toContain(className);
    }
  });

  // the light text of each slot and the dark text added next to it: the ratios are computed in tokens.spec.ts
  const darkTextSlots: Array<[ElementColor, ElementFill, string, string]> = [
    ['primary', 'outline', 'text-primary-500', 'dark:text-primary-300'],
    ['primary', 'clear', 'text-primary-500', 'dark:text-primary-300'],
    ['secondary', 'outline', 'text-secondary-light-500', 'dark:text-secondary-light-400'],
    ['secondary', 'clear', 'text-secondary-light-500', 'dark:text-secondary-light-400'],
    ['tertiary', 'outline', 'text-cyan-600', 'dark:text-cyan-400'],
    ['tertiary', 'clear', 'text-cyan-600', 'dark:text-cyan-400'],
    ['success', 'outline', 'text-success-700', 'dark:text-success-500'],
    ['success', 'clear', 'text-success-700', 'dark:text-success-500'],
    ['warning', 'outline', 'text-warning-700', 'dark:text-warning-500'],
    ['warning', 'clear', 'text-warning-700', 'dark:text-warning-500'],
    ['info', 'outline', 'text-secondary-light-500', 'dark:text-secondary-light-400'],
    ['info', 'clear', 'text-secondary-light-500', 'dark:text-secondary-light-400'],
    ['error', 'outline', 'text-error-600', 'dark:text-error-400'],
    ['error', 'clear', 'text-error-600', 'dark:text-error-400'],
    ['danger', 'outline', 'text-error-600', 'dark:text-error-400'],
    ['danger', 'clear', 'text-error-600', 'dark:text-error-400'],
    ['medium', 'outline', 'text-gray-500', 'dark:text-gray-400'],
    ['medium', 'clear', 'text-gray-500', 'dark:text-gray-400'],
  ];

  it.each(darkTextSlots)(
    'names the AA dark text of the %s %s slot next to its light text (BUG-23-11-2026-06)',
    (color, fill, lightText, darkText) => {
      const slot = buttonTheme.color[color][fill].split(/\s+/);
      expect(slot).toContain(lightText);
      expect(slot).toContain(darkText);

      fixture.componentRef.setInput('color', color);
      fixture.componentRef.setInput('fill', fill);
      fixture.detectChanges();
      const btn = fixture.nativeElement.querySelector('button');
      expect(btn.classList.contains(lightText)).toBe(true);
      expect(btn.classList.contains(darkText)).toBe(true);
    }
  );

  it.each(['primary', 'default'] as const)('uses the AA dark text step for the %s light slot', (color) => {
    const slot = buttonTheme.color[color].light.split(/\s+/);
    expect(slot).toContain('dark:bg-primary-500/15');
    expect(slot).toContain('dark:text-primary-300');
    expect(slot).not.toContain('dark:text-primary-400');
  });

  it('provides >= 3:1 non-text UI boundary tokens on outline and dark-surface solid variants (BUG-08-12-2026-03)', () => {
    const boundaryCases: Array<[ElementColor, ElementFill, string[]]> = [
      ['primary', 'solid', ['border', 'border-transparent', 'bg-primary-500', 'dark:border-primary-300']],
      ['default', 'solid', ['border', 'border-transparent', 'bg-primary-500', 'dark:border-primary-300']],
      ['primary', 'outline', ['border', 'border-primary-500', 'dark:border-primary-300']],
      ['default', 'outline', ['border', 'border-gray-500', 'dark:border-gray-400']],
      ['light', 'outline', ['border', 'border-gray-500', 'dark:border-gray-400']],
      ['transparent', 'outline', ['border', 'border-gray-500', 'dark:border-gray-400']],
    ];

    for (const [color, fill, expectedTokens] of boundaryCases) {
      fixture.componentRef.setInput('color', color);
      fixture.componentRef.setInput('fill', fill);
      fixture.detectChanges();
      const btn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
      for (const token of expectedTokens) {
        expect(btn.classList.contains(token), `${color}.${fill} missing ${token}`).toBe(true);
      }
      expect(btn.classList.contains('dark:border-gray-700')).toBe(false);
    }
  });

  it.each(fills)('should resolve danger and error to the same classes for %s fill', (fill) => {
    expect(buttonTheme.color.danger).toBe(buttonTheme.color.error);
    expect(buttonTheme.color.danger[fill]).toBe(buttonTheme.color.error[fill]);
    fixture.componentRef.setInput('color', 'danger');
    fixture.componentRef.setInput('fill', fill);
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('button');
    for (const className of buttonTheme.color.danger[fill].split(/\s+/)) {
      expect(btn.classList).toContain(className);
    }
  });

  it.each(sizes)('should render the theme classes for the %s size', (size) => {
    fixture.componentRef.setInput('size', size);
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('button');
    for (const className of buttonTheme.size[size].split(/\s+/)) {
      expect(btn.classList).toContain(className);
    }
  });

  it.each(expands)('should render the theme classes for the %s expansion', (expand) => {
    fixture.componentRef.setInput('expand', expand);
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('button');
    for (const className of buttonTheme.expand[expand].split(/\s+/)) {
      expect(btn.classList).toContain(className);
    }
  });

  it.each(shapes)('should render the theme classes for the $themeKey shape', ({ input, themeKey }) => {
    fixture.componentRef.setInput('shape', input);
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('button');
    for (const className of buttonTheme.shape[themeKey].split(/\s+/)) {
      expect(btn.classList).toContain(className);
    }
  });

  it.each(weights)('should render the theme classes for the %s weight', (strong, weight) => {
    fixture.componentRef.setInput('strong', strong);
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('button');
    for (const className of buttonTheme.weight[weight].split(/\s+/)) {
      expect(btn.classList).toContain(className);
    }
  });

  it.each(interactions)('should render the theme classes for the %s interaction', (disabled, interaction) => {
    fixture.componentRef.setInput('disabled', disabled);
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('button');
    for (const className of buttonTheme.interaction[interaction].split(/\s+/)) {
      expect(btn.classList).toContain(className);
    }
  });

  describe('label input', () => {
    beforeEach(async () => {
      const translate = TestBed.inject(TranslateService);
      translate.setTranslation('en', { 'test.button.save': 'Save it' }, true);
      await firstValueFrom(translate.use('en'));
    });

    it.each([
      ['button', undefined],
      ['a', '/somewhere'],
    ])('renders the translated label and no projected content in the %s branch', (tag, href) => {
      const host = TestBed.createComponent(ButtonLabelHost);
      host.componentRef.setInput('label', 'test.button.save');
      host.componentRef.setInput('href', href);
      host.detectChanges();

      const el = host.nativeElement.querySelector(tag) as HTMLElement;
      expect(el).toBeTruthy();
      expect(el.textContent?.trim()).toBe('Save it');
      expect(host.nativeElement.querySelector('.dcf-projected')).toBeNull();
    });

    it('renders projected content when label is undefined in the button branch', () => {
      const host = TestBed.createComponent(ButtonLabelHost);
      host.detectChanges();

      const el = host.nativeElement.querySelector('button') as HTMLElement;
      expect(el.querySelector('.dcf-projected')?.textContent).toBe('Projected');
    });

    it('renders projected content when label is undefined in the anchor branch', () => {
      const host = TestBed.createComponent(ButtonLabelHost);
      host.componentRef.setInput('href', '/somewhere');
      host.detectChanges();

      const anchor = host.nativeElement.querySelector('a') as HTMLElement;
      expect(anchor.querySelector('.dcf-projected')?.textContent).toBe('Projected');
    });

    it('falls back to the translated label for aria-label', () => {
      fixture.componentRef.setInput('label', 'test.button.save');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('button').getAttribute('aria-label')).toBe('Save it');

      fixture.componentRef.setInput('href', '/somewhere');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('a').getAttribute('aria-label')).toBe('Save it');
    });

    it('prefers an explicit aria-label over the translated label', () => {
      fixture.componentRef.setInput('label', 'test.button.save');
      fixture.componentRef.setInput('ariaLabel', 'Explicit name');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('button').getAttribute('aria-label')).toBe('Explicit name');

      fixture.componentRef.setInput('href', '/somewhere');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('a').getAttribute('aria-label')).toBe('Explicit name');
    });

    it('translates an ariaLabel locale key and keeps raw ariaLabel text unchanged', () => {
      fixture.componentRef.setInput('ariaLabel', 'test.button.save');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('button').getAttribute('aria-label')).toBe('Save it');

      fixture.componentRef.setInput('href', '/somewhere');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('a').getAttribute('aria-label')).toBe('Save it');

      fixture.componentRef.setInput('ariaLabel', 'Close dialog');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('a').getAttribute('aria-label')).toBe('Close dialog');
    });

    it('keeps the raw ariaLabel when the translation resolves empty', () => {
      const translate = TestBed.inject(TranslateService);
      translate.setTranslation('en', { 'test.button.save': 'Save it', 'Close dialog': '' }, true);
      fixture.componentRef.setInput('ariaLabel', 'Close dialog');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('button').getAttribute('aria-label')).toBe('Close dialog');

      fixture.componentRef.setInput('href', '/somewhere');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('a').getAttribute('aria-label')).toBe('Close dialog');
    });

    it('renders no aria-label attribute when neither aria-label nor label is set', () => {
      expect(fixture.nativeElement.querySelector('button').hasAttribute('aria-label')).toBe(false);

      fixture.componentRef.setInput('href', '/somewhere');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('a').hasAttribute('aria-label')).toBe(false);
    });
  });

  describe('anchor hardening', () => {
    it('DcfButtonComponent adds a safe rel for target _blank', () => {
      fixture.componentRef.setInput('href', 'https://example.com');
      fixture.componentRef.setInput('target', '_blank');
      fixture.detectChanges();
      const anchor = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;
      const rel = anchor.getAttribute('rel')!.split(/\s+/);
      expect(rel).toContain('noopener');
      expect(rel).toContain('noreferrer');

      fixture.componentRef.setInput('rel', 'noopener external');
      fixture.detectChanges();
      const merged = anchor.getAttribute('rel')!.split(/\s+/);
      expect(merged).toEqual(['noopener', 'external', 'noreferrer']);
      expect(new Set(merged).size).toBe(merged.length);
    });

    it('DcfButtonComponent blocks a disabled anchor', () => {
      fixture.componentRef.setInput('href', 'https://example.com');
      fixture.componentRef.setInput('disabled', true);
      const emitted: Event[] = [];
      component.clickEvent.subscribe((event) => emitted.push(event));
      fixture.detectChanges();
      const anchor = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;
      expect(anchor.getAttribute('tabindex')).toBe('-1');
      expect(anchor.getAttribute('aria-disabled')).toBe('true');
      const event = new MouseEvent('click', { bubbles: true, cancelable: true });
      anchor.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(true);
      expect(emitted).toHaveLength(0);
    });

    it('DcfButtonComponent native button unchanged', () => {
      const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
      expect(fixture.nativeElement.querySelector('a')).toBeNull();
      expect(button.hasAttribute('tabindex')).toBe(false);
      for (const token of buttonTheme.base.split(/\s+/).filter(Boolean))
        expect(button.classList.contains(token)).toBe(true);
      expect(button.type).toBe('button');
    });
  });

  describe('flex input', () => {
    const flexCases: Array<[ButtonFlex, string]> = [
      ['start', 'dcf-flex dcf-flex-left'],
      ['center', 'dcf-flex dcf-flex-center'],
      ['end', 'dcf-flex dcf-flex-right'],
    ];

    it('defaults to none and adds no flex utility classes', () => {
      expect(component.flex()).toBe('none');
      expect(buttonTheme.flex.none).toBe('');
      const classes = (fixture.nativeElement.querySelector('button') as HTMLElement).classList;
      expect(Array.from(classes).filter((name) => name.startsWith('dcf-flex'))).toEqual([]);
    });

    it('maps each flex value through buttonTheme.flex', () => {
      expect(buttonTheme.flex.start).toBe('dcf-flex dcf-flex-left');
      expect(buttonTheme.flex.center).toBe('dcf-flex dcf-flex-center');
      expect(buttonTheme.flex.end).toBe('dcf-flex dcf-flex-right');
    });

    it.each(flexCases)('renders the %s flex classes on the native button', (flex, classes) => {
      fixture.componentRef.setInput('flex', flex);
      fixture.detectChanges();
      const btn = fixture.nativeElement.querySelector('button') as HTMLElement;
      for (const token of classes.split(' ')) {
        expect(btn.classList.contains(token), `missing ${token}`).toBe(true);
      }
    });
  });

  it('DcfButtonComponent theme input overrides every theme slot', () => {
    expectThemeOverrideRendered(fixture);
  });
});
