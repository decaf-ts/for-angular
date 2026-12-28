import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import { DCF_CRUD_FIELD_HOST } from '../../../shared/tokens';
import { DcfDatePickerComponent } from './date-picker.component';
import { datePickerTheme } from './theme';
import { TranslateModule } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import { expectThemeOverrideRendered } from '../../../shared/theme-testing';

describe('DcfDatePickerComponent', () => {
  let fixture: ComponentFixture<DcfDatePickerComponent>;
  let component: DcfDatePickerComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter([])],
      imports: [DcfDatePickerComponent, TranslateModule.forRoot()],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfDatePickerComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('name', 'dob');
    fixture.componentRef.setInput('mode', 'single');
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  async function settlePicker(): Promise<void> {
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function visibleInput(): HTMLInputElement {
    const input = fixture.nativeElement.querySelector('input:not([type="hidden"])') as HTMLInputElement | null;
    expect(input).toBeTruthy();
    return input!;
  }

  it('carries the control placeholder onto the flatpickr visible input', async () => {
    fixture.componentRef.setInput('placeholder', 'Pick a date');
    fixture.detectChanges();
    await settlePicker();
    expect(visibleInput().placeholder).toBe('Pick a date');
  });

  function enterDate(value: string): void {
    const input = visibleInput();
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', keyCode: 13, bubbles: true }));
  }

  it('creates', () => expect(component).toBeTruthy());

  it('announces required on the native input of both branches without a native required attribute', async () => {
    expect(visibleInput().hasAttribute('aria-required')).toBe(false);
    fixture.componentRef.setInput('required', true);
    fixture.detectChanges();
    await settlePicker();
    expect(visibleInput().getAttribute('aria-required')).toBe('true');
    expect(visibleInput().hasAttribute('required')).toBe(true);
    fixture.componentRef.setInput('formGroup', new FormGroup({ dob: new FormControl('') }));
    fixture.componentRef.setInput('name', 'dob');
    fixture.detectChanges();
    await settlePicker();
    expect(visibleInput().getAttribute('aria-required')).toBe('true');
    expect(visibleInput().hasAttribute('required')).toBe(false);
    fixture.componentRef.setInput('required', false);
    fixture.detectChanges();
    await settlePicker();
    expect(visibleInput().hasAttribute('aria-required')).toBe(false);
    expect(visibleInput().hasAttribute('required')).toBe(false);
  });

  it('renders ngx-decaf-label when label is provided', () => {
    fixture.componentRef.setInput('label', 'Date of Birth');
    fixture.detectChanges();
    const labelEl = fixture.nativeElement.querySelector('ngx-decaf-label');
    expect(labelEl).toBeTruthy();
    expect(labelEl.textContent).toContain('Date of Birth');
  });

  it('renders input element', () => {
    expect(fixture.nativeElement.querySelector('input')).toBeTruthy();
  });

  it('keeps the editable visible input writable and associates it with the rendered label', async () => {
    fixture.componentRef.setInput('label', 'Date of Birth');
    // a real required touched control: the referenced error id must render a role=alert element
    const ctrl = new FormControl('', { validators: Validators.required });
    fixture.componentRef.setInput('formControl', ctrl);
    ctrl.markAsTouched();
    fixture.detectChanges();
    await settlePicker();

    const input = visibleInput();
    const label = fixture.nativeElement.querySelector('label') as HTMLLabelElement | null;
    expect(input.readOnly).toBe(false);
    expect(input.id).toBe(component.inputId());
    expect(label?.htmlFor).toBe(input.id);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    // The own error element renders below the control with the instance-unique error id.
    expect(input.getAttribute('aria-describedby')).toBe(component.errorDomId());
  });

  it('standalone in error renders one shared field error, keeps the helper visible and describes both ids', async () => {
    const ctrl = new FormControl('', { validators: Validators.required });
    fixture.componentRef.setInput('formControl', ctrl);
    fixture.componentRef.setInput('hint', 'Some hint');
    ctrl.markAsTouched();
    fixture.detectChanges();
    await settlePicker();

    const root = fixture.nativeElement as HTMLElement;
    const errors = root.querySelectorAll('ngx-decaf-field-error');
    expect(errors.length, 'exactly one own error element').toBe(1);
    expect(root.querySelector(`[id="${component.errorDomId()}"]`)).toBeTruthy();
    // real validation message: never a fallback to the helper text
    expect(errors[0].textContent).toContain('required');
    expect(root.textContent).toContain('Some hint');
    expect(root.querySelector(`[id="${component.helperDomId()}"]`)).toBeTruthy();
    expect(visibleInput().getAttribute('aria-describedby')).toBe(
      `${component.errorDomId()} ${component.helperDomId()}`
    );
    const renderedIds = new Set(Array.from(root.querySelectorAll('[id]')).map((el) => el.id));
    for (const id of (visibleInput().getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean)) {
      expect(renderedIds.has(id), `dangling aria-describedby reference: ${id}`).toBe(true);
    }
  });

  it('inside a crud-field host renders no own error and still points at the shared error id', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: DCF_CRUD_FIELD_HOST, useValue: { inputId: () => 'dob-host' } }],
      imports: [DcfDatePickerComponent, TranslateModule.forRoot()],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfDatePickerComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('name', 'dob');
    fixture.componentRef.setInput('mode', 'single');
    fixture.componentRef.setInput('hint', 'Some hint');
    fixture.componentRef.setInput('error', true);
    fixture.detectChanges();
    await settlePicker();

    expect(fixture.nativeElement.querySelector('ngx-decaf-field-error')).toBeNull();
    expect(visibleInput().getAttribute('aria-describedby')).toBe(
      `${component.errorDomId()} ${component.helperDomId()}`
    );
  });

  it('without an error shows the hint and renders no error element', () => {
    fixture.componentRef.setInput('hint', 'Some hint');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('ngx-decaf-field-error')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Some hint');
  });

  it('does not render an editable input when readonly is enabled', async () => {
    await settlePicker();
    fixture.componentRef.setInput('readonly', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('input')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('-');
  });

  it('commits typed dates as ISO values and emits the unchanged ISO event contract', async () => {
    await settlePicker();
    const control = new FormControl('');
    component.formControl.set(control);
    const events: Array<{ selectedDates: Date[]; dateStr: string; instance: unknown }> = [];
    const subscription = component.dateChangeEvent.subscribe((event) => events.push(event));

    enterDate('06/15/2024');
    await settlePicker();

    expect(component.value()).toBe('2024-06-15');
    expect(control.value).toBe('2024-06-15');
    expect(events.at(-1)?.dateStr).toBe('2024-06-15');
    expect(visibleInput().value).toBe('06/15/2024');
    subscription.unsubscribe();
  });

  it('commits a valid typed date when the visible input loses focus', async () => {
    await settlePicker();
    const control = new FormControl('');
    component.formControl.set(control);
    const input = visibleInput();
    input.value = '06/15/2024';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new FocusEvent('blur'));
    await settlePicker();

    expect(component.value()).toBe('2024-06-15');
    expect(control.value).toBe('2024-06-15');
  });

  it('keeps the prior value and invalid typed text when parsing fails', async () => {
    await settlePicker();
    const control = new FormControl('');
    component.formControl.set(control);
    enterDate('06/15/2024');
    await settlePicker();
    const eventCount = vi.fn();
    const subscription = component.dateChangeEvent.subscribe(() => eventCount());

    enterDate('not a date');
    await settlePicker();

    expect(component.value()).toBe('2024-06-15');
    expect(control.value).toBe('2024-06-15');
    expect(visibleInput().value).toBe('not a date');
    expect(eventCount).not.toHaveBeenCalled();
    subscription.unsubscribe();
  });

  it('updates calendar month names when the app language changes', async () => {
    await settlePicker();
    const translate = TestBed.inject(TranslateService);
    await firstValueFrom(translate.use('pt'));
    const expected = new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(new Date());
    await vi.waitFor(() => {
      fixture.detectChanges();
      const currentMonth = fixture.nativeElement.querySelector('.flatpickr-current-month .cur-month') as HTMLElement;
      expect(currentMonth.textContent?.trim().toLocaleLowerCase()).toBe(expected.toLocaleLowerCase());
    });
  });

  it('still clears a selected typed date', async () => {
    await settlePicker();
    enterDate('06/15/2024');
    await settlePicker();
    const clearButton = fixture.nativeElement.querySelector('button[aria-label]') as HTMLButtonElement | null;
    expect(clearButton).toBeTruthy();

    clearButton!.click();
    fixture.detectChanges();

    expect(component.value()).toBe('');
    expect(visibleInput().value).toBe('');
  });

  it('accepts range mode (Range story)', () => {
    fixture.componentRef.setInput('mode', 'range');
    expect(component.mode()).toBe('range');
  });

  it('accepts a default date (WithDefault story)', () => {
    fixture.componentRef.setInput('defaultDate', '2024-06-15');
    fixture.detectChanges();
    expect(component.defaultDate()).toBe('2024-06-15');
  });

  describe('datePickerTheme contract', () => {
    /**
     * @description Finds the rendered element carrying every class token of a theme slot.
     * @summary Scans the fixture subtree for an element whose class list contains all tokens
     * of the given class string, proving the slot renders token-complete through the DOM.
     * @param {string} classes - The theme slot class string.
     * @return {HTMLElement | null} The matching element, or null when absent.
     */
    function elementWithClasses(classes: string): HTMLElement | null {
      const tokens = classes.split(' ');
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
      for (const token of classes.split(' ')) {
        expect(el?.classList.contains(token)).toBe(true);
      }
    }

    it('renders the control slot on the input', () => {
      expectSlotRendered(datePickerTheme.control);
    });

    it('mirrors the control slot onto the visible Flatpickr altInput', async () => {
      fixture.detectChanges();
      await settlePicker();
      for (const token of datePickerTheme.control.split(' ')) {
        expect(visibleInput().classList.contains(token), `visible altInput is missing "${token}"`).toBe(true);
      }
    });

    it('renders the readonly branch slots', () => {
      fixture.componentRef.setInput('readonly', true);
      fixture.detectChanges();
      expectSlotRendered(datePickerTheme.readonlyGroup);
      expectSlotRendered(datePickerTheme.readonlyText);
    });

    it('places the clear button at the START as a full-height strip sized from the control height token (8/9, 2rem floor) with a divider', () => {
      for (const token of [
        'left-px',
        'inset-y-px',
        'w-[max(2rem,calc(var(--dcf-control-height)*8/9))]',
        'border-r',
        'border-gray-300',
        'dark:border-gray-700',
      ])
        expect(datePickerTheme.clearButton.split(' ')).toContain(token);
      expect(datePickerTheme.clearButton).not.toMatch(/(^| )(right-|size-|top-1\/2)/);
    });

    it('reserves start padding for the clear strip only while it shows', () => {
      expect(datePickerTheme.controlClearable).toBe('pl-[calc(max(2rem,calc(var(--dcf-control-height)*8/9))+0.75rem)]');
      const input = (): HTMLInputElement =>
        fixture.nativeElement.querySelector('input:not([type="hidden"])') as HTMLInputElement;
      fixture.detectChanges();
      expect(input().classList.contains(datePickerTheme.controlClearable)).toBe(false);
      fixture.componentRef.setInput('value', '2024-06-15');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('button[aria-label]')).toBeTruthy();
      expect(input().classList.contains(datePickerTheme.controlClearable)).toBe(true);
    });

    it('disableClear never renders the clear button, beating clearInput and a value', () => {
      fixture.componentRef.setInput('value', '2024-06-15');
      fixture.componentRef.setInput('clearInput', true);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('button[aria-label]')).toBeTruthy();
      fixture.componentRef.setInput('disableClear', true);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('button[aria-label]')).toBeNull();
      const input = fixture.nativeElement.querySelector('input:not([type="hidden"])') as HTMLInputElement;
      expect(input.classList.contains(datePickerTheme.controlClearable)).toBe(false);
      fixture.componentRef.setInput('disableClear', false);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('button[aria-label]')).toBeTruthy();
    });

    it('renders the standalone branch slots: group wrapper, clear button, icons and hint', () => {
      fixture.componentRef.setInput('value', '2024-06-15');
      fixture.componentRef.setInput('hint', 'Pick a date');
      fixture.detectChanges();
      expectSlotRendered(datePickerTheme.group.standalone);
      expectSlotRendered(datePickerTheme.clearButton);
      expectSlotRendered(datePickerTheme.clearIcon);
      expectSlotRendered(datePickerTheme.iconWrap);
      expectSlotRendered(datePickerTheme.icon);
      expectSlotRendered(datePickerTheme.hint);
    });

    it('renders the form-group branch slots: group wrapper, clear button, icons and hint', () => {
      fixture.componentRef.setInput('formGroup', new FormGroup({ dob: new FormControl('') }));
      fixture.componentRef.setInput('value', '2024-06-15');
      fixture.componentRef.setInput('hint', 'Pick a date');
      fixture.detectChanges();
      expectSlotRendered(datePickerTheme.group.form);
      for (const token of datePickerTheme.control.split(' ')) {
        expect(visibleInput().classList.contains(token), `form-branch input is missing "${token}"`).toBe(true);
      }
      expectSlotRendered(datePickerTheme.clearButton);
      expectSlotRendered(datePickerTheme.clearIcon);
      expectSlotRendered(datePickerTheme.iconWrap);
      expectSlotRendered(datePickerTheme.icon);
      expectSlotRendered(datePickerTheme.hint);
    });
  });

  it('DcfDatePickerComponent theme input overrides every theme slot', () => {
    expectThemeOverrideRendered(fixture);
  });
});
