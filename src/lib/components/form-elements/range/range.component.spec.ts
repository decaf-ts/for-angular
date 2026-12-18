import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { WindowColorSchemes } from '../../../shared';
import { DCF_CRUD_FIELD_HOST } from '../../../shared/tokens';
import { NgxMediaService } from '../../../services/media/media.service';
import { labelTheme } from '../label/theme';
import { DcfRangeComponent } from './range.component';
import { rangeTheme, type RangeSize } from './theme';

describe('DcfRangeComponent', () => {
  let fixture: ComponentFixture<DcfRangeComponent>;
  let component: DcfRangeComponent;
  const originalDarkMode = document.documentElement.classList.contains('dcf-palette-dark');

  beforeEach(async () => {
    document.documentElement.classList.remove('dcf-palette-dark');
    await TestBed.configureTestingModule({
      providers: [provideRouter([])],
      imports: [DcfRangeComponent, TranslateModule.forRoot()],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfRangeComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('name', 'volume');
    TestBed.inject(NgxMediaService).setColorScheme(WindowColorSchemes.light);
    fixture.detectChanges();
  });

  afterAll(() => {
    document.documentElement.classList.toggle('dcf-palette-dark', originalDarkMode);
  });

  it('renders a native range input with the translated fallback accessible name', () => {
    const input = rangeInput();
    expect(input.type).toBe('range');
    expect(input.id).toBe(component.inputId());
    expect(input.getAttribute('aria-label')).toBe('component.range.aria_label');
  });

  it('associates the translated label with the native input', () => {
    fixture.componentRef.setInput('label', 'Volume');
    fixture.detectChanges();
    const input = rangeInput();
    const label = fixture.nativeElement.querySelector('label') as HTMLLabelElement;
    expect(input.id).toBeTruthy();
    expect(label.htmlFor).toBe(input.id);
    expect(input.hasAttribute('aria-label')).toBe(false);
  });

  it('renders its own inline label with the label theme slot and the required mark', () => {
    fixture.componentRef.setInput('label', 'Volume');
    fixture.componentRef.setInput('required', true);
    fixture.detectChanges();
    const label = fixture.nativeElement.querySelector('label') as HTMLLabelElement;
    const mark = label.querySelector('span') as HTMLSpanElement;

    expect(fixture.nativeElement.querySelector('ngx-decaf-label')).toBeNull();
    expect(rangeTheme.label.split(' ').filter((c) => !label.classList.contains(c))).toEqual([]);
    expect(labelTheme.requiredMark.split(' ').filter((c) => !mark.classList.contains(c))).toEqual([]);
    expect(mark.textContent).toBe('*');
    expect(mark.getAttribute('aria-hidden')).toBe('true');
  });

  it('renders the size theme slot for every supported size', () => {
    (Object.keys(rangeTheme.size) as RangeSize[]).forEach((size) => {
      fixture.componentRef.setInput('size', size);
      fixture.detectChanges();
      const expectedClasses = rangeTheme.size[size].split(' ');
      expect(expectedClasses.every((className) => rangeInput().classList.contains(className))).toBe(true);
    });
  });

  it('renders native disabled semantics and the disabled theme slot', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    const input = rangeInput();
    expect(input.disabled).toBe(true);
    expect(rangeTheme.disabled.split(' ').every((className) => input.classList.contains(className))).toBe(true);
  });

  it('renders the keyboard focus indicator from the theme slot', () => {
    const input = rangeInput();
    expect(rangeTheme.focus.split(' ').every((className) => input.classList.contains(className))).toBe(true);
    input.focus();
    fixture.detectChanges();
    expect(input.className).toContain('focus-visible:outline-2');
    expect(input.className).toContain('focus-visible:outline-primary-shade');
    expect(input.className).toContain('dark:focus-visible:outline-primary-tint');
  });

  it('reflects model value and range constraints in the native input', () => {
    fixture.componentRef.setInput('min', 10);
    fixture.componentRef.setInput('max', 90);
    fixture.componentRef.setInput('step', 5);
    fixture.componentRef.setInput('value', 35);
    fixture.detectChanges();
    expect(rangeInput().value).toBe('35');
    expect(rangeInput().getAttribute('aria-valuenow')).toBe('35');
    expect(rangeInput().min).toBe('10');
    expect(rangeInput().max).toBe('90');
    expect(rangeInput().step).toBe('5');
  });

  it('renders and clears the linked error alert, keeping the helper described, without dangling ids', () => {
    const ctrl = new FormControl('', { validators: Validators.required });
    fixture.componentRef.setInput('formControl', ctrl);
    fixture.componentRef.setInput('hint', 'Choose a valid volume');
    ctrl.markAsTouched();
    fixture.detectChanges();

    const input = rangeInput();
    const alert = fixture.nativeElement.querySelector('ngx-decaf-field-error [role="alert"]') as HTMLElement;
    expect(alert).toBeTruthy();
    expect(alert.id).toBe(component.errorDomId());
    // real validation message: never a fallback to the helper text
    expect(alert.textContent).toContain('required');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(`${component.errorDomId()} ${component.helperDomId()}`);
    expect(fixture.nativeElement.querySelector(`#${component.errorDomId()}`)).toBe(alert);
    expect(fixture.nativeElement.querySelector(`#${component.helperDomId()}`)).toBeTruthy();

    ctrl.setValue('4');
    fixture.componentRef.setInput('error', false);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('ngx-decaf-field-error')).toBeNull();
    expect(input.getAttribute('aria-invalid')).toBeNull();
    expect(input.getAttribute('aria-describedby')).toBe(component.helperDomId());
    expect(fixture.nativeElement.querySelector(`#${component.errorDomId()}`)).toBeNull();
  });

  it('updates the number model and emits inputEvent and changeEvent', () => {
    let inputDetail: { value: string } | undefined;
    let changeDetail: { value: string } | undefined;
    component.inputEvent.subscribe((event) => (inputDetail = event as { value: string }));
    component.changeEvent.subscribe((event) => (changeDetail = event as { value: string }));

    const input = rangeInput();
    input.value = '64';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(component.value()).toBe(64);
    expect(inputDetail?.value).toBe('64');
    expect(input.getAttribute('aria-valuenow')).toBe('64');

    input.dispatchEvent(new Event('change'));
    expect(changeDetail?.value).toBe('64');
  });

  it('uses dark palette track classes and reacts when the dark palette is toggled', () => {
    const mediaService = TestBed.inject(NgxMediaService);
    const input = rangeInput();
    mediaService.setColorScheme(WindowColorSchemes.light);
    fixture.detectChanges();
    expect(input.classList.contains('dark:bg-gray-700')).toBe(true);
    expect(input.classList.contains('dcf-palette-dark')).toBe(false);
    mediaService.setColorScheme(WindowColorSchemes.dark);
    fixture.detectChanges();
    expect(input.classList.contains('dcf-palette-dark')).toBe(true);
    mediaService.setColorScheme(WindowColorSchemes.light);
  });

  it('paints the filled track up to the thumb and drops the fill when disabled', () => {
    const input = rangeInput();
    fixture.componentRef.setInput('value', 35);
    fixture.detectChanges();
    expect(input.style.getPropertyValue('--dcf-range-fill')).toBe('35%');

    fixture.componentRef.setInput('value', 150);
    fixture.detectChanges();
    expect(input.style.getPropertyValue('--dcf-range-fill')).toBe('100%');

    fixture.componentRef.setInput('value', -5);
    fixture.detectChanges();
    expect(input.style.getPropertyValue('--dcf-range-fill')).toBe('0%');

    fixture.componentRef.setInput('disabled', true);
    fixture.componentRef.setInput('value', 80);
    fixture.detectChanges();
    expect(input.style.getPropertyValue('--dcf-range-fill')).toBe('0%');
  });

  it('paints the browser-default midpoint fill while no value exists yet (untouched CREATE)', () => {
    // The renderer hydrates `value` with the record property (undefined on an empty CREATE):
    // the browser sanitizes the invalid DOM value to the range midpoint, so the painted fill
    // and aria-valuenow must report that same midpoint until the first interaction.
    fixture.componentRef.setInput('value', undefined);
    fixture.detectChanges();
    const input = rangeInput();
    expect(input.style.getPropertyValue('--dcf-range-fill')).toBe('50%');
    expect(input.getAttribute('aria-valuenow')).toBe('50');

    input.value = '20';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(input.style.getPropertyValue('--dcf-range-fill')).toBe('20%');
    expect(input.getAttribute('aria-valuenow')).toBe('20');
  });

  it('follows a bound form control without ever writing a value into it', () => {
    const control = new FormControl<number | null>(null);
    component.formControl.set(control);
    fixture.detectChanges();

    // A null control makes the browser draw the thumb at the midpoint: the fill matches it.
    expect(rangeInput().style.getPropertyValue('--dcf-range-fill')).toBe('50%');
    expect(component.value()).toBe(0); // the model stays untouched

    control.setValue(30);
    fixture.detectChanges();
    expect(rangeInput().style.getPropertyValue('--dcf-range-fill')).toBe('30%');
    expect(control.value).toBe(30); // only the caller wrote to the control
  });

  it('keeps the fill on the midpoint for an empty control in the form-group branch and tracks patchValue', () => {
    const group = new FormGroup({ volume: new FormControl<number | null>(null) });
    fixture.componentRef.setInput('formGroup', group);
    fixture.detectChanges();

    const input = rangeInput();
    expect(input.style.getPropertyValue('--dcf-range-fill')).toBe('50%');
    expect(group.get('volume')?.value).toBeNull(); // nothing invented on first render

    group.patchValue({ volume: 30 });
    fixture.detectChanges();
    expect(input.style.getPropertyValue('--dcf-range-fill')).toBe('30%');
    expect(input.getAttribute('aria-valuenow')).toBe('30');
  });

  it('renders the live value readout when enabled and keeps it in sync with the model', () => {
    fixture.componentRef.setInput('showValue', true);
    fixture.componentRef.setInput('valueSuffix', '×');
    fixture.componentRef.setInput('value', 4);
    fixture.detectChanges();
    const readout = fixture.nativeElement.querySelector('[data-testid="range-value"]') as HTMLElement;
    expect(readout?.textContent?.trim()).toBe('4×');
    expect(readout.getAttribute('aria-hidden')).toBe('true');

    const input = rangeInput();
    input.value = '7';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(readout.textContent?.trim()).toBe('7×');

    fixture.componentRef.setInput('showValue', false);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-testid="range-value"]')).toBeNull();
  });

  it('leaves the error message to the hosting crud field', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: DCF_CRUD_FIELD_HOST, useValue: { inputId: () => 'volume-host' } }],
      imports: [DcfRangeComponent, TranslateModule.forRoot()],
    });
    fixture = TestBed.createComponent(DcfRangeComponent);
    fixture.componentRef.setInput('name', 'volume');
    fixture.componentRef.setInput('error', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('ngx-decaf-field-error')).toBeNull();
    expect(rangeInput().getAttribute('aria-describedby')).toBe('volume-host-error');
  });

  function rangeInput(): HTMLInputElement {
    return fixture.nativeElement.querySelector('input[type="range"]') as HTMLInputElement;
  }

  it('DcfRangeComponent theme input overrides every theme slot one level deep', () => {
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
