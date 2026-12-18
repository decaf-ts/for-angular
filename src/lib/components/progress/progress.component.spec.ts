import { isSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgxMediaService } from '../../services/media/media.service';
import { WindowColorSchemes } from '../../shared/constants';
import { DcfProgressComponent } from './progress.component';
import type { IProgressPaletteEntry, ProgressLabelPosition, ProgressSize } from './theme';
import { progressSizes, progressTheme } from './theme';

describe('DcfProgressComponent', () => {
  let fixture: ComponentFixture<DcfProgressComponent>;
  let component: DcfProgressComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DcfProgressComponent] }).compileComponents();
    fixture = TestBed.createComponent(DcfProgressComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function progressbar(): HTMLElement {
    return fixture.nativeElement.querySelector('[role="progressbar"]') as HTMLElement;
  }

  function fill(): HTMLElement {
    return fixture.nativeElement.querySelector('[aria-hidden="true"]') as HTMLElement;
  }

  function expectSlotRendered(classes: string): void {
    const tokens = classes.split(' ').filter(Boolean);
    const elements = Array.from(fixture.nativeElement.querySelectorAll('*')) as HTMLElement[];
    const element = elements.find((candidate) => tokens.every((token) => candidate.classList.contains(token)));
    expect(element, `slot not rendered: "${classes}"`).toBeTruthy();
    for (const token of tokens) expect(element?.classList.contains(token)).toBe(true);
  }

  function setInputs(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  }

  function percentLabelText(): string | undefined {
    const labels = Array.from(fixture.nativeElement.querySelectorAll('span')) as HTMLElement[];
    return labels.find((span) => span.textContent?.includes('%'))?.textContent?.trim() ?? undefined;
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('accessibility', () => {
    it('exposes the progressbar role with min, max and now when determinate', () => {
      setInputs({ value: 5, max: 10 });

      expect(progressbar().getAttribute('aria-valuemin')).toBe('0');
      expect(progressbar().getAttribute('aria-valuemax')).toBe('10');
      expect(progressbar().getAttribute('aria-valuenow')).toBe('5');
      expect(progressbar().getAttribute('role')).toBe('progressbar');
    });

    it('omits aria-valuenow and aria-valuetext when indeterminate', () => {
      setInputs({ indeterminate: true });
      expect(progressbar().hasAttribute('aria-valuenow')).toBe(false);
      expect(progressbar().hasAttribute('aria-valuetext')).toBe(false);
    });

    it('exposes the rounded percent as aria-valuetext when determinate', () => {
      setInputs({ value: 5, max: 10 });
      expect(progressbar().getAttribute('aria-valuetext')).toBe('50%');

      setInputs({ value: 49.4, max: 100 });
      expect(progressbar().getAttribute('aria-valuetext')).toBe('49%');
    });

    it('names the progressbar from ariaLabel or ariaLabelledBy', () => {
      fixture.componentRef.setInput('ariaLabel', 'Upload progress');
      fixture.detectChanges();
      expect(progressbar().getAttribute('aria-label')).toBe('Upload progress');

      fixture.componentRef.setInput('ariaLabel', undefined);
      fixture.componentRef.setInput('ariaLabelledBy', 'progress-heading');
      const heading = document.createElement('span');
      heading.id = 'progress-heading';
      document.body.append(heading);
      fixture.detectChanges();
      expect(progressbar().getAttribute('aria-labelledby')).toBe('progress-heading');
      expect(progressbar().hasAttribute('aria-label')).toBe(false);
      expect(document.getElementById(progressbar().getAttribute('aria-labelledby')!)).toBe(heading);
      heading.remove();
    });
  });

  describe('value', () => {
    it('clamps the value into the range and ignores a non numeric value', () => {
      setInputs({ max: 10, value: 15 });
      expect(progressbar().getAttribute('aria-valuenow')).toBe('10');
      expect(fill().style.width).toBe('100%');

      setInputs({ value: -2 });
      expect(progressbar().getAttribute('aria-valuenow')).toBe('0');

      setInputs({ value: 'invalid' });
      expect(progressbar().getAttribute('aria-valuenow')).toBe('0');
    });
  });

  describe('label position', () => {
    it('renders the percent at the end of the bar row when outside', () => {
      setInputs({ labelPosition: 'outside', value: 40, max: 100 });
      expect(percentLabelText()).toBe('40%');
      expectSlotRendered(progressTheme.percentLabel);
      expect(progressbar().querySelector('span')).toBeNull();

      setInputs({ value: 7, max: 10 });
      expect(percentLabelText()).toBe('70%');

      setInputs({ value: 30, max: 100 });
      expect(percentLabelText()).toBe('30%');
    });

    it('renders the percent centered inside the fill when inside', () => {
      setInputs({ labelPosition: 'inside', gradient: true, value: 40, max: 100 });
      const inner = fill().querySelector('span') as HTMLElement;
      expect(inner).toBeTruthy();
      expect(inner.textContent?.trim()).toBe('40%');
      expect(inner.classList.contains('text-white')).toBe(true);
      expect(fill().classList.contains('bg-linear-to-r')).toBe(true);
    });

    it('renders no percent in either position when indeterminate', () => {
      setInputs({ labelPosition: 'outside', indeterminate: true, value: 40 });
      expect(percentLabelText()).toBeUndefined();

      setInputs({ labelPosition: 'inside' });
      expect(percentLabelText()).toBeUndefined();
    });

    it('keeps the visible label above the bar for every position', () => {
      for (const position of ['above', 'outside', 'inside'] as ProgressLabelPosition[]) {
        setInputs({ labelPosition: position, label: 'Upload progress', value: 40 });
        expect(fixture.nativeElement.querySelector('span')?.textContent).toBe('Upload progress');
      }
    });
  });

  describe('size', () => {
    it('maps every size to its track height', () => {
      for (const size of Object.keys(progressSizes) as ProgressSize[]) {
        setInputs({ size });
        expect(progressbar().classList.contains(progressSizes[size]), `size ${size} missing ${progressSizes[size]}`).toBe(
          true
        );
      }
    });

    it('defaults to the historical h-2 height', () => {
      expect(progressSizes.default).toBe('h-2');
      expect(progressbar().classList.contains('h-2')).toBe(true);
    });

    it('falls back to the default height for an unknown runtime size', () => {
      setInputs({ size: 'huge' });
      expect(progressbar().classList.contains('h-2')).toBe(true);
    });
  });

  describe('gradient', () => {
    it('renders the gradient slot only when enabled', () => {
      expectSlotRendered(`${progressTheme.fill} ${progressTheme.fillColor}`);
      expect(fill().classList.contains('bg-linear-to-r')).toBe(false);

      setInputs({ gradient: true });
      expect(fill().classList.contains('bg-linear-to-r')).toBe(true);
      expect(fill().classList.contains('from-primary-500')).toBe(true);
      expect(fill().classList.contains('to-primary-700')).toBe(true);
      expect(fill().classList.contains('bg-primary-500')).toBe(false);
    });
  });

  describe('palette', () => {
    function palette(entries: IProgressPaletteEntry[]): void {
      setInputs({ palette: entries, value: 40, max: 100 });
    }

    it('matches every operator at its boundary against the rounded percent', () => {
      setInputs({ value: 49, max: 100 });

      fixture.componentRef.setInput('palette', [{ rule: '< 50', color: 'bg-error-500' }]);
      fixture.detectChanges();
      expect(fill().classList.contains('bg-error-500')).toBe(true);

      fixture.componentRef.setInput('palette', [{ rule: '> 48', color: 'bg-error-500' }]);
      fixture.detectChanges();
      expect(fill().classList.contains('bg-error-500')).toBe(true);

      fixture.componentRef.setInput('palette', [{ rule: '<= 49', color: 'bg-error-500' }]);
      fixture.detectChanges();
      expect(fill().classList.contains('bg-error-500')).toBe(true);

      fixture.componentRef.setInput('palette', [{ rule: '>= 49', color: 'bg-error-500' }]);
      fixture.detectChanges();
      expect(fill().classList.contains('bg-error-500')).toBe(true);

      fixture.componentRef.setInput('palette', [{ rule: '> 49.5', color: 'bg-error-500' }]);
      fixture.detectChanges();
      expect(fill().classList.contains('bg-error-500')).toBe(false);
    });

    it('compares against the rounded percent, not the raw ratio', () => {
      setInputs({ value: 49.6, max: 100, palette: [{ rule: '< 50', color: 'bg-error-500' }] });
      expect(fill().classList.contains('bg-error-500')).toBe(false);

      setInputs({ value: 49.4, max: 100, palette: [{ rule: '< 50', color: 'bg-error-500' }] });
      expect(fill().classList.contains('bg-error-500')).toBe(true);
    });

    it('lets the first matching entry in declaration order win', () => {
      palette([
        { rule: '< 80', color: 'bg-error-500' },
        { rule: '<= 100', color: 'bg-success-500' },
      ]);
      expect(fill().classList.contains('bg-error-500')).toBe(true);
      expect(fill().classList.contains('bg-success-500')).toBe(false);
    });

    it('skips an unparsable rule without throwing and keeps evaluating later entries', () => {
      palette([
        { rule: 'below 50', color: 'bg-error-500' },
        { rule: '', color: 'bg-error-500' },
        { rule: '>= 10', color: 'bg-success-500' },
      ]);
      expect(fill().classList.contains('bg-success-500')).toBe(true);
    });

    it('skips an entry with an empty colour so the fill always keeps a colour', () => {
      palette([{ rule: '>= 10', color: '   ' }]);
      expect(fill().classList.contains('bg-primary-500')).toBe(true);
    });

    it('keeps the default fill when the palette is empty or nothing matches', () => {
      palette([]);
      expect(fill().classList.contains('bg-primary-500')).toBe(true);

      palette([{ rule: '> 90', color: 'bg-error-500' }]);
      expect(fill().classList.contains('bg-primary-500')).toBe(true);
    });

    it('applies a hex colour inline and no colour class or gradient', () => {
      setInputs({ gradient: true, value: 40, max: 100, palette: [{ rule: '>= 10', color: '#dc2626' }] });
      expect(fill().style.backgroundColor).toBe('rgb(220, 38, 38)');
      expect(fill().classList.contains('bg-primary-500')).toBe(false);
      expect(fill().classList.contains('bg-linear-to-r')).toBe(false);
      expect(fill().classList.contains('bg-error-500')).toBe(false);

      setInputs({ palette: [{ rule: '>= 10', color: '#f00' }] });
      expect(fill().style.backgroundColor).toBe('rgb(255, 0, 0)');
    });

    it('applies a non hex colour as class tokens and drops the default and gradient', () => {
      setInputs({ gradient: true, value: 40, max: 100, palette: [{ rule: '>= 10', color: 'bg-error-500' }] });
      expect(fill().classList.contains('bg-error-500')).toBe(true);
      expect(fill().classList.contains('bg-primary-500')).toBe(false);
      expect(fill().classList.contains('bg-linear-to-r')).toBe(false);
      expect(fill().style.backgroundColor).toBe('');
    });

    it('leaves indeterminate progress untouched', () => {
      setInputs({
        indeterminate: true,
        value: 10,
        palette: [{ rule: '>= 5', color: 'bg-error-500' }],
      });
      expect(fill().classList.contains('animate-pulse')).toBe(true);
      expect(fill().classList.contains('bg-error-500')).toBe(false);
      expectSlotRendered(progressTheme.indeterminate);
    });
  });

  describe('contract', () => {
    it('exposes the inputs as signals and the IDecafComponent members', () => {
      for (const value of [
        component.value,
        component.max,
        component.indeterminate,
        component.label,
        component.gradient,
        component.palette,
        component.labelPosition,
        component.size,
        component.ariaLabel,
        component.ariaLabelledBy,
        component.className,
        component.enableDarkMode,
        component.uid,
        component.locale,
        component.refreshing,
      ]) {
        expect(isSignal(value)).toBe(true);
      }
      expect(isSignal(component.elementClass)).toBe(true);
    });

    it('renders every theme slot and every union key with its fallback', () => {
      setInputs({ label: 'Upload progress' });
      expect(fixture.nativeElement.querySelector('span')?.textContent).toBe('Upload progress');
      expectSlotRendered(progressTheme.base);
      expectSlotRendered(progressTheme.label);
      expectSlotRendered(progressTheme.row);
      expectSlotRendered(progressTheme.track);
      expectSlotRendered(progressTheme.fill);
      expectSlotRendered(progressTheme.fillColor);

      setInputs({ gradient: true });
      expectSlotRendered(progressTheme.gradient);

      setInputs({ gradient: false, labelPosition: 'outside' });
      expectSlotRendered(progressTheme.percentLabel);

      setInputs({ labelPosition: 'inside' });
      expectSlotRendered(progressTheme.innerLabel);

      setInputs({ labelPosition: 'above', indeterminate: true });
      expectSlotRendered(progressTheme.indeterminate);
    });

    it('is exported from the components and public API barrels', async () => {
      const components = await import('../index');
      const publicApis = await import('../../public-apis');
      expect(components.DcfProgressComponent).toBe(DcfProgressComponent);
      expect(publicApis.DcfProgressComponent).toBe(DcfProgressComponent);
    });
  });

  describe('dark mode', () => {
    it('receives the dark palette class and ignores it when enableDarkMode is false', () => {
      const mediaService = TestBed.inject(NgxMediaService);
      const host = fixture.nativeElement as HTMLElement;
      mediaService.setColorScheme(WindowColorSchemes.light);
      fixture.detectChanges();
      expect(host.classList.contains('dcf-palette-dark')).toBe(false);

      fixture.componentRef.setInput('enableDarkMode', false);
      mediaService.setColorScheme(WindowColorSchemes.dark);
      fixture.detectChanges();
      expect(host.classList.contains('dcf-palette-dark')).toBe(false);

      fixture.componentRef.setInput('enableDarkMode', true);
      fixture.detectChanges();
      expect(host.classList.contains('dcf-palette-dark')).toBe(true);
    });
  });

  it('DcfProgressComponent theme input overrides every theme slot one level deep', () => {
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
