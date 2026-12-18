import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DcfBadgeComponent } from './badge.component';
import { badgeTheme, type BadgeColor } from './theme';

describe('DcfBadgeComponent', () => {
  let fixture: ComponentFixture<DcfBadgeComponent>;
  let component: DcfBadgeComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DcfBadgeComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfBadgeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should omit aria-live when no live region is requested', () => {
    expect(fixture.nativeElement.querySelector('span').hasAttribute('aria-live')).toBe(false);
  });

  it('should set aria-live when a live region is requested', () => {
    fixture.componentRef.setInput('ariaLive', 'polite');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('span').getAttribute('aria-live')).toBe('polite');
  });

  it('should apply light primary classes by default', () => {
    const span = fixture.nativeElement.querySelector('span');
    expect(span.className).toContain('bg-primary-50');
  });

  it('should apply solid primary classes', () => {
    fixture.componentRef.setInput('fill', 'solid');
    fixture.detectChanges();
    const span = fixture.nativeElement.querySelector('span');
    expect(span.className).toContain('bg-primary-500');
  });

  it('should apply outline primary classes', () => {
    fixture.componentRef.setInput('fill', 'outline');
    fixture.detectChanges();
    const span = fixture.nativeElement.querySelector('span');
    expect(span.className).toContain('border-primary-500');
    expect(span.className).toContain('bg-transparent');
  });

  it('should apply success color', () => {
    fixture.componentRef.setInput('color', 'success');
    fixture.detectChanges();
    const span = fixture.nativeElement.querySelector('span');
    expect(span.className).toContain('text-success-700');
  });

  it('should apply small size class', () => {
    fixture.componentRef.setInput('size', 'small');
    fixture.detectChanges();
    const span = fixture.nativeElement.querySelector('span');
    expect(span.className).toContain('text-theme-xs');
  });

  it('should apply default size class by default', () => {
    const span = fixture.nativeElement.querySelector('span');
    expect(span.className).toContain('text-sm');
  });

  it('should apply large size class', () => {
    fixture.componentRef.setInput('size', 'large');
    fixture.detectChanges();
    const span = fixture.nativeElement.querySelector('span');
    expect(span.className).toContain('text-base');
  });

  it('should apply the circled shape by default', () => {
    const span = fixture.nativeElement.querySelector('span');
    expect(span.className).toContain('rounded-full');
  });

  it('should apply the rounded shape class', () => {
    fixture.componentRef.setInput('shape', 'rounded');
    fixture.detectChanges();
    const span = fixture.nativeElement.querySelector('span');
    expect(span.className).toContain('rounded-lg');
    expect(span.className).not.toContain('rounded-full');
  });

  it('should append the className input after the generated classes', () => {
    fixture.componentRef.setInput('className', 'shrink-0 tabular-nums');
    fixture.detectChanges();
    const wrapper = fixture.nativeElement.querySelector('div');
    expect(wrapper.classList.contains('shrink-0')).toBe(true);
    expect(wrapper.classList.contains('tabular-nums')).toBe(true);
    const badge = fixture.nativeElement.querySelector('span');
    for (const token of badgeTheme.base.split(' ')) expect(badge.classList.contains(token), token).toBe(true);
  });

  it('should add no extra token when className is empty', () => {
    const span = fixture.nativeElement.querySelector('span');
    const expected = `${badgeTheme.base} ${badgeTheme.shape.circled} ${badgeTheme.size.default} ${badgeTheme.color.light.primary}`;
    expect(span.classList.length).toBe(expected.split(' ').length);
  });

  it('should apply caller classes to the outer wrapper', () => {
    fixture.componentRef.setInput('className', 'flex');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('div').classList.contains('flex')).toBe(true);
  });

  describe('badgeTheme contract', () => {
    const fills = ['clear', 'outline', 'light', 'solid'] as const;
    const colors = ['primary', 'success', 'error', 'warning', 'info', 'light', 'dark'] as const;

    it('should include every theme base class on the rendered badge', () => {
      fixture.detectChanges();
      const span = fixture.nativeElement.querySelector('span');
      for (const token of badgeTheme.base.split(' ')) {
        expect(span.className).toContain(token);
      }
    });

    it('should resolve every fill and color pair from the theme color map', () => {
      for (const fill of fills) {
        for (const color of colors) {
          fixture.componentRef.setInput('fill', fill);
          fixture.componentRef.setInput('color', color);
          fixture.detectChanges();
          const span = fixture.nativeElement.querySelector('span');
          for (const token of badgeTheme.color[fill][color].split(' ')) {
            expect(span.className).toContain(token);
          }
        }
      }
    });

    it('names the AA dark text of every clear and outline color that fails without it (BUG-23-11-2026-06)', () => {
      const darkText: Partial<Record<BadgeColor, string>> = {
        primary: 'dark:text-primary-300',
        success: 'dark:text-success-600',
        error: 'dark:text-error-400',
        warning: 'dark:text-warning-600',
        info: 'dark:text-secondary-light-400',
      };

      for (const fill of ['clear', 'outline'] as const) {
        for (const [color, token] of Object.entries(darkText) as [BadgeColor, string][]) {
          expect(badgeTheme.color[fill][color].split(' '), `${fill} ${color}`).toContain(token);
          fixture.componentRef.setInput('fill', fill);
          fixture.componentRef.setInput('color', color);
          fixture.detectChanges();
          const span = fixture.nativeElement.querySelector('span');
          expect(span.classList.contains(token), `${fill} ${color}`).toBe(true);
        }
      }
    });

    it('keeps the light palette text and gives the light primary fill the dark text that passes AA (BUG-23-11-2026-06)', () => {
      // the dark text is added next to the light text, which keeps its own pairing
      expect(badgeTheme.color.clear.primary).toBe('bg-transparent text-primary-500 dark:text-primary-300');
      // primary-400 falls below 4.5:1 over the primary tint of the dark palette
      expect(badgeTheme.color.light.primary.split(' ')).toContain('dark:text-primary-300');
      expect(badgeTheme.color.light.primary.split(' ')).not.toContain('dark:text-primary-400');

      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('span').classList.contains('dark:text-primary-300')).toBe(true);
    });

    it('should resolve the size classes from the theme for every size', () => {
      for (const size of ['small', 'default', 'large'] as const) {
        fixture.componentRef.setInput('size', size);
        fixture.detectChanges();
        const span = fixture.nativeElement.querySelector('span');
        expect(span.className).toContain(badgeTheme.size[size]);
      }
    });

    it('should resolve the shape classes from the theme for every shape', () => {
      for (const shape of ['circled', 'rounded'] as const) {
        fixture.componentRef.setInput('shape', shape);
        fixture.detectChanges();
        const span = fixture.nativeElement.querySelector('span');
        for (const token of badgeTheme.shape[shape].split(' ')) {
          expect(span.classList.contains(token), token).toBe(true);
        }
      }
    });

    it('uses WCAG 2.2 AA contrast tokens for light and solid badge variants in both palettes (BUG-08-12-2026-03)', () => {
      const expectedTokens: Array<['light' | 'solid', BadgeColor, string[]]> = [
        ['light', 'success', ['bg-success-50', 'text-success-700', 'dark:bg-success-500/15', 'dark:text-success-500']],
        ['light', 'warning', ['bg-warning-50', 'text-warning-700', 'dark:bg-warning-500/15', 'dark:text-warning-400']],
        ['solid', 'success', ['bg-success-700', 'text-white', 'dark:text-white']],
        ['solid', 'error', ['bg-error-600', 'text-white', 'dark:text-white']],
        ['solid', 'warning', ['bg-warning-500', 'text-gray-900', 'dark:text-gray-900']],
        ['solid', 'light', ['bg-gray-200', 'text-gray-800', 'dark:bg-white/10', 'dark:text-white']],
      ];

      for (const [fill, color, tokens] of expectedTokens) {
        fixture.componentRef.setInput('fill', fill);
        fixture.componentRef.setInput('color', color);
        fixture.detectChanges();
        const span = fixture.nativeElement.querySelector('span') as HTMLElement;
        for (const token of tokens) {
          expect(span.classList.contains(token), `${fill}.${color} missing ${token}`).toBe(true);
        }
      }
    });
  });

  it('DcfBadgeComponent theme input overrides every theme slot one level deep', () => {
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
